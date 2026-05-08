#!/usr/bin/env python3
"""
GEMSTORM Sound Effect Generator
Generates 40+ procedural WAV sound effects for a cyberpunk match-3 game.
Uses only Python stdlib: wave, struct, math, random
"""

import wave
import struct
import math
import random
import os

# ─── Configuration ──────────────────────────────────────────────────────
SAMPLE_RATE = 44100
CHANNELS = 2  # Stereo
SAMPLE_WIDTH = 2  # 16-bit
OUTPUT_DIR = "/home/z/my-project/public/audio/sfx"

# ─── Utility Functions ──────────────────────────────────────────────────

def generate_silence(duration):
    """Generate silence for given duration in seconds."""
    num_samples = int(SAMPLE_RATE * duration)
    return [0.0] * num_samples


def generate_sine(freq, duration, volume=0.5, phase=0.0):
    """Generate a sine wave."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        val = volume * math.sin(2 * math.pi * freq * t + phase)
        samples.append(val)
    return samples


def generate_triangle(freq, duration, volume=0.5):
    """Generate a triangle wave."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        period = 1.0 / freq
        phase = (t % period) / period
        if phase < 0.25:
            val = 4 * phase
        elif phase < 0.75:
            val = 2 - 4 * phase
        else:
            val = -4 + 4 * phase
        samples.append(volume * val)
    return samples


def generate_square(freq, duration, volume=0.5):
    """Generate a square wave."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        val = volume if math.sin(2 * math.pi * freq * t) >= 0 else -volume
        samples.append(val)
    return samples


def generate_sawtooth(freq, duration, volume=0.5):
    """Generate a sawtooth wave."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        period = 1.0 / freq
        phase = (t % period) / period
        val = volume * (2 * phase - 1)
        samples.append(val)
    return samples


def generate_noise(duration, volume=0.5):
    """Generate white noise."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        samples.append(volume * (random.random() * 2 - 1))
    return samples


def apply_envelope(samples, attack=0.01, decay=0.1, sustain_level=0.7, release=0.1):
    """Apply ADSR envelope to samples."""
    num_samples = len(samples)
    attack_samples = int(attack * SAMPLE_RATE)
    decay_samples = int(decay * SAMPLE_RATE)
    release_samples = int(release * SAMPLE_RATE)
    sustain_samples = num_samples - attack_samples - decay_samples - release_samples
    if sustain_samples < 0:
        sustain_samples = 0

    result = [0.0] * num_samples
    idx = 0

    # Attack
    for i in range(min(attack_samples, num_samples)):
        result[idx] = samples[idx] * (i / max(attack_samples, 1))
        idx += 1

    # Decay
    for i in range(min(decay_samples, num_samples - idx)):
        factor = sustain_level + (1.0 - sustain_level) * (1.0 - i / max(decay_samples, 1))
        result[idx] = samples[idx] * factor
        idx += 1

    # Sustain
    for i in range(min(sustain_samples, num_samples - idx)):
        result[idx] = samples[idx] * sustain_level
        idx += 1

    # Release
    for i in range(min(release_samples, num_samples - idx)):
        factor = sustain_level * (1.0 - i / max(release_samples, 1))
        result[idx] = samples[idx] * factor
        idx += 1

    # Fill remaining
    while idx < num_samples:
        result[idx] = 0.0
        idx += 1

    return result


def apply_fade_in(samples, duration):
    """Apply fade in."""
    num_samples = min(int(duration * SAMPLE_RATE), len(samples))
    result = samples[:]
    for i in range(num_samples):
        result[i] *= i / num_samples
    return result


def apply_fade_out(samples, duration):
    """Apply fade out."""
    num_samples = min(int(duration * SAMPLE_RATE), len(samples))
    result = samples[:]
    start = len(samples) - num_samples
    for i in range(num_samples):
        result[start + i] *= (1.0 - i / num_samples)
    return result


def apply_exponential_fade_out(samples, decay_rate=3.0):
    """Apply exponential fade out over entire sample."""
    num_samples = len(samples)
    result = [0.0] * num_samples
    for i in range(num_samples):
        t = i / num_samples
        result[i] = samples[i] * math.exp(-decay_rate * t)
    return result


def apply_frequency_sweep(base_samples, start_freq, end_freq, duration, wave_func=generate_sine, volume=0.5):
    """Generate a frequency sweep."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        progress = i / num_samples
        freq = start_freq * (end_freq / start_freq) ** progress
        val = volume * math.sin(2 * math.pi * freq * t)
        samples.append(val)
    return samples


def mix_samples(*sample_lists):
    """Mix multiple sample lists together."""
    max_len = max(len(s) for s in sample_lists)
    result = [0.0] * max_len
    for samples in sample_lists:
        for i in range(len(samples)):
            result[i] += samples[i]
    return result


def concatenate_samples(*sample_lists):
    """Concatenate multiple sample lists."""
    result = []
    for samples in sample_lists:
        result.extend(samples)
    return result


def delay_samples(samples, delay_time):
    """Add silence before samples (delay effect)."""
    num_delay = int(delay_time * SAMPLE_RATE)
    return [0.0] * num_delay + samples


def apply_tremolo(samples, rate=5.0, depth=0.5):
    """Apply tremolo effect."""
    result = [0.0] * len(samples)
    for i in range(len(samples)):
        t = i / SAMPLE_RATE
        mod = 1.0 - depth * (0.5 + 0.5 * math.sin(2 * math.pi * rate * t))
        result[i] = samples[i] * mod
    return result


def apply_vibrato(samples, rate=5.0, depth=0.02):
    """Apply vibrato-like pitch modulation (approximate via amplitude modulation for simplicity)."""
    result = [0.0] * len(samples)
    for i in range(len(samples)):
        t = i / SAMPLE_RATE
        mod = math.sin(2 * math.pi * rate * t) * depth
        idx = int(i + mod * SAMPLE_RATE)
        if 0 <= idx < len(samples):
            result[i] = samples[idx]
        else:
            result[i] = 0.0
    return result


def lowpass_filter_approx(samples, cutoff_ratio=0.5):
    """Simple one-pole low-pass filter approximation."""
    result = [0.0] * len(samples)
    alpha = cutoff_ratio
    result[0] = samples[0]
    for i in range(1, len(samples)):
        result[i] = result[i-1] + alpha * (samples[i] - result[i-1])
    return result


def normalize_samples(samples, target_peak=0.9):
    """Normalize samples to target peak level."""
    peak = max(abs(s) for s in samples) if samples else 1.0
    if peak == 0:
        return samples
    scale = target_peak / peak
    return [s * scale for s in samples]


def generate_chime(freq, duration=0.4, volume=0.5):
    """Generate a bell/chime-like tone using harmonics."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        decay = math.exp(-6 * t / duration)
        # Bell harmonics with inharmonic partials
        val = (volume * 1.0 * math.sin(2 * math.pi * freq * t) +
               volume * 0.6 * math.sin(2 * math.pi * freq * 2.76 * t) +
               volume * 0.4 * math.sin(2 * math.pi * freq * 5.40 * t) +
               volume * 0.25 * math.sin(2 * math.pi * freq * 8.93 * t))
        samples.append(val * decay)
    return samples


def generate_sparkle(base_freq, duration=0.5, volume=0.4):
    """Generate a sparkly sound with rapid high-freq notes."""
    samples = []
    num_notes = random.randint(4, 8)
    for n in range(num_notes):
        freq = base_freq * (1 + n * 0.5 + random.random() * 0.3)
        note_dur = duration / num_notes
        start_sample = int(n * note_dur * SAMPLE_RATE)
        num_samp = int(note_dur * SAMPLE_RATE)
        for i in range(num_samp):
            t = i / SAMPLE_RATE
            decay = math.exp(-8 * t / note_dur)
            val = volume * decay * math.sin(2 * math.pi * freq * t)
            total_idx = start_sample + i
            while total_idx >= len(samples):
                samples.append(0.0)
            samples[total_idx] += val
    return samples


def generate_explosion(duration=0.8, volume=0.7):
    """Generate an explosion sound: noise + low freq rumble."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        progress = i / num_samples
        # Noise with decay
        noise_val = (random.random() * 2 - 1) * volume * math.exp(-3 * progress)
        # Low frequency rumble
        rumble = volume * 0.8 * math.sin(2 * math.pi * 60 * t) * math.exp(-2 * progress)
        # Mid crunch
        crunch = volume * 0.3 * math.sin(2 * math.pi * 150 * t) * math.exp(-5 * progress)
        samples[i] = noise_val + rumble + crunch
    return samples


def generate_whoosh(duration=0.4, volume=0.5):
    """Generate a whoosh sound using filtered noise sweep."""
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        progress = i / num_samples
        # Bandpass-like: noise modulated by envelope
        envelope = math.sin(math.pi * progress)  # rises then falls
        noise_val = (random.random() * 2 - 1) * volume * envelope
        # Add a subtle sweep
        sweep_freq = 200 + 2000 * progress
        sweep = volume * 0.2 * math.sin(2 * math.pi * sweep_freq * t) * envelope
        samples[i] = noise_val + sweep
    return samples


def write_wav(filename, samples):
    """Write samples to a stereo 16-bit WAV file."""
    filepath = os.path.join(OUTPUT_DIR, filename)
    samples = normalize_samples(samples, 0.9)

    with wave.open(filepath, 'w') as wf:
        wf.setnchannels(CHANNELS)
        wf.setsampwidth(SAMPLE_WIDTH)
        wf.setframerate(SAMPLE_RATE)

        data = b''
        for s in samples:
            # Clamp to [-1, 1]
            s = max(-1.0, min(1.0, s))
            int_val = int(s * 32767)
            # Stereo: same signal on both channels
            packed = struct.pack('<hh', int_val, int_val)
            data += packed

        wf.writeframes(data)

    return filepath


# ─── Sound Effect Generators ────────────────────────────────────────────

def gen_match_sound(variant):
    """Generate match sounds - sparkly ascending chimes. Variants 1-5."""
    base_freqs = [523, 587, 659, 784, 880]  # C5, D5, E5, G5, A5
    base = base_freqs[variant - 1]
    duration = 0.3 + variant * 0.05

    # Main chime
    chime = generate_chime(base, duration, 0.5)

    # Add sparkle harmonics
    sparkle = generate_sparkle(base * 2, duration * 0.6, 0.2)

    # Quick ascending arpeggio overlay
    arp = []
    arp_notes = [base, base * 1.25, base * 1.5]
    for i, freq in enumerate(arp_notes):
        note = generate_sine(freq, 0.12, 0.3)
        note = apply_exponential_fade_out(note, 8.0)
        delayed = delay_samples(note, i * 0.04)
        arp = mix_samples(arp, delayed) if arp else delayed

    result = mix_samples(chime, sparkle, arp)
    result = apply_fade_out(result, 0.05)
    return result


def gen_combo_sweet():
    """SWEET combo - pleasant, warm chord hit."""
    # Major chord: C-E-G quick hit
    c = generate_sine(523, 0.4, 0.35)
    e = generate_sine(659, 0.4, 0.3)
    g = generate_sine(784, 0.4, 0.25)
    chord = mix_samples(c, e, g)
    chord = apply_exponential_fade_out(chord, 4.0)
    # Add a little sparkle
    sparkle = generate_sparkle(1047, 0.3, 0.15)
    sparkle = delay_samples(sparkle, 0.05)
    result = mix_samples(chord, sparkle)
    result = apply_fade_out(result, 0.05)
    return result


def gen_combo_great():
    """GREAT combo - bigger, brighter chord."""
    # Wider major chord with octave
    notes = [523, 659, 784, 1047]
    parts = []
    for i, freq in enumerate(notes):
        note = generate_triangle(freq, 0.5, 0.3)
        note = apply_exponential_fade_out(note, 3.5)
        parts.append(note)
    chord = mix_samples(*parts)
    # Add rising sweep
    sweep = apply_frequency_sweep([], 400, 1200, 0.3, volume=0.2)
    sweep = apply_exponential_fade_out(sweep, 5.0)
    result = mix_samples(chord, sweep)
    result = apply_fade_out(result, 0.05)
    return result


def gen_combo_super():
    """SUPER combo - powerful, layered."""
    # Power chord + harmonics
    notes = [523, 659, 784, 1047, 1319]
    parts = []
    for i, freq in enumerate(notes):
        note = generate_sawtooth(freq, 0.6, 0.15)
        note = apply_exponential_fade_out(note, 3.0)
        parts.append(note)
    chord = mix_samples(*parts)
    # Impact hit
    impact = generate_noise(0.1, 0.3)
    impact = apply_exponential_fade_out(impact, 15.0)
    # Rising arpeggio
    arp = []
    for i, freq in enumerate([523, 659, 784, 1047, 1319]):
        note = generate_chime(freq, 0.2, 0.25)
        delayed = delay_samples(note, i * 0.06)
        arp = mix_samples(arp, delayed) if arp else delayed
    result = mix_samples(chord, impact, arp)
    result = apply_fade_out(result, 0.05)
    return result


def gen_combo_mega():
    """MEGA combo - epic, multi-layered."""
    # Big chord with sub bass
    bass = generate_sine(65, 0.8, 0.5)
    bass = apply_exponential_fade_out(bass, 2.5)
    notes = [523, 659, 784, 1047, 1319, 1568]
    parts = [bass]
    for i, freq in enumerate(notes):
        note = generate_sawtooth(freq, 0.7, 0.12)
        note = lowpass_filter_approx(note, 0.3)
        note = apply_exponential_fade_out(note, 2.5)
        parts.append(note)
    chord = mix_samples(*parts)
    # Noise burst
    noise = generate_noise(0.15, 0.4)
    noise = apply_exponential_fade_out(noise, 12.0)
    # Ascending chimes
    arp = []
    for i, freq in enumerate(notes):
        note = generate_chime(freq, 0.25, 0.3)
        delayed = delay_samples(note, i * 0.05)
        arp = mix_samples(arp, delayed) if arp else delayed
    result = mix_samples(chord, noise, arp)
    result = apply_fade_out(result, 0.08)
    return result


def gen_combo_legendary():
    """LEGENDARY combo - the most epic, full orchestral hit."""
    duration = 2.0
    # Sub bass boom
    bass = generate_sine(40, 1.2, 0.6)
    bass = apply_exponential_fade_out(bass, 1.5)
    # Full chord stack
    chord_notes = [261, 329, 392, 523, 659, 784, 1047, 1319, 1568]
    parts = [bass]
    for freq in chord_notes:
        note = generate_sawtooth(freq, 1.5, 0.08)
        note = lowpass_filter_approx(note, 0.2)
        note = apply_exponential_fade_out(note, 1.5)
        parts.append(note)
    chord = mix_samples(*parts)
    # Impact
    impact = generate_explosion(0.3, 0.5)
    # Ascending sparkle arpeggio
    arp = []
    sparkle_notes = [523, 659, 784, 1047, 1319, 1568, 2093]
    for i, freq in enumerate(sparkle_notes):
        note = generate_chime(freq, 0.3, 0.35)
        delayed = delay_samples(note, 0.1 + i * 0.06)
        arp = mix_samples(arp, delayed) if arp else delayed
    # Noise sweep up
    sweep = generate_noise(0.5, 0.3)
    sweep = apply_fade_in(sweep, 0.4)
    sweep = apply_fade_out(sweep, 0.1)
    result = mix_samples(chord, impact, arp, sweep)
    result = apply_fade_out(result, 0.1)
    return result


def gen_gem_swap():
    """Swapping two gems - quick swoosh + click."""
    # Quick frequency sweep up then down
    up = apply_frequency_sweep([], 400, 800, 0.08, volume=0.3)
    down = apply_frequency_sweep([], 800, 400, 0.08, volume=0.3)
    down = delay_samples(down, 0.08)
    sweep = concatenate_samples(up, down)
    # Click
    click = generate_sine(1200, 0.04, 0.4)
    click = apply_exponential_fade_out(click, 20.0)
    click = delay_samples(click, 0.06)
    result = mix_samples(sweep, click)
    result = apply_fade_out(result, 0.03)
    return result


def gen_gem_drop():
    """Gem falling into place - descending bounce."""
    samples = []
    bounces = 3
    for b in range(bounces):
        freq = 600 - b * 150
        dur = 0.1 - b * 0.02
        vol = 0.5 - b * 0.12
        note = generate_sine(freq, max(dur, 0.03), vol)
        note = apply_exponential_fade_out(note, 8.0)
        delayed = delay_samples(note, b * 0.08)
        samples = mix_samples(samples, delayed) if samples else delayed
    # Impact thud
    thud = generate_sine(100, 0.15, 0.4)
    thud = apply_exponential_fade_out(thud, 10.0)
    thud = delay_samples(thud, bounces * 0.08)
    result = mix_samples(samples, thud)
    result = apply_fade_out(result, 0.03)
    return result


def gen_gem_select():
    """Selecting/clicking a gem - short bright ping."""
    ping = generate_chime(1400, 0.15, 0.4)
    ping = apply_exponential_fade_out(ping, 10.0)
    # Add subtle click
    click = generate_noise(0.01, 0.3)
    result = concatenate_samples(click, ping)
    result = apply_fade_out(result, 0.02)
    return result


def gen_bomb_explode():
    """Bomb gem explosion - big boom with debris."""
    # Main explosion
    boom = generate_explosion(0.8, 0.8)
    # Sub bass
    sub = generate_sine(50, 0.6, 0.6)
    sub = apply_exponential_fade_out(sub, 3.0)
    # Debris crackles
    crackle = generate_noise(0.5, 0.3)
    crackle = lowpass_filter_approx(crackle, 0.4)
    crackle = apply_exponential_fade_out(crackle, 3.0)
    # Mid impact
    mid = generate_sine(150, 0.4, 0.5)
    mid = apply_exponential_fade_out(mid, 4.0)
    result = mix_samples(boom, sub, crackle, mid)
    result = apply_fade_out(result, 0.08)
    return result


def gen_lightning_strike():
    """Lightning gem activation - electric zaps."""
    samples = []
    # Multiple rapid high-freq zaps
    for i in range(8):
        freq = 800 + i * 300 + random.random() * 200
        dur = 0.04 + random.random() * 0.03
        zap = generate_sawtooth(freq, dur, 0.25)
        zap = apply_exponential_fade_out(zap, 12.0)
        delayed = delay_samples(zap, i * 0.035)
        samples = mix_samples(samples, delayed) if samples else delayed
    # Crackle tail
    crackle = generate_noise(0.3, 0.2)
    crackle = lowpass_filter_approx(crackle, 0.6)
    crackle = apply_exponential_fade_out(crackle, 5.0)
    crackle = delay_samples(crackle, 0.2)
    result = mix_samples(samples, crackle)
    result = apply_fade_out(result, 0.05)
    return result


def gen_cross_blast():
    """Cross gem activation - intersecting sweeps."""
    # Horizontal sweep
    h_sweep = apply_frequency_sweep([], 300, 1500, 0.2, volume=0.35)
    h_sweep = apply_exponential_fade_out(h_sweep, 5.0)
    # Vertical sweep (delayed)
    v_sweep = apply_frequency_sweep([], 300, 1500, 0.2, volume=0.35)
    v_sweep = apply_exponential_fade_out(v_sweep, 5.0)
    v_sweep = delay_samples(v_sweep, 0.05)
    # Impact
    impact = generate_noise(0.1, 0.4)
    impact = apply_exponential_fade_out(impact, 15.0)
    impact = delay_samples(impact, 0.15)
    # Low thud
    thud = generate_sine(80, 0.3, 0.5)
    thud = apply_exponential_fade_out(thud, 5.0)
    thud = delay_samples(thud, 0.15)
    result = mix_samples(h_sweep, v_sweep, impact, thud)
    result = apply_fade_out(result, 0.05)
    return result


def gen_rainbow_activate():
    """Rainbow gem activation - ascending rainbow of notes."""
    notes = [523, 659, 784, 1047, 1319, 1568]
    parts = []
    for i, freq in enumerate(notes):
        note = generate_chime(freq, 0.35, 0.3)
        delayed = delay_samples(note, i * 0.08)
        parts.append(delayed)
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Shimmer tail
    shimmer = generate_sparkle(2000, 0.5, 0.15)
    shimmer = delay_samples(shimmer, 0.3)
    result = mix_samples(result, shimmer)
    result = apply_fade_out(result, 0.08)
    return result


def gen_special_create():
    """Creating a special gem - magical formation sound."""
    # Building energy
    build = apply_frequency_sweep([], 200, 1000, 0.4, volume=0.3)
    build = apply_exponential_fade_out(build, 3.0)
    # Sparkle burst
    burst = generate_sparkle(800, 0.4, 0.3)
    burst = delay_samples(burst, 0.25)
    # Chord hit
    chord = mix_samples(
        generate_sine(784, 0.4, 0.3),
        generate_sine(988, 0.4, 0.25),
        generate_sine(1175, 0.4, 0.2)
    )
    chord = apply_exponential_fade_out(chord, 4.0)
    chord = delay_samples(chord, 0.2)
    result = mix_samples(build, burst, chord)
    result = apply_fade_out(result, 0.05)
    return result


def gen_level_start():
    """Level start jingle - short energetic phrase."""
    # Quick ascending arpeggio
    notes = [523, 659, 784, 1047]
    durations = [0.1, 0.1, 0.1, 0.25]
    parts = []
    t = 0
    for i, (freq, dur) in enumerate(zip(notes, durations)):
        note = generate_triangle(freq, dur, 0.4)
        note = apply_exponential_fade_out(note, 5.0)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += dur
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Add rhythm hit
    hit = generate_noise(0.03, 0.25)
    result = apply_fade_out(result, 0.05)
    return result


def gen_level_complete():
    """Level complete jingle - triumphant short melody."""
    melody_notes = [523, 659, 784, 1047, 784, 1047, 1319]
    melody_durs = [0.1, 0.1, 0.1, 0.18, 0.1, 0.1, 0.35]
    parts = []
    t = 0
    for freq, dur in zip(melody_notes, melody_durs):
        note = generate_triangle(freq, dur + 0.05, 0.4)
        note = apply_exponential_fade_out(note, 4.0)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += dur
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Add sparkle
    sparkle = generate_sparkle(1500, 0.5, 0.15)
    sparkle = delay_samples(sparkle, 0.5)
    result = mix_samples(result, sparkle)
    result = apply_fade_out(result, 0.08)
    return result


def gen_game_over():
    """Game over sound - descending sad tones."""
    notes = [440, 370, 311, 261]
    parts = []
    t = 0
    for i, freq in enumerate(notes):
        note = generate_sine(freq, 0.35, 0.35)
        note = apply_exponential_fade_out(note, 3.0)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += 0.2
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Low rumble
    rumble = generate_sine(55, 1.0, 0.3)
    rumble = apply_exponential_fade_out(rumble, 2.0)
    result = mix_samples(result, rumble)
    result = apply_fade_out(result, 0.1)
    return result


def gen_button_click():
    """UI button click - short clean click."""
    click = generate_sine(1000, 0.04, 0.4)
    click = apply_exponential_fade_out(click, 25.0)
    # Add tiny noise transient
    transient = generate_noise(0.005, 0.3)
    result = concatenate_samples(transient, click)
    result = apply_fade_out(result, 0.01)
    return result


def gen_button_hover():
    """UI button hover - soft subtle ping."""
    ping = generate_sine(800, 0.08, 0.2)
    ping = apply_exponential_fade_out(ping, 15.0)
    result = apply_fade_out(ping, 0.02)
    return result


def gen_star_earned():
    """Star earned - triumphant ding."""
    ding = generate_chime(1047, 0.5, 0.5)
    # Add harmony
    harmony = generate_chime(1319, 0.4, 0.3)
    harmony = delay_samples(harmony, 0.08)
    # Shimmer
    shimmer = generate_sparkle(2000, 0.3, 0.15)
    shimmer = delay_samples(shimmer, 0.15)
    result = mix_samples(ding, harmony, shimmer)
    result = apply_fade_out(result, 0.05)
    return result


def gen_crown_earned():
    """Crown earned - royal fanfare snippet."""
    # Fanfare notes
    notes = [523, 659, 784, 1047, 1319]
    parts = []
    t = 0
    for freq in notes:
        note = generate_triangle(freq, 0.25, 0.35)
        note = apply_exponential_fade_out(note, 3.5)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += 0.1
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Add brass-like overtone
    brass = generate_sawtooth(261, 0.6, 0.1)
    brass = lowpass_filter_approx(brass, 0.15)
    brass = apply_exponential_fade_out(brass, 2.5)
    result = mix_samples(result, brass)
    result = apply_fade_out(result, 0.08)
    return result


def gen_move_warning():
    """Low moves warning - urgent beep."""
    # Double beep
    beep1 = generate_square(880, 0.08, 0.3)
    beep1 = apply_exponential_fade_out(beep1, 8.0)
    beep2 = generate_square(880, 0.08, 0.3)
    beep2 = apply_exponential_fade_out(beep2, 8.0)
    beep2 = delay_samples(beep2, 0.15)
    result = concatenate_samples(beep1, generate_silence(0.07), beep2)
    result = apply_fade_out(result, 0.02)
    return result


def gen_combo_counter():
    """Combo counter increment - quick tick up."""
    # Quick rising blip
    blip = apply_frequency_sweep([], 600, 1200, 0.08, volume=0.35)
    blip = apply_exponential_fade_out(blip, 8.0)
    # Tiny click
    click = generate_noise(0.005, 0.25)
    result = concatenate_samples(click, blip)
    result = apply_fade_out(result, 0.01)
    return result


def gen_chain_reaction():
    """Chain reaction sound - cascading pops."""
    samples = []
    for i in range(6):
        freq = 400 + i * 100
        pop = generate_chime(freq, 0.15, 0.35)
        pop = apply_exponential_fade_out(pop, 6.0)
        delayed = delay_samples(pop, i * 0.07)
        samples = mix_samples(samples, delayed) if samples else delayed
    # Add subtle rumble
    rumble = generate_sine(80, 0.5, 0.2)
    rumble = apply_exponential_fade_out(rumble, 3.0)
    result = mix_samples(samples, rumble)
    result = apply_fade_out(result, 0.05)
    return result


def gen_gem_shatter():
    """Gem breaking/shattering - crystalline break."""
    # Glass-like break: multiple high-frequency bursts
    samples = []
    for i in range(8):
        freq = 2000 + random.random() * 3000
        dur = 0.03 + random.random() * 0.04
        shard = generate_sine(freq, dur, 0.25)
        shard = apply_exponential_fade_out(shard, 15.0)
        delayed = delay_samples(shard, i * 0.02 + random.random() * 0.01)
        samples = mix_samples(samples, delayed) if samples else delayed
    # Impact
    impact = generate_noise(0.08, 0.35)
    impact = apply_exponential_fade_out(impact, 15.0)
    result = mix_samples(samples, impact)
    result = apply_fade_out(result, 0.03)
    return result


def gen_power_up():
    """Power-up activation - rising energy."""
    # Rising sweep
    rise = apply_frequency_sweep([], 200, 2000, 0.5, volume=0.3)
    rise = apply_exponential_fade_out(rise, 2.5)
    # Chord at peak
    chord = mix_samples(
        generate_sine(523, 0.4, 0.3),
        generate_sine(659, 0.4, 0.25),
        generate_sine(784, 0.4, 0.2),
        generate_sine(1047, 0.4, 0.15)
    )
    chord = apply_exponential_fade_out(chord, 3.5)
    chord = delay_samples(chord, 0.3)
    # Noise burst at peak
    burst = generate_noise(0.1, 0.3)
    burst = apply_exponential_fade_out(burst, 12.0)
    burst = delay_samples(burst, 0.4)
    result = mix_samples(rise, chord, burst)
    result = apply_fade_out(result, 0.05)
    return result


def gen_shop_buy():
    """Shop purchase - satisfying cha-ching."""
    # Cash register style: two ascending tones
    ding1 = generate_chime(1200, 0.15, 0.4)
    ding2 = generate_chime(1600, 0.2, 0.35)
    ding2 = delay_samples(ding2, 0.12)
    # Coin shimmer
    shimmer = generate_sparkle(3000, 0.2, 0.15)
    shimmer = delay_samples(shimmer, 0.15)
    result = mix_samples(ding1, ding2, shimmer)
    result = apply_fade_out(result, 0.04)
    return result


def gen_shop_error():
    """Shop error - buzzy rejection."""
    # Low buzzy tone
    buzz = generate_square(200, 0.15, 0.3)
    buzz = apply_exponential_fade_out(buzz, 6.0)
    # Second lower
    buzz2 = generate_square(150, 0.12, 0.25)
    buzz2 = apply_exponential_fade_out(buzz2, 6.0)
    buzz2 = delay_samples(buzz2, 0.12)
    result = concatenate_samples(buzz, buzz2)
    result = apply_fade_out(result, 0.03)
    return result


def gen_achievement():
    """Achievement unlocked - triumphant short jingle."""
    # Classic achievement: ascending major triad + high note
    notes = [523, 659, 784, 1047]
    parts = []
    t = 0
    for freq in notes:
        note = generate_triangle(freq, 0.2, 0.4)
        note = apply_exponential_fade_out(note, 4.0)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += 0.1
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Sparkle
    sparkle = generate_sparkle(2000, 0.4, 0.2)
    sparkle = delay_samples(sparkle, 0.2)
    result = mix_samples(result, sparkle)
    result = apply_fade_out(result, 0.08)
    return result


def gen_daily_reward():
    """Daily reward jingle - cheerful short melody."""
    # Cheerful ascending phrase
    melody = [659, 784, 880, 1047, 1175]
    parts = []
    t = 0
    for i, freq in enumerate(melody):
        dur = 0.12 if i < len(melody) - 1 else 0.3
        note = generate_triangle(freq, dur, 0.35)
        note = apply_exponential_fade_out(note, 3.5)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += 0.1
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Shimmer
    shimmer = generate_sparkle(1800, 0.3, 0.12)
    shimmer = delay_samples(shimmer, 0.3)
    result = mix_samples(result, shimmer)
    result = apply_fade_out(result, 0.08)
    return result


def gen_whoosh():
    """Screen transition whoosh."""
    result = generate_whoosh(0.35, 0.5)
    result = apply_fade_out(result, 0.03)
    return result


def gen_sparkle():
    """Sparkle/twinkle effect."""
    result = generate_sparkle(1500, 0.5, 0.4)
    # Add chime undertone
    chime = generate_chime(2000, 0.4, 0.2)
    result = mix_samples(result, chime)
    result = apply_fade_out(result, 0.05)
    return result


def gen_rumble():
    """Screen shake rumble."""
    # Low frequency rumble with noise
    rumble = generate_sine(40, 0.6, 0.6)
    rumble = apply_tremolo(rumble, rate=15.0, depth=0.6)
    rumble = apply_exponential_fade_out(rumble, 3.0)
    # Noise layer
    noise = generate_noise(0.5, 0.25)
    noise = lowpass_filter_approx(noise, 0.15)
    noise = apply_exponential_fade_out(noise, 3.0)
    result = mix_samples(rumble, noise)
    result = apply_fade_out(result, 0.05)
    return result


def gen_electricity():
    """Electric zap."""
    samples = []
    # Rapid oscillating zaps
    for i in range(12):
        freq = 1000 + random.random() * 4000
        dur = 0.02 + random.random() * 0.02
        zap = generate_sawtooth(freq, dur, 0.2)
        zap = apply_exponential_fade_out(zap, 15.0)
        delayed = delay_samples(zap, i * 0.025)
        samples = mix_samples(samples, delayed) if samples else delayed
    # Buzz tail
    buzz = generate_square(120, 0.2, 0.2)
    buzz = apply_exponential_fade_out(buzz, 6.0)
    buzz = delay_samples(buzz, 0.15)
    result = mix_samples(samples, buzz)
    result = apply_fade_out(result, 0.03)
    return result


def gen_magic_burst():
    """Magic burst effect - sweeping frequency modulation."""
    # FM-style sweep
    num_samples = int(SAMPLE_RATE * 0.6)
    samples = []
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        progress = i / num_samples
        # Carrier frequency sweeps up
        carrier_freq = 300 + 1500 * progress
        # Modulator frequency
        mod_freq = 5 + 30 * progress
        mod_depth = 200 * (1 - progress)
        # FM synthesis
        mod = mod_depth * math.sin(2 * math.pi * mod_freq * t)
        val = 0.4 * math.sin(2 * math.pi * carrier_freq * t + mod)
        # Envelope
        envelope = math.sin(math.pi * progress) * math.exp(-2 * progress)
        samples.append(val * envelope)
    # Add sparkle burst at peak
    sparkle = generate_sparkle(2500, 0.3, 0.2)
    sparkle = delay_samples(sparkle, 0.15)
    result = mix_samples(samples, sparkle)
    result = apply_fade_out(result, 0.05)
    return result


def gen_coin_collect():
    """Coin collection - bright plucky sound."""
    # Classic coin: high pitched double blip
    blip1 = generate_sine(1568, 0.06, 0.4)
    blip1 = apply_exponential_fade_out(blip1, 12.0)
    blip2 = generate_sine(2093, 0.1, 0.35)
    blip2 = apply_exponential_fade_out(blip2, 10.0)
    blip2 = delay_samples(blip2, 0.06)
    result = concatenate_samples(blip1, blip2)
    result = apply_fade_out(result, 0.02)
    return result


def gen_fanfare_short():
    """Short fanfare."""
    # Three-note fanfare
    notes = [523, 659, 784]
    parts = []
    t = 0
    for freq in notes:
        note = generate_triangle(freq, 0.2, 0.4)
        note = apply_exponential_fade_out(note, 4.0)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += 0.12
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Add chord at end
    chord = mix_samples(
        generate_triangle(523, 0.3, 0.3),
        generate_triangle(659, 0.3, 0.25),
        generate_triangle(784, 0.3, 0.2),
        generate_triangle(1047, 0.3, 0.15)
    )
    chord = apply_exponential_fade_out(chord, 3.0)
    chord = delay_samples(chord, 0.3)
    result = mix_samples(result, chord)
    result = apply_fade_out(result, 0.06)
    return result


def gen_intro_sting():
    """Game intro sting - dramatic hit."""
    # Impact
    impact = generate_explosion(0.3, 0.6)
    # Rising tone before impact
    rise = apply_frequency_sweep([], 100, 800, 0.3, volume=0.3)
    rise = apply_exponential_fade_out(rise, 3.0)
    # After impact: chord
    chord = mix_samples(
        generate_sawtooth(261, 0.5, 0.1),
        generate_sawtooth(329, 0.5, 0.08),
        generate_sawtooth(392, 0.5, 0.06)
    )
    chord = lowpass_filter_approx(chord, 0.2)
    chord = apply_exponential_fade_out(chord, 2.5)
    chord = delay_samples(chord, 0.2)
    result = mix_samples(rise, impact, chord)
    result = apply_fade_out(result, 0.08)
    return result


def gen_countdown_beep():
    """Countdown timer beep."""
    beep = generate_sine(1000, 0.08, 0.4)
    beep = apply_exponential_fade_out(beep, 10.0)
    result = apply_fade_out(beep, 0.02)
    return result


def gen_victory_fanfare():
    """Short victory fanfare."""
    # Triumphant ascending melody
    melody = [523, 659, 784, 1047, 1319, 1568]
    durs = [0.1, 0.1, 0.1, 0.15, 0.15, 0.4]
    parts = []
    t = 0
    for freq, dur in zip(melody, durs):
        note = generate_triangle(freq, dur + 0.05, 0.4)
        note = apply_exponential_fade_out(note, 3.0)
        delayed = delay_samples(note, t)
        parts.append(delayed)
        t += dur
    result = parts[0]
    for p in parts[1:]:
        result = mix_samples(result, p)
    # Final chord
    chord = mix_samples(
        generate_triangle(523, 0.5, 0.3),
        generate_triangle(659, 0.5, 0.25),
        generate_triangle(784, 0.5, 0.2),
        generate_triangle(1047, 0.5, 0.15),
        generate_triangle(1319, 0.5, 0.1)
    )
    chord = apply_exponential_fade_out(chord, 2.5)
    chord = delay_samples(chord, t - 0.1)
    result = mix_samples(result, chord)
    # Sparkle
    sparkle = generate_sparkle(2000, 0.5, 0.15)
    sparkle = delay_samples(sparkle, t - 0.2)
    result = mix_samples(result, sparkle)
    result = apply_fade_out(result, 0.08)
    return result


# ─── Main Generation ────────────────────────────────────────────────────

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Define all sound effects
    sfx_generators = [
        # Match sounds (5 variants)
        ("match_01.wav", lambda: gen_match_sound(1)),
        ("match_02.wav", lambda: gen_match_sound(2)),
        ("match_03.wav", lambda: gen_match_sound(3)),
        ("match_04.wav", lambda: gen_match_sound(4)),
        ("match_05.wav", lambda: gen_match_sound(5)),
        # Combo sounds
        ("combo_sweet.wav", gen_combo_sweet),
        ("combo_great.wav", gen_combo_great),
        ("combo_super.wav", gen_combo_super),
        ("combo_mega.wav", gen_combo_mega),
        ("combo_legendary.wav", gen_combo_legendary),
        # Gem interactions
        ("gem_swap.wav", gen_gem_swap),
        ("gem_drop.wav", gen_gem_drop),
        ("gem_select.wav", gen_gem_select),
        # Special gem activations
        ("bomb_explode.wav", gen_bomb_explode),
        ("lightning_strike.wav", gen_lightning_strike),
        ("cross_blast.wav", gen_cross_blast),
        ("rainbow_activate.wav", gen_rainbow_activate),
        ("special_create.wav", gen_special_create),
        # Game flow
        ("level_start.wav", gen_level_start),
        ("level_complete.wav", gen_level_complete),
        ("game_over.wav", gen_game_over),
        # UI
        ("button_click.wav", gen_button_click),
        ("button_hover.wav", gen_button_hover),
        # Rewards
        ("star_earned.wav", gen_star_earned),
        ("crown_earned.wav", gen_crown_earned),
        ("move_warning.wav", gen_move_warning),
        # Gameplay
        ("combo_counter.wav", gen_combo_counter),
        ("chain_reaction.wav", gen_chain_reaction),
        ("gem_shatter.wav", gen_gem_shatter),
        ("power_up.wav", gen_power_up),
        # Shop
        ("shop_buy.wav", gen_shop_buy),
        ("shop_error.wav", gen_shop_error),
        # Meta
        ("achievement.wav", gen_achievement),
        ("daily_reward.wav", gen_daily_reward),
        # Effects
        ("whoosh.wav", gen_whoosh),
        ("sparkle.wav", gen_sparkle),
        ("rumble.wav", gen_rumble),
        ("electricity.wav", gen_electricity),
        ("magic_burst.wav", gen_magic_burst),
        ("coin_collect.wav", gen_coin_collect),
        # Fanfares
        ("fanfare_short.wav", gen_fanfare_short),
        ("intro_sting.wav", gen_intro_sting),
        ("countdown_beep.wav", gen_countdown_beep),
        ("victory_fanfare.wav", gen_victory_fanfare),
    ]

    print(f"Generating {len(sfx_generators)} sound effects...")
    print(f"Output directory: {OUTPUT_DIR}")
    print(f"Format: {SAMPLE_RATE}Hz, {CHANNELS}ch, {SAMPLE_WIDTH*8}-bit WAV")
    print("-" * 60)

    total_size = 0
    generated = 0
    errors = []

    for filename, gen_func in sfx_generators:
        try:
            print(f"  Generating {filename}...", end=" ")
            samples = gen_func()

            # Validate
            if not samples or len(samples) == 0:
                print("FAILED (empty samples)")
                errors.append(filename)
                continue

            duration = len(samples) / SAMPLE_RATE
            if duration < 0.1 or duration > 5.0:
                print(f"WARNING: duration={duration:.2f}s (outside typical range)")

            filepath = write_wav(filename, samples)
            file_size = os.path.getsize(filepath)
            total_size += file_size
            generated += 1
            print(f"OK ({duration:.2f}s, {file_size:,} bytes)")

        except Exception as e:
            print(f"FAILED ({e})")
            errors.append(filename)

    print("-" * 60)
    print(f"\nResults:")
    print(f"  Generated: {generated}/{len(sfx_generators)}")
    print(f"  Errors: {len(errors)}")
    if errors:
        print(f"  Failed files: {', '.join(errors)}")
    print(f"  Total size: {total_size:,} bytes ({total_size/1024:.1f} KB)")
    print(f"  Output dir: {OUTPUT_DIR}")

    # Verify all files exist
    print(f"\nVerifying output files...")
    wav_files = [f for f in os.listdir(OUTPUT_DIR) if f.endswith('.wav')]
    print(f"  Found {len(wav_files)} WAV files in output directory")

    return generated, total_size, errors


if __name__ == "__main__":
    random.seed(42)  # Reproducible output
    generated, total_size, errors = main()
