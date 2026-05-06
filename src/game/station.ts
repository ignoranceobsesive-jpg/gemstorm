// ============================================================
// ABYSS PROTOCOL - Station Map Data
// NEREUS-7 Deep Sea Research Station
// ============================================================

import { Room, RoomId, Position, ProtocolTask, PROTOCOL_DESCRIPTIONS } from './types';

// World dimensions
export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1800;
export const TILE_SIZE = 32;

// ---- Station Room Definitions ----
export const STATION_ROOMS: Room[] = [
  {
    id: 'command_center',
    name: 'Command Center',
    description: 'The nerve center of NEREUS-7. Monitors display station status and deep-sea surveillance.',
    position: { x: 900, y: 50 },
    width: 400,
    height: 280,
    color: '#1a2332',
    floorColor: '#0f1923',
    wallColor: '#2a3a4a',
    accentColor: '#3b82f6',
    connections: [
      { toRoom: 'central_hub', fromPosition: { x: 1100, y: 330 }, toPosition: { x: 1100, y: 370 }, type: 'door' },
    ],
    taskPositions: [
      { x: 960, y: 120 }, { x: 1200, y: 200 },
    ],
    objects: [
      { type: 'desk', position: { x: 940, y: 80 }, width: 80, height: 40, color: '#374151', interactive: false },
      { type: 'monitor', position: { x: 950, y: 90 }, width: 60, height: 20, color: '#1e40af', interactive: true, label: 'Station Status' },
      { type: 'monitor', position: { x: 1100, y: 90 }, width: 60, height: 20, color: '#065f46', interactive: true, label: 'Sea Floor Map' },
      { type: 'chair', position: { x: 970, y: 130 }, width: 24, height: 24, color: '#4b5563', interactive: false },
      { type: 'terminal', position: { x: 1200, y: 100 }, width: 50, height: 50, color: '#1f2937', interactive: true, label: 'Command Console' },
      { type: 'table', position: { x: 1050, y: 250 }, width: 100, height: 40, color: '#374151', interactive: false },
    ],
    isDark: false,
    hasEmergencyButton: true,
  },
  {
    id: 'central_hub',
    name: 'Central Hub',
    description: 'The main junction of the station. Emergency tribunal station located here.',
    position: { x: 800, y: 370 },
    width: 600,
    height: 300,
    color: '#1a2535',
    floorColor: '#0f1a25',
    wallColor: '#2a3a4f',
    accentColor: '#f59e0b',
    connections: [
      { toRoom: 'command_center', fromPosition: { x: 1100, y: 370 }, toPosition: { x: 1100, y: 330 }, type: 'door' },
      { toRoom: 'laboratory', fromPosition: { x: 800, y: 520 }, toPosition: { x: 720, y: 520 }, type: 'door' },
      { toRoom: 'engine_room', fromPosition: { x: 1400, y: 520 }, toPosition: { x: 1480, y: 520 }, type: 'door' },
      { toRoom: 'corridor', fromPosition: { x: 1100, y: 670 }, toPosition: { x: 1100, y: 720 }, type: 'door' },
    ],
    taskPositions: [
      { x: 900, y: 450 }, { x: 1300, y: 500 },
    ],
    objects: [
      { type: 'table', position: { x: 900, y: 430 }, width: 120, height: 60, color: '#374151', interactive: false },
      { type: 'monitor', position: { x: 920, y: 440 }, width: 80, height: 30, color: '#065f46', interactive: true, label: 'Tribunal Station' },
      { type: 'desk', position: { x: 1200, y: 400 }, width: 80, height: 40, color: '#374151', interactive: false },
      { type: 'monitor', position: { x: 1220, y: 410 }, width: 40, height: 20, color: '#7c2d12', interactive: true, label: 'Alert Panel' },
      { type: 'crate', position: { x: 1300, y: 480 }, width: 40, height: 40, color: '#78350f', interactive: false },
      { type: 'chair', position: { x: 940, y: 500 }, width: 24, height: 24, color: '#4b5563', interactive: false },
      { type: 'chair', position: { x: 970, y: 500 }, width: 24, height: 24, color: '#4b5563', interactive: false },
      { type: 'chair', position: { x: 1000, y: 500 }, width: 24, height: 24, color: '#4b5563', interactive: false },
    ],
    isDark: false,
    hasEmergencyButton: true,
  },
  {
    id: 'laboratory',
    name: 'Laboratory',
    description: 'Marine biology lab with sample analysis equipment and deep-sea specimen tanks.',
    position: { x: 200, y: 300 },
    width: 520,
    height: 380,
    color: '#1a2a1a',
    floorColor: '#0f1a0f',
    wallColor: '#2a3f2a',
    accentColor: '#22c55e',
    connections: [
      { toRoom: 'central_hub', fromPosition: { x: 720, y: 520 }, toPosition: { x: 800, y: 520 }, type: 'door' },
      { toRoom: 'hydroponics', fromPosition: { x: 460, y: 680 }, toPosition: { x: 460, y: 750 }, type: 'door' },
    ],
    taskPositions: [
      { x: 300, y: 400 }, { x: 550, y: 500 }, { x: 350, y: 580 },
    ],
    objects: [
      { type: 'tank', position: { x: 240, y: 350 }, width: 80, height: 120, color: '#0c4a6e', interactive: true, label: 'Specimen Tank A' },
      { type: 'tank', position: { x: 340, y: 350 }, width: 80, height: 120, color: '#0c4a6e', interactive: true, label: 'Specimen Tank B' },
      { type: 'desk', position: { x: 500, y: 380 }, width: 100, height: 50, color: '#374151', interactive: false },
      { type: 'monitor', position: { x: 520, y: 390 }, width: 60, height: 25, color: '#065f46', interactive: true, label: 'Analysis Terminal' },
      { type: 'machine', position: { x: 240, y: 560 }, width: 60, height: 60, color: '#1f2937', interactive: true, label: 'Centrifuge' },
      { type: 'locker', position: { x: 600, y: 350 }, width: 40, height: 80, color: '#4b5563', interactive: false },
      { type: 'crate', position: { x: 500, y: 560 }, width: 40, height: 40, color: '#78350f', interactive: false },
    ],
    isDark: false,
    hasEmergencyButton: false,
    ventShaft: { x: 620, y: 600 },
  },
  {
    id: 'engine_room',
    name: 'Engine Room',
    description: 'The heart of the station. Massive turbines and the main reactor power NEREUS-7.',
    position: { x: 1480, y: 300 },
    width: 520,
    height: 380,
    color: '#2a1a1a',
    floorColor: '#1a0f0f',
    wallColor: '#3f2a2a',
    accentColor: '#ef4444',
    connections: [
      { toRoom: 'central_hub', fromPosition: { x: 1480, y: 520 }, toPosition: { x: 1400, y: 520 }, type: 'door' },
      { toRoom: 'armory', fromPosition: { x: 1740, y: 680 }, toPosition: { x: 1740, y: 750 }, type: 'door' },
    ],
    taskPositions: [
      { x: 1600, y: 400 }, { x: 1850, y: 500 }, { x: 1650, y: 580 },
    ],
    objects: [
      { type: 'machine', position: { x: 1540, y: 340 }, width: 120, height: 100, color: '#7f1d1d', interactive: true, label: 'Main Reactor' },
      { type: 'machine', position: { x: 1700, y: 340 }, width: 80, height: 80, color: '#78350f', interactive: true, label: 'Turbine A' },
      { type: 'machine', position: { x: 1800, y: 340 }, width: 80, height: 80, color: '#78350f', interactive: true, label: 'Turbine B' },
      { type: 'valve', position: { x: 1560, y: 560 }, width: 30, height: 30, color: '#b91c1c', interactive: true, label: 'Coolant Valve' },
      { type: 'panel', position: { x: 1750, y: 560 }, width: 50, height: 50, color: '#1f2937', interactive: true, label: 'Engine Control' },
      { type: 'pipe', position: { x: 1520, y: 480 }, width: 200, height: 16, color: '#6b7280', interactive: false },
      { type: 'crate', position: { x: 1880, y: 580 }, width: 40, height: 40, color: '#78350f', interactive: false },
    ],
    isDark: true,
    hasEmergencyButton: false,
    ventShaft: { x: 1900, y: 600 },
  },
  {
    id: 'med_bay',
    name: 'Medical Bay',
    description: 'Station infirmary with life support controls and medical equipment.',
    position: { x: 200, y: 780 },
    width: 440,
    height: 300,
    color: '#1a2a2a',
    floorColor: '#0f1a1a',
    wallColor: '#2a3f3f',
    accentColor: '#14b8a6',
    connections: [
      { toRoom: 'corridor', fromPosition: { x: 640, y: 930 }, toPosition: { x: 800, y: 930 }, type: 'door' },
    ],
    taskPositions: [
      { x: 300, y: 860 }, { x: 500, y: 940 },
    ],
    objects: [
      { type: 'bed', position: { x: 240, y: 820 }, width: 80, height: 40, color: '#f8fafc', interactive: false },
      { type: 'bed', position: { x: 240, y: 900 }, width: 80, height: 40, color: '#f8fafc', interactive: false },
      { type: 'desk', position: { x: 400, y: 820 }, width: 80, height: 40, color: '#374151', interactive: false },
      { type: 'monitor', position: { x: 420, y: 830 }, width: 40, height: 20, color: '#065f46', interactive: true, label: 'Vitals Monitor' },
      { type: 'machine', position: { x: 480, y: 900 }, width: 60, height: 60, color: '#1f2937', interactive: true, label: 'Life Support' },
      { type: 'locker', position: { x: 560, y: 820 }, width: 40, height: 80, color: '#4b5563', interactive: true, label: 'Med Cabinet' },
    ],
    isDark: false,
    hasEmergencyButton: false,
  },
  {
    id: 'hydroponics',
    name: 'Hydroponics Bay',
    description: 'Underwater garden providing food and oxygen. Filled with bioluminescent algae.',
    position: { x: 80, y: 780 },
    width: 340,
    height: 280,
    color: '#0a2a1a',
    floorColor: '#051a0f',
    wallColor: '#1a3f2a',
    accentColor: '#4ade80',
    connections: [
      { toRoom: 'laboratory', fromPosition: { x: 460, y: 750 }, toPosition: { x: 460, y: 680 }, type: 'door' },
      { toRoom: 'storage', fromPosition: { x: 250, y: 1060 }, toPosition: { x: 250, y: 1120 }, type: 'door' },
    ],
    taskPositions: [
      { x: 180, y: 860 }, { x: 300, y: 940 },
    ],
    objects: [
      { type: 'tank', position: { x: 120, y: 820 }, width: 60, height: 80, color: '#064e3b', interactive: true, label: 'Algae Vat A' },
      { type: 'tank', position: { x: 200, y: 820 }, width: 60, height: 80, color: '#064e3b', interactive: true, label: 'Algae Vat B' },
      { type: 'tank', position: { x: 280, y: 820 }, width: 60, height: 80, color: '#064e3b', interactive: true, label: 'Algae Vat C' },
      { type: 'machine', position: { x: 160, y: 960 }, width: 60, height: 40, color: '#1f2937', interactive: true, label: 'Nutrient Pump' },
      { type: 'panel', position: { x: 300, y: 960 }, width: 40, height: 40, color: '#1f2937', interactive: true, label: 'Growth Lights' },
    ],
    isDark: false,
    hasEmergencyButton: false,
    ventShaft: { x: 340, y: 980 },
  },
  {
    id: 'armory',
    name: 'Armory',
    description: 'Security equipment storage. Reinforced walls and biometric locks.',
    position: { x: 1680, y: 780 },
    width: 340,
    height: 300,
    color: '#1a1a2a',
    floorColor: '#0f0f1a',
    wallColor: '#2a2a3f',
    accentColor: '#6366f1',
    connections: [
      { toRoom: 'engine_room', fromPosition: { x: 1740, y: 750 }, toPosition: { x: 1740, y: 680 }, type: 'door' },
      { toRoom: 'corridor', fromPosition: { x: 1680, y: 930 }, toPosition: { x: 1480, y: 930 }, type: 'door' },
    ],
    taskPositions: [
      { x: 1800, y: 860 }, { x: 1900, y: 940 },
    ],
    objects: [
      { type: 'locker', position: { x: 1720, y: 820 }, width: 40, height: 100, color: '#312e81', interactive: true, label: 'Weapon Rack' },
      { type: 'locker', position: { x: 1780, y: 820 }, width: 40, height: 100, color: '#312e81', interactive: false },
      { type: 'locker', position: { x: 1840, y: 820 }, width: 40, height: 100, color: '#312e81', interactive: false },
      { type: 'desk', position: { x: 1900, y: 820 }, width: 60, height: 40, color: '#374151', interactive: false },
      { type: 'monitor', position: { x: 1910, y: 830 }, width: 40, height: 20, color: '#7c2d12', interactive: true, label: 'Security Feed' },
      { type: 'crate', position: { x: 1880, y: 960 }, width: 40, height: 40, color: '#78350f', interactive: false },
    ],
    isDark: true,
    hasEmergencyButton: false,
    ventShaft: { x: 1940, y: 1000 },
  },
  {
    id: 'comms_array',
    name: 'Communications Array',
    description: 'Long-range communication systems. The only link to the surface world.',
    position: { x: 1680, y: 1150 },
    width: 340,
    height: 280,
    color: '#2a1a2a',
    floorColor: '#1a0f1a',
    wallColor: '#3f2a3f',
    accentColor: '#c084fc',
    connections: [
      { toRoom: 'corridor', fromPosition: { x: 1680, y: 1290 }, toPosition: { x: 1480, y: 1290 }, type: 'door' },
    ],
    taskPositions: [
      { x: 1800, y: 1230 }, { x: 1900, y: 1310 },
    ],
    objects: [
      { type: 'machine', position: { x: 1740, y: 1200 }, width: 100, height: 80, color: '#581c87', interactive: true, label: 'Relay Dish' },
      { type: 'terminal', position: { x: 1880, y: 1200 }, width: 60, height: 50, color: '#1f2937', interactive: true, label: 'Comms Terminal' },
      { type: 'monitor', position: { x: 1760, y: 1320 }, width: 80, height: 30, color: '#065f46', interactive: true, label: 'Signal Display' },
      { type: 'panel', position: { x: 1900, y: 1320 }, width: 40, height: 40, color: '#1f2937', interactive: true, label: 'Amplifier' },
    ],
    isDark: true,
    hasEmergencyButton: false,
    ventShaft: { x: 1940, y: 1360 },
  },
  {
    id: 'storage',
    name: 'Storage Bay',
    description: 'Supplies and equipment storage. Dark and full of hiding spots.',
    position: { x: 80, y: 1150 },
    width: 380,
    height: 280,
    color: '#1a1a1a',
    floorColor: '#0f0f0f',
    wallColor: '#2a2a2a',
    accentColor: '#9ca3af',
    connections: [
      { toRoom: 'hydroponics', fromPosition: { x: 250, y: 1120 }, toPosition: { x: 250, y: 1060 }, type: 'door' },
      { toRoom: 'corridor', fromPosition: { x: 460, y: 1290 }, toPosition: { x: 800, y: 1290 }, type: 'corridor' },
    ],
    taskPositions: [
      { x: 200, y: 1230 }, { x: 350, y: 1310 },
    ],
    objects: [
      { type: 'crate', position: { x: 120, y: 1200 }, width: 50, height: 50, color: '#78350f', interactive: false },
      { type: 'crate', position: { x: 120, y: 1280 }, width: 50, height: 50, color: '#78350f', interactive: false },
      { type: 'crate', position: { x: 200, y: 1200 }, width: 50, height: 50, color: '#78350f', interactive: false },
      { type: 'locker', position: { x: 340, y: 1190 }, width: 40, height: 100, color: '#4b5563', interactive: true, label: 'Supply Cabinet' },
      { type: 'machine', position: { x: 300, y: 1340 }, width: 50, height: 40, color: '#1f2937', interactive: true, label: 'Cargo Lift' },
    ],
    isDark: true,
    hasEmergencyButton: false,
    ventShaft: { x: 400, y: 1360 },
  },
  {
    id: 'corridor',
    name: 'Main Corridor',
    description: 'Long passageway connecting the station sections. Poorly lit and echoing.',
    position: { x: 800, y: 720 },
    width: 680,
    height: 680,
    color: '#151520',
    floorColor: '#0a0a12',
    wallColor: '#1f1f30',
    accentColor: '#f59e0b',
    connections: [
      { toRoom: 'central_hub', fromPosition: { x: 1100, y: 720 }, toPosition: { x: 1100, y: 670 }, type: 'door' },
      { toRoom: 'med_bay', fromPosition: { x: 800, y: 930 }, toPosition: { x: 640, y: 930 }, type: 'door' },
      { toRoom: 'armory', fromPosition: { x: 1480, y: 930 }, toPosition: { x: 1680, y: 930 }, type: 'door' },
      { toRoom: 'storage', fromPosition: { x: 800, y: 1290 }, toPosition: { x: 460, y: 1290 }, type: 'corridor' },
      { toRoom: 'comms_array', fromPosition: { x: 1480, y: 1290 }, toPosition: { x: 1680, y: 1290 }, type: 'door' },
      { toRoom: 'sub_level', fromPosition: { x: 1140, y: 1400 }, toPosition: { x: 1140, y: 1450 }, type: 'door' },
    ],
    taskPositions: [
      { x: 900, y: 800 }, { x: 1300, y: 800 }, { x: 1000, y: 1100 }, { x: 1200, y: 1200 },
    ],
    objects: [
      { type: 'panel', position: { x: 850, y: 770 }, width: 40, height: 40, color: '#1f2937', interactive: true, label: 'Junction Box A' },
      { type: 'panel', position: { x: 1350, y: 770 }, width: 40, height: 40, color: '#1f2937', interactive: true, label: 'Junction Box B' },
      { type: 'crate', position: { x: 950, y: 1050 }, width: 40, height: 40, color: '#78350f', interactive: false },
      { type: 'crate', position: { x: 1250, y: 1150 }, width: 40, height: 40, color: '#78350f', interactive: false },
      { type: 'machine', position: { x: 1000, y: 1050 }, width: 50, height: 40, color: '#1f2937', interactive: true, label: 'Water Pump' },
    ],
    isDark: true,
    hasEmergencyButton: false,
  },
  {
    id: 'sub_level',
    name: 'Sub-Level Access',
    description: 'The deepest part of the station. Dark, damp, and full of maintenance tunnels.',
    position: { x: 900, y: 1450 },
    width: 480,
    height: 250,
    color: '#0f0f15',
    floorColor: '#080810',
    wallColor: '#1a1a25',
    accentColor: '#f97316',
    connections: [
      { toRoom: 'corridor', fromPosition: { x: 1140, y: 1450 }, toPosition: { x: 1140, y: 1400 }, type: 'door' },
    ],
    taskPositions: [
      { x: 1000, y: 1530 }, { x: 1250, y: 1550 },
    ],
    objects: [
      { type: 'machine', position: { x: 940, y: 1500 }, width: 80, height: 60, color: '#1f2937', interactive: true, label: 'Sump Pump' },
      { type: 'valve', position: { x: 1100, y: 1510 }, width: 30, height: 30, color: '#b91c1c', interactive: true, label: 'Pressure Valve' },
      { type: 'panel', position: { x: 1200, y: 1500 }, width: 50, height: 40, color: '#1f2937', interactive: true, label: 'Drainage Control' },
      { type: 'pipe', position: { x: 960, y: 1600 }, width: 300, height: 12, color: '#6b7280', interactive: false },
      { type: 'crate', position: { x: 1300, y: 1560 }, width: 40, height: 40, color: '#78350f', interactive: false },
    ],
    isDark: true,
    hasEmergencyButton: false,
    ventShaft: { x: 1320, y: 1620 },
  },
];

// ---- Generate Tasks for a Game ----
export function generateTasks(playerCount: number, tasksPerPlayer: number): Map<string, ProtocolTask[]> {
  const taskTypes: ProtocolType[] = [
    'wire_connect', 'calibration', 'data_download', 'sample_analysis',
    'engine_prime', 'comms_relay', 'pressure_seal', 'filter_replace',
  ];

  const tasks = new Map<string, ProtocolTask[]>();
  let taskIdCounter = 0;

  for (let p = 0; p < playerCount; p++) {
    const playerTasks: ProtocolTask[] = [];
    const availableRooms = [...STATION_ROOMS];

    for (let t = 0; t < tasksPerPlayer; t++) {
      const room = availableRooms[Math.floor(Math.random() * availableRooms.length)];
      const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
      const taskPosIndex = Math.floor(Math.random() * room.taskPositions.length);
      const pos = room.taskPositions[taskPosIndex] || { x: room.position.x + 60, y: room.position.y + 60 };

      playerTasks.push({
        id: `task_${taskIdCounter++}`,
        type: taskType,
        room: room.id,
        position: { ...pos },
        description: PROTOCOL_DESCRIPTIONS[taskType],
        completed: false,
        duration: 3 + Math.random() * 4,
      });
    }

    tasks.set(`player_${p}`, playerTasks);
  }

  return tasks;
}

// ---- Get Room by Position ----
export function getRoomAtPosition(pos: Position): Room | undefined {
  return STATION_ROOMS.find(room =>
    pos.x >= room.position.x &&
    pos.x <= room.position.x + room.width &&
    pos.y >= room.position.y &&
    pos.y <= room.position.y + room.height
  );
}

// ---- Get Room by ID ----
export function getRoomById(id: RoomId): Room {
  const room = STATION_ROOMS.find(r => r.id === id);
  if (!room) throw new Error(`Room not found: ${id}`);
  return room;
}

// ---- Get Spawn Position (Command Center) ----
export function getSpawnPositions(count: number): Position[] {
  const commandCenter = getRoomById('command_center');
  const positions: Position[] = [];
  const cx = commandCenter.position.x + commandCenter.width / 2;
  const cy = commandCenter.position.y + commandCenter.height / 2;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    positions.push({
      x: cx + Math.cos(angle) * 60,
      y: cy + Math.sin(angle) * 40,
    });
  }

  return positions;
}

// ---- Check if position is walkable (inside a room) ----
export function isWalkable(pos: Position): boolean {
  // Check if position is inside any room
  return STATION_ROOMS.some(room =>
    pos.x >= room.position.x + 15 &&
    pos.x <= room.position.x + room.width - 15 &&
    pos.y >= room.position.y + 15 &&
    pos.y <= room.position.y + room.height - 15
  );
}

// ---- Get distance between two positions ----
export function distance(a: Position, b: Position): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

// ---- Maintenance Shaft Connections (for Thrall fast travel) ----
export const VENT_CONNECTIONS: { from: RoomId; to: RoomId; fromPos: Position; toPos: Position }[] = [
  { from: 'laboratory', to: 'hydroponics', fromPos: { x: 620, y: 600 }, toPos: { x: 340, y: 980 } },
  { from: 'engine_room', to: 'armory', fromPos: { x: 1900, y: 600 }, toPos: { x: 1940, y: 1000 } },
  { from: 'storage', to: 'sub_level', fromPos: { x: 400, y: 1360 }, toPos: { x: 1320, y: 1620 } },
  { from: 'comms_array', to: 'sub_level', fromPos: { x: 1940, y: 1360 }, toPos: { x: 1320, y: 1620 } },
];

// ---- Corridor paths (for AI navigation) ----
export const CORRIDOR_WAYPOINTS: Position[] = [
  { x: 1100, y: 750 },  // Near central hub
  { x: 850, y: 900 },   // Near med bay
  { x: 1350, y: 900 },  // Near armory
  { x: 850, y: 1200 },  // Near storage
  { x: 1350, y: 1200 }, // Near comms
  { x: 1100, y: 1350 }, // Near sub level
];
