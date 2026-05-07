// ─── Gem Types ─────────────────────────────────────────────────────
export const GEM_COLORS = [
  { id: 'ruby',     color: '#ef4444', glow: '#dc2626', gradient: 'from-red-500 to-red-700',     emoji: '🔴', label: 'Ruby' },
  { id: 'sapphire', color: '#3b82f6', glow: '#2563eb', gradient: 'from-blue-500 to-blue-700',   emoji: '🔵', label: 'Sapphire' },
  { id: 'emerald',  color: '#22c55e', glow: '#16a34a', gradient: 'from-green-500 to-green-700', emoji: '🟢', label: 'Emerald' },
  { id: 'topaz',    color: '#eab308', glow: '#ca8a04', gradient: 'from-yellow-400 to-yellow-600', emoji: '🟡', label: 'Topaz' },
  { id: 'amethyst', color: '#a855f7', glow: '#9333ea', gradient: 'from-purple-500 to-purple-700', emoji: '🟣', label: 'Amethyst' },
  { id: 'diamond',  color: '#06b6d4', glow: '#0891b2', gradient: 'from-cyan-400 to-cyan-600',   emoji: '💎', label: 'Diamond' },
] as const;

export type GemType = 0 | 1 | 2 | 3 | 4 | 5;

export type SpecialType = 'none' | 'bomb' | 'lightning' | 'rainbow' | 'cross';

export interface Cell {
  id: string;
  type: GemType | null;      // null = empty cell
  special: SpecialType;
  row: number;
  col: number;
  isMatched: boolean;
  isNew: boolean;             // just fell in from top
  isDropping: boolean;        // animation flag
  dropDistance: number;        // how many cells it dropped
}

export interface LevelDef {
  id: number;
  name: string;
  targetScore: number;
  moves: number;
  boardSize: number;
  description: string;
  unlockScore?: number;       // score needed from previous levels to unlock
}

export const LEVELS: LevelDef[] = [
  { id: 1, name: 'First Light',     targetScore: 800,   moves: 25, boardSize: 8, description: 'Reach 800 points to advance' },
  { id: 2, name: 'Cascade',         targetScore: 1500,  moves: 22, boardSize: 8, description: 'Chain reactions are key!' },
  { id: 3, name: 'Storm Front',     targetScore: 2500,  moves: 20, boardSize: 8, description: 'The gems grow restless' },
  { id: 4, name: 'Thunder Strike',  targetScore: 3500,  moves: 18, boardSize: 8, description: 'Lightning gems appear!' },
  { id: 5, name: 'Gem Rain',        targetScore: 5000,  moves: 18, boardSize: 8, description: 'Match fast, score big' },
  { id: 6, name: 'Prism Surge',     targetScore: 6500,  moves: 16, boardSize: 8, description: 'Special gems everywhere' },
  { id: 7, name: 'Void Rift',       targetScore: 8000,  moves: 15, boardSize: 8, description: 'The void hungers for gems' },
  { id: 8, name: 'Chromatic Fury',  targetScore: 10000, moves: 15, boardSize: 8, description: 'A rainbow of destruction' },
  { id: 9, name: 'Inferno',         targetScore: 12000, moves: 14, boardSize: 8, description: 'The board blazes with power' },
  { id: 10, name: 'Gemstorm',       targetScore: 15000, moves: 12, boardSize: 8, description: 'The ultimate challenge' },
];

export type GamePhase = 'menu' | 'levelSelect' | 'playing' | 'animating' | 'levelComplete' | 'gameOver';

export interface MatchGroup {
  cells: number[];       // indices of matched cells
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
export const BASE_SCORE = 50;        // per gem in a match
export const COMBO_MULTIPLIER = 0.5; // extra per cascade level
export const BOMB_BONUS = 100;
export const LIGHTNING_BONUS = 150;
export const CROSS_BONUS = 200;
export const RAINBOW_BONUS = 300;
