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
  isBossTile: boolean;
  isCorrupted: boolean;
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
  ['Spark Strike', 'Volt Vibe', 'Thunder Clash', 'Storm Surge', 'Blaze Burst', 'Shock Wave', 'Lightning Link', 'Power Pulse', 'Rampage Rush', 'Thunder Lord'],
  ['Heat Wave', 'Blaze Run', 'Magma Mix', 'Ember Echo', 'Fire Fury', 'Scorch Sync', 'Flame Fist', 'Ash Assault', 'Inferno Impact', 'Blaze Boss'],
  ['Downpour', 'Thunder Crack', 'Flood Force', 'Tempest Twin', 'Rain Rage', 'Lightning Lord', 'Cloudburst', 'Storm Sync', 'Gale Crash', 'Storm King'],
  ['Fire Fall', 'Crimson Arc', 'Blaze Blend', 'Ash Ambush', 'Ember Edge', 'Scorch Strike', 'Flame Front', 'Blaze Boss', 'Inferno Iron', 'Wildfire'],
  ['Ice Impact', 'Frost Force', 'Blizzard Blitz', 'Glacier Gale', 'Hail Storm', 'Arctic Assault', 'Freeze Frame', 'Permafrost', 'Cold Crush', 'Frost King'],
  ['Pixel Pop', 'Glitch Grid', 'Circuit Sync', 'Byte Burst', 'Laser Link', 'Holo Hype', 'Pulse Power', 'Matrix Match', 'Vibe Vector', 'Neon Nova'],
  ['Sugar Spike', 'Warpath', 'Combat Clash', 'Caramel Crush', 'Warfare Mix', 'Battle Blitz', 'Siege Storm', 'Warfront', 'Onslaught', 'Warlord Crown'],
  ['Gem Glint', 'Shard Shift', 'Prism Pulse', 'Quartz Quest', 'Diamond Dash', 'Opal Orbit', 'Sapphire Sync', 'Ruby Rush', 'Emerald Echo', 'Crystal King'],
  ['Void Strike', 'Arcane Array', 'Rune Rush', 'Enchant Edge', 'Dark Charm', 'Hex Harmony', 'Shadow Wave', 'Sorcery Sync', 'Void Master', 'Abyss Lord'],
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

// ─── Game Phase (EXPANDED) ──────────────────────────────────────────
export type GamePhase = 'menu' | 'levelSelect' | 'playing' | 'animating' | 'levelComplete' | 'gameOver' | 'aquarium' | 'shop' | 'gameFinished';

// ─── Match Types ────────────────────────────────────────────────────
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
export const BASE_SCORE = 50;
export const COMBO_MULTIPLIER = 0.5;
export const BOMB_BONUS = 100;
export const LIGHTNING_BONUS = 150;
export const CROSS_BONUS = 200;
export const RAINBOW_BONUS = 300;

// ─── Power-Up System ───────────────────────────────────────────────
export type PowerUpType = 'hammer' | 'shuffle' | 'extraMoves';
export const POWER_UPS: Record<PowerUpType, { name: string; emoji: string; description: string; cost: number }> = {
  hammer: { name: 'Storm Hammer', emoji: '🔨', description: 'Destroy any gem on the board', cost: 50 },
  shuffle: { name: 'Thunder Shuffle', emoji: '🔀', description: 'Reshuffle the entire board', cost: 30 },
  extraMoves: { name: 'Extra Moves', emoji: '➕', description: 'Add 5 extra moves', cost: 80 },
};

// ─── Gem Forge Combos ──────────────────────────────────────────────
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
  const reverse = [s2, s1].sort().join('+');
  if (FORGE_COMBOS[reverse]) return reverse;
  return null;
}

// ─── Daily Challenge ───────────────────────────────────────────────
export interface DailyChallenge {
  seed: number;
  date: string;
  name: string;
  emoji: string;
  modifier: string;
  modifierDesc: string;
  targetScore: number;
  moves: number;
  reward: number;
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
    seed, date: dateStr, name: `Daily: ${mod.name}`, emoji: mod.emoji,
    modifier: mod.modifier, modifierDesc: mod.modifierDesc,
    targetScore: 3000 + (seed % 5) * 500, moves: 20 + (seed % 3) * 3, reward: 2,
  };
}

export function getChapterForLevel(levelId: number): Chapter {
  const level = LEVELS.find(l => l.id === levelId);
  const chapterId = level?.chapterId ?? 1;
  return CHAPTERS.find(c => c.id === chapterId) ?? CHAPTERS[0];
}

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

// ═════════════════════════════════════════════════════════════════════
// ─── NEW: COIN & CURRENCY SYSTEM ────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════

export interface CoinPack {
  id: string;
  name: string;
  emoji: string;
  coins: number;
  price: number; // real money in cents (simulated)
  bonus: number;  // extra coins
  popular?: boolean;
  bestValue?: boolean;
}

export const COIN_PACKS: CoinPack[] = [
  { id: 'starter', name: 'Starter Pouch', emoji: '👛', coins: 100, price: 99, bonus: 0 },
  { id: 'silver', name: 'Silver Sack', emoji: '💰', coins: 500, price: 399, bonus: 50, popular: true },
  { id: 'gold', name: 'Gold Chest', emoji: '🏦', coins: 1500, price: 999, bonus: 300, bestValue: true },
  { id: 'diamond', name: 'Diamond Vault', emoji: '💎', coins: 5000, price: 2999, bonus: 1500 },
];

// ═════════════════════════════════════════════════════════════════════
// ─── NEW: AQUARIUM SYSTEM ───────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════

export type AquariumItemType = 'fish' | 'decoration' | 'skull' | 'candy' | 'plant' | 'treasure' | 'companion';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface AquariumItemDef {
  id: string;
  type: AquariumItemType;
  name: string;
  emoji: string;
  cost: number;
  coinIncome: number;  // coins per minute when in tank
  rarity: Rarity;
  description: string;
  size: 'small' | 'medium' | 'large';
}

export interface OwnedAquariumItem {
  uid: string;
  itemId: string;
  x: number;
  y: number;
  facingRight: boolean;
  speed: number;
  boughtAt: number;
}

export const AQUARIUM_ITEMS: AquariumItemDef[] = [
  // Fish - Common
  { id: 'goldfish', type: 'fish', name: 'Goldie', emoji: '🐟', cost: 50, coinIncome: 1, rarity: 'common', description: 'A classic golden fish!', size: 'small' },
  { id: 'bluefish', type: 'fish', name: 'Azure', emoji: '🐠', cost: 80, coinIncome: 1.5, rarity: 'common', description: 'A shimmering blue swimmer', size: 'small' },
  { id: 'puffer', type: 'fish', name: 'Puff Daddy', emoji: '🐡', cost: 120, coinIncome: 2, rarity: 'common', description: 'Don\'t make him angry!', size: 'medium' },
  // Fish - Rare
  { id: 'shark', type: 'fish', name: 'Finneas', emoji: '🦈', cost: 300, coinIncome: 5, rarity: 'rare', description: 'Tiny but fierce!', size: 'large' },
  { id: 'dolphin', type: 'fish', name: 'Splash', emoji: '🐬', cost: 400, coinIncome: 6, rarity: 'rare', description: 'Playful and profitable!', size: 'large' },
  { id: 'whale', type: 'fish', name: 'Moby', emoji: '🐋', cost: 500, coinIncome: 8, rarity: 'rare', description: 'Gentle giant of the deep', size: 'large' },
  // Fish - Epic
  { id: 'octopus', type: 'fish', name: 'Inky', emoji: '🐙', cost: 800, coinIncome: 12, rarity: 'epic', description: '8 arms of profit!', size: 'large' },
  { id: 'turtle', type: 'fish', name: 'Shelly', emoji: '🐢', cost: 600, coinIncome: 10, rarity: 'epic', description: 'Slow but steady income', size: 'medium' },
  // Fish - Legendary
  { id: 'dragon_fish', type: 'fish', name: 'Draco', emoji: '🐉', cost: 2000, coinIncome: 25, rarity: 'legendary', description: 'The mythical sea dragon!', size: 'large' },
  { id: 'mermaid', type: 'fish', name: 'Aria', emoji: '🧜', cost: 3000, coinIncome: 40, rarity: 'legendary', description: 'Enchanting wealth!', size: 'large' },

  // Skulls
  { id: 'skull_red', type: 'skull', name: 'Crimson Skull', emoji: '💀', cost: 150, coinIncome: 3, rarity: 'common', description: 'Spooky but profitable!', size: 'small' },
  { id: 'skull_pirate', type: 'skull', name: 'Pirate Bones', emoji: '☠️', cost: 400, coinIncome: 7, rarity: 'rare', description: 'Arrr, treasure awaits!', size: 'medium' },
  { id: 'skull_cyber', type: 'skull', name: 'Cyber Skull', emoji: '👾', cost: 1000, coinIncome: 15, rarity: 'epic', description: 'Digital doom = digital coins', size: 'medium' },

  // Candy Decorations
  { id: 'candy_cane', type: 'candy', name: 'Candy Cane', emoji: '🍬', cost: 60, coinIncome: 0.5, rarity: 'common', description: 'Sweet decoration!', size: 'small' },
  { id: 'lollipop_deco', type: 'candy', name: 'Giant Lollipop', emoji: '🍭', cost: 100, coinIncome: 1, rarity: 'common', description: 'Lick your way to riches', size: 'medium' },
  { id: 'cupcake_deco', type: 'candy', name: 'Frosty Cupcake', emoji: '🧁', cost: 200, coinIncome: 2, rarity: 'rare', description: 'Delicious and decorative', size: 'small' },
  { id: 'donut_deco', type: 'candy', name: 'Golden Donut', emoji: '🍩', cost: 350, coinIncome: 4, rarity: 'rare', description: 'Sprinkle-covered wealth', size: 'medium' },
  { id: 'chocolate_fountain', type: 'candy', name: 'Choco Falls', emoji: '🍫', cost: 700, coinIncome: 8, rarity: 'epic', description: 'A chocolate waterfall!', size: 'large' },

  // Plants
  { id: 'seaweed', type: 'plant', name: 'Wavy Weed', emoji: '🌿', cost: 30, coinIncome: 0.3, rarity: 'common', description: 'Gentle green waves', size: 'small' },
  { id: 'coral', type: 'plant', name: 'Coral Reef', emoji: '🪸', cost: 150, coinIncome: 2, rarity: 'common', description: 'Colorful and alive!', size: 'medium' },
  { id: 'mushroom', type: 'plant', name: 'Glow Shroom', emoji: '🍄', cost: 300, coinIncome: 4, rarity: 'rare', description: 'Eerie glow, shiny coins', size: 'small' },
  { id: 'cherry_tree', type: 'plant', name: 'Sakura Tree', emoji: '🌸', cost: 600, coinIncome: 7, rarity: 'epic', description: 'Beautiful blossoms of wealth', size: 'large' },

  // Treasure
  { id: 'chest', type: 'treasure', name: 'Treasure Chest', emoji: '📦', cost: 200, coinIncome: 3, rarity: 'common', description: 'What\'s inside?', size: 'medium' },
  { id: 'pearl', type: 'treasure', name: 'Giant Pearl', emoji: '🫧', cost: 500, coinIncome: 6, rarity: 'rare', description: 'Lustrous and valuable', size: 'small' },
  { id: 'crown', type: 'treasure', name: 'Sea Crown', emoji: '👑', cost: 1500, coinIncome: 20, rarity: 'epic', description: 'Rule the ocean!', size: 'medium' },
  { id: 'gem_treasure', type: 'treasure', name: 'Ocean Gem', emoji: '💎', cost: 5000, coinIncome: 60, rarity: 'legendary', description: 'The rarest treasure of all!', size: 'large' },

  // Companions
  { id: 'crab', type: 'companion', name: 'Pinchy', emoji: '🦀', cost: 80, coinIncome: 1.5, rarity: 'common', description: 'Side-walking buddy!', size: 'small' },
  { id: 'starfish', type: 'companion', name: 'Starry', emoji: '⭐', cost: 120, coinIncome: 2, rarity: 'common', description: 'A star of the tank', size: 'small' },
  { id: 'snail', type: 'companion', name: 'Speedy', emoji: '🐌', cost: 200, coinIncome: 3, rarity: 'rare', description: 'Not as slow as you think!', size: 'small' },
  { id: 'squid', type: 'companion', name: 'Squiggles', emoji: '🦑', cost: 500, coinIncome: 6, rarity: 'rare', description: 'Ink-redible companion!', size: 'medium' },
  { id: 'lobster', type: 'companion', name: 'Clawdia', emoji: '🦞', cost: 800, coinIncome: 10, rarity: 'epic', description: 'Fancy and fierce!', size: 'medium' },
  { id: 'shrimp', type: 'companion', name: 'Popcorn', emoji: '🦐', cost: 150, coinIncome: 2.5, rarity: 'common', description: 'Tiny but mighty!', size: 'small' },
];

export const AQUARIUM_THEMES = [
  { id: 'ocean', name: 'Deep Ocean', emoji: '🌊', bg: 'linear-gradient(180deg, #001a33 0%, #003366 30%, #004080 60%, #001a33 100%)', cost: 0 },
  { id: 'neon', name: 'Neon Reef', emoji: '🌃', bg: 'linear-gradient(180deg, #0a001a 0%, #1a0040 30%, #2a0060 60%, #0a001a 100%)', cost: 500 },
  { id: 'candy', name: 'Sugar Sea', emoji: '🍬', bg: 'linear-gradient(180deg, #1a001a 0%, #330033 30%, #4d004d 60%, #1a001a 100%)', cost: 800 },
  { id: 'volcano', name: 'Magma Depths', emoji: '🌋', bg: 'linear-gradient(180deg, #1a0500 0%, #331000 30%, #4d1a00 60%, #1a0500 100%)', cost: 1200 },
  { id: 'cosmic', name: 'Star Ocean', emoji: '🪐', bg: 'linear-gradient(180deg, #050510 0%, #0a0a30 30%, #0f0f50 60%, #050510 100%)', cost: 2000 },
];

// ═════════════════════════════════════════════════════════════════════
// ─── NEW: SHOP SYSTEM ───────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════

export interface ShopItemDef {
  id: string;
  category: 'powerUp' | 'special' | 'coinPack' | 'starter';
  name: string;
  emoji: string;
  cost: number;
  costType: 'coins' | 'ad';
  description: string;
  quantity: number;
  rarity: Rarity;
}

export const SHOP_ITEMS: ShopItemDef[] = [
  // Power-Ups
  { id: 'shop_hammer', category: 'powerUp', name: 'Storm Hammer ×3', emoji: '🔨', cost: 120, costType: 'coins', description: '3 hammers to smash gems!', quantity: 3, rarity: 'common' },
  { id: 'shop_shuffle', category: 'powerUp', name: 'Thunder Shuffle ×3', emoji: '🔀', cost: 80, costType: 'coins', description: '3 board reshuffles!', quantity: 3, rarity: 'common' },
  { id: 'shop_extraMoves', category: 'powerUp', name: 'Extra Moves ×3', emoji: '➕', cost: 200, costType: 'coins', description: '3 extra move packs!', quantity: 3, rarity: 'rare' },
  { id: 'shop_megaPack', category: 'powerUp', name: 'Mega Power Pack', emoji: '⚡', cost: 400, costType: 'coins', description: '3 of each power-up!', quantity: 9, rarity: 'epic' },
  // Special Abilities
  { id: 'shop_colorBomb', category: 'special', name: 'Color Bomb', emoji: '💣', cost: 150, costType: 'coins', description: 'Clear all gems of one color!', quantity: 1, rarity: 'rare' },
  { id: 'shop_timeFreeze', category: 'special', name: 'Time Freeze', emoji: '⏳', cost: 200, costType: 'coins', description: 'Freeze board for 10s to plan!', quantity: 1, rarity: 'epic' },
  { id: 'shop_luckyCharm', category: 'special', name: 'Lucky Charm', emoji: '🍀', cost: 250, costType: 'coins', description: 'Better gem drops for 5 moves!', quantity: 1, rarity: 'epic' },
  // Ad rewards
  { id: 'ad_coins', category: 'special', name: 'Watch Ad = 50 Coins', emoji: '📺', cost: 1, costType: 'ad', description: 'Watch a short video for coins!', quantity: 50, rarity: 'common' },
  { id: 'ad_powerup', category: 'special', name: 'Watch Ad = Power-Up', emoji: '📺', cost: 1, costType: 'ad', description: 'Watch a short video for a random power-up!', quantity: 1, rarity: 'common' },
  // Starter packs
  { id: 'starter_pack', category: 'starter', name: 'Beginner Bundle', emoji: '🎁', cost: 100, costType: 'coins', description: '2 hammers + 2 shuffles + 50 coins!', quantity: 1, rarity: 'common' },
];

// ═════════════════════════════════════════════════════════════════════
// ─── NEW: REVIVE SYSTEM ─────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════

export interface ReviveOption {
  type: 'coins' | 'ad' | 'freeAbility';
  name: string;
  emoji: string;
  cost: number;
  movesGranted: number;
  description: string;
}

export const REVIVE_OPTIONS: ReviveOption[] = [
  { type: 'ad', name: 'Watch Ad', emoji: '📺', cost: 0, movesGranted: 5, description: 'Watch a short video to continue!' },
  { type: 'coins', name: 'Coin Revive', emoji: '💰', cost: 100, movesGranted: 8, description: 'Spend 100 coins for 8 moves!' },
  { type: 'freeAbility', name: 'Last Chance', emoji: '🌟', cost: 0, movesGranted: 3, description: 'Free! 3 moves to try again!' },
];

// ═════════════════════════════════════════════════════════════════════
// ─── NEW: WOBBLE MASCOT MESSAGES (Cute & Silly) ─────────────────────
// ═════════════════════════════════════════════════════════════════════

export type MascotMood = 'happy' | 'excited' | 'worried' | 'sad' | 'celebrating' | 'thinking' | 'silly';

export const WOBBLE_MESSAGES = {
  greeting: [
    'Hiii! I\'m Wobble! 🫧', 'Ready to play? Hehe~ 🤭', 'Let\'s gooo! 🎀',
  ],
  levelStart: [
    'You got this! Hehe~ 💪', 'Ooh this looks fun! ✨', 'Watch out for tricky ones! 👀',
    'I believe in you! 🌟', 'Smash those gems! 💥', 'Take that! And that! Hehe~ ☝️',
  ],
  combo: [
    'WOAH! Go go go! 🔥', 'That was AMAZING! 🤩', 'More more MORE! 😆',
    'You\'re on FIRE! 🔥', 'I\'m shaking with excitement!! 🫧', 'HEHE INFINITE POWER! ⚡',
  ],
  lowMoves: [
    'Uh oh... careful now! 😰', 'Only a few left! Think think! 🤔',
    'Don\'t give up! You can do it! 💪', 'Wobble believes in you! 🥺',
  ],
  levelComplete: [
    'YAAAAY! You did it! 🎉', 'I knew you could! Hehe~ 😊',
    'Soooo awesome! 🌟', 'Wobble is PROUD! 🫧✨', 'Take THAT, level! 💪',
  ],
  gameOver: [
    'Aww nooo... but try again! 🥺', 'It\'s okay! Wobble still loves you! 💕',
    'That was close though! Try again? 🤗', 'Next time for SURE! Hehe~ 💪',
  ],
  frenzy: [
    '🔥 FRENZY FRENZY FRENZY!! 🔥', 'AHHH THIS IS INSANE! 😆🔥',
    'UNLIMITED POWER!! WOOOO! 🫧⚡',
  ],
  bossHit: [
    'SMASH THE BOSS! 💥', 'Take that, meanie! 😤', 'POW! Right in the face! 👊',
  ],
  bossDefeated: [
    'BOSS GO BYE-BYE! 🎉💀', 'YOU DEFEATED THE BIG GUY! 🏆', 'HEHE BOSS GOT WOBBLED! 🫧💥',
  ],
  hint: [
    'Try this one! 👉', 'Wobble sees a move! 👀', 'Over here over here! ☝️',
  ],
  shuffle: [
    'Shuffly wuffly! 🔀', 'New board, who dis? 🤭', 'Fresh start! Hehe~ ✨',
  ],
  aquarium: [
    'The fishies are hungry! 🐟', 'Feed them coins! Hehe~ 🪙', 'Pretty fishies! 🫧',
  ],
  shop: [
    'Buy buy buy! Hehe~ 🛒', 'Ooh shiny things! ✨', 'Treat yourself! 🎁',
  ],
  coinsEarned: [
    'Money money money! 💰', 'Cha-ching! Hehe~ 🪙', 'Wobble loves coins! 🫧💰',
  ],
  revive: [
    'Not done yet! Get up! 💪', 'One more chance! Hehe~ 🌟', 'Wobble revives you! 🫧✨',
  ],
  gameFinished: [
    'YOU DID EVERYTHING!! 🏆🎉', 'Wobble is SO proud! 🫧💕', 'LEGENDARY! No more levels! 🌟',
  ],
};

export function getWobbleMessage(category: keyof typeof WOBBLE_MESSAGES): string {
  const messages = WOBBLE_MESSAGES[category];
  return messages[Math.floor(Math.random() * messages.length)];
}

export function getMascotMoodForEvent(event: string): MascotMood {
  switch (event) {
    case 'combo': return 'excited';
    case 'lowMoves': return 'worried';
    case 'levelComplete': return 'celebrating';
    case 'gameOver': return 'sad';
    case 'frenzy': return 'excited';
    case 'bossHit': return 'excited';
    case 'bossDefeated': return 'celebrating';
    case 'hint': return 'thinking';
    case 'shuffle': return 'silly';
    case 'greeting': return 'happy';
    case 'levelStart': return 'happy';
    case 'aquarium': return 'silly';
    case 'shop': return 'excited';
    case 'coinsEarned': return 'excited';
    case 'revive': return 'happy';
    case 'gameFinished': return 'celebrating';
    default: return 'happy';
  }
}

// Legacy compatibility
export const CHARACTER_MESSAGES = WOBBLE_MESSAGES;
export function getCharacterMessage(category: keyof typeof WOBBLE_MESSAGES): string {
  return getWobbleMessage(category);
}
