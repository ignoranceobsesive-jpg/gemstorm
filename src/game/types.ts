// ============================================================
// ABYSS PROTOCOL - Game Types & Data Definitions
// A Deep Sea Research Station Social Deduction Game
// ============================================================

// ---- Core Enums ----
export type GameScreen = 'menu' | 'setup' | 'game' | 'tribunal' | 'gameOver' | 'victory';
export type GamePhase = 'lobby' | 'playing' | 'tribunal' | 'sabotage_crisis';
export type PlayerRole = 'researcher' | 'thrall';
export type PlayerState = 'alive' | 'dead' | 'ejected';
export type RoomId = 
  | 'command_center' | 'central_hub' | 'laboratory' | 'engine_room'
  | 'med_bay' | 'hydroponics' | 'armory' | 'comms_array' 
  | 'storage' | 'corridor' | 'sub_level';
export type SabotageType = 'oxygen' | 'reactor' | 'communications';
export type ProtocolType = 
  | 'wire_connect' | 'calibration' | 'data_download' 
  | 'sample_analysis' | 'engine_prime' | 'comms_relay'
  | 'pressure_seal' | 'filter_replace';
export type Difficulty = 'easy' | 'normal' | 'hard';

// ---- Position ----
export interface Position {
  x: number;
  y: number;
}

// ---- Player ----
export interface Player {
  id: string;
  name: string;
  color: string;
  colorHex: string;
  specialty: string;
  role: PlayerRole;
  state: PlayerState;
  position: Position;
  targetPosition: Position;
  speed: number;
  currentRoom: RoomId;
  tasks: ProtocolTask[];
  completedTasks: number;
  killCooldown: number;
  killCooldownMax: number;
  isMoving: boolean;
  direction: number; // 0-3: down, left, up, right
  visible: boolean; // for thrall vent stealth
  lastSeenPosition: Position;
  lastSeenRoom: RoomId;
  suspicionScore: number; // AI: how suspicious others find this player
  aiBehavior?: AIBehavior;
}

// ---- AI Behavior ----
export interface AIBehavior {
  personality: 'cautious' | 'aggressive' | 'sneaky' | 'social' | 'wanderer';
  currentTarget: Position | null;
  currentTaskIndex: number;
  idleTimer: number;
  moveTimer: number;
  killTimer: number;
  ventTimer: number;
  suspicionTimer: number;
  reportedBodies: string[];
  votedFor: Map<string, number>; // playerId -> round voted for them
}

// ---- Protocol Task ----
export interface ProtocolTask {
  id: string;
  type: ProtocolType;
  room: RoomId;
  position: Position;
  description: string;
  completed: boolean;
  duration: number; // seconds to complete
}

// ---- Room ----
export interface Room {
  id: RoomId;
  name: string;
  description: string;
  position: Position; // top-left of room in world space
  width: number;
  height: number;
  color: string;
  floorColor: string;
  wallColor: string;
  accentColor: string;
  connections: RoomConnection[];
  taskPositions: Position[];
  objects: RoomObject[];
  isDark: boolean;
  hasEmergencyButton: boolean;
  ventShaft?: Position; // maintenance shaft entrance
}

export interface RoomConnection {
  toRoom: RoomId;
  fromPosition: Position;
  toPosition: Position;
  type: 'door' | 'corridor';
  locked?: boolean;
}

export interface RoomObject {
  type: 'desk' | 'terminal' | 'bed' | 'tank' | 'crate' | 'machine' | 'locker' | 'table' | 'chair' | 'monitor' | 'valve' | 'panel' | 'pipe';
  position: Position;
  width: number;
  height: number;
  color: string;
  interactive: boolean;
  label?: string;
}

// ---- Sabotage ----
export interface ActiveSabotage {
  type: SabotageType;
  room: RoomId;
  position: Position;
  timeRemaining: number; // seconds before game over
  isBeingFixed: boolean;
}

// ---- Body Report ----
export interface DeadBody {
  playerId: string;
  position: Position;
  room: RoomId;
  color: string;
  discovered: boolean;
  timestamp: number;
}

// ---- Tribunal ----
export interface TribunalState {
  isActive: boolean;
  callerId: string;
  callerReason: 'emergency' | 'body_report';
  reportedBodyPlayerId?: string;
  reportedBodyPosition?: Position;
  discussionTime: number; // seconds
  votingTime: number; // seconds
  phase: 'discussion' | 'voting' | 'results';
  votes: Map<string, string | 'skip'>; // voterId -> targetId or 'skip'
  ejectedPlayerId: string | null;
  timer: number;
  chatMessages: ChatMessage[];
}

export interface ChatMessage {
  playerId: string;
  playerName: string;
  playerColor: string;
  message: string;
  timestamp: number;
  isSystem: boolean;
}

// ---- Character Definitions ----
export const CHARACTERS = [
  { id: 'char_0', name: 'Dr. Marina Voss', color: 'Crimson', colorHex: '#dc2626', specialty: 'Chief Scientist' },
  { id: 'char_1', name: 'Eng. Kai Tanaka', color: 'Azure', colorHex: '#06b6d4', specialty: 'Systems Engineer' },
  { id: 'char_2', name: 'Bio. Elara Chen', color: 'Emerald', colorHex: '#16a34a', specialty: 'Marine Biologist' },
  { id: 'char_3', name: 'Nav. Rex Okonkwo', color: 'Amber', colorHex: '#d97706', specialty: 'Navigation Officer' },
  { id: 'char_4', name: 'Med. Zara Petrov', color: 'Ivory', colorHex: '#e5e7eb', specialty: 'Medical Officer' },
  { id: 'char_5', name: 'Sec. Brocks Holloway', color: 'Obsidian', colorHex: '#374151', specialty: 'Security Chief' },
  { id: 'char_6', name: 'Com. Lyra Svensson', color: 'Violet', colorHex: '#7c3aed', specialty: 'Communications Lead' },
  { id: 'char_7', name: 'Chef Marco Silva', color: 'Tangerine', colorHex: '#ea580c', specialty: 'Station Cook' },
  { id: 'char_8', name: 'Geo. Amara Osei', color: 'Rose', colorHex: '#e11d48', specialty: 'Geologist' },
  { id: 'char_9', name: 'Tech. Finn Gallagher', color: 'Teal', colorHex: '#0d9488', specialty: 'Tech Specialist' },
] as const;

// ---- Difficulty Settings ----
export const DIFFICULTY_SETTINGS: Record<Difficulty, {
  thrallCount: number;
  killCooldown: number;
  taskCount: number;
  sabotageTimer: number;
  aiAggression: number;
  discussionTime: number;
  votingTime: number;
}> = {
  easy: { thrallCount: 1, killCooldown: 30, taskCount: 6, sabotageTimer: 60, aiAggression: 0.3, discussionTime: 30, votingTime: 20 },
  normal: { thrallCount: 2, killCooldown: 25, taskCount: 8, sabotageTimer: 45, aiAggression: 0.5, discussionTime: 20, votingTime: 15 },
  hard: { thrallCount: 2, killCooldown: 20, taskCount: 10, sabotageTimer: 30, aiAggression: 0.7, discussionTime: 15, votingTime: 10 },
};

// ---- Sabotage Config ----
export const SABOTAGE_CONFIG: Record<SabotageType, { room: RoomId; name: string; description: string; fixPositions: Position[] }> = {
  oxygen: { room: 'med_bay', name: 'Oxygen Depletion', description: 'Life support failing! Restore oxygen immediately!', fixPositions: [{ x: 200, y: 200 }] },
  reactor: { room: 'engine_room', name: 'Reactor Meltdown', description: 'Reactor overheating! Initiate emergency shutdown!', fixPositions: [{ x: 400, y: 300 }] },
  communications: { room: 'comms_array', name: 'Comms Disruption', description: 'Communications array offline! Repair the relay!', fixPositions: [{ x: 300, y: 250 }] },
};

// ---- Protocol Task Types ----
export const PROTOCOL_DESCRIPTIONS: Record<ProtocolType, string> = {
  wire_connect: 'Reconnect severed cables in the correct sequence',
  calibration: 'Calibrate the sensor array to optimal readings',
  data_download: 'Download critical data from the main terminal',
  sample_analysis: 'Analyze deep-sea biological samples',
  engine_prime: 'Prime the main engine thrust sequence',
  comms_relay: 'Re-establish the communications relay link',
  pressure_seal: 'Seal the pressure hull breach points',
  filter_replace: 'Replace the contaminated air filtration cores',
};

// ---- Win Condition Result ----
export interface GameResult {
  winner: 'researchers' | 'thralls';
  reason: string;
  playerSurvived: boolean;
  playerRole: PlayerRole;
  stats: {
    tasksCompleted: number;
    totalTasks: number;
    playersEjected: number;
    thrallsEjected: number;
    researchersEliminated: number;
    timeElapsed: number;
    tribunalsHeld: number;
  };
}

// ---- Mini Game State ----
export interface MiniGameState {
  isActive: boolean;
  taskType: ProtocolType;
  taskId: string;
  progress: number;
  completed: boolean;
  failed: boolean;
  data: Record<string, unknown>;
}

// ---- Player Color Utility ----
export function getPlayerColor(playerId: string): string {
  const index = parseInt(playerId.split('_')[1] || '0');
  return CHARACTERS[index % CHARACTERS.length].colorHex;
}

export function getPlayerName(playerId: string): string {
  const index = parseInt(playerId.split('_')[1] || '0');
  return CHARACTERS[index % CHARACTERS.length].name;
}
