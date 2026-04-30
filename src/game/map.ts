// ============================================================
// THE NOTE: APOCALYPSE — Apartment No. 9 Map Data
// ============================================================
import type { Room, Container, Barricade, HidingSpot, Interactable } from './types';

// Room dimensions in game units (pixels at 1x scale)
// The apartment is laid out as a top-down map

const TILE = 32; // base tile size

export function createRooms(): Room[] {
  return [
    // ---- LIVING ROOM ----
    {
      id: 'livingRoom',
      name: 'Living Room',
      x: 0, y: 0,
      width: 10 * TILE, height: 8 * TILE,
      color: '#1a1a2e',
      floorColor: '#16213e',
      connections: [
        { roomId: 'kitchen', doorX: 10 * TILE, doorY: 2 * TILE, width: TILE },
        { roomId: 'corridor', doorX: 4 * TILE, doorY: 8 * TILE, width: TILE },
      ],
      containers: [
        { id: 'lr_shelf', name: 'Bookshelf', x: 1 * TILE, y: 0.5 * TILE, width: 2 * TILE, height: TILE, searched: false, items: ['cloth', 'scrap', 'wire'], color: '#4a3728' },
        { id: 'lr_cabinet', name: 'TV Cabinet', x: 5 * TILE, y: 0.5 * TILE, width: 3 * TILE, height: TILE, searched: false, items: ['battery', 'chemicals'], color: '#3d2b1f' },
        { id: 'lr_drawer', name: 'Side Drawer', x: 9 * TILE, y: 3 * TILE, width: TILE, height: TILE, searched: false, items: ['bandage', 'painkillers'], color: '#5c4033' },
      ],
      barricades: [
        { id: 'lr_window', name: 'Living Room Window', x: 3 * TILE, y: 0, width: 2 * TILE, height: 8, health: 100, maxHealth: 100, direction: 'horizontal', color: '#8b4513', broken: false, isWindow: true, isDoor: false, isVent: false, room: 'livingRoom' },
      ],
      hidingSpots: [
        { id: 'lr_sofa', name: 'Behind Sofa', x: 5 * TILE, y: 5 * TILE, width: 3 * TILE, height: 1.5 * TILE, occupied: false, color: '#2d4a22' },
      ],
      interactables: [
        { id: 'lr_tv', name: 'TV', x: 6 * TILE, y: 0.5 * TILE, width: 2 * TILE, height: TILE, type: 'tv', used: false, color: '#1e293b', description: 'Check for threat intel' },
        { id: 'lr_note', name: 'The Note', x: 8 * TILE, y: 6 * TILE, width: TILE * 0.5, height: TILE * 0.5, type: 'note', used: false, color: '#fbbf24', description: 'The mysterious notebook' },
      ],
      description: 'The main living area. TV flickers with static. The Note lies on the coffee table.'
    },

    // ---- KITCHEN ----
    {
      id: 'kitchen',
      name: 'Kitchen',
      x: 10 * TILE, y: 0,
      width: 7 * TILE, height: 8 * TILE,
      color: '#1a1a2e',
      floorColor: '#1a2332',
      connections: [
        { roomId: 'livingRoom', doorX: 10 * TILE, doorY: 2 * TILE, width: TILE },
        { roomId: 'bathroom', doorX: 17 * TILE, doorY: 2 * TILE, width: TILE },
      ],
      containers: [
        { id: 'kt_cupboard', name: 'Cupboard', x: 10.5 * TILE, y: 0.5 * TILE, width: 2 * TILE, height: TILE, searched: false, items: ['cloth', 'chemicals', 'bandage'], color: '#5c4033' },
        { id: 'kt_fridge', name: 'Fridge', x: 15 * TILE, y: 0.5 * TILE, width: 1.5 * TILE, height: 2 * TILE, searched: false, items: ['cloth', 'painkillers'], color: '#64748b' },
        { id: 'kt_counter', name: 'Counter', x: 10.5 * TILE, y: 5 * TILE, width: 3 * TILE, height: 1.5 * TILE, searched: false, items: ['scrap', 'gunpowder', 'wire'], color: '#78716c' },
      ],
      barricades: [
        { id: 'kt_window', name: 'Kitchen Window', x: 13 * TILE, y: 0, width: 2 * TILE, height: 8, health: 80, maxHealth: 80, direction: 'horizontal', color: '#8b4513', broken: false, isWindow: true, isDoor: false, isVent: false, room: 'kitchen' },
      ],
      hidingSpots: [],
      interactables: [],
      description: 'A cramped kitchen. Cupboards might hold supplies. The window is a weak point.'
    },

    // ---- BEDROOM ----
    {
      id: 'bedroom',
      name: 'Bedroom',
      x: 0, y: 8 * TILE,
      width: 8 * TILE, height: 7 * TILE,
      color: '#1a1a2e',
      floorColor: '#192133',
      connections: [
        { roomId: 'corridor', doorX: 4 * TILE, doorY: 8 * TILE, width: TILE },
      ],
      containers: [
        { id: 'br_nightstand', name: 'Nightstand', x: 6 * TILE, y: 8.5 * TILE, width: TILE, height: TILE, searched: false, items: ['painkillers', 'antiseptic', 'battery'], color: '#5c4033' },
        { id: 'br_dresser', name: 'Dresser', x: 0.5 * TILE, y: 12 * TILE, width: 2 * TILE, height: TILE, searched: false, items: ['cloth', 'wire', 'scrap'], color: '#4a3728' },
      ],
      barricades: [
        { id: 'br_window', name: 'Bedroom Window', x: 2 * TILE, y: 8 * TILE, width: 2 * TILE, height: 8, health: 70, maxHealth: 70, direction: 'horizontal', color: '#8b4513', broken: false, isWindow: true, isDoor: false, isVent: false, room: 'bedroom' },
        { id: 'br_vent', name: 'Bedroom Vent', x: 7 * TILE, y: 12 * TILE, width: 8, height: TILE, health: 50, maxHealth: 50, direction: 'vertical', color: '#6b7280', broken: false, isWindow: false, isDoor: false, isVent: true, room: 'bedroom' },
      ],
      hidingSpots: [
        { id: 'br_closet', name: 'Closet', x: 0.5 * TILE, y: 9 * TILE, width: 1.5 * TILE, height: 2.5 * TILE, occupied: false, color: '#3d2b1f' },
      ],
      interactables: [],
      description: 'A small bedroom. The closet offers hiding. The vent is a weak point.'
    },

    // ---- BATHROOM ----
    {
      id: 'bathroom',
      name: 'Bathroom',
      x: 17 * TILE, y: 0,
      width: 5 * TILE, height: 6 * TILE,
      color: '#1a1a2e',
      floorColor: '#1a2a3a',
      connections: [
        { roomId: 'kitchen', doorX: 17 * TILE, doorY: 2 * TILE, width: TILE },
      ],
      containers: [
        { id: 'bt_cabinet', name: 'Medicine Cabinet', x: 18 * TILE, y: 0.5 * TILE, width: 1.5 * TILE, height: TILE, searched: false, items: ['bandage', 'antiseptic', 'chemicals', 'painkillers'], color: '#64748b' },
      ],
      barricades: [],
      hidingSpots: [],
      interactables: [
        { id: 'bt_hatch', name: 'Basement Hatch', x: 19 * TILE, y: 4 * TILE, width: 1.5 * TILE, height: TILE, type: 'basementHatch', used: false, color: '#78350f', description: 'Leads to the basement. Requires key.' },
      ],
      description: 'A small bathroom. Medicine cabinet may hold supplies. The basement hatch is here.'
    },

    // ---- CORRIDOR ----
    {
      id: 'corridor',
      name: 'Corridor',
      x: 0, y: 15 * TILE,
      width: 22 * TILE, height: 3 * TILE,
      color: '#1a1a2e',
      floorColor: '#141e30',
      connections: [
        { roomId: 'livingRoom', doorX: 4 * TILE, doorY: 8 * TILE, width: TILE },
        { roomId: 'bedroom', doorX: 4 * TILE, doorY: 15 * TILE, width: TILE },
        { roomId: 'rooftop', doorX: 20 * TILE, doorY: 15 * TILE, width: TILE },
      ],
      containers: [
        { id: 'cr_locker', name: 'Hall Locker', x: 14 * TILE, y: 15.5 * TILE, width: TILE, height: TILE, searched: false, items: ['scrap', 'wire', 'gunpowder'], color: '#5c4033' },
      ],
      barricades: [
        { id: 'cr_door', name: 'Front Door', x: 10 * TILE, y: 15 * TILE, width: 2 * TILE, height: 8, health: 150, maxHealth: 150, direction: 'horizontal', color: '#8b4513', broken: false, isWindow: false, isDoor: true, isVent: false, room: 'corridor' },
      ],
      hidingSpots: [],
      interactables: [],
      description: 'The main corridor. The front door is the primary entry point for infected.'
    },

    // ---- ROOFTOP ----
    {
      id: 'rooftop',
      name: 'Rooftop',
      x: 17 * TILE, y: 6 * TILE,
      width: 5 * TILE, height: 9 * TILE,
      color: '#0f0f23',
      floorColor: '#1a1a2e',
      connections: [
        { roomId: 'corridor', doorX: 20 * TILE, doorY: 15 * TILE, width: TILE },
      ],
      containers: [],
      barricades: [],
      hidingSpots: [],
      interactables: [
        { id: 'rt_airdrop', name: 'Airdrop Crate', x: 18.5 * TILE, y: 9 * TILE, width: 2 * TILE, height: 2 * TILE, type: 'airdrop', used: false, color: '#22c55e', description: 'Supply airdrop. May contain NOX fragment.' },
      ],
      description: 'The rooftop. Cold rain hammers down. Airdrops sometimes land here. A Smiler watches.'
    },

    // ---- BASEMENT ----
    {
      id: 'basement',
      name: 'Basement',
      x: 17 * TILE, y: 15 * TILE,
      width: 5 * TILE, height: 5 * TILE,
      color: '#0a0a1a',
      floorColor: '#111122',
      connections: [],
      containers: [
        { id: 'bs_locker', name: 'Weapons Locker', x: 20 * TILE, y: 15.5 * TILE, width: 1.5 * TILE, height: 2 * TILE, searched: false, items: ['gunpowder', 'shotgunShells', 'scrap'], color: '#4a3728' },
      ],
      barricades: [],
      hidingSpots: [],
      interactables: [
        { id: 'bs_workbench', name: 'Workbench', x: 17.5 * TILE, y: 15.5 * TILE, width: 2 * TILE, height: TILE, type: 'workbench', used: false, color: '#78716c', description: 'Craft weapons and items here' },
        { id: 'bs_diary', name: 'Old Diary', x: 17.5 * TILE, y: 18 * TILE, width: TILE, height: TILE * 0.5, type: 'diary', used: false, color: '#d4a574', description: 'Contains the KARA fragment' },
      ],
      description: 'A dark basement. The workbench allows crafting. The diary holds secrets.'
    }
  ];
}

// Night wave data
export const NIGHT_WAVES: Record<number, { type: 'shambler' | 'runner' | 'spitter' | 'armored' | 'smiler' | 'mimic' | 'giant'; count: number }[][]> = {
  1: [
    [{ type: 'shambler', count: 3 }],
    [{ type: 'shambler', count: 4 }],
  ],
  2: [
    [{ type: 'shambler', count: 3 }, { type: 'runner', count: 1 }],
    [{ type: 'shambler', count: 2 }, { type: 'runner', count: 2 }],
    [{ type: 'runner', count: 3 }],
  ],
  3: [
    [{ type: 'shambler', count: 3 }, { type: 'spitter', count: 1 }],
    [{ type: 'runner', count: 2 }, { type: 'spitter', count: 2 }],
    [{ type: 'shambler', count: 4 }, { type: 'spitter', count: 1 }, { type: 'runner', count: 2 }],
  ],
  4: [
    [{ type: 'shambler', count: 4 }, { type: 'armored', count: 1 }],
    [{ type: 'runner', count: 3 }, { type: 'spitter', count: 2 }],
    [{ type: 'armored', count: 2 }, { type: 'spitter', count: 2 }],
    [{ type: 'shambler', count: 5 }, { type: 'runner', count: 3 }, { type: 'armored', count: 1 }],
  ],
  5: [
    [{ type: 'shambler', count: 5 }, { type: 'mimic', count: 1 }],
    [{ type: 'runner', count: 4 }, { type: 'spitter', count: 2 }, { type: 'mimic', count: 1 }],
    [{ type: 'armored', count: 2 }, { type: 'mimic', count: 2 }],
    [{ type: 'shambler', count: 6 }, { type: 'runner', count: 3 }, { type: 'mimic', count: 2 }],
  ],
  6: [
    [{ type: 'shambler', count: 6 }, { type: 'runner', count: 3 }, { type: 'spitter', count: 2 }],
    [{ type: 'armored', count: 3 }, { type: 'mimic', count: 2 }],
    [{ type: 'runner', count: 5 }, { type: 'spitter', count: 3 }, { type: 'mimic', count: 2 }],
    [{ type: 'shambler', count: 8 }, { type: 'armored', count: 2 }, { type: 'mimic', count: 3 }],
  ],
  7: [
    [{ type: 'shambler', count: 8 }, { type: 'runner', count: 5 }, { type: 'spitter', count: 3 }],
    [{ type: 'armored', count: 4 }, { type: 'mimic', count: 3 }],
    [{ type: 'runner', count: 6 }, { type: 'spitter', count: 4 }, { type: 'armored', count: 2 }],
    [{ type: 'shambler', count: 10 }, { type: 'mimic', count: 4 }, { type: 'armored', count: 3 }],
    [{ type: 'giant', count: 1 }], // THE GIANT WRITER
  ],
};
