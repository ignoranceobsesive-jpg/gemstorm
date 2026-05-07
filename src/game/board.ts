// NEXUS RIFT - Board Generation & Hex Math Utilities

import { HexCoord, TerrainType, Tile } from './types';

// Hex math constants
const HEX_SIZE = 38;

// Axial coordinate directions (flat-top hex)
const HEX_DIRECTIONS: HexCoord[] = [
  { q: 1, r: 0 },  // E
  { q: 1, r: -1 }, // NE
  { q: 0, r: -1 }, // NW
  { q: -1, r: 0 }, // W
  { q: -1, r: 1 }, // SW
  { q: 0, r: 1 },  // SE
];

// Convert axial hex coords to pixel coords (flat-top)
export function hexToPixel(q: number, r: number): { x: number; y: number } {
  const x = HEX_SIZE * (3 / 2) * q;
  const y = HEX_SIZE * (Math.sqrt(3) / 2 * q + Math.sqrt(3) * r);
  return { x, y };
}

// Get hex corner points for SVG polygon (flat-top)
export function getHexCorners(cx: number, cy: number, size: number = HEX_SIZE): string {
  const corners: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i;
    const angleRad = (Math.PI / 180) * angleDeg;
    const x = cx + size * Math.cos(angleRad);
    const y = cy + size * Math.sin(angleRad);
    corners.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return corners.join(' ');
}

// Get distance between two hexes
export function hexDistance(a: HexCoord, b: HexCoord): number {
  return (
    (Math.abs(a.q - b.q) +
      Math.abs(a.q + a.r - b.q - b.r) +
      Math.abs(a.r - b.r)) /
    2
  );
}

// Get neighbors of a hex
export function getNeighbors(q: number, r: number): HexCoord[] {
  return HEX_DIRECTIONS.map(d => ({ q: q + d.q, r: r + d.r }));
}

// Generate hexagonal grid of given radius
function generateHexGrid(radius: number): HexCoord[] {
  const coords: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = -radius; r <= radius; r++) {
      const s = -q - r;
      if (Math.abs(s) <= radius) {
        coords.push({ q, r });
      }
    }
  }
  return coords;
}

// Random terrain distribution
function randomTerrain(coord: HexCoord, nexusPositions: Set<string>): TerrainType {
  const key = `${coord.q},${coord.r}`;
  if (nexusPositions.has(key)) return 'nexus';
  
  const dist = hexDistance(coord, { q: 0, r: 0 });
  if (dist === 0) return 'plains'; // Center is always plains
  
  const rand = Math.random();
  
  // Mountains more likely at edges
  if (dist >= 3 && rand < 0.3) return 'mountain';
  // Forests scattered
  if (rand < 0.2) return 'forest';
  // Chasms rare but present
  if (rand < 0.08) return 'chasm';
  
  return 'plains';
}

// Randomly select N positions for Nexus points
function selectNexusPositions(coords: HexCoord[], count: number): Set<string> {
  const eligible = coords.filter(c => {
    const dist = hexDistance(c, { q: 0, r: 0 });
    return dist >= 1 && dist <= 3;
  });
  
  const selected = new Set<string>();
  const shuffled = [...eligible].sort(() => Math.random() - 0.5);
  
  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    // Ensure nexus points aren't too close to each other
    const candidate = shuffled[i];
    const tooClose = Array.from(selected).some(key => {
      const [q, r] = key.split(',').map(Number);
      return hexDistance(candidate, { q, r }) < 2;
    });
    if (!tooClose) {
      selected.add(`${candidate.q},${candidate.r}`);
    }
  }
  
  return selected;
}

// Generate the full game board
export function generateBoard(nexusCount: number = 5): Tile[] {
  const coords = generateHexGrid(3); // radius 3 = 37 tiles
  const nexusPositions = selectNexusPositions(coords, nexusCount);
  
  return coords.map(coord => {
    const terrain = randomTerrain(coord, nexusPositions);
    return {
      id: `${coord.q}_${coord.r}`,
      q: coord.q,
      r: coord.r,
      terrain,
      status: 'normal' as const,
      statusTurns: 0,
      owner: null,
      elevation: terrain === 'mountain' ? 2 : terrain === 'chasm' ? -1 : terrain === 'nexus' ? 1 : 0,
      hasNexus: terrain === 'nexus',
      nexusCharge: terrain === 'nexus' ? 0 : 0,
    };
  });
}

// Get tile by coordinates
export function getTileAt(tiles: Tile[], q: number, r: number): Tile | undefined {
  return tiles.find(t => t.q === q && t.r === r);
}

// Get adjacent tiles
export function getAdjacentTiles(tiles: Tile[], q: number, r: number): Tile[] {
  const neighbors = getNeighbors(q, r);
  return neighbors
    .map(n => getTileAt(tiles, n.q, n.r))
    .filter((t): t is Tile => t !== undefined);
}

// Check if movement between two tiles is valid
export function canMoveBetween(from: Tile, to: Tile): boolean {
  if (to.status === 'scorched') return false;
  if (to.terrain === 'chasm') return false;
  if (to.status === 'frozen' && to.owner !== from.owner) return false;
  return true;
}

// Board shift event types
export type ShiftEventType = 'drift' | 'sink' | 'rise' | 'storm';

export interface ShiftEvent {
  type: ShiftEventType;
  description: string;
  affectedTiles: string[]; // tile ids
}

// Generate random shift events
export function generateShiftEvents(tiles: Tile[], turnNumber: number): ShiftEvent[] {
  const events: ShiftEvent[] = [];
  
  // More dramatic events as game progresses
  const eventCount = turnNumber < 5 ? 1 : turnNumber < 10 ? 2 : 3;
  
  const shiftTypes: ShiftEventType[] = ['drift', 'sink', 'rise', 'storm'];
  
  for (let i = 0; i < eventCount; i++) {
    const type = shiftTypes[Math.floor(Math.random() * shiftTypes.length)];
    
    switch (type) {
      case 'drift': {
        // Random tiles change ownership status (not actually moving)
        const targetTiles = tiles
          .filter(t => t.terrain !== 'nexus' && t.owner !== null && t.status !== 'frozen')
          .sort(() => Math.random() - 0.5)
          .slice(0, 2)
          .map(t => t.id);
        if (targetTiles.length > 0) {
          events.push({
            type: 'drift',
            description: 'Tectonic drift! The ground shifts beneath your feet.',
            affectedTiles: targetTiles,
          });
        }
        break;
      }
      case 'sink': {
        // Random non-nexus, non-frozen tiles become chasms temporarily
        const targetTiles = tiles
          .filter(t => t.terrain === 'plains' && t.status !== 'frozen' && !t.hasNexus)
          .sort(() => Math.random() - 0.5)
          .slice(0, 1)
          .map(t => t.id);
        if (targetTiles.length > 0) {
          events.push({
            type: 'sink',
            description: 'The ground crumbles! A tile sinks into the void.',
            affectedTiles: targetTiles,
          });
        }
        break;
      }
      case 'rise': {
        // Random chasm tiles become plains
        const targetTiles = tiles
          .filter(t => t.terrain === 'chasm')
          .sort(() => Math.random() - 0.5)
          .slice(0, 2)
          .map(t => t.id);
        if (targetTiles.length > 0) {
          events.push({
            type: 'rise',
            description: 'New land rises from the depths!',
            affectedTiles: targetTiles,
          });
        }
        break;
      }
      case 'storm': {
        // Random tiles get scorched
        const targetTiles = tiles
          .filter(t => t.terrain !== 'nexus' && t.status === 'normal')
          .sort(() => Math.random() - 0.5)
          .slice(0, 2)
          .map(t => t.id);
        if (targetTiles.length > 0) {
          events.push({
            type: 'storm',
            description: 'A void storm ravages the land!',
            affectedTiles: targetTiles,
          });
        }
        break;
      }
    }
  }
  
  return events;
}

// Board dimensions for centering
export function getBoardBounds(tiles: Tile[]): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  
  for (const tile of tiles) {
    const { x, y } = hexToPixel(tile.q, tile.r);
    minX = Math.min(minX, x - HEX_SIZE);
    maxX = Math.max(maxX, x + HEX_SIZE);
    minY = Math.min(minY, y - HEX_SIZE);
    maxY = Math.max(maxY, y + HEX_SIZE);
  }
  
  return { minX, maxX, minY, maxY };
}

export { HEX_SIZE };
