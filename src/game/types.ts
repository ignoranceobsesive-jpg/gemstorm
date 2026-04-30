// ============================================================
// THE NOTE: APOCALYPSE — Game Types & Data
// ============================================================

// --- Enums ---
export type GameScreen = 'menu' | 'characterSelect' | 'game' | 'gameOver' | 'victory';
export type GamePhase = 'day' | 'night' | 'dawn' | 'nightTransition';
export type NightRule = 'freeze' | 'dark' | 'quiet' | 'none';
export type EnemyType = 'shambler' | 'runner' | 'spitter' | 'armored' | 'smiler' | 'mimic' | 'giant';
export type WeaponType = 'crowbar' | 'katana' | 'pistol' | 'shotgun' | 'sniper' | 'resonanceDisruptor';
export type WeaponCategory = 'melee' | 'ranged' | 'special';
export type SurvivorId = 'kai' | 'mira' | 'vex' | 'lena' | 'torque';
export type RoomId = 'livingRoom' | 'kitchen' | 'bedroom' | 'bathroom' | 'corridor' | 'rooftop' | 'basement';
export type ItemType = 'ammo' | 'bandage' | 'painkillers' | 'antiseptic' | 'firstAidKit' | 'noisemaker' | 'pipeBomb' |
  'scrap' | 'cloth' | 'chemicals' | 'gunpowder' | 'wire' | 'battery' | 'lens' | 'module' | 'hair' |
  'pistolAmmo' | 'shotgunShells' | 'sniperRounds' | 'basementKey' | 'fragment_ves' | 'fragment_kara' | 'fragment_nox' |
  'echoHound' | 'resonanceDisruptor';
export type ContainerId = string;
export type BarricadeId = string;
export type RelayRole = 'sentinel' | 'medic' | 'engineer';

// --- Interfaces ---
export interface Position {
  x: number;
  y: number;
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface Survivor {
  id: SurvivorId;
  name: string;
  class: string;
  trait: string;
  description: string;
  color: string;
  healthBonus: number;
  speedBonus: number;
}

export interface Weapon {
  type: WeaponType;
  name: string;
  category: WeaponCategory;
  damage: number;
  range: number;
  fireRate: number; // shots per second
  magSize: number;
  currentAmmo: number;
  totalAmmo: number;
  durability?: number;
  maxDurability?: number;
  special: string;
  color: string;
  spread?: number; // for shotgun
  armorPiercing?: boolean;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
  damage: number;
  color: string;
  attackCooldown: number;
  lastAttack: number;
  target: Position;
  path: Position[];
  pathIndex: number;
  stunTimer: number;
  infectionDamage: number;
  isAttacking: boolean;
  attackTarget: 'barricade' | 'player' | null;
  attackTargetId: string | null;
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  health: number;
  maxHealth: number;
  infection: number;
  maxInfection: number;
  stamina: number;
  maxStamina: number;
  direction: number; // angle in radians
  weapons: Weapon[];
  currentWeaponIndex: number;
  flashlight: boolean;
  flashlightAngle: number;
  flashlightRange: number;
  isMoving: boolean;
  isAttacking: boolean;
  attackCooldown: number;
  lastAttackTime: number;
  isHidden: boolean;
  hiddenSpot: string | null;
  inventory: InventoryItem[];
  survivor: Survivor | null;
  interactionTarget: string | null;
}

export interface InventoryItem {
  type: ItemType;
  name: string;
  quantity: number;
  description: string;
  color: string;
}

export interface Room {
  id: RoomId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  floorColor: string;
  connections: { roomId: RoomId; doorX: number; doorY: number; width: number }[];
  containers: Container[];
  barricades: Barricade[];
  hidingSpots: HidingSpot[];
  interactables: Interactable[];
  description: string;
}

export interface Container {
  id: ContainerId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  searched: boolean;
  items: ItemType[];
  color: string;
}

export interface Barricade {
  id: BarricadeId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  direction: 'horizontal' | 'vertical';
  color: string;
  broken: boolean;
  isWindow: boolean;
  isDoor: boolean;
  isVent: boolean;
  room: RoomId;
}

export interface HidingSpot {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  occupied: boolean;
  color: string;
}

export interface Interactable {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'tv' | 'workbench' | 'diary' | 'basementHatch' | 'airdrop' | 'note' | 'weaponsLocker';
  used: boolean;
  color: string;
  description: string;
}

export interface CraftingRecipe {
  id: string;
  name: string;
  result: ItemType;
  resultQuantity: number;
  ingredients: { type: ItemType; quantity: number }[];
  description: string;
  requiresWorkbench: boolean;
}

export interface NightRuleState {
  rule: NightRule;
  active: boolean;
  violated: boolean;
  violationTimer: number;
  reversed: boolean; // anomaly can reverse rules
  description: string;
  warningText: string;
}

export interface Wave {
  enemies: { type: EnemyType; count: number }[];
  delay: number; // seconds between waves
  started: boolean;
  completed: boolean;
}

export interface Anomaly {
  id: string;
  name: string;
  description: string;
  effect: 'reverseRule' | 'falseDawn' | 'eraseHud' | 'spawnMimic' | 'darknessPulse';
  duration: number;
  active: boolean;
  timer: number;
}

export interface EchoHound {
  active: boolean;
  x: number;
  y: number;
  command: 'hold' | 'fetch' | 'distract' | null;
  health: number;
  maxHealth: number;
}

export interface TVMessage {
  night: number;
  messages: string[];
  threatLevel: 'low' | 'medium' | 'high' | 'extreme';
}

// --- Game Constants & Data ---

export const SURVIVORS: Survivor[] = [
  {
    id: 'kai', name: 'KAI', class: 'Scavenger',
    trait: '+1 resource per search',
    description: 'A street-smart scavenger who always finds more than others. Gains bonus resources from every container searched.',
    color: '#22c55e', healthBonus: 0, speedBonus: 0.3
  },
  {
    id: 'mira', name: 'MIRA', class: 'Steady Hands',
    trait: 'Repairs 20% faster',
    description: 'A former mechanic whose steady hands make barricade repairs quick and efficient. 20% faster repair speed.',
    color: '#3b82f6', healthBonus: 10, speedBonus: 0
  },
  {
    id: 'vex', name: 'VEX', class: 'Keen Ear',
    trait: 'Warns on weak barricades',
    description: 'An ex-soldier with supernatural hearing. Can detect when barricades are about to fail before they break.',
    color: '#f59e0b', healthBonus: 0, speedBonus: 0.1
  },
  {
    id: 'lena', name: 'LENA', class: 'Hider',
    trait: 'Harder to detect when hidden',
    description: 'A master of staying unseen. Enemies have a much harder time detecting Lena when she is hiding.',
    color: '#a855f7', healthBonus: -10, speedBonus: 0.2
  },
  {
    id: 'torque', name: 'TORQUE', class: 'Distractor',
    trait: 'Noisemakers last 30% longer',
    description: 'A pyrotechnician who knows how to make noise. All noisemakers and distractions last 30% longer.',
    color: '#ef4444', healthBonus: 5, speedBonus: 0.15
  }
];

export const WEAPON_DATA: Record<WeaponType, Omit<Weapon, 'currentAmmo' | 'totalAmmo' | 'durability' | 'maxDurability'>> = {
  crowbar: { type: 'crowbar', name: 'Crowbar', category: 'melee', damage: 15, range: 40, fireRate: 2, magSize: Infinity, special: 'Starting weapon', color: '#9ca3af' },
  katana: { type: 'katana', name: 'Katana', category: 'melee', damage: 30, range: 55, fireRate: 3, magSize: Infinity, special: 'High damage, limited durability', color: '#e5e7eb' },
  pistol: { type: 'pistol', name: 'Pistol', category: 'ranged', damage: 20, range: 200, fireRate: 3, magSize: 8, special: '8-round mag', color: '#6b7280' },
  shotgun: { type: 'shotgun', name: 'Shotgun', category: 'ranged', damage: 40, range: 80, fireRate: 1, magSize: 6, special: 'Close-range spread', color: '#92400e', spread: 45 },
  sniper: { type: 'sniper', name: 'Sniper', category: 'ranged', damage: 50, range: 400, fireRate: 0.5, magSize: 5, special: 'Armor-piercing', color: '#1e3a5f', armorPiercing: true },
  resonanceDisruptor: { type: 'resonanceDisruptor', name: 'Resonance Disruptor', category: 'special', damage: 999, range: 150, fireRate: 0.2, magSize: 1, special: 'Ends the Giant if you know its name', color: '#c084fc' }
};

export const ENEMY_DATA: Record<EnemyType, { name: string; health: number; speed: number; damage: number; color: string; infectionDamage: number }> = {
  shambler: { name: 'Shambler', health: 40, speed: 0.4, damage: 8, color: '#4a5568', infectionDamage: 2 },
  runner: { name: 'Runner', health: 25, speed: 1.2, damage: 12, color: '#dc2626', infectionDamage: 8 },
  spitter: { name: 'Spitter', health: 30, speed: 0.5, damage: 15, color: '#65a30d', infectionDamage: 5 },
  armored: { name: 'Armored', health: 80, speed: 0.3, damage: 10, color: '#78716c', infectionDamage: 3 },
  smiler: { name: 'Smiler', health: 20, speed: 0, damage: 0, color: '#fbbf24', infectionDamage: 0 },
  mimic: { name: 'Mimic', health: 35, speed: 0.8, damage: 20, color: '#f97316', infectionDamage: 10 },
  giant: { name: 'Giant Writer', health: 500, speed: 0.2, damage: 50, color: '#1a1a2e', infectionDamage: 15 }
};

export const RULE_DATA: Record<NightRule, { name: string; description: string; warning: string }> = {
  freeze: { name: 'FREEZE', description: 'Don\'t move when you hear breathing', warning: '⏸ SOMETHING BREATHES NEARBY...' },
  dark: { name: 'DARK', description: 'Kill your light during phantom knocking', warning: '🌑 PHANTOM KNOCKING ECHOES...' },
  quiet: { name: 'QUIET', description: 'Don\'t fire before the first break', warning: '🔇 SILENCE IS REQUIRED...' },
  none: { name: 'NONE', description: 'No special rule tonight', warning: '' }
};

export const NIGHT_RULES: NightRule[] = ['freeze', 'dark', 'quiet', 'freeze', 'dark', 'quiet', 'freeze'];

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  { id: 'bandage', name: 'Bandage', result: 'bandage', resultQuantity: 2, ingredients: [{ type: 'cloth', quantity: 2 }], description: 'Restores 15 health', requiresWorkbench: false },
  { id: 'ammoBox', name: 'Ammo Box', result: 'pistolAmmo', resultQuantity: 8, ingredients: [{ type: 'gunpowder', quantity: 2 }, { type: 'scrap', quantity: 1 }], description: '8 pistol rounds', requiresWorkbench: true },
  { id: 'shotgunShells', name: 'Shotgun Shells', result: 'shotgunShells', resultQuantity: 6, ingredients: [{ type: 'gunpowder', quantity: 3 }, { type: 'scrap', quantity: 2 }], description: '6 shotgun shells', requiresWorkbench: true },
  { id: 'sniperRounds', name: 'Sniper Rounds', result: 'sniperRounds', resultQuantity: 5, ingredients: [{ type: 'gunpowder', quantity: 3 }, { type: 'chemicals', quantity: 1 }], description: '5 sniper rounds', requiresWorkbench: true },
  { id: 'noisemaker', name: 'Noisemaker', result: 'noisemaker', resultQuantity: 1, ingredients: [{ type: 'scrap', quantity: 2 }, { type: 'wire', quantity: 1 }, { type: 'battery', quantity: 1 }], description: 'Distracts enemies for 10 seconds', requiresWorkbench: true },
  { id: 'pipeBomb', name: 'Pipe Bomb', result: 'pipeBomb', resultQuantity: 1, ingredients: [{ type: 'scrap', quantity: 3 }, { type: 'gunpowder', quantity: 2 }, { type: 'wire', quantity: 1 }], description: 'Explodes dealing area damage', requiresWorkbench: true },
  { id: 'painkillers', name: 'Painkillers', result: 'painkillers', resultQuantity: 2, ingredients: [{ type: 'chemicals', quantity: 2 }], description: 'Temporarily reduces pain', requiresWorkbench: false },
  { id: 'antiseptic', name: 'Antiseptic', result: 'antiseptic', resultQuantity: 1, ingredients: [{ type: 'chemicals', quantity: 1 }, { type: 'cloth', quantity: 1 }], description: 'Reduces infection by 15', requiresWorkbench: false },
  { id: 'firstAidKit', name: 'First Aid Kit', result: 'firstAidKit', resultQuantity: 1, ingredients: [{ type: 'cloth', quantity: 3 }, { type: 'chemicals', quantity: 2 }], description: 'Restores 40 health', requiresWorkbench: true },
  { id: 'echoHound', name: 'Echo Hound', result: 'echoHound', resultQuantity: 1, ingredients: [{ type: 'scrap', quantity: 5 }, { type: 'wire', quantity: 3 }, { type: 'battery', quantity: 2 }, { type: 'module', quantity: 1 }], description: 'Robotic companion', requiresWorkbench: true },
  { id: 'resonanceDisruptor', name: 'Resonance Disruptor', result: 'resonanceDisruptor', resultQuantity: 1, ingredients: [{ type: 'lens', quantity: 1 }, { type: 'module', quantity: 1 }, { type: 'hair', quantity: 1 }], description: 'Speak the Giant\'s true name', requiresWorkbench: true }
];

export const ITEM_DATA: Record<ItemType, { name: string; description: string; color: string }> = {
  ammo: { name: 'Generic Ammo', description: 'Ammunition', color: '#9ca3af' },
  bandage: { name: 'Bandage', description: 'Restores 15 health [B]', color: '#fca5a5' },
  painkillers: { name: 'Painkillers', description: 'Reduces pain [J]', color: '#fbbf24' },
  antiseptic: { name: 'Antiseptic', description: 'Reduces infection by 15 [G]', color: '#34d399' },
  firstAidKit: { name: 'First Aid Kit', description: 'Restores 40 health [H]', color: '#ef4444' },
  noisemaker: { name: 'Noisemaker', description: 'Distracts enemies [T]', color: '#60a5fa' },
  pipeBomb: { name: 'Pipe Bomb', description: 'Explodes dealing area damage [Y]', color: '#f97316' },
  scrap: { name: 'Scrap Metal', description: 'Crafting material', color: '#6b7280' },
  cloth: { name: 'Cloth', description: 'Crafting material', color: '#d1d5db' },
  chemicals: { name: 'Chemicals', description: 'Crafting material', color: '#a3e635' },
  gunpowder: { name: 'Gunpowder', description: 'Crafting material', color: '#1c1917' },
  wire: { name: 'Wire', description: 'Crafting material', color: '#c2410c' },
  battery: { name: 'Battery', description: 'Crafting material', color: '#22d3ee' },
  lens: { name: 'Lens', description: 'Disruptor component', color: '#e879f9' },
  module: { name: 'Module', description: 'Disruptor component', color: '#818cf8' },
  hair: { name: 'Hair', description: 'Disruptor component', color: '#78350f' },
  pistolAmmo: { name: 'Pistol Ammo', description: '8 rounds', color: '#9ca3af' },
  shotgunShells: { name: 'Shotgun Shells', description: '6 shells', color: '#b45309' },
  sniperRounds: { name: 'Sniper Rounds', description: '5 rounds', color: '#1e3a5f' },
  basementKey: { name: 'Basement Key', description: 'Unlocks the basement', color: '#fbbf24' },
  fragment_ves: { name: 'Fragment: VES', description: 'True Name fragment found via TV', color: '#c084fc' },
  fragment_kara: { name: 'Fragment: KARA', description: 'True Name fragment found in diary', color: '#c084fc' },
  fragment_nox: { name: 'Fragment: NOX', description: 'True Name fragment from airdrop', color: '#c084fc' },
  echoHound: { name: 'Echo Hound', description: 'Robotic companion [Z/X/V]', color: '#22d3ee' },
  resonanceDisruptor: { name: 'Resonance Disruptor', description: 'Speak the Giant\'s true name', color: '#c084fc' }
};

export const TV_MESSAGES: TVMessage[] = [
  { night: 1, messages: ['...static... They come when the rain stops...', 'Apartment 9. Stay inside. Follow the Note.'], threatLevel: 'low' },
  { night: 2, messages: ['...breathing in the walls... don\'t move...', 'The rules change. Stay alert.'], threatLevel: 'medium' },
  { night: 3, messages: ['...knock three times... kill the light...', 'Something watches from the dark.'], threatLevel: 'medium' },
  { night: 4, messages: ['...the Note writes itself now...', 'Fragments of a name: V...S'], threatLevel: 'high' },
  { night: 5, messages: ['...the Giant stirs... it carries a book...', 'Your name is being written.'], threatLevel: 'high' },
  { night: 6, messages: ['...the building is alive... it listens...', 'Three names. One truth. VES...KARA...'], threatLevel: 'extreme' },
  { night: 7, messages: ['...IT COMES... THE WRITER WALKS...', 'VESKARANOX. Speak it. End this.'], threatLevel: 'extreme' }
];

export const NOTE_ENTRIES: Record<number, string[]> = {
  1: ['Night 1 — They walk in the rain.', 'Rule: Stay inside. Barricade everything.', 'The Note knows you\'re here.'],
  2: ['Night 2 — Breathing in the walls.', 'Rule: FREEZE when you hear it breathe.', 'Don\'t move. Don\'t even breathe.'],
  3: ['Night 3 — Knocking that isn\'t real.', 'Rule: DARK — kill your light.', 'The knocking is a lie. The dark is truth.'],
  4: ['Night 4 — Silence before the storm.', 'Rule: QUIET — don\'t fire first.', 'Wait for the break. Then unleash hell.'],
  5: ['Night 5 — The rules reverse.', 'Rule: FREEZE — but backwards.', 'Move when it breathes. Hide when it stops.'],
  6: ['Night 6 — The building speaks.', 'Rule: DARK — the light protects now.', 'The darkness lies. Keep your light alive.'],
  7: ['Night 7 — THE WRITER COMES.', 'Rule: NONE — there are no rules anymore.', 'Speak the true name. VESKARANOX.']
};
