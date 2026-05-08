// ─── Synthesized Sound System with Background Music ────────────────
// All sounds are generated procedurally - zero copyright issues!

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicPlaying = false;
let musicNodes: OscillatorNode[] = [];
let musicTimeouts: ReturnType<typeof setTimeout>[] = [];
let musicInterval: ReturnType<typeof setInterval> | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.6;
    masterGain.connect(audioCtx.destination);

    sfxGain = audioCtx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(masterGain);

    musicGain = audioCtx.createGain();
    musicGain.gain.value = 0.12;
    musicGain.connect(masterGain);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function getSfxGain(): GainNode {
  getCtx();
  return sfxGain!;
}

function getMusicGain(): GainNode {
  getCtx();
  return musicGain!;
}

// ─── Sound Effects ──────────────────────────────────────────────────

export function playSwap() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.1);
  g.gain.setValueAtTime(0.3, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  osc.connect(g).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.15);
}

export function playMatch(comboLevel: number = 1) {
  const ctx = getCtx();
  const gain = getSfxGain();
  const baseFreq = 500 + comboLevel * 100;
  const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.2);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.08);
    osc.stop(ctx.currentTime + i * 0.08 + 0.25);
  });
}

export function playBomb() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const bufferSize = ctx.sampleRate * 0.4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.4, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  source.connect(filter).connect(g).connect(gain);
  source.start(ctx.currentTime);
  const osc = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(120, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.3);
  g2.gain.setValueAtTime(0.5, ctx.currentTime);
  g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  osc.connect(g2).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.35);
}

export function playLightning() {
  const ctx = getCtx();
  const gain = getSfxGain();
  for (let i = 0; i < 6; i++) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 800 + i * 400;
    g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.04 + 0.08);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.04);
    osc.stop(ctx.currentTime + i * 0.04 + 0.1);
  }
}

export function playRainbow() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const notes = [523, 659, 784, 1047, 1319, 1568];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.1);
    osc.stop(ctx.currentTime + i * 0.1 + 0.35);
  });
}

export function playCross() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const g = ctx.createGain();
  osc1.type = 'square';
  osc1.frequency.value = 440;
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(880, ctx.currentTime);
  osc2.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.3);
  g.gain.setValueAtTime(0.15, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  osc1.connect(g);
  osc2.connect(g);
  g.connect(gain);
  osc1.start(ctx.currentTime);
  osc2.start(ctx.currentTime);
  osc1.stop(ctx.currentTime + 0.35);
  osc2.stop(ctx.currentTime + 0.35);
}

export function playLevelComplete() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const melody = [523, 659, 784, 1047, 784, 1047, 1319];
  const durations = [0.12, 0.12, 0.12, 0.2, 0.12, 0.12, 0.4];
  let time = ctx.currentTime;
  melody.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.3, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + durations[i] + 0.05);
    osc.connect(g).connect(gain);
    osc.start(time);
    osc.stop(time + durations[i] + 0.1);
    time += durations[i];
  });
}

export function playGameOver() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const notes = [440, 370, 311, 261];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.2);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.3);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.2);
    osc.stop(ctx.currentTime + i * 0.2 + 0.35);
  });
}

export function playClick() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 1000;
  g.gain.setValueAtTime(0.15, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
  osc.connect(g).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.07);
}

export function playShuffle() {
  const ctx = getCtx();
  const gain = getSfxGain();
  for (let i = 0; i < 5; i++) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 300 + Math.random() * 500;
    g.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.08);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.06);
    osc.stop(ctx.currentTime + i * 0.06 + 0.1);
  }
}

export function playInvalidSwap() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(200, ctx.currentTime);
  osc.frequency.setValueAtTime(150, ctx.currentTime + 0.08);
  g.gain.setValueAtTime(0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  osc.connect(g).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.16);
}

export function playCombo(level: number) {
  const ctx = getCtx();
  const gain = getSfxGain();
  const baseFreq = 600 + level * 150;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 2, ctx.currentTime + 0.15);
  g.gain.setValueAtTime(0.3, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
  osc.connect(g).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.3);
}

// ─── UNIQUE: Frenzy Mode Sound ──────────────────────────────────────
export function playFrenzyActivate() {
  const ctx = getCtx();
  const gain = getSfxGain();
  // Rising power-up sound
  const osc1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(200, ctx.currentTime);
  osc1.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.5);
  g1.gain.setValueAtTime(0.2, ctx.currentTime);
  g1.gain.setValueAtTime(0.25, ctx.currentTime + 0.3);
  g1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
  osc1.connect(g1).connect(gain);
  osc1.start(ctx.currentTime);
  osc1.stop(ctx.currentTime + 0.65);

  // Impact chord
  const chord = [523, 659, 784, 1047];
  chord.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.15, ctx.currentTime + 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4 + 0.4);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + 0.4);
    osc.stop(ctx.currentTime + 0.8);
  });
}

// ─── UNIQUE: Boss Hit Sound ─────────────────────────────────────────
export function playBossHit() {
  const ctx = getCtx();
  const gain = getSfxGain();
  // Impact + metallic ring
  const bufferSize = ctx.sampleRate * 0.15;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.3, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1000;
  source.connect(filter).connect(g).connect(gain);
  source.start(ctx.currentTime);

  // Metallic ring
  const osc = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 800;
  g2.gain.setValueAtTime(0.2, ctx.currentTime);
  g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  osc.connect(g2).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.35);
}

// ─── UNIQUE: Boss Defeat Sound ──────────────────────────────────────
export function playBossDefeat() {
  const ctx = getCtx();
  const gain = getSfxGain();
  // Epic descending explosion
  const osc1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(1200, ctx.currentTime);
  osc1.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.8);
  g1.gain.setValueAtTime(0.3, ctx.currentTime);
  g1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
  osc1.connect(g1).connect(gain);
  osc1.start(ctx.currentTime);
  osc1.stop(ctx.currentTime + 1.05);

  // Victory notes
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.25, ctx.currentTime + 0.3 + i * 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3 + i * 0.1 + 0.3);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + 0.3 + i * 0.1);
    osc.stop(ctx.currentTime + 0.3 + i * 0.1 + 0.35);
  });
}

// ─── UNIQUE: Gem Forge Combo Sound ──────────────────────────────────
export function playForgeCombo() {
  const ctx = getCtx();
  const gain = getSfxGain();
  // Power building + release
  for (let i = 0; i < 8; i++) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = i < 4 ? 'sawtooth' : 'square';
    osc.frequency.value = 200 + i * 200;
    g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.05 + 0.15);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.05);
    osc.stop(ctx.currentTime + i * 0.05 + 0.2);
  }
  // Final boom
  const bufferSize = ctx.sampleRate * 0.5;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.35, ctx.currentTime + 0.35);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  source.connect(filter).connect(g).connect(gain);
  source.start(ctx.currentTime + 0.35);
}

// ─── UNIQUE: Power-Up Use Sound ─────────────────────────────────────
export function playPowerUp() {
  const ctx = getCtx();
  const gain = getSfxGain();
  const notes = [600, 800, 1000, 1200];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.15);
    osc.connect(g).connect(gain);
    osc.start(ctx.currentTime + i * 0.06);
    osc.stop(ctx.currentTime + i * 0.06 + 0.2);
  });
}

// ─── Background Music System ────────────────────────────────────────
const MUSIC_SCALES: Record<string, number[]> = {
  spring:  [261, 294, 330, 349, 392, 440, 494, 523],
  summer:  [294, 330, 370, 392, 440, 494, 554, 587],
  rainy:   [261, 293, 311, 349, 370, 415, 466, 523],
  autumn:  [261, 294, 311, 349, 392, 415, 466, 523],
  winter:  [261, 293, 311, 349, 392, 440, 466, 523],
  neon:    [261, 311, 370, 392, 466, 494, 554, 622],
  candy:   [294, 330, 370, 440, 494, 554, 587, 659],
  crystal: [261, 349, 392, 523, 587, 698, 784, 1047],
  mystic:  [220, 247, 261, 330, 370, 392, 440, 494],
  cosmic:  [196, 220, 261, 294, 349, 392, 440, 523],
};

function playMusicNote(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08) {
  const ctx = getCtx();
  const gain = getMusicGain();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(volume, ctx.currentTime);
  g.gain.setValueAtTime(volume * 0.8, ctx.currentTime + duration * 0.6);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(g).connect(gain);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
  musicNodes.push(osc);
}

function playMusicChord(freqs: number[], duration: number, volume = 0.04) {
  freqs.forEach(f => playMusicNote(f, duration, 'sine', volume));
}

function playBassNote(freq: number, duration: number) {
  playMusicNote(freq / 2, duration, 'triangle', 0.06);
}

function generateMusicLoop(season: string) {
  const scale = MUSIC_SCALES[season] || MUSIC_SCALES.spring;
  const tempo = season === 'neon' ? 0.15 : season === 'cosmic' ? 0.4 : 0.25;

  const melodyPattern = [];
  for (let i = 0; i < 8; i++) {
    melodyPattern.push(scale[Math.floor(Math.random() * scale.length)]);
  }

  const bassRoot = scale[0];
  const bassFifth = scale[4];

  let noteIndex = 0;
  let beat = 0;

  function playBeat() {
    if (!musicPlaying) return;

    const beatInMeasure = beat % 8;

    if (beatInMeasure % 2 === 0) {
      const note = melodyPattern[noteIndex % melodyPattern.length];
      playMusicNote(note, tempo * 1.8, 'sine', 0.06);
      noteIndex++;
    }

    if (beatInMeasure === 0) {
      playBassNote(bassRoot, tempo * 3);
    } else if (beatInMeasure === 4) {
      playBassNote(bassFifth, tempo * 3);
    }

    if (beatInMeasure === 0 && beat % 16 < 8) {
      playMusicChord([scale[0], scale[2], scale[4]], tempo * 4, 0.025);
    } else if (beatInMeasure === 0 && beat % 16 >= 8) {
      playMusicChord([scale[1], scale[3], scale[5]], tempo * 4, 0.025);
    }

    if ((season === 'neon' || season === 'cosmic') && beatInMeasure === 0) {
      playMusicNote(scale[Math.floor(Math.random() * 3)] * 2, tempo * 8, 'sawtooth', 0.015);
    }

    beat++;

    if (beat % 32 === 0) {
      for (let i = 0; i < melodyPattern.length; i++) {
        melodyPattern[i] = scale[Math.floor(Math.random() * scale.length)];
      }
    }
  }

  musicInterval = setInterval(playBeat, tempo * 1000);
}

export function startMusic(season: string = 'spring') {
  if (musicPlaying) return;
  musicPlaying = true;
  generateMusicLoop(season);
}

export function stopMusic() {
  musicPlaying = false;
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  musicNodes.forEach(n => {
    try { n.stop(); } catch {}
  });
  musicNodes = [];
  musicTimeouts.forEach(t => clearTimeout(t));
  musicTimeouts = [];
}

export function changeMusicSeason(season: string) {
  if (musicPlaying) {
    stopMusic();
    musicPlaying = true;
    generateMusicLoop(season);
  }
}

export function setMusicVolume(vol: number) {
  const g = getMusicGain();
  g.gain.setValueAtTime(vol * 0.2, getCtx().currentTime);
}

export function setSfxVolume(vol: number) {
  const g = getSfxGain();
  g.gain.setValueAtTime(vol * 0.5, getCtx().currentTime);
}

export function isMusicPlaying(): boolean {
  return musicPlaying;
}
