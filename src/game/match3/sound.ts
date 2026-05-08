// ─── Audio File Playback System ─────────────────────────────────────
// Loads and plays real WAV audio files from /audio/sfx/ and /audio/music/

// ─── Volume State ──────────────────────────────────────────────────
let sfxVolume = 0.5;
let musicVolume = 0.12;
const SFX_POOL_SIZE = 12;

// ─── Audio Element Pool for SFX ────────────────────────────────────
// Reuse Audio elements to avoid creating new objects on every play.
// The pool allows overlapping sounds (e.g. rapid match combos).
const sfxPool: HTMLAudioElement[] = [];
let sfxPoolIndex = 0;

function getSfxElement(): HTMLAudioElement {
  if (sfxPool.length < SFX_POOL_SIZE) {
    const el = new Audio();
    el.volume = sfxVolume;
    sfxPool.push(el);
    return el;
  }
  const el = sfxPool[sfxPoolIndex % SFX_POOL_SIZE];
  sfxPoolIndex++;
  // Stop any currently playing sound on this element before reuse
  el.pause();
  el.currentTime = 0;
  return el;
}

// ─── Music State ───────────────────────────────────────────────────
let musicEl: HTMLAudioElement | null = null;
let musicPlaying = false;
let currentSeason = 'spring';

// ─── Autoplay Policy ───────────────────────────────────────────────
// Browsers block audio playback until the user interacts with the page.
// We track whether we've unlocked and attempt to resume on first play.
let audioUnlocked = false;

function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  // Some browsers still need a user-gesture resume; we handle that
  // by calling play() inside click/keydown handlers which these
  // functions already are.
}

if (typeof document !== 'undefined') {
  const unlockHandler = () => {
    audioUnlocked = true;
    document.removeEventListener('click', unlockHandler);
    document.removeEventListener('keydown', unlockHandler);
    document.removeEventListener('touchstart', unlockHandler);
  };
  document.addEventListener('click', unlockHandler, { once: true });
  document.addEventListener('keydown', unlockHandler, { once: true });
  document.addEventListener('touchstart', unlockHandler, { once: true });
}

// ─── SFX Playback Helper ──────────────────────────────────────────
function playSfx(path: string): void {
  try {
    const el = getSfxElement();
    el.src = path;
    el.volume = sfxVolume;
    el.play().catch(() => {
      // Autoplay blocked – will work after user interaction
    });
  } catch {
    // Silently fail – audio is non-critical
  }
}

// ─── Sound Effect Functions ────────────────────────────────────────

export function playSwap() {
  playSfx('/audio/sfx/gem_swap.wav');
}

export function playMatch(comboLevel: number = 1) {
  const idx = Math.min(Math.max(Math.round(comboLevel), 1), 5);
  playSfx(`/audio/sfx/match_0${idx}.wav`);
}

export function playBomb() {
  playSfx('/audio/sfx/bomb_explode.wav');
}

export function playLightning() {
  playSfx('/audio/sfx/lightning_strike.wav');
}

export function playRainbow() {
  playSfx('/audio/sfx/rainbow_activate.wav');
}

export function playCross() {
  playSfx('/audio/sfx/cross_blast.wav');
}

export function playLevelComplete() {
  playSfx('/audio/sfx/level_complete.wav');
}

export function playGameOver() {
  playSfx('/audio/sfx/game_over.wav');
}

export function playClick() {
  playSfx('/audio/sfx/button_click.wav');
}

export function playShuffle() {
  playSfx('/audio/sfx/chain_reaction.wav');
}

export function playInvalidSwap() {
  playSfx('/audio/sfx/ui_negative_01.wav');
}

// Combo levels map to named combo sounds:
//   1 → sweet, 2 → great, 3 → super, 4 → mega, 5+ → legendary
const COMBO_FILES = [
  '/audio/sfx/combo_sweet.wav',
  '/audio/sfx/combo_great.wav',
  '/audio/sfx/combo_super.wav',
  '/audio/sfx/combo_mega.wav',
  '/audio/sfx/combo_legendary.wav',
];

export function playCombo(level: number) {
  const idx = Math.min(Math.max(level, 1), COMBO_FILES.length) - 1;
  playSfx(COMBO_FILES[idx]);
}

export function playFrenzyActivate() {
  playSfx('/audio/sfx/powerup_activate_01.wav');
}

export function playBossHit() {
  playSfx('/audio/sfx/rumble.wav');
}

export function playBossDefeat() {
  playSfx('/audio/sfx/victory_fanfare.wav');
}

export function playForgeCombo() {
  playSfx('/audio/sfx/special_create.wav');
}

export function playPowerUp() {
  playSfx('/audio/sfx/power_up.wav');
}

// ─── Background Music ─────────────────────────────────────────────

const SEASON_MUSIC: Record<string, string> = {
  spring:  '/audio/music/game_play_01.wav',
  summer:  '/audio/music/game_play_01.wav',
  rainy:   '/audio/music/game_play_03.wav',
  autumn:  '/audio/music/game_play_02.wav',
  winter:  '/audio/music/game_play_03.wav',
  neon:    '/audio/music/main_menu.wav',
  candy:   '/audio/music/game_play_01.wav',
  crystal: '/audio/music/game_play_04.wav',
  mystic:  '/audio/music/mysterious.wav',
  cosmic:  '/audio/music/boss_battle.wav',
};

function getMusicPath(season: string): string {
  return SEASON_MUSIC[season] || SEASON_MUSIC.spring;
}

export function startMusic(season: string = 'spring') {
  if (musicPlaying) return;
  currentSeason = season;
  musicPlaying = true;

  if (musicEl) {
    musicEl.pause();
    musicEl.removeAttribute('src');
  }

  musicEl = new Audio();
  musicEl.loop = true;
  musicEl.volume = musicVolume;
  musicEl.src = getMusicPath(season);

  musicEl.play().catch(() => {
    // Autoplay blocked – will start after user interaction
  });
}

export function stopMusic() {
  musicPlaying = false;
  if (musicEl) {
    musicEl.pause();
    musicEl.currentTime = 0;
  }
}

export function changeMusicSeason(season: string) {
  if (!musicPlaying) return;
  if (season === currentSeason) return;

  currentSeason = season;
  if (musicEl) {
    const wasPlaying = !musicEl.paused;
    musicEl.pause();
    musicEl.src = getMusicPath(season);
    musicEl.currentTime = 0;
    if (wasPlaying) {
      musicEl.play().catch(() => {});
    }
  }
}

export function setMusicVolume(vol: number) {
  musicVolume = Math.max(0, Math.min(1, vol));
  if (musicEl) {
    musicEl.volume = musicVolume;
  }
}

export function setSfxVolume(vol: number) {
  sfxVolume = Math.max(0, Math.min(1, vol));
}

export function isMusicPlaying(): boolean {
  return musicPlaying;
}
