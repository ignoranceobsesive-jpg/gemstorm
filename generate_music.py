#!/usr/bin/env python3
"""
GEMSTORM Background Music Generator
Generates 12 WAV tracks for the GEMSTORM cyberpunk match-3 game.
Uses numpy for efficient signal processing.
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
OUTPUT_DIR = "/home/z/my-project/public/audio/music"

# MIDI note to frequency
def midi_freq(midi_note):
    return 440.0 * (2.0 ** ((midi_note - 69) / 12.0))

# Note name -> MIDI number
NOTE_MAP = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11}
def note(name, octave):
    return (octave + 1) * 12 + NOTE_MAP[name]

# ─── Scale Definitions ──────────────────────────────────────────────────────
SCALES = {
    'major':       [0,2,4,5,7,9,11],
    'minor':       [0,2,3,5,7,8,10],
    'harm_minor':  [0,2,3,5,7,8,11],
    'dorian':      [0,2,3,5,7,9,10],
    'mixolydian':  [0,2,4,5,7,9,10],
    'pent_major':  [0,2,4,7,9],
    'pent_minor':  [0,3,5,7,10],
    'blues':       [0,3,5,6,7,10],
}

def scale_notes(root_midi, scale_name, octaves=2):
    """Get list of MIDI notes in scale spanning octaves"""
    s = SCALES[scale_name]
    notes = []
    for oct_shift in range(octaves):
        for interval in s:
            notes.append(root_midi + oct_shift * 12 + interval)
    return notes

# ─── Waveform Generators ────────────────────────────────────────────────────
def _t(duration):
    """Time array for duration in seconds"""
    return np.linspace(0, duration, int(SAMPLE_RATE * duration), endpoint=False)

def sine(freq, duration):
    return np.sin(2 * np.pi * freq * _t(duration))

def square(freq, duration):
    return np.sign(np.sin(2 * np.pi * freq * _t(duration))) * 0.6  # attenuate

def sawtooth(freq, duration):
    t = _t(duration)
    return (2.0 * (freq * t - np.floor(freq * t + 0.5))) * 0.5  # attenuate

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

def fade_in(duration, attack=0.5):
    n = int(SAMPLE_RATE * duration)
    na = min(int(attack * SAMPLE_RATE), n)
    env = np.ones(n)
    if na > 0:
        env[:na] = np.linspace(0, 1, na)
    return env

def fade_out(duration, release=0.5):
    n = int(SAMPLE_RATE * duration)
    nr = min(int(release * SAMPLE_RATE), n)
    env = np.ones(n)
    if nr > 0:
        env[-nr:] = np.linspace(1, 0, nr)
    return env

def fade_in_out(duration, attack=1.0, release=1.0):
    return fade_in(duration, attack) * fade_out(duration, release)

# ─── Instrument Sounds ───────────────────────────────────────────────────────
def synth_note(freq, duration, waveform=sine, vol=0.4,
               a=0.01, d=0.08, s=0.65, r=0.15, detune=0.0):
    """Single synth note with ADSR and optional detune for thickness"""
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
    """Chord with slight detune for richness"""
    sig = np.zeros(int(SAMPLE_RATE * duration))
    for f in freqs:
        sig += synth_note(f, duration, waveform, vol, a, d, s, r, detune)
    return sig

def pad_chord(freqs, duration, vol=0.2, detune=0.005):
    """Soft pad sound with slow attack"""
    return synth_chord(freqs, duration, sine, vol, a=0.3, d=0.2, s=0.5, r=0.4, detune=detune)

def lead_note(freq, duration, vol=0.35):
    """Lead synth with slight square+sine blend"""
    sig = synth_note(freq, duration, sine, vol*0.6, a=0.005, d=0.05, s=0.7, r=0.1)
    sig += synth_note(freq, duration, square, vol*0.2, a=0.005, d=0.05, s=0.5, r=0.1)
    return sig

def bass_note(freq, duration, vol=0.4):
    """Bass synth - sine with slight sawtooth"""
    sig = synth_note(freq, duration, sine, vol*0.7, a=0.005, d=0.1, s=0.6, r=0.08)
    sig += synth_note(freq, duration, sawtooth, vol*0.15, a=0.005, d=0.05, s=0.4, r=0.08)
    return sig

def pluck_note(freq, duration, vol=0.3):
    """Plucky synth with fast decay"""
    return synth_note(freq, duration, triangle, vol, a=0.002, d=0.1, s=0.2, r=0.15, detune=0.002)

def arp_note(freq, duration, vol=0.25):
    """Arpeggio note"""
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
    noise = np.random.randn(n) * 0.5
    env = np.exp(-18 * t)
    return (tone + noise) * env * vol

def hihat_hit(vol=0.2, dur=0.06):
    n = int(SAMPLE_RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.randn(n)
    env = np.exp(-50 * t)
    return noise * env * vol

def clap_hit(vol=0.35):
    dur = 0.12
    n = int(SAMPLE_RATE * dur)
    t = _t(dur)
    sig = np.random.randn(n) * 0.5
    # Double-hit effect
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
    # Trim to reasonable length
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

def stereo_widen(signal, width=0.3):
    """Create stereo from mono with slight delay/detune"""
    left = signal
    right = np.roll(signal, int(SAMPLE_RATE * 0.0005 * width * 100)) * (1 - width * 0.3)
    return left, right

# ─── Mixing Helpers ──────────────────────────────────────────────────────────
def make_stereo_track(duration):
    """Create empty stereo track"""
    n = int(SAMPLE_RATE * duration)
    return np.zeros(n), np.zeros(n)

def mix_in(stereo_track, mono_signal, position_sec, vol=1.0, pan=0.0):
    """Mix mono signal into stereo track at position with volume and pan (-1 to 1)"""
    left, right = stereo_track
    pos = int(position_sec * SAMPLE_RATE)
    n = len(mono_signal)
    # Extend if needed
    needed = pos + n
    if needed > len(left):
        ext = needed - len(left)
        left = np.concatenate([left, np.zeros(ext)])
        right = np.concatenate([right, np.zeros(ext)])
    # Pan: -1=left, 0=center, 1=right
    left_gain = vol * max(0, 1 - max(0, pan))
    right_gain = vol * max(0, 1 - max(0, -pan))
    left[pos:pos+n] += mono_signal * left_gain
    right[pos:pos+n] += mono_signal * right_gain
    return left, right

def mix_in_stereo(stereo_track, sig_left, sig_right, position_sec, vol=1.0):
    """Mix stereo signal into stereo track"""
    left, right = stereo_track
    pos = int(position_sec * SAMPLE_RATE)
    n = min(len(sig_left), len(sig_right))
    needed = pos + n
    if needed > len(left):
        ext = needed - len(left)
        left = np.concatenate([left, np.zeros(ext)])
        right = np.concatenate([right, np.zeros(ext)])
    left[pos:pos+n] += sig_left[:n] * vol
    right[pos:pos+n] += sig_right[:n] * vol
    return left, right

def normalize(left, right, target_peak=0.9):
    """Normalize stereo signal"""
    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 0.001)
    gain = target_peak / peak
    return left * gain, right * gain

# ─── Chord/Scale Helpers ────────────────────────────────────────────────────
def build_chord(root_midi, chord_type='major', inversion=0):
    """Build chord frequencies from root MIDI note"""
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
    notes = [root_midi + i for i in intervals[chord_type]]
    # Apply inversion
    for _ in range(inversion):
        notes[0] += 12
        notes.sort()
    return [midi_freq(n) for n in notes]

def chord_from_degree(root_midi, scale_name, degree, octave_shift=0, chord_type_override=None):
    """Build chord from scale degree (1-indexed)"""
    s = SCALES[scale_name]
    degree -= 1  # 0-indexed
    chord_root = root_midi + s[degree % len(s)] + (degree // len(s)) * 12 + octave_shift * 12
    # Determine chord quality from scale
    if chord_type_override:
        return build_chord(chord_root, chord_type_override)
    # Auto-detect from scale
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
    """Generate a melody line as (offsets, signals)"""
    notes = scale_notes(root_midi + octave * 12, scale_name, 2)
    signals = []
    offsets = []
    random.seed(hash((root_midi, scale_name, octave, num_notes)))
    
    if rhythm_pattern is None:
        # Default: mix of quarter and eighth notes
        rhythm = [1.0, 0.5, 0.5, 1.0, 1.0, 0.5, 0.5, 1.0]
    else:
        rhythm = rhythm_pattern
    
    t = 0
    prev_idx = len(notes) // 2
    for i in range(num_notes):
        # Melodic movement: stepwise with occasional jumps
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
    """Generate bass line following chord degrees"""
    s = SCALES[scale_name]
    signals = []
    offsets = []
    t = 0
    beats_per_bar = 4
    
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)] - 1
        bass_root = root_midi + s[deg % len(s)] + (deg // len(s)) * 12
        
        if pattern == 'root':
            # Simple root note on beat 1
            sig = bass_note(midi_freq(bass_root), beat_dur * 3.5, vol=0.35)
            signals.append(sig)
            offsets.append(t)
            t += beat_dur * 4
        elif pattern == 'eighth':
            # Eighth note pattern
            for beat in range(8):
                if beat % 2 == 0:
                    freq = midi_freq(bass_root)
                else:
                    # Fifth or octave
                    freq = midi_freq(bass_root + 7) if random.random() > 0.5 else midi_freq(bass_root + 12)
                sig = bass_note(freq, beat_dur * 0.45, vol=0.3)
                signals.append(sig)
                offsets.append(t)
                t += beat_dur * 0.5
        elif pattern == 'walking':
            # Walking bass
            for beat in range(4):
                if beat == 0:
                    freq = midi_freq(bass_root)
                elif beat == 3:
                    # Leading tone to next chord
                    next_deg = chord_degrees[(bar + 1) % len(chord_degrees)] - 1
                    next_root = root_midi + s[next_deg % len(s)]
                    freq = midi_freq(next_root - 1)
                else:
                    # Scale step
                    step = s[beat % len(s)]
                    freq = midi_freq(bass_root + step)
                sig = bass_note(freq, beat_dur * 0.9, vol=0.3)
                signals.append(sig)
                offsets.append(t)
                t += beat_dur
    
    return offsets, signals

def generate_drums(num_bars, beat_dur, pattern='basic', swing=0.0):
    """Generate drum pattern for given bars"""
    kicks = []
    snares = []
    hihats = []
    k_offsets = []
    s_offsets = []
    h_offsets = []
    
    t = 0
    for bar in range(num_bars):
        if pattern == 'basic':
            # Kick on 1, 3; Snare on 2, 4; Hi-hat on 8ths
            for beat in range(8):
                is_down = beat % 2 == 0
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
            # Four-on-floor kick, snare on 2&4, 16th hi-hat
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
            # Broken beat pattern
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
            # Sparse chill pattern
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
            # Double-time intense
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
            # Half-time feel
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
    """Generate arpeggiated pattern"""
    s = SCALES[scale_name]
    signals = []
    offsets = []
    t = 0
    
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)] - 1
        chord_root = root_midi + s[deg % len(s)] + (deg // len(s)) * 12
        
        # Build chord notes for arp
        if pattern == 'up':
            arp_notes = [0, 2, 4, 7, 12]  # root, 3rd, 5th, octave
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
    """Write stereo 16-bit WAV file"""
    # Ensure same length
    n = min(len(left), len(right))
    left = left[:n]
    right = right[:n]
    # Clip
    left = np.clip(left, -1.0, 1.0)
    right = np.clip(right, -1.0, 1.0)
    # Convert to 16-bit integers
    data = np.column_stack([(left * 32767).astype(np.int16), (right * 32767).astype(np.int16)])
    with wave.open(filename, 'w') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SAMPLE_RATE)
        f.writeframes(data.tobytes())

# ─── Track Assembly Helper ───────────────────────────────────────────────────
def assemble_track(duration, elements, master_fx=None):
    """Assemble a full track from elements list.
    elements: list of (offsets, signals, volume, pan)
    """
    # Allow extra time for reverb/delay tails
    total_dur = duration + 3.0
    left, right = make_stereo_track(total_dur)
    
    for offsets, signals, vol, pan in elements:
        for off, sig in zip(offsets, signals):
            left, right = mix_in((left, right), sig, off, vol, pan)
    
    # Trim to actual duration
    target_samples = int(SAMPLE_RATE * duration)
    left = left[:target_samples]
    right = right[:target_samples]
    
    # Apply fade in/out using actual length
    actual_len = len(left)
    attack_t = min(1.5, duration * 0.1)
    release_t = min(2.0, duration * 0.15)
    env = fade_in_out(duration, attack=attack_t, release=release_t)
    # Ensure env matches actual length
    if len(env) != actual_len:
        env = np.ones(actual_len)
        na = min(int(attack_t * SAMPLE_RATE), actual_len)
        nr = min(int(release_t * SAMPLE_RATE), actual_len)
        if na > 0:
            env[:na] = np.linspace(0, 1, na)
        if nr > 0:
            env[-nr:] = np.linspace(1, 0, nr)
    left = left * env
    right = right * env
    
    # Normalize
    left, right = normalize(left, right, target_peak=0.85)
    
    return left, right

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TRACK COMPOSITIONS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def compose_main_menu():
    """Upbeat, catchy, electronic main menu theme - C major, 128 BPM"""
    print("  Composing main_menu...")
    bpm = 128
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('C', 4)
    scale = 'major'
    
    # Chord progression: C - G - Am - F (I-V-vi-IV)
    chord_degrees = [1, 5, 6, 4]
    
    # Pads
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1)
        sig = pad_chord(freqs, beat * 3.8, vol=0.18)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Melody
    random.seed(42)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('C', 5), 'pent_major', 0, 64, beat,
        rhythm_pattern=[1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5],
        waveform_func=lead_note, vol=0.25
    )
    
    # Arp
    arp_offsets, arp_signals = generate_arp(
        root, scale, chord_degrees, num_bars, beat, 'updown', arp_note, vol=0.12
    )
    
    # Bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    # Drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'electronic')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.9, 0),
        (mel_offsets, mel_signals, 0.7, 0.1),
        (arp_offsets, arp_signals, 0.6, -0.2),
        (bass_offsets, bass_signals, 0.7, 0),
        (kicks[0], kicks[1], 0.6, 0),
        (snares[0], snares[1], 0.5, 0.1),
        (hihats[0], hihats[1], 0.4, 0.15),
    ])
    
    # Add some delay to melody
    for off, sig in zip(mel_offsets, mel_signals):
        delayed = apply_delay(sig * 0.3, delay_ms=int(beat*1000*0.75), decay=0.3, repeats=2)
        left, right = mix_in((left, right), delayed, off, 0.2, -0.15)
    
    write_wav(os.path.join(OUTPUT_DIR, "main_menu.wav"), left, right)
    print("  ✓ main_menu.wav")

def compose_level_select():
    """Dreamy, ambient level select - Eb major, 88 BPM"""
    print("  Composing level_select...")
    bpm = 88
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('Eb', 4)
    scale = 'major'
    
    chord_degrees = [1, 3, 6, 5]  # Eb - Gm - Cm - Bb
    
    # Slow evolving pads
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1, chord_type_override='maj7' if deg==1 else 'min7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.2)
        # Apply reverb
        sig = apply_reverb(sig, delay_ms=60, decay=0.3, repeats=5)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Slow arpeggio
    arp_offsets, arp_signals = generate_arp(
        root, scale, chord_degrees, num_bars, beat, 'up', 
        lambda f, d, **kw: synth_note(f, d, sine, 0.12, a=0.05, d=0.1, s=0.4, r=0.2, detune=0.003),
        vol=0.15
    )
    
    # Sparse melody
    random.seed(101)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('Eb', 5), 'pent_major', 0, 24, beat * 2,
        rhythm_pattern=[2, 1, 2, 0.5, 0.5, 2, 1, 1],
        waveform_func=lambda f, d, **kw: synth_note(f, d, sine, 0.18, a=0.15, d=0.2, s=0.5, r=0.3, detune=0.005),
        vol=0.2
    )
    
    # Gentle bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.8, 0),
        (arp_offsets, arp_signals, 0.5, 0.15),
        (mel_offsets, mel_signals, 0.55, -0.1),
        (bass_offsets, bass_signals, 0.5, 0),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "level_select.wav"), left, right)
    print("  ✓ level_select.wav")

def compose_game_play_01():
    """Energetic match-3 gameplay - F major, 140 BPM"""
    print("  Composing game_play_01...")
    bpm = 140
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('F', 4)
    scale = 'mixolydian'
    
    chord_degrees = [1, 5, 6, 4]  # F - C - Dm - Bb
    
    # Power chords/pads
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1)
        sig = synth_chord(freqs, beat * 3.5, square, vol=0.1, a=0.02, d=0.1, s=0.3, r=0.1)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Energetic melody
    random.seed(202)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('F', 5), 'pent_major', 0, 80, beat,
        rhythm_pattern=[0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 1],
        waveform_func=lead_note, vol=0.22
    )
    
    # Fast arp
    arp_offsets, arp_signals = generate_arp(
        root, scale, chord_degrees, num_bars * 2, beat * 0.5, 'up',
        arp_note, vol=0.1
    )
    
    # Driving bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    # Drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'electronic')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.65, 0.1),
        (arp_offsets, arp_signals, 0.5, -0.2),
        (bass_offsets, bass_signals, 0.65, 0),
        (kicks[0], kicks[1], 0.55, 0),
        (snares[0], snares[1], 0.45, 0.1),
        (hihats[0], hihats[1], 0.35, 0.15),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "game_play_01.wav"), left, right)
    print("  ✓ game_play_01.wav")

def compose_game_play_02():
    """Darker gameplay - A minor, 135 BPM"""
    print("  Composing game_play_02...")
    bpm = 135
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('A', 3)
    scale = 'minor'
    
    chord_degrees = [1, 4, 6, 5]  # Am - Dm - F - E
    
    # Dark pads
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0, chord_type_override='min7')
        sig = pad_chord(freqs, beat * 3.8, vol=0.2)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Dark melody using minor pentatonic
    random.seed(303)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('A', 4), 'pent_minor', 0, 72, beat,
        rhythm_pattern=[1, 0.5, 0.5, 1, 0.5, 1, 0.5, 0.5],
        waveform_func=lambda f, d, **kw: synth_note(f, d, sawtooth, 0.2, a=0.01, d=0.05, s=0.6, r=0.1, detune=0.003),
        vol=0.22
    )
    
    # Ominous arp
    arp_offsets, arp_signals = generate_arp(
        root + 12, scale, chord_degrees, num_bars, beat * 0.5, 'down',
        lambda f, d, **kw: synth_note(f, d, triangle, 0.1, a=0.01, d=0.08, s=0.3, r=0.1),
        vol=0.12
    )
    
    # Bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'walking'
    )
    
    # Drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'breakbeat')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.75, 0),
        (mel_offsets, mel_signals, 0.6, 0.1),
        (arp_offsets, arp_signals, 0.45, -0.15),
        (bass_offsets, bass_signals, 0.65, 0),
        (kicks[0], kicks[1], 0.55, 0),
        (snares[0], snares[1], 0.45, 0.08),
        (hihats[0], hihats[1], 0.3, 0.12),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "game_play_02.wav"), left, right)
    print("  ✓ game_play_02.wav")

def compose_game_play_03():
    """Chill lo-fi gameplay - D major, 85 BPM"""
    print("  Composing game_play_03...")
    bpm = 85
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('D', 4)
    scale = 'dorian'
    
    chord_degrees = [1, 6, 2, 5]  # Dm7 - Bb - Em - A (dorian flavor)
    
    # Warm pad
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1, chord_type_override='min7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.18)
        sig = apply_reverb(sig, delay_ms=55, decay=0.2, repeats=4)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Laid-back melody
    random.seed(404)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('D', 5), 'pent_minor', 0, 40, beat,
        rhythm_pattern=[1, 1, 0.5, 0.5, 2, 1, 1, 0.5],
        waveform_func=lambda f, d, **kw: synth_note(f, d, triangle, 0.15, a=0.02, d=0.15, s=0.5, r=0.2, detune=0.004),
        vol=0.2
    )
    
    # Gentle plucks
    random.seed(405)
    pluck_offsets, pluck_signals = generate_melody_from_scale(
        note('D', 5), 'pent_minor', 0, 32, beat * 2,
        rhythm_pattern=[2, 2, 2, 2],
        waveform_func=pluck_note, vol=0.12
    )
    
    # Chill bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    # Chill drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'chill')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.55, 0.12),
        (pluck_offsets, pluck_signals, 0.45, -0.15),
        (bass_offsets, bass_signals, 0.55, 0),
        (kicks[0], kicks[1], 0.45, 0),
        (snares[0], snares[1], 0.35, 0.08),
        (hihats[0], hihats[1], 0.25, 0.12),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "game_play_03.wav"), left, right)
    print("  ✓ game_play_03.wav")

def compose_game_play_04():
    """Intense fast-paced - E minor, 160 BPM"""
    print("  Composing game_play_04...")
    bpm = 160
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('E', 3)
    scale = 'harm_minor'
    
    chord_degrees = [1, 6, 3, 7]  # Em - C - G - F#dim -> simplified
    
    # Aggressive pads
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0)
        sig = synth_chord(freqs, beat * 3.5, sawtooth, vol=0.08, a=0.01, d=0.05, s=0.25, r=0.05, detune=0.005)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Fast intense melody
    random.seed(505)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('E', 5), 'pent_minor', 0, 96, beat * 0.5,
        rhythm_pattern=[0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        waveform_func=lambda f, d, **kw: synth_note(f, d, square, 0.15, a=0.003, d=0.03, s=0.6, r=0.05),
        vol=0.2
    )
    
    # Rapid arp
    arp_offsets, arp_signals = generate_arp(
        root + 24, scale, chord_degrees, num_bars * 2, beat * 0.5, 'up',
        lambda f, d, **kw: synth_note(f, d, sawtooth, 0.06, a=0.003, d=0.03, s=0.3, r=0.05, detune=0.002),
        vol=0.08
    )
    
    # Driving bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    # Intense drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'intense')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.65, 0),
        (mel_offsets, mel_signals, 0.6, 0.1),
        (arp_offsets, arp_signals, 0.4, -0.2),
        (bass_offsets, bass_signals, 0.6, 0),
        (kicks[0], kicks[1], 0.5, 0),
        (snares[0], snares[1], 0.45, 0.1),
        (hihats[0], hihats[1], 0.3, 0.12),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "game_play_04.wav"), left, right)
    print("  ✓ game_play_04.wav")

def compose_level_complete():
    """Triumphant victory fanfare - C major, 120 BPM"""
    print("  Composing level_complete...")
    bpm = 120
    beat = 60.0 / bpm
    duration = 30
    root = note('C', 4)
    
    # Build-up then fanfare
    # Part 1: Rising anticipation (0-10s)
    # Part 2: Fanfare (10-25s)
    # Part 3: Final chord (25-30s)
    
    # Rising anticipation
    rise_offsets = []
    rise_signals = []
    t = 0
    for i in range(8):
        midi = note('C', 4) + i * 2
        sig = synth_chord([midi_freq(midi), midi_freq(midi+4), midi_freq(midi+7)],
                         beat * 0.9, triangle, vol=0.15, a=0.01, d=0.05, s=0.6, r=0.1)
        rise_offsets.append(t)
        rise_signals.append(sig)
        t += beat
    
    # Fanfare melody - C E G C5 arpeggio up then fanfare
    fanfare_notes = [
        (note('C', 5), 1), (note('E', 5), 0.5), (note('G', 5), 0.5),
        (note('C', 6), 2), (note('G', 5), 0.5), (note('E', 5), 0.5),
        (note('C', 5), 1), (note('D', 5), 0.5), (note('E', 5), 0.5),
        (note('G', 5), 2), (note('E', 5), 1), (note('C', 5), 1),
    ]
    fanfare_offsets = []
    fanfare_signals = []
    t = 10
    for midi, dur_beats in fanfare_notes:
        sig = lead_note(midi_freq(midi), dur_beats * beat * 0.9, vol=0.3)
        fanfare_offsets.append(t)
        fanfare_signals.append(sig)
        t += dur_beats * beat
    
    # Fanfare chords
    fanfare_chord_offsets = []
    fanfare_chord_signals = []
    t = 10
    fanfare_chord_prog = [
        build_chord(note('C', 4), 'major'),
        build_chord(note('F', 4), 'major'),
        build_chord(note('G', 4), 'major'),
        build_chord(note('C', 4), 'major'),
        build_chord(note('A', 3), 'minor'),
        build_chord(note('F', 4), 'major'),
        build_chord(note('G', 4), 'major'),
        build_chord(note('C', 4), 'major'),
    ]
    for i, freqs in enumerate(fanfare_chord_prog):
        sig = synth_chord(freqs, beat * 3.5, sine, vol=0.12, a=0.02, d=0.1, s=0.5, r=0.2, detune=0.003)
        fanfare_chord_offsets.append(t)
        fanfare_chord_signals.append(sig)
        t += beat * 4
    
    # Final sustained chord
    final_chord = synth_chord(build_chord(note('C', 4), 'maj7'), 5.0, sine, vol=0.2, a=0.2, d=0.3, s=0.6, r=1.5, detune=0.004)
    final_offset = 25
    
    # Victory drums
    kick_os, kick_sigs = [0, beat*2, beat*8, beat*10, beat*16, beat*20, beat*24, beat*28], \
                         [kick_hit(0.5) for _ in range(8)]
    snare_os, snare_sigs = [beat*4, beat*12, beat*20, beat*28], \
                           [snare_hit(0.4) for _ in range(4)]
    
    left, right = make_stereo_track(duration + 3)
    
    for off, sig in zip(rise_offsets, rise_signals):
        left, right = mix_in((left, right), sig, off, 0.6, 0)
    for off, sig in zip(fanfare_offsets, fanfare_signals):
        left, right = mix_in((left, right), sig, off, 0.7, 0.1)
        delayed = apply_delay(sig * 0.3, delay_ms=int(beat*500), decay=0.3, repeats=2)
        left, right = mix_in((left, right), delayed, off, 0.25, -0.15)
    for off, sig in zip(fanfare_chord_offsets, fanfare_chord_signals):
        left, right = mix_in((left, right), sig, off, 0.7, 0)
    left, right = mix_in((left, right), final_chord, final_offset, 0.8, 0)
    for off, sig in zip(kick_os, kick_sigs):
        left, right = mix_in((left, right), sig, off, 0.5, 0)
    for off, sig in zip(snare_os, snare_sigs):
        left, right = mix_in((left, right), sig, off, 0.4, 0.1)
    
    # Trim to target duration
    target_n = int(SAMPLE_RATE * duration)
    left = left[:target_n]
    right = right[:target_n]
    
    # Apply fade in/out matching actual length
    attack_t = min(0.3, duration * 0.1)
    release_t = min(1.5, duration * 0.15)
    actual_n = len(left)
    env = np.ones(actual_n)
    na = min(int(attack_t * SAMPLE_RATE), actual_n)
    nr = min(int(release_t * SAMPLE_RATE), actual_n)
    if na > 0: env[:na] = np.linspace(0, 1, na)
    if nr > 0: env[-nr:] = np.linspace(1, 0, nr)
    left = left * env
    right = right * env
    left, right = normalize(left, right, 0.85)
    
    write_wav(os.path.join(OUTPUT_DIR, "level_complete.wav"), left, right)
    print("  ✓ level_complete.wav")

def compose_game_over():
    """Dramatic sad game over - D minor, 75 BPM"""
    print("  Composing game_over...")
    bpm = 75
    beat = 60.0 / bpm
    duration = 30
    num_bars = int(duration / (beat * 4))
    root = note('D', 3)
    scale = 'minor'
    
    # Descending sad progression: Dm - Bb - Gm - A
    chord_degrees = [1, 6, 4, 5]
    
    # Dark pad
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0, chord_type_override='min7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.22)
        sig = apply_reverb(sig, delay_ms=70, decay=0.3, repeats=5)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Sad descending melody
    sad_notes = [
        (note('D', 5), 2), (note('C', 5), 1), (note('Bb', 4), 1),
        (note('A', 4), 2), (note('G', 4), 1), (note('F', 4), 1),
        (note('E', 4), 2), (note('D', 4), 2),
        (note('F', 4), 1), (note('E', 4), 1), (note('D', 4), 4),
    ]
    mel_offsets = []
    mel_signals = []
    t = 2
    for midi, dur_beats in sad_notes:
        sig = synth_note(midi_freq(midi), dur_beats * beat * 0.9, sine, 0.2,
                        a=0.05, d=0.15, s=0.5, r=0.3, detune=0.004)
        mel_offsets.append(t)
        mel_signals.append(sig)
        t += dur_beats * beat
    
    # Slow bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    # Sparse dramatic hits
    hit_offsets = [0, beat*4, beat*8, beat*12]
    hit_signals = [kick_hit(0.3)] * 4
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.6, 0.1),
        (bass_offsets, bass_signals, 0.5, 0),
        (hit_offsets, hit_signals, 0.4, 0),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "game_over.wav"), left, right)
    print("  ✓ game_over.wav")

def compose_shop_theme():
    """Relaxing shop browsing - G major, 100 BPM, jazzy"""
    print("  Composing shop_theme...")
    bpm = 100
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('G', 4)
    scale = 'major'
    
    # Jazzy: Gmaj7 - Em7 - Am7 - D7
    chord_degrees = [1, 6, 2, 5]
    chord_types = ['maj7', 'min7', 'min7', 'dom7']
    
    # Warm jazzy pads
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        ct = chord_types[bar % len(chord_types)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-1, chord_type_override=ct)
        sig = pad_chord(freqs, beat * 3.8, vol=0.18)
        sig = apply_reverb(sig, delay_ms=45, decay=0.2, repeats=3)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Jazzy melody
    random.seed(606)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('G', 5), 'pent_major', 0, 48, beat,
        rhythm_pattern=[1, 0.5, 0.5, 1, 1, 2, 0.5, 0.5],
        waveform_func=lambda f, d, **kw: synth_note(f, d, sine, 0.15, a=0.02, d=0.12, s=0.5, r=0.15, detune=0.003),
        vol=0.2
    )
    
    # Walking bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'walking'
    )
    
    # Light drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'chill')
    
    # Chime accents
    chime_offsets = [i * beat * 8 for i in range(int(num_bars / 2))]
    chime_signals = [synth_note(midi_freq(note('G', 6)), 0.8, sine, 0.1,
                               a=0.01, d=0.1, s=0.3, r=0.5) for _ in chime_offsets]
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.75, 0),
        (mel_offsets, mel_signals, 0.55, 0.12),
        (bass_offsets, bass_signals, 0.55, 0),
        (kicks[0], kicks[1], 0.4, 0),
        (snares[0], snares[1], 0.3, 0.08),
        (hihats[0], hihats[1], 0.2, 0.1),
        (chime_offsets, chime_signals, 0.4, 0.15),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "shop_theme.wav"), left, right)
    print("  ✓ shop_theme.wav")

def compose_aquarium_theme():
    """Peaceful underwater ambient - F major, 72 BPM"""
    print("  Composing aquarium_theme...")
    bpm = 72
    beat = 60.0 / bpm
    duration = 60
    num_bars = int(duration / (beat * 4))
    root = note('F', 4)
    scale = 'major'
    
    # Flowing: F - Bb - Dm - C (I - IV - vi - V)
    chord_degrees = [1, 4, 6, 5]
    
    # Deep underwater pad
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=-2, chord_type_override='maj7')
        sig = pad_chord(freqs, beat * 7.5, vol=0.15)
        sig = apply_reverb(sig, delay_ms=80, decay=0.35, repeats=6)
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Upper pad layer
    upper_offsets = []
    upper_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0, chord_type_override='add9')
        sig = pad_chord(freqs, beat * 7.5, vol=0.08)
        sig = apply_reverb(sig, delay_ms=60, decay=0.3, repeats=4)
        upper_offsets.append(t)
        upper_signals.append(sig)
        t += beat * 4
    
    # Gentle bubble-like arpeggios
    arp_offsets, arp_signals = generate_arp(
        root + 12, scale, chord_degrees, num_bars, beat, 'up',
        lambda f, d, **kw: synth_note(f, d * 0.3, sine, 0.06, a=0.01, d=0.05, s=0.2, r=0.15),
        vol=0.08
    )
    
    # Sparse ethereal melody
    random.seed(707)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('F', 5), 'pent_major', 0, 16, beat * 4,
        rhythm_pattern=[4, 2, 2, 4, 4, 2, 2, 4],
        waveform_func=lambda f, d, **kw: synth_note(f, d, sine, 0.1, a=0.3, d=0.3, s=0.4, r=0.5, detune=0.006),
        vol=0.12
    )
    
    # Gentle bass
    bass_offsets, bass_signals = generate_bass_line(
        root - 12, scale, chord_degrees, num_bars, beat, 'root'
    )
    
    # Very sparse "water droplet" sounds
    droplet_offsets = sorted([random.uniform(0, duration) for _ in range(30)])
    random.seed(708)
    droplet_signals = [synth_note(midi_freq(note('F', 6) + random.randint(0, 12)), 0.3, sine, 0.06,
                                 a=0.002, d=0.05, s=0.1, r=0.2) for _ in range(30)]
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (upper_offsets, upper_signals, 0.5, 0.1),
        (arp_offsets, arp_signals, 0.35, -0.15),
        (mel_offsets, mel_signals, 0.45, 0.08),
        (bass_offsets, bass_signals, 0.4, 0),
        (droplet_offsets, droplet_signals, 0.3, 0.12),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "aquarium_theme.wav"), left, right)
    print("  ✓ aquarium_theme.wav")

def compose_boss_battle():
    """Intense boss battle - C minor, 150 BPM"""
    print("  Composing boss_battle...")
    bpm = 150
    beat = 60.0 / bpm
    duration = 75
    num_bars = int(duration / (beat * 4))
    root = note('C', 3)
    scale = 'harm_minor'
    
    # Intense: Cm - Ab - Eb - Bb/G (i - VI - III - VII)
    chord_degrees = [1, 6, 3, 7]
    
    # Heavy power chords
    pad_offsets = []
    pad_signals = []
    t = 0
    for bar in range(num_bars):
        deg = chord_degrees[bar % len(chord_degrees)]
        freqs = chord_from_degree(root, scale, deg, octave_shift=0)
        sig = synth_chord(freqs, beat * 3.5, sawtooth, vol=0.08, a=0.01, d=0.05, s=0.3, r=0.05, detune=0.006)
        # Add sub bass
        sub = sine(midi_freq(root + SCALES[scale][(deg-1) % len(SCALES[scale])]), beat * 3.5) * 0.15
        sig = sig + sub
        pad_offsets.append(t)
        pad_signals.append(sig)
        t += beat * 4
    
    # Aggressive melody
    random.seed(808)
    mel_offsets, mel_signals = generate_melody_from_scale(
        note('C', 5), 'pent_minor', 0, 80, beat,
        rhythm_pattern=[0.5, 0.5, 1, 0.5, 0.5, 1, 0.5, 0.5],
        waveform_func=lambda f, d, **kw: synth_note(f, d, square, 0.15, a=0.003, d=0.03, s=0.6, r=0.05, detune=0.004),
        vol=0.22
    )
    
    # Rapid arp
    arp_offsets, arp_signals = generate_arp(
        root + 24, scale, chord_degrees, num_bars * 2, beat * 0.5, 'down',
        lambda f, d, **kw: synth_note(f, d, sawtooth, 0.06, a=0.003, d=0.03, s=0.3, r=0.05, detune=0.003),
        vol=0.08
    )
    
    # Driving bass
    bass_offsets, bass_signals = generate_bass_line(
        root, scale, chord_degrees, num_bars, beat, 'eighth'
    )
    
    # Intense drums
    kicks, snares, hihats = generate_drums(num_bars, beat, 'breakbeat')
    
    left, right = assemble_track(duration, [
        (pad_offsets, pad_signals, 0.7, 0),
        (mel_offsets, mel_signals, 0.6, 0.1),
        (arp_offsets, arp_signals, 0.4, -0.2),
        (bass_offsets, bass_signals, 0.6, 0),
        (kicks[0], kicks[1], 0.55, 0),
        (snares[0], snares[1], 0.5, 0.08),
        (hihats[0], hihats[1], 0.35, 0.12),
    ])
    
    write_wav(os.path.join(OUTPUT_DIR, "boss_battle.wav"), left, right)
    print("  ✓ boss_battle.wav")

def compose_chapter_complete():
    """Epic chapter completion fanfare - Eb major, 110 BPM"""
    print("  Composing chapter_complete...")
    bpm = 110
    beat = 60.0 / bpm
    duration = 40
    root = note('Eb', 4)
    
    # Part 1: Build-up (0-12s)
    # Part 2: Epic fanfare (12-32s)
    # Part 3: Final resolution (32-40s)
    
    # Build-up - ascending chords
    buildup_offsets = []
    buildup_signals = []
    t = 0
    build_chords = [
        build_chord(note('Eb', 3), 'minor'),
        build_chord(note('F', 3), 'minor'),
        build_chord(note('Gb', 3), 'major'),
        build_chord(note('G', 3), 'major'),
        build_chord(note('Ab', 3), 'major'),
        build_chord(note('Bb', 3), 'major'),
    ]
    for i, freqs in enumerate(build_chords):
        sig = pad_chord(freqs, beat * 1.8, vol=0.15)
        buildup_offsets.append(t)
        buildup_signals.append(sig)
        t += beat * 2
    
    # Fanfare melody
    fanfare_melody = [
        (note('Eb', 5), 1.5), (note('G', 5), 0.5), (note('Bb', 5), 1),
        (note('Eb', 6), 2), (note('D', 6), 0.5), (note('Eb', 6), 0.5),
        (note('C', 6), 1), (note('Bb', 5), 1),
        (note('Ab', 5), 1.5), (note('G', 5), 0.5), (note('F', 5), 1),
        (note('Eb', 5), 2),
    ]
    fanfare_offsets = []
    fanfare_signals = []
    t = 12
    for midi, dur_beats in fanfare_melody:
        sig = lead_note(midi_freq(midi), dur_beats * beat * 0.9, vol=0.3)
        fanfare_offsets.append(t)
        fanfare_signals.append(sig)
        t += dur_beats * beat
    
    # Fanfare chords
    fanfare_chord_offsets = []
    fanfare_chord_signals = []
    fanfare_chords = [
        build_chord(note('Eb', 4), 'major'),
        build_chord(note('Bb', 3), 'major'),
        build_chord(note('Ab', 4), 'major'),
        build_chord(note('Eb', 4), 'major'),
        build_chord(note('C', 4), 'minor'),
        build_chord(note('Ab', 4), 'major'),
        build_chord(note('Bb', 4), 'dom7'),
        build_chord(note('Eb', 4), 'maj7'),
    ]
    t = 12
    for freqs in fanfare_chords:
        sig = synth_chord(freqs, beat * 3.5, sine, vol=0.12, a=0.03, d=0.1, s=0.5, r=0.2, detune=0.004)
        fanfare_chord_offsets.append(t)
        fanfare_chord_signals.append(sig)
        t += beat * 4
    
    # Final epic chord
    final_chord = synth_chord(build_chord(note('Eb', 4), 'add9'), 7.0, sine,
                              vol=0.25, a=0.3, d=0.3, s=0.6, r=2.0, detune=0.005)
    final_chord = apply_reverb(final_chord, delay_ms=50, decay=0.3, repeats=5)
    
    # Drums
    kick_os = [beat*4, beat*8, beat*16, beat*20, beat*24, beat*28, beat*32, beat*36]
    kick_sigs = [kick_hit(0.5) for _ in range(8)]
    snare_os = [beat*12, beat*20, beat*28, beat*36]
    snare_sigs = [snare_hit(0.45) for _ in range(4)]
    
    left, right = make_stereo_track(duration + 3)
    
    for off, sig in zip(buildup_offsets, buildup_signals):
        left, right = mix_in((left, right), sig, off, 0.7, 0)
    for off, sig in zip(fanfare_offsets, fanfare_signals):
        left, right = mix_in((left, right), sig, off, 0.7, 0.1)
        delayed = apply_delay(sig * 0.25, delay_ms=int(beat*500), decay=0.25, repeats=2)
        left, right = mix_in((left, right), delayed, off, 0.2, -0.12)
    for off, sig in zip(fanfare_chord_offsets, fanfare_chord_signals):
        left, right = mix_in((left, right), sig, off, 0.7, 0)
    left, right = mix_in((left, right), final_chord, 33, 0.8, 0)
    for off, sig in zip(kick_os, kick_sigs):
        left, right = mix_in((left, right), sig, off, 0.5, 0)
    for off, sig in zip(snare_os, snare_sigs):
        left, right = mix_in((left, right), sig, off, 0.4, 0.1)
    
    # Trim to target duration
    target_n = int(SAMPLE_RATE * duration)
    left = left[:target_n]
    right = right[:target_n]
    
    # Apply fade in/out matching actual length
    attack_t = min(0.5, duration * 0.1)
    release_t = min(2.0, duration * 0.15)
    actual_n = len(left)
    env = np.ones(actual_n)
    na = min(int(attack_t * SAMPLE_RATE), actual_n)
    nr = min(int(release_t * SAMPLE_RATE), actual_n)
    if na > 0: env[:na] = np.linspace(0, 1, na)
    if nr > 0: env[-nr:] = np.linspace(1, 0, nr)
    left = left * env
    right = right * env
    left, right = normalize(left, right, 0.85)
    
    write_wav(os.path.join(OUTPUT_DIR, "chapter_complete.wav"), left, right)
    print("  ✓ chapter_complete.wav")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MAIN
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    print("=" * 60)
    print("GEMSTORM Music Generator")
    print("=" * 60)
    print(f"Output: {OUTPUT_DIR}")
    print(f"Sample Rate: {SAMPLE_RATE} Hz, Stereo, 16-bit")
    print()
    
    tracks = [
        ("main_menu", compose_main_menu),
        ("level_select", compose_level_select),
        ("game_play_01", compose_game_play_01),
        ("game_play_02", compose_game_play_02),
        ("game_play_03", compose_game_play_03),
        ("game_play_04", compose_game_play_04),
        ("level_complete", compose_level_complete),
        ("game_over", compose_game_over),
        ("shop_theme", compose_shop_theme),
        ("aquarium_theme", compose_aquarium_theme),
        ("boss_battle", compose_boss_battle),
        ("chapter_complete", compose_chapter_complete),
    ]
    
    total_size = 0
    for name, composer in tracks:
        print(f"\n[{tracks.index((name, composer)) + 1}/{len(tracks)}] {name}")
        composer()
        filepath = os.path.join(OUTPUT_DIR, f"{name}.wav")
        size = os.path.getsize(filepath)
        total_size += size
        print(f"  Size: {size / (1024*1024):.2f} MB")
    
    print("\n" + "=" * 60)
    print(f"COMPLETE! Generated {len(tracks)} tracks")
    print(f"Total size: {total_size / (1024*1024):.2f} MB")
    print("=" * 60)

if __name__ == "__main__":
    main()
