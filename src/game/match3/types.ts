// ─── Season Types 🌸☀️🌧️🍂❄️🌃🍬💎🔮🚀 ──────────────────────────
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
    id: 1, name: 'Spring Garden', season: 'spring', emoji: '🌸',
    storyIntro: 'Welcome to the Sweetlands! The flowers are blooming and candies are everywhere...',
    storyOutro: 'The garden is in full bloom! You\'ve mastered the spring breeze!',
    colors: { bg1: '#fce4ec', bg2: '#f8bbd0', bg3: '#c8e6c9', accent: '#e91e63', particle: '#ff80ab' },
  },
  {
    id: 2, name: 'Summer Beach', season: 'summer', emoji: '🏖️',
    storyIntro: 'The sun is shining bright on Sugar Beach! Waves of flavor await...',
    storyOutro: 'You\'ve surfed the candy waves! Summer sweetness is yours!',
    colors: { bg1: '#fff8e1', bg2: '#ffcc02', bg3: '#ff6f00', accent: '#ff6d00', particle: '#ffd54f' },
  },
  {
    id: 3, name: 'Rainy Meadow', season: 'rainy', emoji: '🌧️',
    storyIntro: 'A gentle rain falls on the Gumdrop Fields... The candies glisten with dew!',
    storyOutro: 'The rain has revealed hidden treasures! You\'re a storm of skill!',
    colors: { bg1: '#e3f2fd', bg2: '#90caf9', bg3: '#42a5f5', accent: '#1565c0', particle: '#64b5f6' },
  },
  {
    id: 4, name: 'Autumn Forest', season: 'autumn', emoji: '🍂',
    storyIntro: 'The Caramel Woods are alive with falling leaves and warm spices...',
    storyOutro: 'The forest yields its sweetest secrets to the worthy!',
    colors: { bg1: '#fff3e0', bg2: '#ffab40', bg3: '#bf360c', accent: '#e65100', particle: '#ff9800' },
  },
  {
    id: 5, name: 'Winter Wonderland', season: 'winter', emoji: '❄️',
    storyIntro: 'Snow blankets the Frosting Peaks... Only the bravest venture here!',
    storyOutro: 'You\'ve conquered the cold! The Frosting Crown is yours!',
    colors: { bg1: '#e8eaf6', bg2: '#c5cae9', bg3: '#7986cb', accent: '#304ffe', particle: '#e8eaf6' },
  },
  {
    id: 6, name: 'Neon City', season: 'neon', emoji: '🌃',
    storyIntro: 'Welcome to Cyber-Sweet City, where candy meets technology!',
    storyOutro: 'The neon lights bow to your combo mastery! You\'re legendary!',
    colors: { bg1: '#1a0033', bg2: '#4a148c', bg3: '#0d0d0d', accent: '#00e5ff', particle: '#e040fb' },
  },
  {
    id: 7, name: 'Candy Kingdom', season: 'candy', emoji: '👑',
    storyIntro: 'The Candy Crown calls! Enter the sugariest kingdom ever!',
    storyOutro: 'All hail the Candy Champion! The kingdom rejoices!',
    colors: { bg1: '#fce4ec', bg2: '#f48fb1', bg3: '#ad1457', accent: '#ff1744', particle: '#ff80ab' },
  },
  {
    id: 8, name: 'Crystal Caves', season: 'crystal', emoji: '💎',
    storyIntro: 'Deep below the Sweetlands lie the Crystal Caves... Shine bright!',
    storyOutro: 'The crystals sing your name! You\'ve unlocked their radiance!',
    colors: { bg1: '#e0f7fa', bg2: '#00bcd4', bg3: '#006064', accent: '#00e5ff', particle: '#80deea' },
  },
  {
    id: 9, name: 'Mystic Realm', season: 'mystic', emoji: '🔮',
    storyIntro: 'The Enchanted Sweets Realm reveals itself... Magic flows through every gem!',
    storyOutro: 'Your magic is unmatched! The realm\'s power is yours!',
    colors: { bg1: '#f3e5f5', bg2: '#9c27b0', bg3: '#4a148c', accent: '#d500f9', particle: '#ce93d8' },
  },
  {
    id: 10, name: 'Cosmic Voyage', season: 'cosmic', emoji: '🚀',
    storyIntro: 'Blast off into the Candy Cosmos! Stars are made of sugar here!',
    storyOutro: 'You\'ve conquered the cosmos! You are the ULTIMATE Gemstorm Master! 🏆',
    colors: { bg1: '#0a0a2e', bg2: '#1a1a4e', bg3: '#000011', accent: '#ffd600', particle: '#7c4dff' },
  },
];

// ─── Candy Types 🍬🍭🍰 ────────────────────────────────────────────
export const GEM_COLORS = [
  { id: 'lollipop',  color: '#ff6b9d', glow: '#ff3d7f', gradient: 'from-pink-400 to-rose-500',    emoji: '🍭', label: 'Lollipop' },
  { id: 'gummy',     color: '#51cf66', glow: '#37b24d', gradient: 'from-green-400 to-emerald-500', emoji: '🍏', label: 'Gummy' },
  { id: 'chocolate', color: '#ff922b', glow: '#f76707', gradient: 'from-orange-400 to-amber-500',  emoji: '🍫', label: 'Chocolate' },
  { id: 'cupcake',   color: '#cc5de8', glow: '#ae3ec9', gradient: 'from-purple-400 to-fuchsia-500',emoji: '🧁', label: 'Cupcake' },
  { id: 'candy',     color: '#339af0', glow: '#1c7ed6', gradient: 'from-blue-400 to-sky-500',      emoji: '🍬', label: 'Candy' },
  { id: 'donut',     color: '#ffd43b', glow: '#fab005', gradient: 'from-yellow-300 to-amber-400',  emoji: '🍩', label: 'Donut' },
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
}

// ─── Generate 100 Levels ────────────────────────────────────────────
const LEVEL_NAMES: string[][] = [
  // Chapter 1: Spring Garden
  ['Candy Lane', 'Petal Push', 'Bloom Burst', 'Daisy Chain', 'Tulip Twist', 'Rose Rush', 'Vine Vibe', 'Blossom Bash', 'Pollen Power', 'Garden Glory'],
  // Chapter 2: Summer Beach
  ['Sunbeam', 'Wave Ride', 'Sand Shuffle', 'Coral Craze', 'Shell Shock', 'Tide Turn', 'Surf Swirl', 'Lagoon Leap', 'Coastal Combo', 'Beach Boss'],
  // Chapter 3: Rainy Meadow
  ['Drizzle Drop', 'Puddle Pop', 'Mist Match', 'Storm Surge', 'Rain Rush', 'Thunder Triple', 'Fog Frenzy', 'Splash Sync', 'Cloud Crash', 'Lightning Lord'],
  // Chapter 4: Autumn Forest
  ['Leaf Leap', 'Amber Arc', 'Maple Mix', 'Harvest Haze', 'Cider Swirl', 'Acorn Ace', 'Spice Storm', 'Gourd Glory', 'Ember Echo', 'Forest Fire'],
  // Chapter 5: Winter Wonderland
  ['Frost Bite', 'Snow Shift', 'Ice Impact', 'Blizzard Blitz', 'Flake Frenzy', 'Glacier Gale', 'Sleet Storm', 'Crystal Chill', 'Arctic Aura', 'Frozen Fist'],
  // Chapter 6: Neon City
  ['Pixel Pop', 'Glitch Grid', 'Circuit Sync', 'Byte Burst', 'Laser Link', 'Holo Hype', 'Pulse Power', 'Matrix Match', 'Vibe Vector', 'Neon Nova'],
  // Chapter 7: Candy Kingdom
  ['Sugar Spike', 'Frosting Flip', 'Icing Impact', 'Caramel Crash', 'Marsh Mix', 'Waffle Wave', 'Cookie Chain', 'Truffle Twist', 'Bonbon Blast', 'Candy Crown'],
  // Chapter 8: Crystal Caves
  ['Gem Glint', 'Shard Shift', 'Prism Pulse', 'Quartz Quest', 'Diamond Dash', 'Opal Orbit', 'Sapphire Sync', 'Ruby Rush', 'Emerald Echo', 'Crystal King'],
  // Chapter 9: Mystic Realm
  ['Spell Swap', 'Arcane Array', 'Rune Rush', 'Enchant Edge', 'Charm Chain', 'Hex Harmony', 'Witch Wave', 'Sorcery Sync', 'Magic Master', 'Mystic Maven'],
  // Chapter 10: Cosmic Voyage
  ['Star Shift', 'Nebula Net', 'Comet Chain', 'Orbit Order', 'Galaxy Grid', 'Pulsar Pop', 'Quasar Quest', 'Void Vortex', 'Supernova Sync', 'Cosmic Champion'],
];

const LEVEL_EMOJIS = ['🌸','🌺','🌻','🌷','🌹','🌿','🍀','💐','🌼','🌺','☀️','🌊','🐚','🏖️','🏄','🌴','🍹','🐠','🌅','🦀','🌧️','💧','⛈️','🌈','☔','🌊','🌫️','💧','⛈️','🌤️','🍂','🍁','🎃','🌾','🍎','🍐','🌰','🍄','🔥','🏕️','❄️','⛄','🌨️','🧊','💎','🦌','🏔️','🌬️','🧊','👑','🌃','💜','⚡','🎮','💠','🔮','💡','🖥️','🌟','👑','🍬','🍰','🎂','🍮','🧁','🍩','🍪','🍫','🍯','🏆','💎','💠','🔮','✨','🔮','🌙','💫','⭐','🌟','🪄','🔮','🧙','🏆','🔮','🪐','💫','⭐','🌟','✨','🛸','🌌','🌠','👽','🚀','🏆'];

const LEVEL_DESCS: string[][] = [
  ['A sweet beginning!', 'Push those petals!', 'Blooming combos!', 'Chain of daisies!', 'Twist & match!', 'Rush to glory!', 'Climbing vines!', 'Blossom blast!', 'Power of pollen!', 'Garden mastery!'],
  ['Catch some rays!', 'Ride the wave!', 'Sandy swaps!', 'Coral madness!', 'Shelling out combos!', 'Turn the tide!', 'Surf the sweets!', 'Leap the lagoon!', 'Coastal champion!', 'Beach boss battle!'],
  ['Light drizzle ahead!', 'Puddle popping!', 'Misty matches!', 'Storm of combos!', 'Rain rush mode!', 'Thunderous triple!', 'Foggy frenzy!', 'Splash sync!', 'Cloud crash down!', 'Lord of lightning!'],
  ['Leaves are falling!', 'Amber arcs await!', 'Maple magic!', 'Harvest time!', 'Cider swirls!', 'Acorn accuracy!', 'Spice storm!', 'Gourd glory!', 'Ember echoes!', 'Forest on fire!'],
  ['First frost!', 'Snow shift!', 'Ice impact!', 'Blitz the blizzard!', 'Flake frenzy!', 'Glacier gale!', 'Sleet storming!', 'Crystal chill!', 'Arctic aura!', 'Frozen fist!'],
  ['Pixel perfect!', 'Glitch the grid!', 'Circuit synced!', 'Burst the bytes!', 'Laser linked!', 'Holographic hype!', 'Power pulse!', 'Matrix matched!', 'Vibe vector!', 'Neon nova!'],
  ['Sugar spike!', 'Frosting flip!', 'Icing on top!', 'Caramel crash!', 'Mix the marsh!', 'Wave of waffles!', 'Cookie chains!', 'Twist the truffle!', 'Bonbon blast!', 'Claim the crown!'],
  ['Gems are glinting!', 'Shift the shards!', 'Pulse the prism!', 'Quest for quartz!', 'Diamond dash!', 'Orbit the opal!', 'Sync sapphires!', 'Rush the rubies!', 'Echo emeralds!', 'Crystal king!'],
  ['Swap the spell!', 'Arcane arrays!', 'Runic rush!', 'Edge of enchant!', 'Chain of charms!', 'Hex harmony!', 'Witchy waves!', 'Sorcery sync!', 'Master the magic!', 'Mystic maven!'],
  ['Shift the stars!', 'Net the nebula!', 'Chain comets!', 'Order the orbit!', 'Grid the galaxy!', 'Pop the pulsar!', 'Quest the quasar!', 'Vortex the void!', 'Sync supernova!', 'CHAMPION!'],
];

export const LEVELS: LevelDef[] = [];
for (let ch = 0; ch < 10; ch++) {
  for (let l = 0; l < 10; l++) {
    const id = ch * 10 + l + 1;
    const difficulty = Math.floor((id - 1) / 5);
    const baseTarget = 800 + difficulty * 600 + (l * 200);
    const baseMoves = Math.max(8, 25 - Math.floor(id / 7));
    LEVELS.push({
      id,
      name: LEVEL_NAMES[ch][l],
      targetScore: baseTarget,
      moves: baseMoves,
      boardSize: 8,
      description: LEVEL_DESCS[ch][l],
      emoji: LEVEL_EMOJIS[(ch * 10 + l) % LEVEL_EMOJIS.length],
      chapterId: ch + 1,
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

// Helper to get chapter for a level
export function getChapterForLevel(levelId: number): Chapter {
  const level = LEVELS.find(l => l.id === levelId);
  const chapterId = level?.chapterId ?? 1;
  return CHAPTERS.find(c => c.id === chapterId) ?? CHAPTERS[0];
}

// Helper to get season particle type
export function getSeasonParticleType(season: Season): WeatherParticle['type'] {
  switch (season) {
    case 'spring': return 'petal';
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

// Character messages
export const CHARACTER_MESSAGES = {
  levelStart: [
    'Let\'s go! 🍭', 'You got this! 💪', 'Sweet time! 🍬', 'Crush it! ⚡', 'Combo time! 🔥',
  ],
  combo: [
    'SWEET! 🍬', 'GREAT! ✨', 'SUPER! ⚡', 'MEGA! 🔥', 'LEGENDARY! 👑',
  ],
  lowMoves: [
    'Careful! 😰', 'Think wisely! 🤔', 'Last chances! 💫',
  ],
  levelComplete: [
    'AMAZING! 🎉', 'You\'re INCREDIBLE! 🌟', 'SWEET VICTORY! 🏆', 'CHAMPION! 👑', 'BRILLIANT! ✨',
  ],
  gameOver: [
    'So close! 😢', 'Try again! 💪', 'Don\'t give up! 🔥',
  ],
  shuffle: [
    'Mixing it up! 🔀', 'Fresh board! 🆕', 'New chances! 💫',
  ],
  hint: [
    'Try this! 👆', 'Over here! 👉', 'Look closely! 👀',
  ],
};

export function getCharacterMessage(category: keyof typeof CHARACTER_MESSAGES): string {
  const messages = CHARACTER_MESSAGES[category];
  return messages[Math.floor(Math.random() * messages.length)];
}
