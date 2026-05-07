// NEXUS RIFT - The Shifting Battlefield
// Game Type Definitions

export type FactionId = 'ember' | 'frost' | 'verdant' | 'voidwalkers';

export type TerrainType = 'plains' | 'mountain' | 'forest' | 'chasm' | 'nexus';

export type TileStatus = 'normal' | 'fortified' | 'scorched' | 'frozen';

export interface HexCoord {
  q: number;
  r: number;
}

export interface Tile {
  id: string;
  q: number;
  r: number;
  terrain: TerrainType;
  status: TileStatus;
  statusTurns: number;
  owner: FactionId | null;
  elevation: number;
  hasNexus: boolean;
  nexusCharge: number; // 0-3, charges up each turn
}

export interface Faction {
  id: FactionId;
  name: string;
  color: string;
  colorLight: string;
  colorDark: string;
  glowColor: string;
  icon: string;
  emoji: string;
  description: string;
  abilityName: string;
  abilityDescription: string;
  abilityCost: number;
}

export interface Player {
  id: string;
  name: string;
  faction: FactionId;
  energy: number;
  victoryPoints: number;
  isAI: boolean;
  actionsRemaining: number;
  eliminated: boolean;
}

export type ActionType = 'move' | 'claim' | 'ability' | 'fortify' | 'endTurn';

export interface GameAction {
  type: ActionType;
  label: string;
  cost: number;
  description: string;
  icon: string;
}

export interface LogEntry {
  id: string;
  turn: number;
  playerName: string;
  factionEmoji: string;
  action: string;
  details: string;
  timestamp: number;
}

export type GamePhase = 'title' | 'setup' | 'playing' | 'shifting' | 'victory';

export type TurnPhase = 'energy' | 'action' | 'shift';

export const FACTIONS: Faction[] = [
  {
    id: 'ember',
    name: 'Ember Dominion',
    color: '#F97316',
    colorLight: '#FDBA74',
    colorDark: '#C2410C',
    glowColor: 'rgba(249, 115, 22, 0.6)',
    icon: 'flame',
    emoji: '🔥',
    description: 'Aggressive conquerors who scorch the earth beneath their enemies.',
    abilityName: 'Scorch',
    abilityDescription: 'Scorch an adjacent tile, making it impassable for 2 turns.',
    abilityCost: 3,
  },
  {
    id: 'frost',
    name: 'Frost Covenant',
    color: '#06B6D4',
    colorLight: '#67E8F9',
    colorDark: '#0E7490',
    glowColor: 'rgba(6, 182, 212, 0.6)',
    icon: 'snowflake',
    emoji: '❄️',
    description: 'Defensive strategists who freeze the battlefield in place.',
    abilityName: 'Freeze',
    abilityDescription: 'Freeze a tile, preventing it from shifting for 3 turns.',
    abilityCost: 3,
  },
  {
    id: 'verdant',
    name: 'Verdant Wilds',
    color: '#22C55E',
    colorLight: '#86EFAC',
    colorDark: '#15803D',
    glowColor: 'rgba(34, 197, 94, 0.6)',
    icon: 'trees',
    emoji: '🌿',
    description: 'Growth masters who spread forests to generate extra energy.',
    abilityName: 'Overgrow',
    abilityDescription: 'Turn a plains tile into a forest, generating +1 energy per turn.',
    abilityCost: 2,
  },
  {
    id: 'voidwalkers',
    name: 'Void Walkers',
    color: '#A855F7',
    colorLight: '#D8B4FE',
    colorDark: '#7E22CE',
    glowColor: 'rgba(168, 85, 247, 0.6)',
    icon: 'eye',
    emoji: '👁️',
    description: 'Dimensional travelers who can phase across the board.',
    abilityName: 'Phase Shift',
    abilityDescription: 'Teleport to any unoccupied tile instead of moving adjacent.',
    abilityCost: 3,
  },
];

export const ACTIONS: GameAction[] = [
  {
    type: 'move',
    label: 'Move',
    cost: 1,
    description: 'Move to an adjacent tile',
    icon: 'move',
  },
  {
    type: 'claim',
    label: 'Claim',
    cost: 2,
    description: 'Claim an adjacent unowned or weak tile',
    icon: 'flag',
  },
  {
    type: 'ability',
    label: 'Special',
    cost: 3,
    description: 'Use your faction special ability',
    icon: 'zap',
  },
  {
    type: 'fortify',
    label: 'Fortify',
    cost: 2,
    description: 'Fortify a tile you own (+1 defense)',
    icon: 'shield',
  },
];
