// NEXUS RIFT - Game Store (Zustand)
// The brain of the entire game - Enhanced with smarter AI and better game flow

import { create } from 'zustand';
import {
  FactionId,
  FACTIONS,
  GamePhase,
  TurnPhase,
  Player,
  Tile,
  LogEntry,
  ActionType,
} from './types';
import {
  generateBoard,
  getAdjacentTiles,
  getTileAt,
  canMoveBetween,
  hexDistance,
  generateShiftEvents,
  ShiftEvent,
} from './board';

// === Balance Constants ===
const STARTING_ENERGY = 5;
const ENERGY_BASE_GAIN = 3;
const ENERGY_CAP = 20;
const ACTIONS_PER_TURN = 3;
const VICTORY_POINTS_TO_WIN = 12;
const CLAIM_OWNED_COST = 3; // Claiming an opponent's tile costs 3
const CLAIM_UNOWNED_COST = 2; // Claiming unowned tile costs 2
const DANGER_VP_THRESHOLD = 8; // Warning when opponent has this many VP

// === Notification type for important events ===
export interface Notification {
  id: string;
  message: string;
  type: 'danger' | 'info' | 'success' | 'warning';
  timestamp: number;
}

// === Last action info for animations ===
export interface LastActionInfo {
  playerId: string;
  action: ActionType;
  targetTileId: string | null;
  timestamp: number;
}

interface GameState {
  // Game phase
  phase: GamePhase;
  turnPhase: TurnPhase;

  // Players
  players: Player[];
  currentPlayerIndex: number;
  turnNumber: number;

  // Board
  tiles: Tile[];
  shiftEvents: ShiftEvent[];

  // Selection
  selectedTileId: string | null;
  selectedAction: ActionType | null;
  highlightedTileIds: string[];

  // Log
  log: LogEntry[];

  // Setup
  playerCount: number;
  playerNames: string[];
  playerFactions: (FactionId | null)[];

  // Victory
  winnerId: string | null;

  // Game flow enhancements
  lastAction: LastActionInfo | null;
  isAnimating: boolean;
  notifications: Notification[];
  dangerWarning: string | null; // Set when an opponent has 8+ VP
}

interface GameActions {
  // Setup
  setPlayerCount: (count: number) => void;
  setPlayerName: (index: number, name: string) => void;
  setPlayerFaction: (index: number, faction: FactionId | null) => void;
  startGame: () => void;

  // Game flow
  selectTile: (tileId: string | null) => void;
  selectAction: (action: ActionType | null) => void;
  executeAction: (targetTileId: string) => void;
  endTurn: () => void;

  // Navigation
  goToTitle: () => void;
  goToSetup: () => void;

  // Notifications
  _addNotification: (message: string, type: Notification['type']) => void;
  _clearNotification: (id: string) => void;
  _clearDangerWarning: () => void;

  // Internal
  _addLog: (playerName: string, factionEmoji: string, action: string, details: string) => void;
  _checkVictory: () => void;
  _processShiftPhase: () => void;
  _advanceTurn: () => void;
  _aiTurn: () => void;
  _checkElimination: () => void;
  _awardNexusVP: () => void;
  _checkDangerWarning: () => void;
  _setAnimating: (val: boolean) => void;
}

let logIdCounter = 0;
let notifIdCounter = 0;

// Helper: get action energy cost
function getActionCost(action: ActionType, targetTile?: Tile | null): number {
  if (action === 'move') return 1;
  if (action === 'claim') {
    // Claiming an opponent's owned tile costs more
    if (targetTile && targetTile.owner !== null) return CLAIM_OWNED_COST;
    return CLAIM_UNOWNED_COST;
  }
  if (action === 'fortify') return 2;
  if (action === 'ability') return 3;
  return 0;
}

// Helper: find the closest tile from a set to a given position
function findClosestTile(tiles: Tile[], targetQ: number, targetR: number): Tile | null {
  let closest: Tile | null = null;
  let minDist = Infinity;
  for (const t of tiles) {
    const d = hexDistance({ q: t.q, r: t.r }, { q: targetQ, r: targetR });
    if (d < minDist) {
      minDist = d;
      closest = t;
    }
  }
  return closest;
}

// Helper: score a tile for AI decision-making (higher = more desirable)
function scoreTileForAI(
  tile: Tile,
  aiFaction: FactionId,
  aiTiles: Tile[],
  allTiles: Tile[],
  opponents: Player[],
): number {
  let score = 0;

  // Nexus tiles are extremely valuable (2 VP each)
  if (tile.hasNexus && tile.owner !== aiFaction) {
    score += 50;
    // Even more valuable if unclaimed
    if (tile.owner === null) score += 20;
    // Block opponents who are close to winning
    for (const opp of opponents) {
      if (opp.victoryPoints >= DANGER_VP_THRESHOLD) score += 15;
    }
  }

  // Defend owned nexus tiles (fortify priority)
  if (tile.hasNexus && tile.owner === aiFaction && tile.status !== 'fortified') {
    score += 40;
  }

  // Tiles adjacent to nexus are strategically important
  const adjToNexus = getAdjacentTiles(allTiles, tile.q, tile.r);
  for (const adj of adjToNexus) {
    if (adj.hasNexus && adj.owner !== aiFaction) {
      score += 15; // Good staging ground
    }
  }

  // Prefer tiles adjacent to our territory (for expansion)
  const adjToOurs = adjToNexus.some(a => a.owner === aiFaction);
  if (adjToOurs) score += 10;

  // Forest tiles give energy bonus
  if (tile.terrain === 'forest' && tile.owner !== aiFaction) score += 5;

  // Penalize fortified enemy tiles (harder to capture)
  if (tile.owner !== null && tile.owner !== aiFaction && tile.status === 'fortified') {
    score -= 30;
  }

  // Penalize scorched tiles (can't move there)
  if (tile.status === 'scorched') score -= 50;
  if (tile.terrain === 'chasm') score -= 100;

  return score;
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  // Initial state
  phase: 'title',
  turnPhase: 'energy',
  players: [],
  currentPlayerIndex: 0,
  turnNumber: 1,
  tiles: [],
  shiftEvents: [],
  selectedTileId: null,
  selectedAction: null,
  highlightedTileIds: [],
  log: [],
  playerCount: 2,
  playerNames: ['Commander Alpha', 'Commander Beta', 'Commander Gamma', 'Commander Delta'],
  playerFactions: [null, null, null, null],
  winnerId: null,
  lastAction: null,
  isAnimating: false,
  notifications: [],
  dangerWarning: null,

  // === SETUP ===
  setPlayerCount: (count) => set({ playerCount: count }),

  setPlayerName: (index, name) => set(state => {
    const names = [...state.playerNames];
    names[index] = name;
    return { playerNames: names };
  }),

  setPlayerFaction: (index, faction) => set(state => {
    const factions = [...state.playerFactions];
    factions[index] = faction;
    return { playerFactions: factions };
  }),

  startGame: () => {
    const state = get();
    const tiles = generateBoard(5);

    // Assign factions if not selected
    const availableFactions: FactionId[] = ['ember', 'frost', 'verdant', 'voidwalkers'];
    const factions = state.playerFactions.map((f, i) => f || availableFactions[i % availableFactions.length]);

    // Create players - Balance: starting energy is 5
    const players: Player[] = [];
    for (let i = 0; i < state.playerCount; i++) {
      players.push({
        id: `player_${i}`,
        name: state.playerNames[i] || `Player ${i + 1}`,
        faction: factions[i],
        energy: STARTING_ENERGY,
        victoryPoints: 0,
        isAI: i > 0, // First player is human, rest are AI
        actionsRemaining: ACTIONS_PER_TURN,
        eliminated: false,
      });
    }

    // Place each player on a starting tile (edge of the board)
    const startPositions = [
      { q: -3, r: 0 },
      { q: 3, r: 0 },
      { q: 0, r: -3 },
      { q: 0, r: 3 },
    ];

    const updatedTiles = [...tiles];
    for (let i = 0; i < players.length; i++) {
      const pos = startPositions[i];
      const tileIdx = updatedTiles.findIndex(t => t.q === pos.q && t.r === pos.r);
      if (tileIdx !== -1) {
        updatedTiles[tileIdx] = {
          ...updatedTiles[tileIdx],
          terrain: 'plains',
          owner: players[i].faction,
          status: 'normal',
          statusTurns: 0,
        };
      }
    }

    set({
      phase: 'playing',
      turnPhase: 'energy',
      players,
      tiles: updatedTiles,
      currentPlayerIndex: 0,
      turnNumber: 1,
      selectedTileId: null,
      selectedAction: null,
      highlightedTileIds: [],
      log: [{
        id: `log_${logIdCounter++}`,
        turn: 1,
        playerName: 'System',
        factionEmoji: '⚡',
        action: 'Game Start',
        details: 'The battlefield forms. Nexus Points pulse with energy. The war begins!',
        timestamp: Date.now(),
      }],
      winnerId: null,
      shiftEvents: [],
      lastAction: null,
      isAnimating: false,
      notifications: [],
      dangerWarning: null,
    });
  },

  // === GAME FLOW ===
  selectTile: (tileId) => set(state => {
    if (!tileId) {
      return { selectedTileId: null, highlightedTileIds: [] };
    }

    if (state.isAnimating) return state; // Prevent during animation

    const tile = getTileAt(state.tiles, ...tileId.split('_').map(Number) as [number, number]);
    if (!tile) return { selectedTileId: null, highlightedTileIds: [] };

    // If an action is selected, show valid targets
    if (state.selectedAction) {
      const player = state.players[state.currentPlayerIndex];
      const playerTiles = state.tiles.filter(t => t.owner === player.faction);

      let highlighted: string[] = [];

      if (state.selectedAction === 'move') {
        const adjIds = new Set<string>();
        for (const pt of playerTiles) {
          const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
          for (const a of adj) {
            if (canMoveBetween(pt, a) && a.owner !== player.faction) {
              adjIds.add(a.id);
            }
          }
        }
        highlighted = Array.from(adjIds);
      } else if (state.selectedAction === 'claim') {
        const adjIds = new Set<string>();
        for (const pt of playerTiles) {
          const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
          for (const a of adj) {
            if (a.owner === null || (a.owner !== player.faction && a.status !== 'fortified')) {
              adjIds.add(a.id);
            }
          }
        }
        highlighted = Array.from(adjIds);
      } else if (state.selectedAction === 'ability') {
        if (player.faction === 'voidwalkers') {
          highlighted = state.tiles
            .filter(t => t.owner === null && t.terrain !== 'chasm' && t.status !== 'scorched')
            .map(t => t.id);
        } else {
          const adjIds = new Set<string>();
          for (const pt of playerTiles) {
            const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
            for (const a of adj) {
              if (a.terrain !== 'chasm') {
                adjIds.add(a.id);
              }
            }
          }
          highlighted = Array.from(adjIds);
        }
      } else if (state.selectedAction === 'fortify') {
        highlighted = playerTiles.map(t => t.id);
      }

      return { selectedTileId: tileId, highlightedTileIds: highlighted };
    }

    return { selectedTileId: tileId, highlightedTileIds: [] };
  }),

  selectAction: (action) => set(state => {
    if (state.isAnimating) return state; // Prevent during animation

    if (action === null) {
      return { selectedAction: null, highlightedTileIds: [] };
    }

    if (action === 'endTurn') {
      get().endTurn();
      return { selectedAction: null, highlightedTileIds: [] };
    }

    const player = state.players[state.currentPlayerIndex];

    // Check energy - use max possible cost for the action type
    const maxCost = action === 'move' ? 1 : action === 'claim' ? CLAIM_OWNED_COST : action === 'fortify' ? 2 : 3;
    if (player.energy < maxCost) {
      return state; // Not enough energy
    }

    if (player.actionsRemaining <= 0) {
      return state; // No actions left
    }

    // Auto-calculate highlights
    const playerTiles = state.tiles.filter(t => t.owner === player.faction);
    let highlighted: string[] = [];

    if (action === 'move') {
      const adjIds = new Set<string>();
      for (const pt of playerTiles) {
        const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
        for (const a of adj) {
          if (canMoveBetween(pt, a) && a.owner !== player.faction) {
            adjIds.add(a.id);
          }
        }
      }
      highlighted = Array.from(adjIds);
    } else if (action === 'claim') {
      const adjIds = new Set<string>();
      for (const pt of playerTiles) {
        const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
        for (const a of adj) {
          if (a.owner === null || (a.owner !== player.faction && a.status !== 'fortified')) {
            adjIds.add(a.id);
          }
        }
      }
      highlighted = Array.from(adjIds);
    } else if (action === 'ability') {
      if (player.faction === 'voidwalkers') {
        highlighted = state.tiles
          .filter(t => t.owner === null && t.terrain !== 'chasm' && t.status !== 'scorched')
          .map(t => t.id);
      } else {
        const adjIds = new Set<string>();
        for (const pt of playerTiles) {
          const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
          for (const a of adj) {
            if (a.terrain !== 'chasm') {
              adjIds.add(a.id);
            }
          }
        }
        highlighted = Array.from(adjIds);
      }
    } else if (action === 'fortify') {
      highlighted = playerTiles.map(t => t.id);
    }

    return { selectedAction: action, highlightedTileIds: highlighted };
  }),

  executeAction: (targetTileId) => {
    const state = get();

    if (state.isAnimating) return; // Prevent during animation

    const player = state.players[state.currentPlayerIndex];
    const action = state.selectedAction;

    if (!action || !targetTileId) return;

    const targetTile = state.tiles.find(t => t.id === targetTileId);
    if (!targetTile) return;

    // Check if target is valid
    if (!state.highlightedTileIds.includes(targetTileId)) return;

    // Dynamic cost: claiming an opponent's tile costs more
    const actionCost = getActionCost(action, action === 'claim' ? targetTile : null);

    if (player.energy < actionCost) return;
    if (player.actionsRemaining <= 0) return;

    const faction = FACTIONS.find(f => f.id === player.faction)!;
    let updatedTiles = [...state.tiles];
    let logAction = '';
    let logDetails = '';

    switch (action) {
      case 'move': {
        // Move to adjacent tile (claim it)
        const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
        if (tileIdx !== -1) {
          updatedTiles[tileIdx] = {
            ...updatedTiles[tileIdx],
            owner: player.faction,
          };
          logAction = 'Moved';
          logDetails = `Expanded territory to (${targetTile.q}, ${targetTile.r})`;
        }
        break;
      }
      case 'claim': {
        // Claim a tile - costs 3 if owned by opponent, 2 if unowned
        const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
        if (tileIdx !== -1) {
          const prevOwner = updatedTiles[tileIdx].owner;
          updatedTiles[tileIdx] = {
            ...updatedTiles[tileIdx],
            owner: player.faction,
            status: 'normal',
            statusTurns: 0,
          };
          logAction = 'Claimed';
          if (prevOwner) {
            logDetails = `Conquered tile (${targetTile.q}, ${targetTile.r}) from ${prevOwner}! (3 energy)`;
            // Notify about captured tile
            get()._addNotification(
              `${player.name} captured a tile from ${prevOwner}!`,
              'danger'
            );
          } else {
            logDetails = `Claimed unclaimed tile (${targetTile.q}, ${targetTile.r})`;
          }
          // Notify about nexus capture
          if (updatedTiles[tileIdx].hasNexus) {
            get()._addNotification(
              `⚡ Nexus Point captured at (${targetTile.q}, ${targetTile.r})!`,
              'success'
            );
          }
        }
        break;
      }
      case 'ability': {
        switch (player.faction) {
          case 'ember': {
            // Scorch target tile - prioritize opponent nexus tiles
            const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
            if (tileIdx !== -1) {
              const wasNexus = updatedTiles[tileIdx].hasNexus;
              updatedTiles[tileIdx] = {
                ...updatedTiles[tileIdx],
                status: 'scorched',
                statusTurns: 2,
                owner: null,
              };
              logAction = 'Scorched';
              logDetails = `Set tile (${targetTile.q}, ${targetTile.r}) ablaze! Impassable for 2 turns.`;
              if (wasNexus) {
                get()._addNotification(
                  `🔥 A Nexus Point has been scorched at (${targetTile.q}, ${targetTile.r})!`,
                  'warning'
                );
              }
            }
            break;
          }
          case 'frost': {
            // Freeze target tile
            const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
            if (tileIdx !== -1) {
              updatedTiles[tileIdx] = {
                ...updatedTiles[tileIdx],
                status: 'frozen',
                statusTurns: 3,
              };
              logAction = 'Froze';
              logDetails = `Froze tile (${targetTile.q}, ${targetTile.r}) in place for 3 turns.`;
            }
            break;
          }
          case 'verdant': {
            // Overgrow - turn plains into forest
            const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
            if (tileIdx !== -1) {
              updatedTiles[tileIdx] = {
                ...updatedTiles[tileIdx],
                terrain: 'forest',
                owner: player.faction,
              };
              logAction = 'Overgrew';
              logDetails = `Forest spreads to (${targetTile.q}, ${targetTile.r})! +1 energy per turn.`;
            }
            break;
          }
          case 'voidwalkers': {
            // Phase shift - teleport to any tile
            const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
            if (tileIdx !== -1) {
              updatedTiles[tileIdx] = {
                ...updatedTiles[tileIdx],
                owner: player.faction,
              };
              logAction = 'Phase Shifted';
              logDetails = `Teleported to (${targetTile.q}, ${targetTile.r}) through the void!`;
              if (updatedTiles[tileIdx].hasNexus) {
                get()._addNotification(
                  `👁️ Void Walker teleported to a Nexus Point!`,
                  'warning'
                );
              }
            }
            break;
          }
        }
        break;
      }
      case 'fortify': {
        // Fortify owned tile
        const tileIdx = updatedTiles.findIndex(t => t.id === targetTileId);
        if (tileIdx !== -1) {
          updatedTiles[tileIdx] = {
            ...updatedTiles[tileIdx],
            status: 'fortified',
            statusTurns: 4,
          };
          logAction = 'Fortified';
          logDetails = `Reinforced tile (${targetTile.q}, ${targetTile.r}). Cannot be claimed easily.`;
          if (updatedTiles[tileIdx].hasNexus) {
            logDetails += ' Nexus secured!';
          }
        }
        break;
      }
    }

    // Update player energy and actions
    const updatedPlayers = [...state.players];
    updatedPlayers[state.currentPlayerIndex] = {
      ...player,
      energy: player.energy - actionCost,
      actionsRemaining: player.actionsRemaining - 1,
    };

    // Recalculate victory points
    const nexusControlled = updatedTiles.filter(
      t => t.hasNexus && t.owner === player.faction
    ).length;
    const totalTilesOwned = updatedTiles.filter(t => t.owner === player.faction).length;

    updatedPlayers[state.currentPlayerIndex] = {
      ...updatedPlayers[state.currentPlayerIndex],
      victoryPoints: nexusControlled * 2 + Math.floor(totalTilesOwned / 5),
    };

    // Add log
    get()._addLog(player.name, faction.emoji, logAction, logDetails);

    // Set lastAction for animation tracking
    const lastAction: LastActionInfo = {
      playerId: player.id,
      action,
      targetTileId,
      timestamp: Date.now(),
    };

    set({
      tiles: updatedTiles,
      players: updatedPlayers,
      selectedTileId: targetTileId,
      selectedAction: null,
      highlightedTileIds: [],
      lastAction,
    });

    // Check victory
    get()._checkVictory();

    // Check danger warning
    get()._checkDangerWarning();
  },

  endTurn: () => {
    const state = get();
    if (state.isAnimating) return;

    const player = state.players[state.currentPlayerIndex];
    const faction = FACTIONS.find(f => f.id === player.faction)!;

    get()._addLog(player.name, faction.emoji, 'End Turn', `Ended turn ${state.turnNumber}.`);

    // Process shift phase every 3 turns
    if (state.turnNumber % 3 === 0) {
      get()._processShiftPhase();
    }

    get()._advanceTurn();
  },

  _addNotification: (message, type) => {
    const notif: Notification = {
      id: `notif_${notifIdCounter++}`,
      message,
      type,
      timestamp: Date.now(),
    };
    set(state => ({
      notifications: [...state.notifications.slice(-4), notif], // Keep max 5 notifications
    }));

    // Auto-clear after 5 seconds
    setTimeout(() => {
      get()._clearNotification(notif.id);
    }, 5000);
  },

  _clearNotification: (id) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id),
    }));
  },

  _clearDangerWarning: () => set({ dangerWarning: null }),

  _addLog: (playerName, factionEmoji, action, details) => {
    set(state => ({
      log: [
        ...state.log,
        {
          id: `log_${logIdCounter++}`,
          turn: state.turnNumber,
          playerName,
          factionEmoji,
          action,
          details,
          timestamp: Date.now(),
        },
      ],
    }));
  },

  _checkVictory: () => {
    const state = get();

    for (const player of state.players) {
      if (player.victoryPoints >= VICTORY_POINTS_TO_WIN) {
        set({ phase: 'victory', winnerId: player.id });
        get()._addNotification(
          `🏆 ${player.name} wins with ${player.victoryPoints} Victory Points!`,
          'success'
        );
        return;
      }
    }

    // Check if a player controls all nexus points
    const nexusTiles = state.tiles.filter(t => t.hasNexus);
    for (const player of state.players) {
      if (player.eliminated) continue;
      const controlsAll = nexusTiles.every(t => t.owner === player.faction);
      if (controlsAll && nexusTiles.length > 0) {
        set({ phase: 'victory', winnerId: player.id });
        get()._addNotification(
          `🏆 ${player.name} controls all Nexus Points! Victory!`,
          'success'
        );
        return;
      }
    }
  },

  _checkDangerWarning: () => {
    const state = get();
    const currentPlayer = state.players[state.currentPlayerIndex];

    for (const player of state.players) {
      if (player.id === currentPlayer.id) continue;
      if (player.eliminated) continue;
      if (player.victoryPoints >= DANGER_VP_THRESHOLD) {
        const warning = `⚠️ ${player.name} has ${player.victoryPoints} VP! They're close to winning!`;
        set({ dangerWarning: warning });
        return;
      }
    }
    set({ dangerWarning: null });
  },

  _checkElimination: () => {
    const state = get();
    let tilesToClear: Tile[] = [];
    const updatedPlayers = [...state.players];
    let anyEliminated = false;

    for (let i = 0; i < updatedPlayers.length; i++) {
      const player = updatedPlayers[i];
      if (player.eliminated) continue;

      const ownedTiles = state.tiles.filter(t => t.owner === player.faction);
      if (ownedTiles.length === 0) {
        // Eliminate this player
        updatedPlayers[i] = {
          ...player,
          eliminated: true,
        };
        anyEliminated = true;

        const faction = FACTIONS.find(f => f.id === player.faction)!;
        get()._addLog(
          player.name,
          faction.emoji,
          'ELIMINATED',
          `${player.name} has been eliminated! Their territory crumbles.`
        );
        get()._addNotification(
          `💀 ${player.name} has been eliminated!`,
          'danger'
        );

        // Mark their tiles for clearing (will be set to unowned)
        tilesToClear = state.tiles.filter(t => t.owner === player.faction);
      }
    }

    if (anyEliminated) {
      const updatedTiles = [...state.tiles];
      for (const tile of tilesToClear) {
        const idx = updatedTiles.findIndex(t => t.id === tile.id);
        if (idx !== -1) {
          updatedTiles[idx] = {
            ...updatedTiles[idx],
            owner: null,
            status: 'normal',
            statusTurns: 0,
          };
        }
      }

      set({
        players: updatedPlayers,
        tiles: updatedTiles,
      });

      // Check if only one player remains
      const activePlayers = updatedPlayers.filter(p => !p.eliminated);
      if (activePlayers.length === 1) {
        set({ phase: 'victory', winnerId: activePlayers[0].id });
        get()._addNotification(
          `🏆 ${activePlayers[0].name} is the last one standing!`,
          'success'
        );
      }
    }
  },

  _awardNexusVP: () => {
    const state = get();
    const updatedPlayers = [...state.players];

    for (let i = 0; i < updatedPlayers.length; i++) {
      const player = updatedPlayers[i];
      if (player.eliminated) continue;

      const nexusCount = state.tiles.filter(
        t => t.hasNexus && t.owner === player.faction
      ).length;

      if (nexusCount > 0) {
        updatedPlayers[i] = {
          ...player,
          victoryPoints: player.victoryPoints + nexusCount,
        };

        const faction = FACTIONS.find(f => f.id === player.faction)!;
        get()._addLog(
          player.name,
          faction.emoji,
          'Nexus Power',
          `Gained ${nexusCount} VP from Nexus Points!`
        );
      }
    }

    set({ players: updatedPlayers });
  },

  _processShiftPhase: () => {
    const state = get();
    const events = generateShiftEvents(state.tiles, state.turnNumber);

    const updatedTiles = [...state.tiles];

    for (const event of events) {
      switch (event.type) {
        case 'sink': {
          for (const tileId of event.affectedTiles) {
            const idx = updatedTiles.findIndex(t => t.id === tileId);
            if (idx !== -1) {
              updatedTiles[idx] = {
                ...updatedTiles[idx],
                terrain: 'chasm',
                owner: null,
                status: 'normal',
              };
            }
          }
          break;
        }
        case 'rise': {
          for (const tileId of event.affectedTiles) {
            const idx = updatedTiles.findIndex(t => t.id === tileId);
            if (idx !== -1) {
              updatedTiles[idx] = {
                ...updatedTiles[idx],
                terrain: 'plains',
              };
            }
          }
          break;
        }
        case 'storm': {
          for (const tileId of event.affectedTiles) {
            const idx = updatedTiles.findIndex(t => t.id === tileId);
            if (idx !== -1) {
              updatedTiles[idx] = {
                ...updatedTiles[idx],
                status: 'scorched',
                statusTurns: 2,
              };
            }
          }
          break;
        }
        case 'drift': {
          // Tiles change status
          for (const tileId of event.affectedTiles) {
            const idx = updatedTiles.findIndex(t => t.id === tileId);
            if (idx !== -1 && updatedTiles[idx].status === 'normal') {
              updatedTiles[idx] = {
                ...updatedTiles[idx],
                status: 'scorched',
                statusTurns: 1,
              };
            }
          }
          break;
        }
      }
    }

    // Log shift events
    for (const event of events) {
      get()._addLog('The Rift', '🌀', event.type.toUpperCase(), event.description);
    }

    // Notify about shift
    get()._addNotification(
      '🌀 The Rift shifts! The battlefield changes!',
      'warning'
    );

    set({ tiles: updatedTiles, shiftEvents: events });
  },

  _setAnimating: (val) => set({ isAnimating: val }),

  _advanceTurn: () => {
    const state = get();

    // Find the next non-eliminated player
    let nextPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    let nextTurnNumber = state.turnNumber;
    let wrappedAround = nextPlayerIndex === 0;

    // If we've gone through all players, it's a new round
    if (wrappedAround) {
      nextTurnNumber++;

      // === Round Start ===

      // 1. Award Nexus VP at the start of each round
      get()._awardNexusVP();

      // 2. Check victory after awarding VP
      get()._checkVictory();
      if (get().phase === 'victory') return;

      // 3. Decrement status turns for all tiles
      const updatedTiles = state.tiles.map(t => {
        if (t.statusTurns > 0) {
          return {
            ...t,
            statusTurns: t.statusTurns - 1,
            status: t.statusTurns - 1 <= 0 ? 'normal' : t.status,
          };
        }
        return t;
      });

      // 4. Charge up nexus points
      const nexusCharged = updatedTiles.map(t => {
        if (t.hasNexus && t.owner) {
          const newCharge = Math.min(t.nexusCharge + 1, 3);
          return { ...t, nexusCharge: newCharge };
        }
        return t;
      });

      // 5. Give energy to all players (3 base + nexus + forest bonuses)
      const updatedPlayers = state.players.map(p => {
        if (p.eliminated) return p;

        const nexusCount = nexusCharged.filter(t => t.hasNexus && t.owner === p.faction).length;
        const forestCount = nexusCharged.filter(t => t.terrain === 'forest' && t.owner === p.faction).length;

        return {
          ...p,
          energy: Math.min(p.energy + ENERGY_BASE_GAIN + nexusCount + forestCount, ENERGY_CAP),
          actionsRemaining: ACTIONS_PER_TURN,
        };
      });

      // 6. Check elimination (players with 0 tiles)
      set({
        tiles: nexusCharged,
        players: updatedPlayers,
        turnNumber: nextTurnNumber,
        currentPlayerIndex: nextPlayerIndex,
        turnPhase: 'energy',
        selectedTileId: null,
        selectedAction: null,
        highlightedTileIds: [],
      });

      // Now check elimination after state is updated
      get()._checkElimination();

      // Check victory again after elimination
      get()._checkVictory();
      if (get().phase === 'victory') return;

      // Check danger warning
      get()._checkDangerWarning();
    } else {
      set({
        currentPlayerIndex: nextPlayerIndex,
        turnPhase: 'energy',
        selectedTileId: null,
        selectedAction: null,
        highlightedTileIds: [],
      });
    }

    // Skip eliminated players
    const nextState = get();
    let nextPlayer = nextState.players[nextState.currentPlayerIndex];
    while (nextPlayer.eliminated) {
      nextPlayerIndex = (nextState.currentPlayerIndex + 1) % nextState.players.length;

      // Check if we've looped all the way around
      if (nextPlayerIndex === nextState.currentPlayerIndex) break;

      set({ currentPlayerIndex: nextPlayerIndex });
      nextPlayer = get().players[nextPlayerIndex];
    }

    // If next player is AI, trigger AI turn with a delay
    const finalState = get();
    const finalPlayer = finalState.players[finalState.currentPlayerIndex];
    if (finalPlayer.isAI && !finalPlayer.eliminated && finalState.phase !== 'victory') {
      setTimeout(() => get()._aiTurn(), 800);
    }
  },

  // === SMARTER AI ===
  _aiTurn: () => {
    const state = get();
    const player = state.players[state.currentPlayerIndex];
    if (!player.isAI || player.eliminated) return;
    if (state.phase === 'victory') return;

    const faction = FACTIONS.find(f => f.id === player.faction)!;
    const aiTiles = state.tiles.filter(t => t.owner === player.faction);
    const opponents = state.players.filter(p => p.id !== player.id && !p.eliminated);

    // === AI Decision Making ===
    // Priority list of actions the AI should consider
    interface AIAction {
      action: ActionType;
      targetTileId: string;
      score: number;
    }

    const possibleActions: AIAction[] = [];

    // --- 1. Evaluate CLAIM actions ---
    const claimableTiles = new Set<string>();
    for (const pt of aiTiles) {
      const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
      for (const a of adj) {
        if (a.owner === null || (a.owner !== player.faction && a.status !== 'fortified')) {
          claimableTiles.add(a.id);
        }
      }
    }

    for (const tileId of claimableTiles) {
      const tile = state.tiles.find(t => t.id === tileId);
      if (!tile) continue;

      const cost = tile.owner !== null ? CLAIM_OWNED_COST : CLAIM_UNOWNED_COST;
      if (player.energy < cost) continue;

      let score = scoreTileForAI(tile, player.faction, aiTiles, state.tiles, opponents);

      // Bonus: blocking an opponent near victory
      if (tile.owner !== null && tile.owner !== player.faction) {
        const oppPlayer = opponents.find(o => o.faction === tile.owner);
        if (oppPlayer && oppPlayer.victoryPoints >= DANGER_VP_THRESHOLD) {
          score += 25; // Aggressive blocking
        }
      }

      possibleActions.push({ action: 'claim', targetTileId: tileId, score });
    }

    // --- 2. Evaluate MOVE actions ---
    const movableTiles = new Set<string>();
    for (const pt of aiTiles) {
      const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
      for (const a of adj) {
        if (canMoveBetween(pt, a) && a.owner !== player.faction) {
          movableTiles.add(a.id);
        }
      }
    }

    for (const tileId of movableTiles) {
      const tile = state.tiles.find(t => t.id === tileId);
      if (!tile) continue;

      if (player.energy < 1) continue;

      let score = scoreTileForAI(tile, player.faction, aiTiles, state.tiles, opponents);
      // Move is cheaper than claim, slight preference for move when low energy
      if (player.energy <= 3) score += 5;
      // But move doesn't remove enemy ownership like claim does
      if (tile.owner !== null && tile.owner !== player.faction) score -= 10;

      possibleActions.push({ action: 'move', targetTileId: tileId, score });
    }

    // --- 3. Evaluate FORTIFY actions ---
    // Prioritize fortifying nexus tiles we own
    const fortifiableTiles = aiTiles.filter(t => t.status === 'normal');

    for (const tile of fortifiableTiles) {
      if (player.energy < 2) continue;

      let score = 0;

      // Fortifying nexus tiles is very important
      if (tile.hasNexus) {
        score += 35;
        // Even more important if opponents are nearby
        const adj = getAdjacentTiles(state.tiles, tile.q, tile.r);
        const enemyAdj = adj.filter(a => a.owner !== null && a.owner !== player.faction);
        if (enemyAdj.length > 0) score += 20;
      }

      // Fortifying tiles adjacent to enemy territory
      const adj = getAdjacentTiles(state.tiles, tile.q, tile.r);
      const enemyAdj = adj.filter(a => a.owner !== null && a.owner !== player.faction);
      if (enemyAdj.length > 0 && !tile.hasNexus) {
        score += 10;
      }

      // Don't waste energy fortifying if we need it for claiming
      if (player.energy <= 4 && claimableTiles.size > 0) {
        score -= 15;
      }

      if (score > 0) {
        possibleActions.push({ action: 'fortify', targetTileId: tile.id, score });
      }
    }

    // --- 4. Evaluate ABILITY actions (faction-specific) ---
    if (player.energy >= 3) {
      switch (player.faction) {
        case 'ember': {
          // Scorch tiles near opponents, especially nexus tiles they might claim
          const adjToEnemy = new Set<string>();
          for (const pt of aiTiles) {
            const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
            for (const a of adj) {
              if (a.terrain !== 'chasm' && a.status !== 'scorched') {
                adjToEnemy.add(a.id);
              }
            }
          }

          for (const tileId of adjToEnemy) {
            const tile = state.tiles.find(t => t.id === tileId);
            if (!tile) continue;

            let score = 0;

            // Scorching an opponent's nexus tile is extremely valuable
            if (tile.hasNexus && tile.owner !== null && tile.owner !== player.faction) {
              score += 45;
            }
            // Scorch tiles opponents are about to claim
            if (tile.owner !== null && tile.owner !== player.faction && !tile.hasNexus) {
              const oppPlayer = opponents.find(o => o.faction === tile.owner);
              if (oppPlayer && oppPlayer.victoryPoints >= DANGER_VP_THRESHOLD) {
                score += 35;
              } else {
                score += 15;
              }
            }
            // Scorch unclaimed tiles that opponents could reach
            if (tile.owner === null) {
              const adj = getAdjacentTiles(state.tiles, tile.q, tile.r);
              const enemyAdj = adj.filter(a => a.owner !== null && a.owner !== player.faction);
              if (enemyAdj.length > 0) score += 10;
            }

            // Don't scorch our own tiles or tiles we want to claim
            if (tile.owner === player.faction) score = -100;

            if (score > 0) {
              possibleActions.push({ action: 'ability', targetTileId: tileId, score });
            }
          }
          break;
        }

        case 'frost': {
          // Freeze tiles that opponents are about to claim, especially nexus
          const adjToEnemy = new Set<string>();
          for (const pt of aiTiles) {
            const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
            for (const a of adj) {
              if (a.terrain !== 'chasm') {
                adjToEnemy.add(a.id);
              }
            }
          }

          for (const tileId of adjToEnemy) {
            const tile = state.tiles.find(t => t.id === tileId);
            if (!tile) continue;

            let score = 0;

            // Freeze opponent's nexus tiles to prevent them from benefiting
            if (tile.hasNexus && tile.owner !== null && tile.owner !== player.faction) {
              score += 40;
            }
            // Freeze unclaimed nexus tiles to prevent opponents from claiming
            if (tile.hasNexus && tile.owner === null) {
              score += 30;
            }
            // Freeze opponent tiles near their territory
            if (tile.owner !== null && tile.owner !== player.faction) {
              score += 15;
            }
            // Don't freeze our own tiles
            if (tile.owner === player.faction) score = -100;

            if (score > 0) {
              possibleActions.push({ action: 'ability', targetTileId: tileId, score });
            }
          }
          break;
        }

        case 'verdant': {
          // Overgrow tiles near territory to create energy farms
          const adjToOwn = new Set<string>();
          for (const pt of aiTiles) {
            const adj = getAdjacentTiles(state.tiles, pt.q, pt.r);
            for (const a of adj) {
              if (a.terrain !== 'chasm' && a.terrain !== 'forest') {
                adjToOwn.add(a.id);
              }
            }
          }

          for (const tileId of adjToOwn) {
            const tile = state.tiles.find(t => t.id === tileId);
            if (!tile) continue;

            // Verdant ability only costs 2
            if (player.energy < 2) continue;

            let score = 0;

            // Overgrow unclaimed tiles near our territory for energy
            if (tile.owner === null || tile.owner === player.faction) {
              score += 15;
              // Near nexus is even better (double value)
              const adj = getAdjacentTiles(state.tiles, tile.q, tile.r);
              if (adj.some(a => a.hasNexus && a.owner === player.faction)) {
                score += 10;
              }
            }
            // Don't overgrow enemy tiles (waste)
            if (tile.owner !== null && tile.owner !== player.faction) score = -50;

            if (score > 0) {
              possibleActions.push({ action: 'ability', targetTileId: tileId, score });
            }
          }
          break;
        }

        case 'voidwalkers': {
          // Phase shift to nexus tiles that are far away
          const teleportableTiles = state.tiles.filter(
            t => t.owner === null && t.terrain !== 'chasm' && t.status !== 'scorched'
          );

          for (const tile of teleportableTiles) {
            let score = 0;

            // Teleport to nexus tiles is the #1 priority for Void Walkers
            if (tile.hasNexus) {
              score += 60;
              // Even better if it's far from opponents
              const distFromOpponents = opponents.map(o => {
                const oppTiles = state.tiles.filter(t2 => t2.owner === o.faction);
                if (oppTiles.length === 0) return 10;
                const closest = findClosestTile(oppTiles, tile.q, tile.r);
                return closest ? hexDistance({ q: tile.q, r: tile.r }, { q: closest.q, r: closest.r }) : 10;
              });
              const avgDist = distFromOpponents.reduce((a, b) => a + b, 0) / distFromOpponents.length;
              score += avgDist * 3; // Farther from opponents = better
            }

            // Teleport to tiles near unclaimed nexus
            const adj = getAdjacentTiles(state.tiles, tile.q, tile.r);
            if (adj.some(a => a.hasNexus && a.owner === null)) {
              score += 25;
            }

            // Don't teleport to tiles adjacent to enemy territory
            const enemyAdj = adj.filter(a => a.owner !== null && a.owner !== player.faction);
            score -= enemyAdj.length * 10;

            if (score > 0) {
              possibleActions.push({ action: 'ability', targetTileId: tile.id, score });
            }
          }
          break;
        }
      }
    }

    // --- 5. EXPAND TOWARD NEXUS POINTS ---
    // If no high-priority actions found, move toward nearest unclaimed nexus
    const unclaimedNexus = state.tiles.filter(t => t.hasNexus && t.owner !== player.faction);
    if (unclaimedNexus.length > 0 && aiTiles.length > 0) {
      // Find the closest unclaimed nexus to our territory
      for (const nexus of unclaimedNexus) {
        const closestOwned = findClosestTile(aiTiles, nexus.q, nexus.r);
        if (!closestOwned) continue;

        const dist = hexDistance({ q: closestOwned.q, r: closestOwned.r }, { q: nexus.q, r: nexus.r });
        if (dist <= 1) continue; // Already adjacent, covered by claim/move

        // Find a tile to move toward the nexus
        const adjToClosest = getAdjacentTiles(state.tiles, closestOwned.q, closestOwned.r);
        for (const adj of adjToClosest) {
          if (adj.owner !== player.faction && adj.terrain !== 'chasm' && adj.status !== 'scorched') {
            const distToNexus = hexDistance({ q: adj.q, r: adj.r }, { q: nexus.q, r: nexus.r });
            if (distToNexus < dist) {
              // This tile moves us closer to the nexus
              const existing = possibleActions.find(a => a.targetTileId === adj.id);
              if (existing) {
                existing.score += 15; // Boost existing action toward nexus
              } else if (player.energy >= 1) {
                possibleActions.push({
                  action: 'move',
                  targetTileId: adj.id,
                  score: 15 + (dist - distToNexus) * 3, // More points for bigger progress
                });
              }
            }
          }
        }
      }
    }

    // --- Sort actions by score and pick the best one ---
    possibleActions.sort((a, b) => b.score - a.score);

    // Energy management: save at least 2 energy for fortifying unless we have a very good action
    let bestAction: AIAction | null = null;
    for (const action of possibleActions) {
      const cost = action.action === 'move' ? 1
        : action.action === 'claim' ? (state.tiles.find(t => t.id === action.targetTileId)?.owner !== null ? CLAIM_OWNED_COST : CLAIM_UNOWNED_COST)
        : action.action === 'fortify' ? 2
        : action.action === 'ability' ? (player.faction === 'verdant' ? 2 : 3)
        : 0;

      // Can we afford this action?
      if (player.energy < cost) continue;

      // Energy management: if spending would leave us with < 2 energy and the score isn't amazing, skip
      const energyAfter = player.energy - cost;
      if (energyAfter < 2 && action.score < 40 && player.actionsRemaining > 1) {
        continue; // Save energy for a more important action
      }

      bestAction = action;
      break;
    }

    // Execute the chosen action
    if (bestAction) {
      set({
        selectedAction: bestAction.action,
        highlightedTileIds: [bestAction.targetTileId],
        isAnimating: true,
      });

      // Small delay for visual feedback before executing
      setTimeout(() => {
        get().executeAction(bestAction!.targetTileId);
        set({ isAnimating: false });
      }, 400);
    }

    // Check if AI should end turn
    const currentState = get();
    const currentPlayer = currentState.players[currentState.currentPlayerIndex];
    const shouldEndTurn =
      currentPlayer.actionsRemaining <= 0 ||
      currentPlayer.energy < 1 ||
      (possibleActions.length === 0 && !bestAction);

    if (shouldEndTurn) {
      // End turn after a small delay
      setTimeout(() => {
        get().endTurn();
      }, 600);
    } else if (bestAction) {
      // Continue AI turn with delay for visual feedback
      setTimeout(() => get()._aiTurn(), 900);
    } else {
      // No actions possible, end turn
      setTimeout(() => {
        get().endTurn();
      }, 400);
    }
  },

  goToTitle: () => set({
    phase: 'title',
    lastAction: null,
    isAnimating: false,
    notifications: [],
    dangerWarning: null,
  }),

  goToSetup: () => set({
    phase: 'setup',
    lastAction: null,
    isAnimating: false,
    notifications: [],
    dangerWarning: null,
  }),
}));
