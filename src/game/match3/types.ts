// ─── Season Types ⚡🔥🌪️❄️🌃💎🔮🚀 ──────────────────────────
export type Season = 'spring' | 'summer' | 'rainy' | 'autumn' | 'winter' | 'neon' | 'candy' | 'crystal' | 'mystic' | 'cosmic';

export interface Chapter {
  id: number;
  name: string;
  season: Season;
  emoji: string;
  storyIntro: string;
  storyOutro: string;
  colors: {
    bg1: string;
    bg2: string;
    bg3: string;
    accent: string;
    particle: string;
  };
}

export const CHAPTERS: Chapter[] = [
  {
    id: 1, name: 'Thunder Grove', season: 'spring', emoji: '⚡',
    storyIntro: 'The Storm Grove awakens! Lightning buds bloom with raw energy...',
    storyOutro: 'You\'ve electrified the grove! The storm bows to your power!',
    colors: { bg1: '#0d1b0e', bg2: '#1a3a1a', bg3: '#0a1f0a', accent: '#00ff88', particle: '#39ff14' },
  },
  {
    id: 2, name: 'Inferno Beach', season: 'summer', emoji: '🔥',
    storyIntro: 'The Blazing Shore burns bright! Molten candy waves crash on ember sands...',
    storyOutro: 'You\'ve conquered the inferno! The molten crown is yours!',
    colors: { bg1: '#1a0a00', bg2: '#3d1500', bg3: '#0d0500', accent: '#ff6b00', particle: '#ff9500' },
  },
  {
    id: 3, name: 'Storm Ridge', season: 'rainy', emoji: '⛈️',
    storyIntro: 'Thunder cracks the sky! Rain hammers the ridge as gems shimmer in the downpour...',
    storyOutro: 'You\'ve tamed the storm! Lightning itself obeys your combos!',
    colors: { bg1: '#0a0f1a', bg2: '#0d1b2a', bg3: '#050a12', accent: '#4fc3f7', particle: '#29b6f6' },
  },
  {
    id: 4, name: 'Ember Woods', season: 'autumn', emoji: '🔥',
    storyIntro: 'The forest burns with amber fury! Crimson leaves rain like fire...',
    storyOutro: 'The ember forest yields to your blazing combos!',
    colors: { bg1: '#1a0d00', bg2: '#2d1600', bg3: '#0f0800', accent: '#ff5722', particle: '#ff8a65' },
  },
  {
    id: 5, name: 'Frost Peak', season: 'winter', emoji: '❄️',
    storyIntro: 'The frozen summit bites with icy fury! Only the fierce survive...',
    storyOutro: 'You\'ve shattered the frost! The glacier king falls!',
    colors: { bg1: '#0a0f1a', bg2: '#101828', bg3: '#050810', accent: '#00e5ff', particle: '#80deea' },
  },
  {
    id: 6, name: 'Neon City', season: 'neon', emoji: '🌃',
    storyIntro: 'Welcome to Cyber-Sweet City, where candy meets raw voltage!',
    storyOutro: 'The neon grid bows to your combo mastery! You\'re legendary!',
    colors: { bg1: '#0a001a', bg2: '#150030', bg3: '#05000d', accent: '#00e5ff', particle: '#e040fb' },
  },
  {
    id: 7, name: 'Candy Warzone', season: 'candy', emoji: '👑',
    storyIntro: 'The Sugar Wars rage! Enter the most intense candy battlefield!',
    storyOutro: 'All hail the Candy Warlord! The battlefield is yours!',
    colors: { bg1: '#1a000d', bg2: '#2d001a', bg3: '#0f0008', accent: '#ff1744', particle: '#ff5252' },
  },
  {
    id: 8, name: 'Crystal Caves', season: 'crystal', emoji: '💎',
    storyIntro: 'Deep below lie the Crystal Caves... Sharp gems gleam with deadly beauty!',
    storyOutro: 'The crystals resonate with your power! Their radiance obeys you!',
    colors: { bg1: '#001a1a', bg2: '#002d2d', bg3: '#000d0d', accent: '#00e5ff', particle: '#26c6da' },
  },
  {
    id: 9, name: 'Void Realm', season: 'mystic', emoji: '🔮',
    storyIntro: 'The Void Realm tears open! Dark magic surges through every gem!',
    storyOutro: 'Your dark magic is unmatched! The void\'s power is yours!',
    colors: { bg1: '#0d001a', bg2: '#1a002d', bg3: '#08000f', accent: '#d500f9', particle: '#ea80fc' },
  },
  {
    id: 10, name: 'Cosmic Abyss', season: 'cosmic', emoji: '🚀',
    storyIntro: 'Plunge into the Candy Abyss! Stars die and are reborn as sugar!',
    storyOutro: 'You\'ve conquered the cosmos! You are the ULTIMATE Gemstorm Overlord! 🏆',
    colors: { bg1: '#050510', bg2: '#0a0a20', bg3: '#020208', accent: '#ffd600', particle: '#7c4dff' },
  },
];

// ─── Candy Types ⚡💎🔥 ────────────────────────────────────────────
export const GEM_COLORS = [
  { id: 'lollipop',  color: '#ff3d7f', glow: '#ff0844', gradient: 'from-rose-500 to-red-600',      emoji: '🍭', label: 'Lollipop' },
  { id: 'gummy',     color: '#00e676', glow: '#00c853', gradient: 'from-emerald-400 to-green-600',  emoji: '🟢', label: 'Gummy' },
  { id: 'chocolate', color: '#ff9100', glow: '#ff6d00', gradient: 'from-orange-500 to-amber-700',   emoji: '🍫', label: 'Chocolate' },
  { id: 'cupcake',   color: '#aa00ff', glow: '#7c0dff', gradient: 'from-purple-500 to-violet-700',  emoji: '🧁', label: 'Cupcake' },
  { id: 'candy',     color: '#00b0ff', glow: '#0091ea', gradient: 'from-cyan-400 to-blue-600',      emoji: '🍬', label: 'Candy' },
  { id: 'donut',     color: '#ffd600', glow: '#ffab00', gradient: 'from-yellow-400 to-orange-500',  emoji: '🍩', label: 'Donut' },
] as const;

export type GemType = 0 | 1 | 2 | 3 | 4 | 5;
export type SpecialType = 'none' | 'bomb' | 'lightning' | 'rainbow' | 'cross';

export interface Cell {
  id: string;
  type: GemType | null;
  special: SpecialType;
  row: number;
  col: number;
  isMatched: boolean;
  isNew: boolean;
  isDropping: boolean;
  dropDistance: number;
  isBossTile: boolean;   // Boss gem tile - damages boss when matched nearby
  isCorrupted: boolean;  // Void corruption - spreads if not cleared
}

export interface LevelDef {
  id: number;
  name: string;
  targetScore: number;
  moves: number;
  boardSize: number;
  description: string;
  emoji: string;
  chapterId: number;
  isBossLevel: boolean;
  bossHp: number;
  bossName: string;
  bossEmoji: string;
  hasCorruption: boolean;
}

// ─── Generate 100 Levels ────────────────────────────────────────────
const LEVEL_NAMES: string[][] = [
  // Chapter 1: Thunder Grove
  ['Spark Strike', 'Volt Vibe', 'Thunder Clash', 'Storm Surge', 'Blaze Burst', 'Shock Wave', 'Lightning Link', 'Power Pulse', 'Rampage Rush', 'Thunder Lord'],
  // Chapter 2: Inferno Beach
  ['Heat Wave', 'Blaze Run', 'Magma Mix', 'Ember Echo', 'Fire Fury', 'Scorch Sync', 'Flame Fist', 'Ash Assault', 'Inferno Impact', 'Blaze Boss'],
  // Chapter 3: Storm Ridge
  ['Downpour', 'Thunder Crack', 'Flood Force', 'Tempest Twin', 'Rain Rage', 'Lightning Lord', 'Cloudburst', 'Storm Sync', 'Gale Crash', 'Storm King'],
  // Chapter 4: Ember Woods
  ['Fire Fall', 'Crimson Arc', 'Blaze Blend', 'Ash Ambush', 'Ember Edge', 'Scorch Strike', 'Flame Front', 'Blaze Boss', 'Inferno Iron', 'Wildfire'],
  // Chapter 5: Frost Peak
  ['Ice Impact', 'Frost Force', 'Blizzard Blitz', 'Glacier Gale', 'Hail Storm', 'Arctic Assault', 'Freeze Frame', 'Permafrost', 'Cold Crush', 'Frost King'],
  // Chapter 6: Neon City
  ['Pixel Pop', 'Glitch Grid', 'Circuit Sync', 'Byte Burst', 'Laser Link', 'Holo Hype', 'Pulse Power', 'Matrix Match', 'Vibe Vector', 'Neon Nova'],
  // Chapter 7: Candy Warzone
  ['Sugar Spike', 'Warpath', 'Combat Clash', 'Caramel Crush', 'Warfare Mix', 'Battle Blitz', 'Siege Storm', 'Warfront', 'Onslaught', 'Warlord Crown'],
  // Chapter 8: Crystal Caves
  ['Gem Glint', 'Shard Shift', 'Prism Pulse', 'Quartz Quest', 'Diamond Dash', 'Opal Orbit', 'Sapphire Sync', 'Ruby Rush', 'Emerald Echo', 'Crystal King'],
  // Chapter 9: Void Realm
  ['Void Strike', 'Arcane Array', 'Rune Rush', 'Enchant Edge', 'Dark Charm', 'Hex Harmony', 'Shadow Wave', 'Sorcery Sync', 'Void Master', 'Abyss Lord'],
  // Chapter 10: Cosmic Abyss
  ['Star Shift', 'Nebula Net', 'Comet Chain', 'Orbit Order', 'Galaxy Grid', 'Pulsar Pop', 'Quasar Quest', 'Void Vortex', 'Supernova Sync', 'Cosmic Overlord'],
];

const LEVEL_EMOJIS = ['⚡','🔥','💥','🌪️','⚡','🔥','💎','💥','🌪️','👑','🔥','🌋','💥','🔥','⚡','🌋','💀','🔥','🌋','👑','⛈️','⚡','🌧️','⛈️','⚡','🌧️','💧','⚡','⛈️','👑','🔥','🍂','🍁','🔥','🍂','🔥','🔥','🍁','🔥','👑','❄️','🧊','🌨️','❄️','💎','🧊','🧊','❄️','🧊','👑','🌃','💜','⚡','🎮','💠','🔮','💡','🖥️','🌟','👑','⚔️','🗡️','💥','🔥','⚔️','🗡️','💀','🔥','⚔️','👑','💎','💠','🔮','✨','🔮','🌙','💫','⭐','🌟','🪄','🔮','💀','👑','🪐','💫','⭐','🌟','✨','🛸','🌌','🌠','💀','🚀','👑'];

const LEVEL_DESCS: string[][] = [
  ['Strike first!', 'Volt out!', 'Thunder time!', 'Surge ahead!', 'Burst through!', 'Shock the grid!', 'Link the lightning!', 'Pulse power!', 'Rampage mode!', 'Lord of thunder!'],
  ['Feel the heat!', 'Run the blaze!', 'Mix the magma!', 'Echo the embers!', 'Fuel the fury!', 'Sync the scorch!', 'Fist of flame!', 'Ash assault!', 'Inferno impact!', 'Boss of the blaze!'],
  ['Downpour incoming!', 'Crack the sky!', 'Flood force!', 'Twin tempest!', 'Rain rage!', 'Lord of lightning!', 'Burst the clouds!', 'Storm sync!', 'Gale crash!', 'King of storms!'],
  ['Fire falls!', 'Crimson arc!', 'Blend the blaze!', 'Ambush the ash!', 'Edge of ember!', 'Strike & scorch!', 'Flame front!', 'Boss the blaze!', 'Iron inferno!', 'WILDFIRE!'],
  ['Ice impact!', 'Force the frost!', 'Blitz the blizzard!', 'Gale of glacier!', 'Storm of hail!', 'Arctic assault!', 'Frame freeze!', 'Permafrost!', 'Cold crush!', 'King of frost!'],
  ['Pixel perfect!', 'Glitch the grid!', 'Circuit synced!', 'Burst the bytes!', 'Laser linked!', 'Holographic hype!', 'Power pulse!', 'Matrix matched!', 'Vibe vector!', 'Neon nova!'],
  ['Sugar spike!', 'Warpath open!', 'Clash of candy!', 'Crush the caramel!', 'Warfare mix!', 'Blitz battle!', 'Storm the siege!', 'Frontline fury!', 'Total onslaught!', 'Warlord crown!'],
  ['Gems are glinting!', 'Shift the shards!', 'Pulse the prism!', 'Quest for quartz!', 'Diamond dash!', 'Orbit the opal!', 'Sync sapphires!', 'Rush the rubies!', 'Echo emeralds!', 'Crystal king!'],
  ['Strike the void!', 'Arcane arrays!', 'Runic rush!', 'Edge of enchant!', 'Dark charms!', 'Hex harmony!', 'Shadow waves!', 'Sorcery sync!', 'Master the void!', 'Lord of abyss!'],
  ['Shift the stars!', 'Net the nebula!', 'Chain comets!', 'Order the orbit!', 'Grid the galaxy!', 'Pop the pulsar!', 'Quest the quasar!', 'Vortex the void!', 'Sync supernova!', 'OVERLORD!'],
];

// Boss definitions for every 10th level
const BOSSES = [
  { name: 'Thunder Titan', emoji: '👹', hp: 800 },
  { name: 'Inferno Drake', emoji: '🐉', hp: 1200 },
  { name: 'Storm Leviathan', emoji: '🐙', hp: 1600 },
  { name: 'Ember Wendigo', emoji: '🦊', hp: 2000 },
  { name: 'Frost Colossus', emoji: '🧊', hp: 2500 },
  { name: 'Neon Overlord', emoji: '🤖', hp: 3000 },
  { name: 'Candy Warlord', emoji: '💀', hp: 3500 },
  { name: 'Crystal Hydra', emoji: '🐍', hp: 4000 },
  { name: 'Void Phantom', emoji: '👻', hp: 4500 },
  { name: 'Cosmic Devourer', emoji: '🛸', hp: 5000 },
];

export const LEVELS: LevelDef[] = [];
for (let ch = 0; ch < 10; ch++) {
  for (let l = 0; l < 10; l++) {
    const id = ch * 10 + l + 1;
    const difficulty = Math.floor((id - 1) / 5);
    const baseTarget = 800 + difficulty * 600 + (l * 200);
    const baseMoves = Math.max(8, 25 - Math.floor(id / 7));
    const isBossLevel = id % 10 === 0;
    const bossIdx = Math.floor((id - 1) / 10);
    LEVELS.push({
      id,
      name: LEVEL_NAMES[ch][l],
      targetScore: baseTarget,
      moves: baseMoves,
      boardSize: 8,
      description: LEVEL_DESCS[ch][l],
      emoji: LEVEL_EMOJIS[(ch * 10 + l) % LEVEL_EMOJIS.length],
      chapterId: ch + 1,
      isBossLevel,
      bossHp: isBossLevel ? BOSSES[bossIdx].hp : 0,
      bossName: isBossLevel ? BOSSES[bossIdx].name : '',
      bossEmoji: isBossLevel ? BOSSES[bossIdx].emoji : '',
      hasCorruption: id >= 25 && id % 3 === 0,
    });
  }
}

export type GamePhase = 'menu' | 'levelSelect' | 'playing' | 'animating' | 'levelComplete' | 'gameOver';

export interface MatchGroup {
  cells: number[];
  isHorizontal: boolean;
  length: number;
}

export interface ScorePopup {
  id: string;
  x: number;
  y: number;
  value: number;
  combo: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  color: string;
  dx: number;
  dy: number;
  life: number;
  size: number;
}

// Weather/season particle for background
export interface WeatherParticle {
  id: number;
  x: number;
  y: number;
  speed: number;
  size: number;
  opacity: number;
  drift: number;
  rotation: number;
  type: 'rain' | 'snow' | 'leaf' | 'petal' | 'spark' | 'star' | 'neon' | 'crystal' | 'magic' | 'cosmic';
}

export const BOARD_SIZE = 8;
export const NUM_GEM_TYPES = 6;

// Scoring
export const BASE_SCORE = 50;
export const COMBO_MULTIPLIER = 0.5;
export const BOMB_BONUS = 100;
export const LIGHTNING_BONUS = 150;
export const CROSS_BONUS = 200;
export const RAINBOW_BONUS = 300;

// ─── UNIQUE FEATURE: Power-Up System ──────────────────────────────
export type PowerUpType = 'hammer' | 'shuffle' | 'extraMoves';
export const POWER_UPS: Record<PowerUpType, { name: string; emoji: string; description: string; cost: number }> = {
  hammer: { name: 'Storm Hammer', emoji: '🔨', description: 'Destroy any gem on the board', cost: 3 },
  shuffle: { name: 'Thunder Shuffle', emoji: '🔀', description: 'Reshuffle the entire board', cost: 2 },
  extraMoves: { name: 'Extra Moves', emoji: '➕', description: 'Add 5 extra moves', cost: 4 },
};

// ─── UNIQUE FEATURE: Gem Forge Combos ─────────────────────────────
export type ForgeComboType = 'megaBomb' | 'thunderStorm' | 'chainNova' | 'amplifiedCross' | 'targetedRainbow' | 'annihilate';

export const FORGE_COMBOS: Record<string, { name: string; emoji: string; description: string }> = {
  'bomb+bomb': { name: 'MEGA BOMB', emoji: '💥', description: 'Massive 5×5 explosion!' },
  'lightning+lightning': { name: 'THUNDERSTORM', emoji: '⛈️', description: 'Clears 2 rows + 2 columns!' },
  'bomb+lightning': { name: 'CHAIN NOVA', emoji: '🔥', description: 'Bomb radius + lightning cross!' },
  'bomb+cross': { name: 'ANNIHILATE', emoji: '💀', description: '5×5 bomb + extended cross!' },
  'lightning+cross': { name: 'PLASMA FIELD', emoji: '⚡', description: 'Full row + column + cross!' },
  'cross+cross': { name: 'HYPER CROSS', emoji: '✦', description: 'Double-wide cross pattern!' },
  'rainbow+any': { name: 'PRISMATIC SURGE', emoji: '🌈', description: 'Clears most common type + special effect!' },
};

export function getForgeComboKey(s1: SpecialType, s2: SpecialType): string | null {
  if (s1 === 'none' || s2 === 'none') return null;
  if (s1 === 'rainbow' || s2 === 'rainbow') return 'rainbow+any';
  const sorted = [s1, s2].sort().join('+');
  if (FORGE_COMBOS[sorted]) return sorted;
  // Try reverse
  const reverse = [s2, s1].sort().join('+');
  if (FORGE_COMBOS[reverse]) return reverse;
  return null;
}

// ─── UNIQUE FEATURE: Daily Challenge ──────────────────────────────
export interface DailyChallenge {
  seed: number;
  date: string;
  name: string;
  emoji: string;
  modifier: string;
  modifierDesc: string;
  targetScore: number;
  moves: number;
  reward: number; // power-up coins
}

export function getDailyChallenge(): DailyChallenge {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

  const modifiers = [
    { name: 'Frenzy Start', modifier: 'frenzyStart', modifierDesc: 'Frenzy Mode starts active!', emoji: '🔥' },
    { name: 'Bomb Rain', modifier: 'bombRain', modifierDesc: 'Bombs drop every 3 moves!', emoji: '💣' },
    { name: 'Triple Score', modifier: 'tripleScore', modifierDesc: 'All scores tripled!', emoji: '⚡' },
    { name: 'Fewer Types', modifier: 'fewerTypes', modifierDesc: 'Only 4 gem types on board!', emoji: '💎' },
    { name: 'Shuffle Zone', modifier: 'shuffleZone', modifierDesc: 'Board reshuffles every 5 moves!', emoji: '🔀' },
  ];

  const modIdx = seed % modifiers.length;
  const mod = modifiers[modIdx];

  return {
    seed,
    date: dateStr,
    name: `Daily: ${mod.name}`,
    emoji: mod.emoji,
    modifier: mod.modifier,
    modifierDesc: mod.modifierDesc,
    targetScore: 3000 + (seed % 5) * 500,
    moves: 20 + (seed % 3) * 3,
    reward: 2,
  };
}

// Helper to get chapter for a level
export function getChapterForLevel(levelId: number): Chapter {
  const level = LEVELS.find(l => l.id === levelId);
  const chapterId = level?.chapterId ?? 1;
  return CHAPTERS.find(c => c.id === chapterId) ?? CHAPTERS[0];
}

// Helper to get season particle type
export function getSeasonParticleType(season: Season): WeatherParticle['type'] {
  switch (season) {
    case 'spring': return 'spark';
    case 'summer': return 'spark';
    case 'rainy': return 'rain';
    case 'autumn': return 'leaf';
    case 'winter': return 'snow';
    case 'neon': return 'neon';
    case 'candy': return 'star';
    case 'crystal': return 'crystal';
    case 'mystic': return 'magic';
    case 'cosmic': return 'cosmic';
  }
}

// Character messages - edgy/action style
export const CHARACTER_MESSAGES = {
  levelStart: [
    'Let\'s CRUSH it! ⚡', 'Dominate! 💪', 'Unleash chaos! 🔥', 'Strike hard! ⚡', 'Combo time! 🔥',
  ],
  combo: [
    'BRUTAL! ⚡', 'DEVASTATING! 💥', 'OVERWHELM! 🔥', 'MEGA STRIKE! ⚡', 'LEGENDARY! 👑',
  ],
  lowMoves: [
    'No retreat! 😤', 'Fight on! 💪', 'Final push! ⚡',
  ],
  levelComplete: [
    'DOMINATED! 🏆', 'ABSOLUTE POWER! ⚡', 'CRUSHED IT! 🔥', 'UNSTOPPABLE! 💥', 'VICTORIOUS! 👑',
  ],
  gameOver: [
    'Not over yet! 😤', 'Rise again! 💪', 'Come back stronger! 🔥',
  ],
  shuffle: [
    'Remix! 🔀', 'Fresh chaos! 🆕', 'New strike! ⚡',
  ],
  hint: [
    'Strike here! 👆', 'Target locked! 🎯', 'Weak spot! 👉',
  ],
  frenzy: [
    '🔥 FRENZY MODE! 🔥', '⚡ UNLEASH THE STORM! ⚡', '💀 TOTAL CHAOS! 💀',
  ],
  bossHit: [
    'DIRECT HIT! 💥', 'BOSS DAMAGE! ⚡', 'CRITICAL STRIKE! 🔥',
  ],
  bossDefeated: [
    'BOSS ELIMINATED! 🏆', 'DOMINATED! 👑', 'THE BEAST FALLS! 💀',
  ],
  forgeCombo: [
    'GEM FORGE! ⚡', 'MEGA COMBO! 💥', 'FORGED POWER! 🔥',
  ],
};

export function getCharacterMessage(category: keyof typeof CHARACTER_MESSAGES): string {
  const messages = CHARACTER_MESSAGES[category];
  return messages[Math.floor(Math.random() * messages.length)];
}
