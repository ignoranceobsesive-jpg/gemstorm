// ─── Candy Types 🍬🍭🍰 ────────────────────────────────────────────
export const GEM_COLORS = [
  { id: 'lollipop',  color: '#ff6b9d', glow: '#ff3d7f', gradient: 'from-pink-400 to-rose-500',    emoji: '🍭', label: 'Lollipop',  shape: 'circle' },
  { id: 'gummy',     color: '#51cf66', glow: '#37b24d', gradient: 'from-green-400 to-emerald-500', emoji: '🍬', label: 'Gummy',     shape: 'diamond' },
  { id: 'chocolate', color: '#ff922b', glow: '#f76707', gradient: 'from-orange-400 to-amber-500',  emoji: '🍫', label: 'Chocolate', shape: 'square' },
  { id: 'cupcake',   color: '#cc5de8', glow: '#ae3ec9', gradient: 'from-purple-400 to-fuchsia-500',emoji: '🧁', label: 'Cupcake',   shape: 'triangle' },
  { id: 'candy',     color: '#339af0', glow: '#1c7ed6', gradient: 'from-blue-400 to-sky-500',      emoji: '🍬', label: 'Candy',     shape: 'hexagon' },
  { id: 'donut',     color: '#ffd43b', glow: '#fab005', gradient: 'from-yellow-300 to-amber-400',  emoji: '🍩', label: 'Donut',     shape: 'star' },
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
}

export const LEVELS: LevelDef[] = [
  { id: 1,  name: 'Candy Lane',       targetScore: 800,   moves: 25, boardSize: 8, description: 'A sweet beginning!',            emoji: '🍬' },
  { id: 2,  name: 'Sugar Rush',       targetScore: 1500,  moves: 22, boardSize: 8, description: 'Chain those candies!',          emoji: '🏃' },
  { id: 3,  name: 'Gummy Falls',      targetScore: 2500,  moves: 20, boardSize: 8, description: 'The gummies are falling!',      emoji: '🌊' },
  { id: 4,  name: 'Choco Mountain',   targetScore: 3500,  moves: 18, boardSize: 8, description: 'Special candies appear!',       emoji: '🏔️' },
  { id: 5,  name: 'Rainbow Swirl',    targetScore: 5000,  moves: 18, boardSize: 8, description: 'Match fast, score big!',         emoji: '🌈' },
  { id: 6,  name: 'Cupcake Carnival', targetScore: 6500,  moves: 16, boardSize: 8, description: 'Sweet treats everywhere!',       emoji: '🎪' },
  { id: 7,  name: 'Donut Dream',      targetScore: 8000,  moves: 15, boardSize: 8, description: 'A delicious challenge!',         emoji: '🍩' },
  { id: 8,  name: 'Lollipop Lane',    targetScore: 10000, moves: 15, boardSize: 8, description: 'Candy chaos unleashed!',         emoji: '🍭' },
  { id: 9,  name: 'Fudge Frenzy',     targetScore: 12000, moves: 14, boardSize: 8, description: 'The ultimate sugar rush!',       emoji: '🔥' },
  { id: 10, name: 'Sugar Paradise',   targetScore: 15000, moves: 12, boardSize: 8, description: 'The sweetest challenge ever!',   emoji: '👑' },
];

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

export const BOARD_SIZE = 8;
export const NUM_GEM_TYPES = 6;

// Scoring
export const BASE_SCORE = 50;
export const COMBO_MULTIPLIER = 0.5;
export const BOMB_BONUS = 100;
export const LIGHTNING_BONUS = 150;
export const CROSS_BONUS = 200;
export const RAINBOW_BONUS = 300;
