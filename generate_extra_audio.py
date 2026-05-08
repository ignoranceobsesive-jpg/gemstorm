#!/usr/bin/env python3
"""
GEMSTORM Extra Audio Generator
Generates additional WAV tracks and SFX to expand the GEMSTORM game audio.
Targets ~225MB of additional audio content.
"""

import wave
import struct
import math
import os
import random
import numpy as np
from pathlib import Path

# ─── Constants ───────────────────────────────────────────────────────────────
SAMPLE_RATE = 44100
MUSIC_DIR = "/home/z/my-project/public/audio/music"
SFX_DIR = "/home/z/my-project/public/audio/sfx"

os.makedirs(MUSIC_DIR, exist_ok=True)
os.makedirs(SFX_DIR, exist_ok=True)

# MIDI note to frequency
def midi_freq(midi_note):
    return 440.0 * (2.0 ** ((midi_note - 69) / 12.0))

NOTE_MAP = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11}
def note(name, octave):
    return (octave + 1) * 12 + NOTE_MAP[name]

SCALES = {
    'major':       [0,2,4,5,7,9,11],
    'minor':       [0,2,3,5,7,8,10],
    'harm_minor':  [0,2,3,5,7,8,11],
    'dorian':      [0,2,3,5,7,9,10],
    'mixolydian':  [0,2,4,5,7,9,10],
    'pent_major':  [0,2,4,7,9],
    'pent_minor':  [0,3,5,7,10],
    'blues':       [0,3,5,6,7,10],
    'phrygian':    [0,1,3,5,7,8,10],
    'lydian':      [0,2,4,6,7,9,11],
}

def scale_notes(root_midi, scale_name, octaves=2):
    s = SCALES[scale_name]
    notes = []
    for oct_shift in range(octaves):
        for interval in s:
            notes.append(root_midi + oct_shift * 12 + interval)
    return notes

# ─── Waveform Generators ────────────────────────────────────────────────────
def _t(duration):
    return np.linspace(0, duration, int(SAMPLE_RATE * duration), endpoint=False)

def sine(freq, duration):
    return np.sin(2 * np.pi * freq * _t(duration))

def square(freq, duration):
    return np.sign(np.sin(2 * np.pi * freq * _t(duration))) * 0.6

def sawtooth(freq, duration):
    t = _t(duration)
    return (2.0 * (freq * t - np.floor(freq * t + 0.5))) * 0.5

def triangle(freq, duration):
    t = _t(duration)
    return (2.0 * np.abs(2.0 * (freq * t - np.floor(freq * t + 0.5))) - 1.0) * 0.7

def noise(duration):
    return np.random.randn(int(SAMPLE_RATE * duration))

# ─── Envelopes ───────────────────────────────────────────────────────────────
def adsr(a, d, s, r, duration):
    n = int(SAMPLE_RATE * duration)
    if n == 0:
        return np.array([])
    env = np.ones(n) * s
    na = min(int(a * SAMPLE_RATE), n)
    nd = min(int(d * SAMPLE_RATE), n - na)
    nr = min(int(r * SAMPLE_RATE), n - na - nd)
    if na > 0:
        env[:na] = np.linspace(0, 1, na)
    if nd > 0:
        env[na:na+nd] = np.linspace(1, s, nd)
    if nr > 0:
        env[-nr:] = np.linspace(s, 0, nr)
    return env

def fade_in_out(duration, attack=1.0, release=1.0):
    n = int(SAMPLE_RATE * duration)
    env = np.ones(n)
    na = min(int(attack * SAMPLE_RATE), n)
    nr = min(int(release * SAMPLE_RATE), n)
    if na > 0:
        env[:na] = np.linspace(0, 1, na)
    if nr > 0:
        env[-nr:] = np.linspace(1, 0, nr)
    return env

# ─── Instrument Sounds ───────────────────────────────────────────────────────
def synth_note(freq, duration, waveform=sine, vol=0.4,
               a=0.01, d=0.08, s=0.65, r=0.15, detune=0.0):
    if freq <= 0:
        return np.zeros(int(SAMPLE_RATE * duration))
    sig = waveform(freq, duration) * vol
    if detune != 0:
        sig += waveform(freq * (1 + detune), duration) * vol * 0.5
    env = adsr(a, d, s, r, duration)
    n = min(len(sig), len(env))
    return sig[:n] * env[:n]

def synth_chord(freqs, duration, waveform=sine, vol=0.25,
                a=0.01, d=0.08, s=0.6, r=0.2, detune=0.003):
    sig = np.zeros(int(SAMPLE_RATE * duration))
    for f in freqs:
        sig += synth_note(f, duration, waveform, vol, a, d, s, r, detune)
    return sig

def pad_chord(freqs, duration, vol=0.2, detune=0.005):
    return synth_chord(freqs, duration, sine, vol, a=0.3, d=0.2, s=0.5, r=0.4, detune=detune)

def lead_note(freq, duration, vol=0.35):
    sig = synth_note(freq, duration, sine, vol*0.6, a=0.005, d=0.05, s=0.7, r=0.1)
    sig += synth_note(freq, duration, square, vol*0.2, a=0.005, d=0.05, s=0.5, r=0.1)
    return sig

def bass_note(freq, duration, vol=0.4):
    sig = synth_note(freq, duration, sine, vol*0.7, a=0.005, d=0.1, s=0.6, r=0.08)
    sig += synth_note(freq, duration, sawtooth, vol*0.15, a=0.005, d=0.05, s=0.4, r=0.08)
    return sig

def pluck_note(freq, duration, vol=0.3):
    return synth_note(freq, duration, triangle, vol, a=0.002, d=0.1, s=0.2, r=0.15, detune=0.002)

def arp_note(freq, duration, vol=0.25):
    return synth_note(freq, duration, triangle, vol, a=0.005, d=0.05, s=0.4, r=0.1)

# ─── Drum Synthesis ──────────────────────────────────────────────────────────
def kick_hit(vol=0.7):
    dur = 0.25
    n = int(SAMPLE_RATE * dur)
    t = _t(dur)
    freq = 150 * np.exp(-8 * t) + 45
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    sig = np.sin(phase) * 0.7
    sig += np.exp(-60 * t) * np.random.randn(n) * 0.2
    env = np.exp(-7 * t)
    return sig * env * vol

def snare_hit(vol=0.5):
    dur = 0.18
    n = int(SAMPLE_RATE * dur)
    t = _t(dur)
    tone = np.sin(2 * np.pi * 185 * t) * 0.4
    nz = np.random.randn(n) * 0.5
    env = np.exp(-18 * t)
    return (tone + nz) * env * vol

def hihat_hit(vol=0.2, dur=0.06):
    n = int(SAMPLE_RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    nz = np.random.randn(n)
    env = np.exp(-50 * t)
    return nz * env * vol

def clap_hit(vol=0.35):
    dur = 0.12
    n = int(SAMPLE_RATE * dur)
    t = _t(dur)
    sig = np.random.randn(n) * 0.5
    sig[:min(800, n)] *= np.linspace(1.5, 0.8, min(800, n))
    env = np.exp(-20 * t)
    return sig * env * vol

# ─── Effects ─────────────────────────────────────────────────────────────────
def apply_reverb(signal, delay_ms=40, decay=0.25, repeats=4):
    result = signal.copy()
    for i in range(1, repeats + 1):
        delay_s = int(delay_ms * i * SAMPLE_RATE / 1000)
        if delay_s < len(signal):
            padded = np.zeros(len(signal) + delay_s)
            padded[:len(signal)] += signal
            padded[delay_s:delay_s+len(signal)] += signal * (decay ** i)
            result = padded[:max(len(result), len(padded))]
    return result[:len(signal) + int(SAMPLE_RATE * 0.5)]

def apply_delay(signal, delay_ms=375, decay=0.35, repeats=3):
    total = len(signal) + int(delay_ms * repeats * SAMPLE_RATE / 1000)
    result = np.zeros(total)
    result[:len(signal)] = signal
    for i in range(1, repeats + 1):
        ds = int(delay_ms * i * SAMPLE_RATE / 1000)
        end = min(ds + len(signal), total)
        result[ds:end] += signal[:end-ds] * (decay ** i)
    return result

# ─── Mixing Helpers ──────────────────────────────────────────────────────────
def make_stereo_track(duration):
    n = int(SAMPLE_RATE * duration)
    return np.zeros(n), np.zeros(n)

def mix_in(stereo_track, mono_signal, position_sec, vol=1.0, pan=0.0):
    left, right = stereo_track
    pos = int(position_sec * SAMPLE_RATE)
    n = len(mono_signal)
    needed = pos + n
    if needed > len(left):
        ext = needed - len(left)
        left = np.concatenate([left, np.zeros(ext)])
        right = np.concatenate([right, np.zeros(ext)])
    left_gain = vol * max(0, 1 - max(0, pan))
    right_gain = vol * max(0, 1 - max(0, -pan))
    left[pos:pos+n] += mono_signal * left_gain
    right[pos:pos+n] += mono_signal * right_gain
    return left, right

def normalize(left, right, target_peak=0.85):
    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 0.001)
    gain = target_peak / peak
    return left * gain, right * gain

def build_chord(root_midi, chord_type='major'):
    intervals = {
        'major': [0, 4, 7],
        'minor': [0, 3, 7],
        'dim':   [0, 3, 6],
        'aug':   [0, 4, 8],
        'maj7':  [0, 4, 7, 11],
        'min7':  [0, 3, 7, 10],
        'dom7':  [0, 4, 7, 10],
        'sus2':  [0, 2, 7],
        'sus4':  [0, 5, 7],
        'add9':  [0, 4, 7, 14],
        'min9':  [0, 3, 7, 10, 14],
    }
    n = [root_midi + i for i in intervals[chord_type]]
    return [midi_freq(nn) for nn in n]

def chord_from_degree(root_midi, scale_name, degree, octave_shift=0, chord_type_override=None):
    s = SCALES[scale_name]
    degree -= 1
    chord_root = root_midi + s[degree % len(s)] + (degree // len(s)) * 12 + octave_shift * 12
    if chord_type_override:
        return build_chord(chord_root, chord_type_override)
    if scale_name in ['major', 'mixolydian', 'pent_major']:
        quality = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim'][degree % 7]
    elif scale_name in ['minor', 'harm_minor', 'dorian', 'pent_minor', 'blues']:
        quality = ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major'][degree % 7]
    else:
        quality = 'major'
    return build_chord(chord_root, quality)

# ─── Pattern Helpers ─────────────────────────────────────────────────────────
def generate_melody_from_scale(root_midi, scale_name, octave, num_notes, beat_dur,
                               rhythm_pattern=None, waveform_func=lead_note, vol=0.3):
    notes = scale_notes(root_midi + octave * 12, scale_name, 2)
    signals = []
    offsets = []
    if rhythm_pattern is None:
        rhythm = [1.0, 0.5, 0.5, 1.0, 1.0, 0.5, 0.5, 1.0]
    else:
        rhythm = rhythm_pattern
    t = 0
    prev_idx = len(notes) // 2
    for i in range(num_notes):
        move = random.choice([-1, -1, 0, 1, 1, 2, -2])
        idx = max(0, min(len(notes) - 1, prev_idx + move))
        freq = midi_freq(notes[idx])
        dur_beats = rhythm[i % len(rhythm)]
        dur = dur_beats * beat_dur
        sig = waveform_func(freq, dur * 0.9, vol=vol)
        signals.append(sig)
        offsets.append(t)
        t += dur
        prev_idx = idx
    return offsets, signals

def generate_bass_line(root_midi, scale_name, chord_degrees, num_bars, beat_dur, pattern='root'):
    s = SCALES[scale_name]
    signals = []
    offsets = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)] - 1
        bass_root = root_midi + s[deg % len(s)] + (deg // len(s)) * 12
        if pattern == 'root':
            sig = bass_note(midi_freq(bass_root), beat_dur * 3.5, vol=0.35)
            signals.append(sig)
            offsets.append(t)
            t += beat_dur * 4
        elif pattern == 'eighth':
            for beat in range(8):
                if beat % 2 == 0:
                    freq = midi_freq(bass_root)
                else:
                    freq = midi_freq(bass_root + 7) if random.random() > 0.5 else midi_freq(bass_root + 12)
                sig = bass_note(freq, beat_dur * 0.45, vol=0.3)
                signals.append(sig)
                offsets.append(t)
                t += beat_dur * 0.5
        elif pattern == 'walking':
            for beat in range(4):
                if beat == 0:
                    freq = midi_freq(bass_root)
                elif beat == 3:
                    next_deg = chord_degrees[(bar + 1) % len(chord_degrees)] - 1
                    next_root = root_midi + s[next_deg % len(s)]
                    freq = midi_freq(next_root - 1)
                else:
                    step = s[beat % len(s)]
                    freq = midi_freq(bass_root + step)
                sig = bass_note(freq, beat_dur * 0.9, vol=0.3)
                signals.append(sig)
                offsets.append(t)
                t += beat_dur
    return offsets, signals

def generate_drums(num_bars, beat_dur, pattern='basic'):
    kicks = []; snares = []; hihats = []
    k_offsets = []; s_offsets = []; h_offsets = []
    t = 0
    for bar in range(num_bars):
        if pattern == 'basic':
            for beat in range(8):
                hihats.append(hihat_hit(0.15))
                h_offsets.append(t)
                if beat == 0 or beat == 4:
                    kicks.append(kick_hit(0.6))
                    k_offsets.append(t)
                if beat == 2 or beat == 6:
                    snares.append(snare_hit(0.4))
                    s_offsets.append(t)
                t += beat_dur * 0.5
        elif pattern == 'electronic':
            for sixteenth in range(16):
                hihats.append(hihat_hit(0.1, dur=0.03))
                h_offsets.append(t)
                if sixteenth % 4 == 0:
                    kicks.append(kick_hit(0.65))
                    k_offsets.append(t)
                if sixteenth == 4 or sixteenth == 12:
                    snares.append(snare_hit(0.4))
                    s_offsets.append(t)
                t += beat_dur * 0.25
        elif pattern == 'breakbeat':
            for sixteenth in range(16):
                hihats.append(hihat_hit(0.12, dur=0.04))
                h_offsets.append(t)
                if sixteenth in [0, 5, 10]:
                    kicks.append(kick_hit(0.6))
                    k_offsets.append(t)
                if sixteenth in [4, 12]:
                    snares.append(snare_hit(0.45))
                    s_offsets.append(t)
                if sixteenth == 8:
                    snares.append(clap_hit(0.3))
                    s_offsets.append(t)
                t += beat_dur * 0.25
        elif pattern == 'chill':
            for beat in range(4):
                if beat == 0:
                    kicks.append(kick_hit(0.5))
                    k_offsets.append(t)
                if beat == 2:
                    snares.append(snare_hit(0.3))
                    s_offsets.append(t)
                for sub in range(2):
                    hihats.append(hihat_hit(0.08))
                    h_offsets.append(t)
                    t += beat_dur * 0.5
        elif pattern == 'intense':
            for sixteenth in range(16):
                hihats.append(hihat_hit(0.15, dur=0.02))
                h_offsets.append(t)
                if sixteenth % 2 == 0:
                    kicks.append(kick_hit(0.5))
                    k_offsets.append(t)
                if sixteenth == 4 or sixteenth == 12:
                    snares.append(snare_hit(0.5))
                    s_offsets.append(t)
                if sixteenth == 8:
                    snares.append(clap_hit(0.35))
                    s_offsets.append(t)
                t += beat_dur * 0.25
        elif pattern == 'half_time':
            for beat in range(4):
                if beat == 0:
                    kicks.append(kick_hit(0.6))
                    k_offsets.append(t)
                if beat == 3:
                    snares.append(snare_hit(0.5))
                    s_offsets.append(t)
                for sub in range(4):
                    hihats.append(hihat_hit(0.1, dur=0.05))
                    h_offsets.append(t)
                    t += beat_dur * 0.25
    return (k_offsets, kicks), (s_offsets, snares), (h_offsets, hihats)

def generate_arp(root_midi, scale_name, chord_degrees, num_bars, beat_dur,
                 pattern='up', waveform_func=arp_note, vol=0.2):
    s = SCALES[scale_name]
    signals = []; offsets = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)] - 1
        chord_root = root_midi + s[deg % len(s)] + (deg // len(s)) * 12
        if pattern == 'up':
            arp_notes = [0, 2, 4, 7, 12]
        elif pattern == 'down':
            arp_notes = [12, 7, 4, 2, 0]
        elif pattern == 'updown':
            arp_notes = [0, 2, 4, 7, 4, 2]
        else:
            arp_notes = [0, 4, 7, 12]
        for note_idx, interval in enumerate(arp_notes):
            freq = midi_freq(chord_root + interval)
            sig = waveform_func(freq, beat_dur * 0.4, vol=vol)
            signals.append(sig)
            offsets.append(t)
            t += beat_dur * (1.0 / len(arp_notes))
    return offsets, signals

# ─── WAV Writer ──────────────────────────────────────────────────────────────
def write_wav(filename, left, right):
    n = min(len(left), len(right))
    left = left[:n]
    right = right[:n]
    left = np.clip(left, -1.0, 1.0)
    right = np.clip(right, -1.0, 1.0)
    data = np.column_stack([(left * 32767).astype(np.int16), (right * 32767).astype(np.int16)])
    with wave.open(filename, 'w') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SAMPLE_RATE)
        f.writeframes(data.tobytes())

# ─── Track Assembly ──────────────────────────────────────────────────────────
def assemble_track(duration, elements):
    total_dur = duration + 3.0
    left, right = make_stereo_track(total_dur)
    for offsets, signals, vol, pan in elements:
        for off, sig in zip(offsets, signals):
            left, right = mix_in((left, right), sig, off, vol, pan)
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]
    right = right[:target_samples]
    actual_len = len(left)
    attack_t = min(1.5, duration * 0.1)
    release_t = min(2.0, duration * 0.15)
    env = np.ones(actual_len)
    na = min(int(attack_t * SAMPLE_RATE), actual_len)
    nr = min(int(release_t * SAMPLE_RATE), actual_len)
    if na > 0: env[:na] = np.linspace(0, 1, na)
    if nr > 0: env[-nr:] = np.linspace(1, 0, nr)
    left = left * env
    right = right * env
    left, right = normalize(left, right, 0.85)
    return left, right

# ─── Ambient Drone Generator ────────────────────────────────────────────────
def generate_drone(base_freq, duration, layers=5, vol=0.15):
    """Generate a slowly evolving drone texture"""
    sig = np.zeros(int(SAMPLE_RATE * duration))
    for i in range(layers):
        # Each layer is a slightly detuned sine with slow modulation
        detune = 1.0 + (i - layers//2) * 0.003
        freq = base_freq * detune
        # Slow LFO modulation
        lfo_rate = 0.05 + i * 0.02
        lfo_depth = 0.003 * (i + 1)
        t = _t(duration)
        mod_freq = freq * (1 + lfo_depth * np.sin(2 * np.pi * lfo_rate * t))
        phase = 2 * np.pi * np.cumsum(mod_freq) / SAMPLE_RATE
        layer = np.sin(phase) * vol / (i + 1)
        # Slow volume swell
        vol_env = 0.5 + 0.5 * np.sin(2 * np.pi * (0.02 + i * 0.01) * t + i * 1.5)
        sig += layer * vol_env
    return sig

def generate_filtered_noise(duration, cutoff_lfo_rate=0.1, vol=0.05):
    """Generate slowly filtered noise texture"""
    t = _t(duration)
    nz = np.random.randn(int(SAMPLE_RATE * duration)) * vol
    # Simple amplitude modulation to simulate filtering
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * cutoff_lfo_rate * t)
    return nz * mod

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MUSIC TRACK COMPOSITIONS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def compose_ambient_space():
    """Space ambient drone - slowly evolving, vast, cosmic - 120s"""
    print("  Composing ambient_space (120s)...")
    duration = 120
    root = note('C', 2)
    
    # Deep bass drone
    drone1 = generate_drone(midi_freq(root), duration, layers=6, vol=0.12)
    # Higher harmonic drone
    drone2 = generate_drone(midi_freq(root + 12), duration, layers=4, vol=0.08)
    # Very high shimmer
    drone3 = generate_drone(midi_freq(root + 24), duration, layers=3, vol=0.04)
    # Fifth drone
    drone4 = generate_drone(midi_freq(root + 7), duration, layers=3, vol=0.06)
    # Filtered noise for spacey texture
    space_noise = generate_filtered_noise(duration, cutoff_lfo_rate=0.03, vol=0.03)
    
    # Occasional sparkle tones
    sparkle_offsets = []
    sparkle_signals = []
    random.seed(1001)
    for i in range(20):
        t = random.uniform(2, duration - 5)
        freq = midi_freq(note('C', 6) + random.choice([0, 7, 12, 16, 19]))
        sig = synth_note(freq, 3.0, sine, 0.04, a=0.5, d=0.5, s=0.3, r=1.5, detune=0.005)
        sparkle_offsets.append(t)
        sparkle_signals.append(sig)
    
    # Slowly panning elements
    left, right = make_stereo_track(duration + 3)
    left, right = mix_in((left, right), drone1, 0, 0.9, 0)
    left, right = mix_in((left, right), drone2, 0, 0.7, 0.15)
    left, right = mix_in((left, right), drone3, 0, 0.5, -0.2)
    left, right = mix_in((left, right), drone4, 0, 0.6, 0.1)
    left, right = mix_in((left, right), space_noise, 0, 0.4, 0)
    for off, sig in zip(sparkle_offsets, sparkle_signals):
        pan = random.choice([-0.3, -0.15, 0, 0.15, 0.3])
        left, right = mix_in((left, right), sig, off, 0.5, pan)
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, attack=3.0, release=4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "ambient_space.wav"), left, right)
    print("  ✓ ambient_space.wav")

def compose_ambient_rain():
    """Rain/nature ambient - gentle rain with distant thunder - 120s"""
    print("  Composing ambient_rain (120s)...")
    duration = 120
    
    # Rain noise texture - continuous filtered noise
    t = _t(duration)
    rain = np.random.randn(int(SAMPLE_RATE * duration)) * 0.08
    # Slow amplitude modulation for varying rain intensity
    rain_mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.015 * t)
    rain = rain * rain_mod
    # Gentle harmonic content - soft pad
    root = note('F', 3)
    pad = pad_chord(build_chord(root, 'maj7'), duration, vol=0.06)
    pad2 = pad_chord(build_chord(root + 5, 'min7'), duration, vol=0.04)
    
    # Distant thunder rumbles
    thunder_offsets = []
    thunder_signals = []
    random.seed(1002)
    for i in range(5):
        t_off = random.uniform(15, duration - 10)
        rumble_dur = random.uniform(3, 6)
        n = int(SAMPLE_RATE * rumble_dur)
        rt = np.linspace(0, rumble_dur, n, endpoint=False)
        rumble = np.random.randn(n) * 0.15
        # Low pass effect via amplitude
        rumble *= np.exp(-0.5 * rt)
        rumble += sine(40 + random.uniform(-5, 5), rumble_dur) * 0.1 * np.exp(-0.3 * rt)
        rumble *= fade_in_out(rumble_dur, 0.3, 1.5)[:n] if n <= int(SAMPLE_RATE * rumble_dur) else np.ones(n)
        thunder_offsets.append(t_off)
        thunder_signals.append(rumble)
    
    # Occasional bird-like chirps
    bird_offsets = []
    bird_signals = []
    for i in range(12):
        t_off = random.uniform(5, duration - 5)
        freq = midi_freq(note('F', 6) + random.choice([0, 4, 7, 9, 12]))
        chirp = synth_note(freq, 0.15, sine, 0.02, a=0.005, d=0.05, s=0.3, r=0.08)
        bird_offsets.append(t_off)
        bird_signals.append(chirp)
    
    left, right = make_stereo_track(duration + 6)
    left, right = mix_in((left, right), rain, 0, 0.7, 0)
    left, right = mix_in((left, right), pad, 0, 0.5, 0)
    left, right = mix_in((left, right), pad2, 0, 0.4, 0.1)
    for off, sig in zip(thunder_offsets, thunder_signals):
        left, right = mix_in((left, right), sig, off, 0.4, random.choice([-0.2, 0, 0.2]))
    for off, sig in zip(bird_offsets, bird_signals):
        left, right = mix_in((left, right), sig, off, 0.3, random.choice([-0.3, 0.3]))
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, 3.0, 4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "ambient_rain.wav"), left, right)
    print("  ✓ ambient_rain.wav")

def compose_ambient_fire():
    """Fireplace/campfire ambient - crackling warmth - 120s"""
    print("  Composing ambient_fire (120s)...")
    duration = 120
    t = _t(duration)
    
    # Base fire crackle noise
    crackle = np.random.randn(int(SAMPLE_RATE * duration)) * 0.06
    # Modulate for flickering effect
    flicker = 0.5 + 0.3 * np.sin(2 * np.pi * 0.08 * t) + 0.2 * np.sin(2 * np.pi * 0.13 * t + 1)
    crackle = crackle * flicker
    
    # Warm low drone
    warm_drone = generate_drone(midi_freq(note('C', 2)), duration, layers=4, vol=0.05)
    # Soft harmonic pad
    warm_pad = pad_chord(build_chord(note('C', 3), 'maj7'), duration, vol=0.04)
    
    # Individual crackle pops
    pop_offsets = []
    pop_signals = []
    random.seed(1003)
    for i in range(80):
        t_off = random.uniform(0.5, duration - 1)
        pop_dur = random.uniform(0.02, 0.08)
        n = int(SAMPLE_RATE * pop_dur)
        pt = np.linspace(0, pop_dur, n, endpoint=False)
        pop = np.random.randn(n) * 0.15 * np.exp(-30 * pt)
        pop_offsets.append(t_off)
        pop_signals.append(pop)
    
    # Occasional ember glow tone
    ember_offsets = []
    ember_signals = []
    for i in range(8):
        t_off = random.uniform(10, duration - 10)
        freq = midi_freq(note('C', 4) + random.choice([0, 7, 12]))
        ember = synth_note(freq, 4.0, sine, 0.02, a=1.0, d=1.0, s=0.3, r=2.0, detune=0.005)
        ember_offsets.append(t_off)
        ember_signals.append(ember)
    
    left, right = make_stereo_track(duration + 6)
    left, right = mix_in((left, right), crackle, 0, 0.8, 0)
    left, right = mix_in((left, right), warm_drone, 0, 0.6, 0)
    left, right = mix_in((left, right), warm_pad, 0, 0.5, 0.1)
    for off, sig in zip(pop_offsets, pop_signals):
        left, right = mix_in((left, right), sig, off, 0.4, random.uniform(-0.2, 0.2))
    for off, sig in zip(ember_offsets, ember_signals):
        left, right = mix_in((left, right), sig, off, 0.3, random.choice([-0.15, 0.15]))
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, 3.0, 4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "ambient_fire.wav"), left, right)
    print("  ✓ ambient_fire.wav")

def compose_ambient_crystal():
    """Crystal cave resonance - ringing, resonant, echoing - 120s"""
    print("  Composing ambient_crystal (120s)...")
    duration = 120
    root = note('A', 3)
    scale = 'pent_minor'
    
    # Base resonance drone
    drone = generate_drone(midi_freq(root), duration, layers=5, vol=0.08)
    drone2 = generate_drone(midi_freq(root + 12), duration, layers=3, vol=0.05)
    
    # Crystal ring tones - randomly placed high-pitched resonant tones
    crystal_offsets = []
    crystal_signals = []
    random.seed(1004)
    scale_notes_list = scale_notes(root, scale, 4)
    for i in range(40):
        t_off = random.uniform(1, duration - 5)
        midi = random.choice(scale_notes_list)
        freq = midi_freq(midi)
        # Long ringing tone with slow decay
        sig = synth_note(freq, 4.0, sine, 0.04, a=0.1, d=0.5, s=0.3, r=3.0, detune=0.002)
        # Add harmonics for crystal quality - pad shorter signals
        h2 = synth_note(freq * 2, 3.0, sine, 0.01, a=0.1, d=0.3, s=0.2, r=2.0, detune=0.001)
        if len(h2) < len(sig): h2 = np.concatenate([h2, np.zeros(len(sig) - len(h2))])
        sig = sig + h2[:len(sig)]
        h3 = synth_note(freq * 3, 2.0, sine, 0.005, a=0.1, d=0.2, s=0.15, r=1.5)
        if len(h3) < len(sig): h3 = np.concatenate([h3, np.zeros(len(sig) - len(h3))])
        sig = sig + h3[:len(sig)]
        crystal_offsets.append(t_off)
        crystal_signals.append(sig)
    
    # Slowly evolving pad
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(30):
        freqs = chord_from_degree(root, scale, [1, 4, 5, 3][bar % 4], octave_shift=0, chord_type_override='min7')
        sig = pad_chord(freqs, beat_dur := 4.0 * 4, vol=0.05)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += 16.0
    
    left, right = make_stereo_track(duration + 6)
    left, right = mix_in((left, right), drone, 0, 0.7, 0)
    left, right = mix_in((left, right), drone2, 0, 0.5, 0.15)
    for off, sig in zip(crystal_offsets, crystal_signals):
        left, right = mix_in((left, right), sig, off, 0.5, random.choice([-0.3, -0.15, 0, 0.15, 0.3]))
    for off, sig in zip(pad_offsets, pad_signals):
        left, right = mix_in((left, right), sig, off, 0.4, 0)
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, 3.0, 4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "ambient_crystal.wav"), left, right)
    print("  ✓ ambient_crystal.wav")

def compose_tutorial_theme():
    """Light playful tutorial music - friendly, bouncy - 90s"""
    print("  Composing tutorial_theme (90s)...")
    bpm = 110
    beat = 60.0 / bpm
    duration = 90
    num_bars = int(duration / (beat * 4))
    root = note('G', 4)
    scale = 'major'
    
    chord_degrees = [1, 5, 6, 4]
    
    # Bouncy pad
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1)
        sig = synth_chord(freqs, beat * 3.5, sine, vol=0.1, a=0.02, d=0.1, s=0.4, r=0.15, detune=0.003)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    # Playful melody
    random.seed(1005)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('G', 5), 'pent_major', 0, 72, beat,
        rhythm_pattern=[1, 0.5, 0.5, 1, 0.5, 0.5, 1, 0.5],
        waveform_func=pluck_note, vol=0.2
    )
    
    # Bouncy bass
    bass_offsets, bass_signals = generate_bass_line(
        root - 12, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    # Light drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'chill')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.6, 0.1),
        (bass_offsets, bass_signals, 0.6, 0),
        (kicks[0], kicks[1], 0.45, 0),
        (snares[0], snares[1], 0.35, 0.08),
        (hihats[0], hihats[1], 0.25, 0.12),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "tutorial_theme.wav"), left, right)
    print("  ✓ tutorial_theme.wav")

def compose_daily_challenge():
    """Exciting daily challenge theme - energetic, motivating - 75s"""
    print("  Composing daily_challenge (75s)...")
    bpm = 145
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('D', 4)
    scale = 'mixolydian'
    
    chord_degrees = [1, 4, 5, 1]
    
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1)
        sig = synth_chord(freqs, beat * 3.5, square, vol=0.08, a=0.01, d=0.05, s=0.3, r=0.08)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    random.seed(1006)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('D', 5), 'pent_major', 0, 80, beat,
        rhythm_pattern=[0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 1],
        waveform_func=lead_note, vol=0.22
    )
    
    arp_offsets, arp_signals = generate_arp(
        root, scale, chord_degrees, num_bars * 2, beat * 0.5, 'up', arp_note, vol=0.1
    )
    
    bass_offsets, bass_signals = generate_bass_line(
        root - 12, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    kicks, snares, hihats = generate_drums(num_bars, beat, 'electronic')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.65, 0),
        (mel_offsets, mel_signals, 0.6, 0.1),
        (arp_offsets, arp_signals, 0.45, -0.2),
        (bass_offsets, bass_signals, 0.6, 0),
        (kicks[0], kicks[1], 0.55, 0),
        (snares[0], snares[1], 0.45, 0.1),
        (hihats[0], hihats[1], 0.3, 0.12),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "daily_challenge.wav"), left, right)
    print("  ✓ daily_challenge.wav")

def compose_puzzle_solve():
    """Contemplative puzzle music - thoughtful, gentle - 75s"""
    print("  Composing puzzle_solve (75s)...")
    bpm = 80
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('Bb', 3)
    scale = 'major'
    
    chord_degrees = [1, 6, 2, 5]
    
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0, chord_type_override='maj7' if deg == 1 else 'min7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.15)
        sig = apply_reverb(sig, delay_ms=60, decay=0.3, repeats=5)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    random.seed(1007)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('Bb', 4), 'pent_major', 0, 32, beat * 2,
        rhythm_pattern=[2, 1, 1, 2, 1, 1, 2, 1],
        waveform_func=lambda f, d, **kw: synth_note(f, d, triangle, 0.15, a=0.05, d=0.15, s=0.5, r=0.3, detune=0.004),
        vol=0.18
    )
    
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.55, 0.1),
        (bass_offsets, bass_signals, 0.5, 0),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "puzzle_solve.wav"), left, right)
    print("  ✓ puzzle_solve.wav")

def compose_time_pressure():
    """Ticking clock tension music - urgent, building - 60s"""
    print("  Composing time_pressure (60s)...")
    bpm = 130
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('E', 3)
    scale = 'harm_minor'
    
    chord_degrees = [1, 4, 5, 1]
    
    # Ticking clock - quarter note clicks throughout
    tick_offsets = []
    tick_signals = []
    for i in range(int(duration * 4)):
        t_off = i * 0.25
        tick = hihat_hit(0.25, dur=0.01)
        tick_offsets.append(t_off)
        tick_signals.append(tick)
    
    # Tension pad
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0)
        sig = synth_chord(freqs, beat * 3.5, sawtooth, vol=0.06, a=0.01, d=0.05, s=0.2, r=0.08, detune=0.005)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    # Urgent melody
    random.seed(1008)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('E', 5), 'pent_minor', 0, 64, beat * 0.5,
        rhythm_pattern=[0.5, 0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5],
        waveform_func=lambda f, d, **kw: synth_note(f, d, square, 0.12, a=0.003, d=0.03, s=0.5, r=0.05),
        vol=0.18
    )
    
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    kicks, snares, hihats = generate_drums(num_bars, beat, 'intense')
    
    left, right = assemble_track(duration, [
        (tick_offsets, tick_signals, 0.5, 0.2),
        (pad_offsets, pad_signals, 0.6, 0),
        (mel_offsets, mel_signals, 0.55, 0.1),
        (bass_offsets, bass_signals, 0.55, 0),
        (kicks[0], kicks[1], 0.45, 0),
        (snares[0], snares[1], 0.35, 0.08),
        (hihats[0], hihats[1], 0.2, 0.12),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "time_pressure.wav"), left, right)
    print("  ✓ time_pressure.wav")

def compose_mysterious():
    """Mysterious discovery theme - dark, wondering, curious - 75s"""
    print("  Composing mysterious (75s)...")
    bpm = 75
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('F', 3)
    scale = 'phrygian'
    
    chord_degrees = [1, 2, 5, 6]
    
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0, chord_type_override='min7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.15)
        sig = apply_reverb(sig, delay_ms=80, decay=0.35, repeats=6)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    # Mysterious melody - slow, wandering
    random.seed(1009)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('F', 4), 'phrygian', 0, 28, beat * 2,
        rhythm_pattern=[2, 2, 1, 1, 2, 2, 1, 1],
        waveform_func=lambda f, d, **kw: synth_note(f, d, sine, 0.15, a=0.1, d=0.2, s=0.5, r=0.4, detune=0.006),
        vol=0.18
    )
    
    # Ominous bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    # Ethereal high tones
    eth_offsets = []; eth_signals = []
    for i in range(15):
        t_off = random.uniform(3, duration - 5)
        freq = midi_freq(note('F', 6) + random.choice([0, 1, 5, 7, 8]))
        sig = synth_note(freq, 3.0, sine, 0.02, a=0.5, d=0.5, s=0.2, r=2.0, detune=0.008)
        eth_offsets.append(t_off); eth_signals.append(sig)
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.55, 0.1),
        (bass_offsets, bass_signals, 0.5, 0),
        (eth_offsets, eth_signals, 0.4, -0.2),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "mysterious.wav"), left, right)
    print("  ✓ mysterious.wav")

def compose_celebration():
    """Big celebration music - triumphant, joyful, grand - 60s"""
    print("  Composing celebration (60s)...")
    bpm = 125
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('C', 4)
    scale = 'major'
    
    chord_degrees = [1, 4, 5, 1]
    
    # Grand pad
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1)
        sig = synth_chord(freqs, beat * 3.5, sine, vol=0.12, a=0.02, d=0.1, s=0.5, r=0.15, detune=0.004)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    # Triumphant melody
    fanfare_notes = [
        (note('C', 5), 1), (note('E', 5), 0.5), (note('G', 5), 0.5),
        (note('C', 6), 2), (note('B', 5), 0.5), (note('A', 5), 0.5),
        (note('G', 5), 1), (note('F', 5), 0.5), (note('E', 5), 0.5),
        (note('D', 5), 1), (note('E', 5), 0.5), (note('F', 5), 0.5),
        (note('G', 5), 2),
    ]
    mel_offsets = []; mel_signals = []
    t = 0
    random.seed(1010)
    for i in range(4):  # Repeat fanfare pattern with variations
        for midi, dur_beats in fanfare_notes:
            sig = lead_note(midi_freq(midi), dur_beats * beat * 0.9, vol=0.22)
            mel_offsets.append(t); mel_signals.append(sig)
            t += dur_beats * beat
    
    # Driving bass
    bass_offsets, bass_signals = generate_bass_line(
        root - 12, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    kicks, snares, hihats = generate_drums(num_bars, beat, 'electronic')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.65, 0.1),
        (bass_offsets, bass_signals, 0.6, 0),
        (kicks[0], kicks[1], 0.55, 0),
        (snares[0], snares[1], 0.45, 0.1),
        (hihats[0], hihats[1], 0.3, 0.12),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "celebration.wav"), left, right)
    print("  ✓ celebration.wav")

def compose_credits_theme():
    """End credits rolling music - epic, reflective, cinematic - 120s"""
    print("  Composing credits_theme (120s)...")
    bpm = 95
    beat = 60.0 / bpm
    duration = 120
    num_bars = int(duration / (beat * 4))
    root = note('Eb', 4)
    scale = 'major'
    
    chord_degrees = [1, 5, 6, 4, 1, 3, 2, 5]
    
    # Cinematic pad
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1, chord_type_override='maj7' if deg in [1,4] else 'min7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.14)
        sig = apply_reverb(sig, delay_ms=50, decay=0.25, repeats=4)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    # Sweeping melody
    random.seed(1011)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('Eb', 5), 'pent_major', 0, 48, beat,
        rhythm_pattern=[2, 1, 1, 2, 1, 0.5, 0.5, 1],
        waveform_func=lambda f, d, **kw: synth_note(f, d, sine, 0.18, a=0.05, d=0.1, s=0.6, r=0.2, detune=0.004),
        vol=0.22
    )
    
    # Gentle arpeggio
    arp_offsets, arp_signals = generate_arp(
        root, scale, chord_degrees, num_bars, beat, 'updown',
        lambda f, d, **kw: synth_note(f, d, sine, 0.08, a=0.05, d=0.1, s=0.3, r=0.15, detune=0.003),
        vol=0.1
    )
    
    bass_offsets, bass_signals = generate_bass_line(
        root - 12, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    kicks, snares, hihats = generate_drums(num_bars, beat, 'chill')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.55, 0.1),
        (arp_offsets, arp_signals, 0.4, -0.2),
        (bass_offsets, bass_signals, 0.5, 0),
        (kicks[0], kicks[1], 0.35, 0),
        (snares[0], snares[1], 0.25, 0.08),
        (hihats[0], hihats[1], 0.2, 0.12),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "credits_theme.wav"), left, right)
    print("  ✓ credits_theme.wav")

def compose_secret_level():
    """Hidden level eerie music - unsettling, weird, otherworldly - 75s"""
    print("  Composing secret_level (75s)...")
    duration = 75
    root = note('B', 2)
    
    # Eerie drone with detuned layers
    drone1 = generate_drone(midi_freq(root), duration, layers=7, vol=0.1)
    drone2 = generate_drone(midi_freq(root + 6), duration, layers=4, vol=0.06)  # tritone
    drone3 = generate_drone(midi_freq(root + 7), duration, layers=3, vol=0.05)  # fifth
    
    # Unsettling filtered noise
    t = _t(duration)
    eerie_noise = np.random.randn(int(SAMPLE_RATE * duration)) * 0.03
    eerie_noise *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.04 * t + np.sin(2 * np.pi * 0.007 * t) * 3)
    
    # Dissonant tones
    tone_offsets = []; tone_signals = []
    random.seed(1012)
    for i in range(25):
        t_off = random.uniform(2, duration - 5)
        # Use chromatic/dissonant intervals
        intervals = [0, 1, 6, 7, 11, 13, 18]
        midi = root + random.choice(intervals) + random.choice([0, 12, 24])
        freq = midi_freq(midi)
        sig = synth_note(freq, random.uniform(2, 5), sine, 0.03, a=0.5, d=0.5, s=0.2, r=2.0, detune=0.008)
        tone_offsets.append(t_off); tone_signals.append(sig)
    
    left, right = make_stereo_track(duration + 6)
    left, right = mix_in((left, right), drone1, 0, 0.8, 0)
    left, right = mix_in((left, right), drone2, 0, 0.6, 0.2)
    left, right = mix_in((left, right), drone3, 0, 0.5, -0.15)
    left, right = mix_in((left, right), eerie_noise, 0, 0.5, 0)
    for off, sig in zip(tone_offsets, tone_signals):
        left, right = mix_in((left, right), sig, off, 0.4, random.uniform(-0.3, 0.3))
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, 3.0, 4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "secret_level.wav"), left, right)
    print("  ✓ secret_level.wav")

def compose_bonus_round():
    """Fast bonus round music - energetic, frantic, fun - 60s"""
    print("  Composing bonus_round (60s)...")
    bpm = 155
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('A', 4)
    scale = 'major'
    
    chord_degrees = [1, 4, 5, 1]
    
    pad_offsets = []; pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1)
        sig = synth_chord(freqs, beat * 3.5, square, vol=0.08, a=0.01, d=0.05, s=0.3, r=0.08)
        pad_offsets.append(t); pad_signals.append(sig)
        t += beat * 4
    
    random.seed(1013)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('A', 5), 'pent_major', 0, 96, beat * 0.5,
        rhythm_pattern=[0.5, 0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5],
        waveform_func=lead_note, vol=0.2
    )
    
    arp_offsets, arp_signals = generate_arp(
        root, scale, chord_degrees, num_bars * 2, beat * 0.5, 'up',
        arp_note, vol=0.1
    )
    
    bass_offsets, bass_signals = generate_bass_line(
        root - 12, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    kicks, snares, hihats = generate_drums(num_bars, beat, 'intense')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.6, 0),
        (mel_offsets, mel_signals, 0.55, 0.1),
        (arp_offsets, arp_signals, 0.4, -0.2),
        (bass_offsets, bass_signals, 0.55, 0),
        (kicks[0], kicks[1], 0.5, 0),
        (snares[0], snares[1], 0.4, 0.08),
        (hihats[0], hihats[1], 0.25, 0.12),
    ])
    
    write_wav(os.path.join(MUSIC_DIR, "bonus_round.wav"), left, right)
    print("  ✓ bonus_round.wav")

def compose_wind_ambient():
    """Wind howling ambient - desolate, sweeping, cold - 120s"""
    print("  Composing wind_ambient (120s)...")
    duration = 120
    t = _t(duration)
    
    # Wind noise - modulated noise to simulate gusting wind
    wind_base = np.random.randn(int(SAMPLE_RATE * duration)) * 0.1
    # Multiple LFO modulation layers for realistic gusting
    gust1 = 0.4 + 0.3 * np.sin(2 * np.pi * 0.02 * t)
    gust2 = 0.3 + 0.2 * np.sin(2 * np.pi * 0.05 * t + 1.5)
    gust3 = 0.3 + 0.2 * np.sin(2 * np.pi * 0.008 * t + 3.0)
    wind = wind_base * gust1 * gust2 * gust3
    
    # Low howl drone
    howl_drone = generate_drone(midi_freq(note('D', 2)), duration, layers=4, vol=0.06)
    # Higher whistling
    whistle_drone = generate_drone(midi_freq(note('D', 5)), duration, layers=2, vol=0.02)
    
    # Occasional strong gust events
    gust_offsets = []; gust_signals = []
    random.seed(1014)
    for i in range(10):
        t_off = random.uniform(5, duration - 8)
        gust_dur = random.uniform(3, 7)
        n = int(SAMPLE_RATE * gust_dur)
        gt = np.linspace(0, gust_dur, n, endpoint=False)
        gust = np.random.randn(n) * 0.15
        # Envelope: rise and fall
        env = np.sin(np.pi * gt / gust_dur)
        gust *= env
        gust_offsets.append(t_off); gust_signals.append(gust)
    
    left, right = make_stereo_track(duration + 6)
    left, right = mix_in((left, right), wind, 0, 0.8, 0)
    left, right = mix_in((left, right), howl_drone, 0, 0.6, 0)
    left, right = mix_in((left, right), whistle_drone, 0, 0.3, 0.2)
    for off, sig in zip(gust_offsets, gust_signals):
        left, right = mix_in((left, right), sig, off, 0.5, random.choice([-0.2, 0.2]))
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, 3.0, 4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "wind_ambient.wav"), left, right)
    print("  ✓ wind_ambient.wav")

def compose_underwater_ambient():
    """Deep underwater ambient - muffled, deep, flowing - 120s"""
    print("  Composing underwater_ambient (120s)...")
    duration = 120
    t = _t(duration)
    
    # Muffled underwater noise
    water_noise = np.random.randn(int(SAMPLE_RATE * duration)) * 0.04
    # Slow rolling modulation
    water_mod = 0.5 + 0.3 * np.sin(2 * np.pi * 0.01 * t) + 0.2 * np.sin(2 * np.pi * 0.025 * t + 2)
    water_noise *= water_mod
    
    # Deep bass drone
    deep_drone = generate_drone(midi_freq(note('A', 1)), duration, layers=5, vol=0.08)
    # Mid-range flowing drone
    mid_drone = generate_drone(midi_freq(note('E', 3)), duration, layers=3, vol=0.04)
    # High ethereal
    high_drone = generate_drone(midi_freq(note('A', 5)), duration, layers=2, vol=0.02)
    
    # Occasional bubble-like sounds
    bubble_offsets = []; bubble_signals = []
    random.seed(1015)
    for i in range(25):
        t_off = random.uniform(2, duration - 3)
        freq = midi_freq(note('A', 5) + random.choice([0, 7, 12, 16, 19, 24]))
        bubble = synth_note(freq, random.uniform(0.3, 0.8), sine, 0.02, a=0.05, d=0.1, s=0.3, r=0.3, detune=0.005)
        # Pitch sweep upward
        bubble_offsets.append(t_off); bubble_signals.append(bubble)
    
    left, right = make_stereo_track(duration + 6)
    left, right = mix_in((left, right), water_noise, 0, 0.7, 0)
    left, right = mix_in((left, right), deep_drone, 0, 0.7, 0)
    left, right = mix_in((left, right), mid_drone, 0, 0.5, 0.15)
    left, right = mix_in((left, right), high_drone, 0, 0.3, -0.2)
    for off, sig in zip(bubble_offsets, bubble_signals):
        left, right = mix_in((left, right), sig, off, 0.4, random.uniform(-0.3, 0.3))
    
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]; right = right[:target_samples]
    env = fade_in_out(duration, 3.0, 4.0)
    if len(env) != len(left):
        env = np.ones(len(left))
        env[:int(3.0*SAMPLE_RATE)] = np.linspace(0,1,int(3.0*SAMPLE_RATE))
        env[-int(4.0*SAMPLE_RATE):] = np.linspace(1,0,int(4.0*SAMPLE_RATE))
    left = left * env; right = right * env
    left, right = normalize(left, right, 0.85)
    write_wav(os.path.join(MUSIC_DIR, "underwater_ambient.wav"), left, right)
    print("  ✓ underwater_ambient.wav")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SFX GENERATORS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def generate_crystal_chime(index):
    """Crystal chime sound - high, resonant, bell-like"""
    random.seed(2000 + index)
    base_freq = midi_freq(note('C', 6) + index * 3 + random.choice([0, 2, 4, 5, 7]))
    dur = 1.5
    t = _t(dur)
    
    # Fundamental + harmonics for bell/crystal quality
    sig = sine(base_freq, dur) * 0.3
    sig += sine(base_freq * 2.0, dur) * 0.15
    sig += sine(base_freq * 3.0, dur) * 0.08
    sig += sine(base_freq * 4.2, dur) * 0.04  # Slightly inharmonic
    
    # Decay envelope
    env = np.exp(-3.0 * t) * adsr(0.001, 0.05, 0.6, 0.5, dur)
    sig *= env
    sig *= 0.5
    
    # Add reverb tail
    sig = apply_reverb(sig, delay_ms=30, decay=0.2, repeats=3)
    
    left = sig; right = sig
    n = min(len(left), len(right))
    left = np.clip(left[:n], -1, 1); right = np.clip(right[:n], -1, 1)
    write_wav(os.path.join(SFX_DIR, f"crystal_chime_{index:02d}.wav"), left, right)

def generate_powerup_activate(index):
    """Power-up activation - rising, energetic"""
    random.seed(2010 + index)
    dur = 1.2
    t = _t(dur)
    
    base_freq = 300 + index * 80
    # Rising pitch
    freq = base_freq * (1 + 2 * t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    sig = np.sin(phase) * 0.3
    sig += np.sin(phase * 2) * 0.1
    
    # Envelope
    env = adsr(0.01, 0.1, 0.5, 0.3, dur)
    sig *= env[:len(sig)] if len(env) >= len(sig) else np.ones(len(sig))
    sig = sig[:len(env)] if len(sig) > len(env) else sig
    n = min(len(sig), len(env))
    sig = sig[:n] * env[:n]
    
    # Add sparkle
    sparkle = noise(dur) * 0.05 * np.exp(-5 * t)
    sparkle = sparkle[:n]
    sig = sig + sparkle
    
    sig *= 0.6
    left = sig; right = sig
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, f"powerup_activate_{index:02d}.wav"), left, right)

def generate_transition_sweep(index):
    """Transition sweep - whooshing sweep sound"""
    random.seed(2020 + index)
    dur = 0.8 + index * 0.2
    t = _t(dur)
    
    # Filtered noise sweep
    nz = np.random.randn(int(SAMPLE_RATE * dur)) * 0.4
    # Sweep from low to high (or reverse depending on index)
    if index % 2 == 0:
        mod = np.linspace(0.1, 1.0, len(nz))
    else:
        mod = np.linspace(1.0, 0.1, len(nz))
    
    # Amplitude envelope
    env = np.sin(np.pi * np.linspace(0, 1, len(nz)))
    sig = nz * env * 0.3
    
    # Add tonal sweep
    if index % 2 == 0:
        freq = 200 + 2000 * np.linspace(0, 1, len(t))
    else:
        freq = 2000 - 1800 * np.linspace(0, 1, len(t))
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    tone = np.sin(phase) * 0.15 * env
    sig = sig + tone
    
    sig *= 0.5
    n = len(sig)
    left = sig; right = sig
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, f"transition_sweep_{index:02d}.wav"), left, right)

def generate_ui_negative(index):
    """Error/negative UI sound - buzzer-like, descending"""
    random.seed(2030 + index)
    dur = 0.4 + index * 0.1
    t = _t(dur)
    
    # Descending tone
    base_freq = 400 - index * 50
    freq = base_freq * np.exp(-2 * t)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    sig = np.sin(phase) * 0.3
    sig += square(base_freq * 0.5, dur) * 0.1  # Dissonant addition
    
    # Sharp attack, quick decay
    env = adsr(0.005, 0.05, 0.3, 0.15, dur)
    n = min(len(sig), len(env))
    sig = sig[:n] * env[:n]
    
    sig *= 0.5
    left = sig; right = sig
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, f"ui_negative_{index:02d}.wav"), left, right)

def generate_crowd_cheer():
    """Crowd cheering - layered noise with rhythmic patterns"""
    dur = 3.0
    t = _t(dur)
    n = int(SAMPLE_RATE * dur)
    
    # Multiple noise layers for crowd texture
    cheer = np.random.randn(n) * 0.15
    # Rhythmic clapping embedded
    clap_pattern = np.zeros(n)
    for i in range(12):
        pos = int(i * SAMPLE_RATE * 0.25 + random.uniform(0, 0.05) * SAMPLE_RATE)
        if pos < n:
            length = min(int(0.05 * SAMPLE_RATE), n - pos)
            clap_pattern[pos:pos+length] += np.exp(-40 * np.linspace(0, 0.05, length)) * 0.3
    
    sig = cheer + clap_pattern
    # Envelope
    env = adsr(0.1, 0.2, 0.7, 0.5, dur)
    sig *= env[:n]
    
    sig *= 0.6
    left = sig; right = sig
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, "crowd_cheer.wav"), left, right)

def generate_thunder_crack():
    """Thunder crack - sharp attack then rolling rumble"""
    dur = 4.0
    t = _t(dur)
    n = int(SAMPLE_RATE * dur)
    
    # Initial crack
    crack = np.random.randn(n) * 0.5
    # Sharp attack then decay
    crack_env = np.exp(-3 * t)
    # Add initial transient
    crack[:min(int(0.01 * SAMPLE_RATE), n)] *= 2.0
    crack *= crack_env
    
    # Low rumble
    rumble = sine(40, dur) * 0.2 * np.exp(-1.5 * t)
    rumble += sine(60, dur) * 0.15 * np.exp(-1.0 * t)
    rumble += sine(30, dur) * 0.1 * np.exp(-0.8 * t)
    
    sig = crack + rumble
    sig *= 0.6
    
    left = sig; right = sig
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, "thunder_crack.wav"), left, right)

def generate_wind_gust():
    """Wind gust sound - building then fading"""
    dur = 2.5
    t = _t(dur)
    n = int(SAMPLE_RATE * dur)
    
    # Noise with envelope
    gust = np.random.randn(n) * 0.2
    # Build and fade envelope
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7
    gust *= env
    
    # Add howling tone
    freq = 300 + 200 * np.sin(2 * np.pi * 0.5 * t)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    howl = np.sin(phase) * 0.05 * env
    gust += howl
    
    gust *= 0.5
    left = gust; right = gust
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, "wind_gust.wav"), left, right)

def generate_water_splash():
    """Water splash - liquid impact"""
    dur = 1.5
    t = _t(dur)
    n = int(SAMPLE_RATE * dur)
    
    # Noise burst
    splash = np.random.randn(n) * 0.3
    # Sharp attack, quick decay
    env = np.exp(-5 * t)
    # Add some low-frequency content for "depth"
    splash += sine(100, dur) * 0.1 * np.exp(-3 * t)
    splash += sine(150, dur) * 0.08 * np.exp(-4 * t)
    splash *= env
    
    # Dripping tails
    for i in range(3):
        drip_time = 0.3 + i * 0.3 + random.uniform(0, 0.1)
        drip_pos = int(drip_time * SAMPLE_RATE)
        if drip_pos < n:
            freq = 800 + random.uniform(-200, 200)
            drip_dur = 0.1
            drip_n = min(int(SAMPLE_RATE * drip_dur), n - drip_pos)
            drip_t = np.linspace(0, drip_dur, drip_n, endpoint=False)
            drip = sine(freq, drip_dur)[:drip_n] * 0.1 * np.exp(-20 * drip_t)
            splash[drip_pos:drip_pos+drip_n] += drip
    
    splash *= 0.5
    left = splash; right = splash
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, "water_splash.wav"), left, right)

def generate_fire_crackle():
    """Fire crackling - popping, hissing"""
    dur = 2.0
    t = _t(dur)
    n = int(SAMPLE_RATE * dur)
    
    # Base hiss
    hiss = np.random.randn(n) * 0.08
    
    # Random crackle pops
    crackle = np.zeros(n)
    for i in range(30):
        pos = random.randint(0, n - 1)
        pop_dur = random.randint(20, 200)
        end = min(pos + pop_dur, n)
        pop_t = np.linspace(0, pop_dur / SAMPLE_RATE, end - pos)
        crackle[pos:end] += np.random.randn(end - pos) * 0.2 * np.exp(-30 * pop_t)
    
    sig = hiss + crackle
    sig *= 0.5
    
    left = sig; right = sig
    left = np.clip(left, -1, 1); right = np.clip(right, -1, 1)
    write_wav(os.path.join(SFX_DIR, "fire_crackle.wav"), left, right)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MAIN
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def main():
    print("=" * 60)
    print("GEMSTORM Extra Audio Generator")
    print("=" * 60)
    
    # Generate music tracks
    print("\n🎵 Generating music tracks...")
    compose_ambient_space()
    compose_ambient_rain()
    compose_ambient_fire()
    compose_ambient_crystal()
    compose_tutorial_theme()
    compose_daily_challenge()
    compose_puzzle_solve()
    compose_time_pressure()
    compose_mysterious()
    compose_celebration()
    compose_credits_theme()
    compose_secret_level()
    compose_bonus_round()
    compose_wind_ambient()
    compose_underwater_ambient()
    
    # Generate SFX
    print("\n🔊 Generating SFX...")
    for i in range(1, 11):
        generate_crystal_chime(i)
        print(f"  ✓ crystal_chime_{i:02d}.wav")
    
    for i in range(1, 6):
        generate_powerup_activate(i)
        print(f"  ✓ powerup_activate_{i:02d}.wav")
    
    for i in range(1, 6):
        generate_transition_sweep(i)
        print(f"  ✓ transition_sweep_{i:02d}.wav")
    
    for i in range(1, 4):
        generate_ui_negative(i)
        print(f"  ✓ ui_negative_{i:02d}.wav")
    
    generate_crowd_cheer()
    print("  ✓ crowd_cheer.wav")
    generate_thunder_crack()
    print("  ✓ thunder_crack.wav")
    generate_wind_gust()
    print("  ✓ wind_gust.wav")
    generate_water_splash()
    print("  ✓ water_splash.wav")
    generate_fire_crackle()
    print("  ✓ fire_crackle.wav")
    
    # Report sizes
    print("\n📊 Size Report:")
    music_size = sum(os.path.getsize(os.path.join(MUSIC_DIR, f)) for f in os.listdir(MUSIC_DIR) if f.endswith('.wav'))
    sfx_size = sum(os.path.getsize(os.path.join(SFX_DIR, f)) for f in os.listdir(SFX_DIR) if f.endswith('.wav'))
    print(f"  Music directory: {music_size / 1024 / 1024:.1f} MB ({len([f for f in os.listdir(MUSIC_DIR) if f.endswith('.wav')])} files)")
    print(f"  SFX directory: {sfx_size / 1024 / 1024:.1f} MB ({len([f for f in os.listdir(SFX_DIR) if f.endswith('.wav')])} files)")
    print(f"  Total audio: {(music_size + sfx_size) / 1024 / 1024:.1f} MB")
    print("\n✅ Done!")

if __name__ == "__main__":
    main()
