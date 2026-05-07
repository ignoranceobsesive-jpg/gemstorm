// ============================================================
// ABYSS PROTOCOL - Game State Store (Zustand)
// ============================================================

import { create } from 'zustand';
import {
  GameScreen, GamePhase, PlayerRole, PlayerState, RoomId,
  Player, Position, ProtocolTask, DeadBody, ActiveSabotage,
  TribunalState, ChatMessage, GameResult, MiniGameState,
  Difficulty, SabotageType, CHARACTERS, DIFFICULTY_SETTINGS,
  SABOTAGE_CONFIG,
} from './types';
import {
  STATION_ROOMS, WORLD_WIDTH, WORLD_HEIGHT, generateTasks,
  getSpawnPositions, distance, getRoomAtPosition, VENT_CONNECTIONS,
  CORRIDOR_WAYPOINTS, getRoomById,
} from './station';

// ---- Store State ----
interface GameState {
  // Screen
  screen: GameScreen;
  
  // Game Setup
  difficulty: Difficulty;
  playerCount: number;
  chosenRole: PlayerRole;
  
  // Core Game
  phase: GamePhase;
  players: Player[];
  localPlayerId: string;
  deadBodies: DeadBody[];
  activeSabotage: ActiveSabotage | null;
  tribunal: TribunalState;
  gameResult: GameResult | null;
  
  // Tasks
  allTasks: Map<string, ProtocolTask[]>;
  totalTaskCount: number;
  completedTaskCount: number;
  
  // Time
  gameTimer: number;
  tribunalCallCooldown: number;
  
  // Mini Game
  miniGame: MiniGameState;
  
  // Visual
  camera: Position;
  screenShake: number;
  alertFlash: string | null;
  
  // Actions
  setScreen: (screen: GameScreen) => void;
  setDifficulty: (d: Difficulty) => void;
  setPlayerCount: (c: number) => void;
  setChosenRole: (r: PlayerRole) => void;
  startGame: () => void;
  updateGame: (dt: number) => void;
  movePlayer: (playerId: string, target: Position) => void;
  interactTask: (taskId: string) => void;
  completeMiniGame: (success: boolean) => void;
  closeMiniGame: () => void;
  callTribunal: (callerId: string, reason: 'emergency' | 'body_report', bodyPlayerId?: string) => void;
  castVote: (voterId: string, targetId: string | 'skip') => void;
  reportBody: (reporterId: string, bodyPlayerId: string) => void;
  killPlayer: (killerId: string, victimId: string) => void;
  useVent: (playerId: string) => void;
  sabotage: (type: SabotageType) => void;
  fixSabotage: (progress: number) => void;
  updateCamera: (target: Position) => void;
  setMiniGameData: (data: Record<string, unknown>) => void;
}

// ---- AI Chat Messages ----
const AI_SUSPICION_MESSAGES = [
  "I saw {name} near the body location!",
  "{name} was acting really strange...",
  "I think {name} is a Thrall. They were following me.",
  "Where was {name} when this happened?",
  "I was doing tasks in {room}, I'm clean.",
  "I saw {name} vent near {room}!",
  "Nobody trust {name}, they've been sneaking around.",
  "I was with {name2} the whole time, we're clear.",
  "We should skip, there's not enough evidence.",
  "I think we need more info before voting.",
  "{name} was nowhere near the body.",
  "Can anyone vouch for {name}?",
];

const AI_DEFENSE_MESSAGES = [
  "I was doing tasks! Check the log!",
  "That's not true, I was in {room}!",
  "You're trying to frame me!",
  "I saw {name} near the vent, not me!",
  "Why would I kill and then report the body?",
  "I've been completing protocols all game.",
  "Vote me out and you'll see I'm clean.",
];

// ---- Create Store ----
export const useGameStore = create<GameState>((set, get) => ({
  // Initial State
  screen: 'menu',
  difficulty: 'normal',
  playerCount: 8,
  chosenRole: 'researcher',
  phase: 'lobby',
  players: [],
  localPlayerId: 'player_0',
  deadBodies: [],
  activeSabotage: null,
  tribunal: {
    isActive: false,
    callerId: '',
    callerReason: 'emergency',
    discussionTime: 20,
    votingTime: 15,
    phase: 'discussion',
    votes: new Map(),
    ejectedPlayerId: null,
    timer: 0,
    chatMessages: [],
  },
  gameResult: null,
  allTasks: new Map(),
  totalTaskCount: 0,
  completedTaskCount: 0,
  gameTimer: 0,
  tribunalCallCooldown: 0,
  miniGame: {
    isActive: false,
    taskType: 'wire_connect',
    taskId: '',
    progress: 0,
    completed: false,
    failed: false,
    data: {},
  },
  camera: { x: 0, y: 0 },
  screenShake: 0,
  alertFlash: null,

  // ---- Actions ----
  setScreen: (screen) => set({ screen }),
  setDifficulty: (d) => set({ difficulty: d }),
  setPlayerCount: (c) => set({ playerCount: c }),
  setChosenRole: (r) => set({ chosenRole: r }),

  startGame: () => {
    const state = get();
    const settings = DIFFICULTY_SETTINGS[state.difficulty];
    const count = state.playerCount;
    const spawns = getSpawnPositions(count);

    // Create players
    const players: Player[] = [];
    for (let i = 0; i < count; i++) {
      const char = CHARACTERS[i % CHARACTERS.length];
      players.push({
        id: `player_${i}`,
        name: char.name,
        color: char.color,
        colorHex: char.colorHex,
        specialty: char.specialty,
        role: 'researcher',
        state: 'alive',
        position: { ...spawns[i] },
        targetPosition: { ...spawns[i] },
        speed: 120,
        currentRoom: 'command_center',
        tasks: [],
        completedTasks: 0,
        killCooldown: 0,
        killCooldownMax: settings.killCooldown,
        isMoving: false,
        direction: 0,
        visible: true,
        lastSeenPosition: { ...spawns[i] },
        lastSeenRoom: 'command_center',
        suspicionScore: 0,
        aiBehavior: i === 0 ? undefined : {
          personality: (['cautious', 'aggressive', 'sneaky', 'social', 'wanderer'] as const)[i % 5],
          currentTarget: null,
          currentTaskIndex: 0,
          idleTimer: Math.random() * 3,
          moveTimer: 0,
          killTimer: 0,
          ventTimer: 0,
          suspicionTimer: 0,
          reportedBodies: [],
          votedFor: new Map(),
        },
      });
    }

    // Assign roles
    let thrallCount = settings.thrallCount;
    const localPlayer = players[0];
    if (state.chosenRole === 'thrall') {
      localPlayer.role = 'thrall';
      thrallCount--;
    }
    
    // Assign remaining thrall roles to AI players
    const aiIndices = state.chosenRole === 'thrall' 
      ? Array.from({ length: count - 1 }, (_, i) => i + 1)
      : Array.from({ length: count }, (_, i) => i);
    
    // Shuffle and pick
    for (let i = aiIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [aiIndices[i], aiIndices[j]] = [aiIndices[j], aiIndices[i]];
    }
    
    for (let i = 0; i < thrallCount && i < aiIndices.length; i++) {
      players[aiIndices[i]].role = 'thrall';
    }

    // Generate tasks
    const allTasks = generateTasks(count, settings.taskCount);
    let totalTasks = 0;
    players.forEach((p) => {
      const pTasks = allTasks.get(p.id) || [];
      p.tasks = pTasks;
      totalTasks += pTasks.length;
    });
    // Thralls don't have real tasks but fake ones
    players.filter(p => p.role === 'thrall').forEach(p => {
      p.tasks = p.tasks.map(t => ({ ...t, description: '(Fake) ' + t.description }));
    });

    // Initialize camera to local player position
    const camera = {
      x: localPlayer.position.x - (typeof window !== 'undefined' ? window.innerWidth / 2 : 600),
      y: localPlayer.position.y - (typeof window !== 'undefined' ? window.innerHeight / 2 : 400),
    };

    set({
      screen: 'game',
      phase: 'playing',
      players,
      allTasks,
      totalTaskCount: totalTasks,
      completedTaskCount: 0,
      gameTimer: 0,
      tribunalCallCooldown: 0,
      deadBodies: [],
      activeSabotage: null,
      gameResult: null,
      tribunal: {
        isActive: false,
        callerId: '',
        callerReason: 'emergency',
        discussionTime: settings.discussionTime,
        votingTime: settings.votingTime,
        phase: 'discussion',
        votes: new Map(),
        ejectedPlayerId: null,
        timer: 0,
        chatMessages: [],
      },
      miniGame: {
        isActive: false,
        taskType: 'wire_connect',
        taskId: '',
        progress: 0,
        completed: false,
        failed: false,
        data: {},
      },
      camera,
      screenShake: 0,
      alertFlash: null,
    });
  },

  movePlayer: (playerId, target) => {
    set(state => {
      const players = state.players.map(p => {
        if (p.id === playerId) {
          return { ...p, targetPosition: target, isMoving: true };
        }
        return p;
      });
      return { players };
    });
  },

  interactTask: (taskId) => {
    const state = get();
    const localPlayer = state.players.find(p => p.id === state.localPlayerId);
    if (!localPlayer || localPlayer.state !== 'alive') return;
    if (localPlayer.role === 'thrall') return; // Thralls can't do real tasks
    
    const task = localPlayer.tasks.find(t => t.id === taskId && !t.completed);
    if (!task) return;

    // Check proximity
    if (distance(localPlayer.position, task.position) > 60) return;

    // Start mini game
    set({
      miniGame: {
        isActive: true,
        taskType: task.type,
        taskId: task.id,
        progress: 0,
        completed: false,
        failed: false,
        data: generateMiniGameData(task.type),
      },
    });
  },

  completeMiniGame: (success) => {
    const state = get();
    if (!state.miniGame.isActive) return;

    if (success) {
      const players = state.players.map(p => {
        if (p.id === state.localPlayerId) {
          const tasks = p.tasks.map(t =>
            t.id === state.miniGame.taskId ? { ...t, completed: true } : t
          );
          return { ...p, tasks, completedTasks: tasks.filter(t => t.completed).length };
        }
        return p;
      });

      // Count total completed tasks
      let completedCount = 0;
      players.filter(p => p.role === 'researcher').forEach(p => {
        completedCount += p.tasks.filter(t => t.completed).length;
      });

      set({
        players,
        completedTaskCount: completedCount,
        miniGame: { ...state.miniGame, completed: true, isActive: false },
      });

      // Check win condition
      if (completedCount >= state.totalTaskCount) {
        set({
          screen: 'victory',
          gameResult: {
            winner: 'researchers',
            reason: 'All protocols completed successfully!',
            playerSurvived: players.find(p => p.id === state.localPlayerId)?.state === 'alive',
            playerRole: state.chosenRole,
            stats: {
              tasksCompleted: completedCount,
              totalTasks: state.totalTaskCount,
              playersEjected: players.filter(p => p.state === 'ejected').length,
              thrallsEjected: players.filter(p => p.state === 'ejected' && p.role === 'thrall').length,
              researchersEliminated: players.filter(p => p.state !== 'alive' && p.role === 'researcher').length,
              timeElapsed: state.gameTimer,
              tribunalsHeld: 0,
            },
          },
        });
      }
    } else {
      set({
        miniGame: { ...state.miniGame, failed: true, isActive: false },
      });
    }
  },

  closeMiniGame: () => {
    set(state => ({
      miniGame: { ...state.miniGame, isActive: false },
    }));
  },

  setMiniGameData: (data) => {
    set(state => ({
      miniGame: { ...state.miniGame, data: { ...state.miniGame.data, ...data } },
    }));
  },

  callTribunal: (callerId, reason, bodyPlayerId) => {
    const state = get();
    if (state.tribunal.isActive) return;
    if (state.tribunalCallCooldown > 0) return;

    const settings = DIFFICULTY_SETTINGS[state.difficulty];

    const caller = state.players.find(p => p.id === callerId);
    const body = bodyPlayerId ? state.deadBodies.find(b => b.playerId === bodyPlayerId) : undefined;

    const systemMessages: ChatMessage[] = [
      {
        playerId: 'system',
        playerName: 'SYSTEM',
        playerColor: '#ef4444',
        message: reason === 'emergency'
          ? `⚠️ EMERGENCY TRIBUNAL called by ${caller?.name || 'Unknown'}`
          : `💀 DEAD BODY REPORTED by ${caller?.name || 'Unknown'} - ${state.players.find(p => p.id === bodyPlayerId)?.name || 'Unknown'} found dead!`,
        timestamp: Date.now(),
        isSystem: true,
      },
    ];

    if (body) {
      body.discovered = true;
    }

    set({
      phase: 'tribunal',
      screen: 'tribunal',
      tribunal: {
        isActive: true,
        callerId,
        callerReason: reason,
        reportedBodyPlayerId: bodyPlayerId,
        reportedBodyPosition: body?.position,
        discussionTime: settings.discussionTime,
        votingTime: settings.votingTime,
        phase: 'discussion',
        votes: new Map(),
        ejectedPlayerId: null,
        timer: settings.discussionTime,
        chatMessages: systemMessages,
      },
      tribunalCallCooldown: 30,
      screenShake: 10,
      alertFlash: '#ef4444',
    });
  },

  castVote: (voterId, targetId) => {
    set(state => {
      const newVotes = new Map(state.tribunal.votes);
      newVotes.set(voterId, targetId);
      return { tribunal: { ...state.tribunal, votes: newVotes } };
    });
  },

  reportBody: (reporterId, bodyPlayerId) => {
    get().callTribunal(reporterId, 'body_report', bodyPlayerId);
  },

  killPlayer: (killerId, victimId) => {
    set(state => {
      const killer = state.players.find(p => p.id === killerId);
      const victim = state.players.find(p => p.id === victimId);
      if (!killer || !victim) return state;
      if (killer.role !== 'thrall') return state;
      if (victim.state !== 'alive') return state;
      if (killer.killCooldown > 0) return state;

      const dist = distance(killer.position, victim.position);
      if (dist > 80) return state;

      // Check if any other alive player can witness the kill
      const witnesses = state.players.filter(p =>
        p.id !== killerId && p.id !== victimId && p.state === 'alive' &&
        distance(p.position, killer.position) < 200
      );

      const players = state.players.map(p => {
        if (p.id === victimId) {
          return { ...p, state: 'dead' as PlayerState, visible: false };
        }
        if (p.id === killerId) {
          return { ...p, killCooldown: p.killCooldownMax };
        }
        return p;
      });

      const deadBodies = [...state.deadBodies, {
        playerId: victimId,
        position: { ...victim.position },
        room: victim.currentRoom,
        color: victim.colorHex,
        discovered: false,
        timestamp: state.gameTimer,
      }];

      // Check win condition
      const aliveResearchers = players.filter(p => p.role === 'researcher' && p.state === 'alive').length;
      const aliveThralls = players.filter(p => p.role === 'thrall' && p.state === 'alive').length;

      if (aliveThralls >= aliveResearchers) {
        return {
          players,
          deadBodies,
          screen: 'gameOver',
          gameResult: {
            winner: 'thralls',
            reason: 'The Thralls have overtaken the station!',
            playerSurvived: players.find(p => p.id === state.localPlayerId)?.state === 'alive',
            playerRole: state.chosenRole,
            stats: {
              tasksCompleted: state.completedTaskCount,
              totalTasks: state.totalTaskCount,
              playersEjected: players.filter(p => p.state === 'ejected').length,
              thrallsEjected: players.filter(p => p.state === 'ejected' && p.role === 'thrall').length,
              researchersEliminated: players.filter(p => p.state !== 'alive' && p.role === 'researcher').length,
              timeElapsed: state.gameTimer,
              tribunalsHeld: 0,
            },
          },
          screenShake: 20,
          alertFlash: '#dc2626',
        };
      }

      return {
        players,
        deadBodies,
        screenShake: witnesses.length > 0 ? 15 : 5,
        alertFlash: '#dc2626',
      };
    });
  },

  useVent: (playerId) => {
    const state = get();
    const player = state.players.find(p => p.id === playerId);
    if (!player || player.role !== 'thrall' || player.state !== 'alive') return;

    const ventConnection = VENT_CONNECTIONS.find(
      v => (v.from === player.currentRoom && distance(player.position, v.fromPos) < 60) ||
           (v.to === player.currentRoom && distance(player.position, v.toPos) < 60)
    );

    if (!ventConnection) return;

    const isFrom = ventConnection.from === player.currentRoom;
    const targetPos = isFrom ? ventConnection.toPos : ventConnection.fromPos;
    const targetRoom = isFrom ? ventConnection.to : ventConnection.from;

    set(s => ({
      players: s.players.map(p =>
        p.id === playerId
          ? { ...p, position: { ...targetPos }, targetPosition: { ...targetPos }, currentRoom: targetRoom, visible: false }
          : p
      ),
      screenShake: 5,
    }));

    // Make player visible again after short delay
    setTimeout(() => {
      set(s => ({
        players: s.players.map(p =>
          p.id === playerId ? { ...p, visible: true } : p
        ),
      }));
    }, 1000);
  },

  sabotage: (type) => {
    const state = get();
    if (state.activeSabotage) return;
    
    const config = SABOTAGE_CONFIG[type];
    set({
      activeSabotage: {
        type,
        room: config.room,
        position: config.fixPositions[0],
        timeRemaining: DIFFICULTY_SETTINGS[state.difficulty].sabotageTimer,
        isBeingFixed: false,
      },
      screenShake: 10,
      alertFlash: '#ef4444',
    });
  },

  fixSabotage: (progress) => {
    set(state => {
      if (!state.activeSabotage) return state;
      const newTime = state.activeSabotage.timeRemaining - progress;
      if (newTime <= 0) {
        return { activeSabotage: null, alertFlash: '#22c55e' };
      }
      return {
        activeSabotage: { ...state.activeSabotage, timeRemaining: newTime, isBeingFixed: progress > 0 },
      };
    });
  },

  updateCamera: (target) => {
    const camSpeed = 0.1;
    set(state => ({
      camera: {
        x: state.camera.x + (target.x - window.innerWidth / 2 - state.camera.x) * camSpeed,
        y: state.camera.y + (target.y - window.innerHeight / 2 - state.camera.y) * camSpeed,
      },
    }));
  },

  // ---- Main Game Loop Update ----
  updateGame: (dt) => {
    const state = get();
    if (state.phase === 'lobby') return;

    const updates: Partial<GameState> = {};

    // Update game timer
    updates.gameTimer = state.gameTimer + dt;

    // Update tribunal cooldown
    if (state.tribunalCallCooldown > 0) {
      updates.tribunalCallCooldown = Math.max(0, state.tribunalCallCooldown - dt);
    }

    // Update screen shake
    if (state.screenShake > 0) {
      updates.screenShake = Math.max(0, state.screenShake - dt * 20);
    }

    // Clear alert flash after short time
    if (state.alertFlash) {
      setTimeout(() => set({ alertFlash: null }), 300);
    }

    // Update player positions & rooms
    const players = state.players.map(p => {
      if (p.state !== 'alive') return p;
      if (p.id === state.localPlayerId && state.miniGame.isActive) return p; // Don't move during mini-game

      // Move towards target
      const dx = p.targetPosition.x - p.position.x;
      const dy = p.targetPosition.y - p.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let newPos = { ...p.position };
      let isMoving = p.isMoving;
      let direction = p.direction;

      if (dist > 2) {
        const moveSpeed = p.speed * dt;
        newPos.x += (dx / dist) * Math.min(moveSpeed, dist);
        newPos.y += (dy / dist) * Math.min(moveSpeed, dist);
        isMoving = true;

        // Update direction
        if (Math.abs(dx) > Math.abs(dy)) {
          direction = dx > 0 ? 3 : 1; // right : left
        } else {
          direction = dy > 0 ? 0 : 2; // down : up
        }
      } else {
        isMoving = false;
      }

      // Update room
      const room = getRoomAtPosition(newPos);
      const currentRoom = room ? room.id : p.currentRoom;

      // Update kill cooldown
      const killCooldown = Math.max(0, p.killCooldown - dt);

      // Update last seen position (for researcher tracking)
      const lastSeenPosition = p.visible ? { ...newPos } : p.lastSeenPosition;
      const lastSeenRoom = p.visible ? currentRoom : p.lastSeenRoom;

      return {
        ...p,
        position: newPos,
        isMoving,
        direction,
        currentRoom,
        killCooldown,
        lastSeenPosition,
        lastSeenRoom,
      };
    });
    updates.players = players;

    // Update sabotage
    if (state.activeSabotage) {
      const newTime = state.activeSabotage.timeRemaining - dt;
      if (newTime <= 0) {
        // Thralls win by sabotage
        updates.activeSabotage = null;
        updates.screen = 'gameOver';
        updates.gameResult = {
          winner: 'thralls',
          reason: `Critical system failure: ${SABOTAGE_CONFIG[state.activeSabotage.type].name}!`,
          playerSurvived: players.find(p => p.id === state.localPlayerId)?.state === 'alive',
          playerRole: state.chosenRole,
          stats: {
            tasksCompleted: state.completedTaskCount,
            totalTasks: state.totalTaskCount,
            playersEjected: players.filter(p => p.state === 'ejected').length,
            thrallsEjected: players.filter(p => p.state === 'ejected' && p.role === 'thrall').length,
            researchersEliminated: players.filter(p => p.state !== 'alive' && p.role === 'researcher').length,
            timeElapsed: state.gameTimer,
            tribunalsHeld: 0,
          },
        };
      } else {
        updates.activeSabotage = { ...state.activeSabotage, timeRemaining: newTime };
      }
    }

    // AI Behavior Update
    updateAIPlayers(state, players, dt);

    // Tribunal Update
    if (state.tribunal.isActive) {
      const newTimer = state.tribunal.timer - dt;
      const currentPhase = state.tribunal.phase;

      if (currentPhase === 'discussion' && newTimer <= 0) {
        // Move to voting phase
        updates.tribunal = {
          ...state.tribunal,
          phase: 'voting',
          timer: state.tribunal.votingTime,
        };

        // AI votes during voting phase
        setTimeout(() => {
          const currentState = get();
          if (!currentState.tribunal.isActive) return;
          
          currentState.players.filter(p => p.id !== currentState.localPlayerId && p.state === 'alive').forEach(p => {
            if (!currentState.tribunal.votes.has(p.id)) {
              const aiVote = generateAIVote(p, currentState.players, currentState.tribunal);
              currentState.castVote(p.id, aiVote);
            }
          });
        }, 2000);
      } else if (currentPhase === 'voting' && newTimer <= 0) {
        // Tally votes
        const votes = state.tribunal.votes;
        const voteCounts = new Map<string, number>();
        let skipCount = 0;

        votes.forEach((target) => {
          if (target === 'skip') {
            skipCount++;
          } else {
            voteCounts.set(target, (voteCounts.get(target) || 0) + 1);
          }
        });

        // Find most voted
        let maxVotes = skipCount;
        let ejectedId: string | null = null;
        voteCounts.forEach((count, id) => {
          if (count > maxVotes) {
            maxVotes = count;
            ejectedId = id;
          } else if (count === maxVotes) {
            ejectedId = null; // Tie = no ejection
          }
        });

        if (ejectedId && maxVotes > skipCount) {
          // Eject player
          const ejectedPlayer = players.find(p => p.id === ejectedId);
          const updatedPlayers = players.map(p =>
            p.id === ejectedId ? { ...p, state: 'ejected' as PlayerState } : p
          );

          // Check win conditions
          const aliveResearchers = updatedPlayers.filter(p => p.role === 'researcher' && p.state === 'alive').length;
          const aliveThralls = updatedPlayers.filter(p => p.role === 'thrall' && p.state === 'alive').length;

          if (aliveThralls === 0) {
            updates.players = updatedPlayers;
            updates.tribunal = { ...state.tribunal, phase: 'results', ejectedPlayerId: ejectedId, timer: 5 };
            // Researchers win after showing result
            setTimeout(() => {
              set({
                screen: 'victory',
                phase: 'playing',
                gameResult: {
                  winner: 'researchers',
                  reason: 'All Thralls have been ejected from the station!',
                  playerSurvived: updatedPlayers.find(p => p.id === get().localPlayerId)?.state === 'alive',
                  playerRole: get().chosenRole,
                  stats: {
                    tasksCompleted: get().completedTaskCount,
                    totalTasks: get().totalTaskCount,
                    playersEjected: updatedPlayers.filter(p => p.state === 'ejected').length,
                    thrallsEjected: updatedPlayers.filter(p => p.state === 'ejected' && p.role === 'thrall').length,
                    researchersEliminated: updatedPlayers.filter(p => p.state !== 'alive' && p.role === 'researcher').length,
                    timeElapsed: get().gameTimer,
                    tribunalsHeld: 0,
                  },
                },
              });
            }, 3000);
          } else if (aliveThralls >= aliveResearchers) {
            updates.players = updatedPlayers;
            updates.tribunal = { ...state.tribunal, phase: 'results', ejectedPlayerId: ejectedId, timer: 5 };
            setTimeout(() => {
              set({
                screen: 'gameOver',
                phase: 'playing',
                gameResult: {
                  winner: 'thralls',
                  reason: 'The Thralls have overtaken the station!',
                  playerSurvived: updatedPlayers.find(p => p.id === get().localPlayerId)?.state === 'alive',
                  playerRole: get().chosenRole,
                  stats: {
                    tasksCompleted: get().completedTaskCount,
                    totalTasks: get().totalTaskCount,
                    playersEjected: updatedPlayers.filter(p => p.state === 'ejected').length,
                    thrallsEjected: updatedPlayers.filter(p => p.state === 'ejected' && p.role === 'thrall').length,
                    researchersEliminated: updatedPlayers.filter(p => p.state !== 'alive' && p.role === 'researcher').length,
                    timeElapsed: get().gameTimer,
                    tribunalsHeld: 0,
                  },
                },
              });
            }, 3000);
          } else {
            updates.players = updatedPlayers;
            updates.tribunal = { ...state.tribunal, phase: 'results', ejectedPlayerId: ejectedId, timer: 5 };
            // Return to game after showing results
            setTimeout(() => {
              set({
                phase: 'playing',
                screen: 'game',
                tribunal: {
                  ...get().tribunal,
                  isActive: false,
                  phase: 'discussion',
                  votes: new Map(),
                  chatMessages: [],
                },
              });
            }, 4000);
          }
        } else {
          // No ejection (skip or tie)
          updates.tribunal = { ...state.tribunal, phase: 'results', ejectedPlayerId: null, timer: 5 };
          setTimeout(() => {
            set({
              phase: 'playing',
              screen: 'game',
              tribunal: {
                ...get().tribunal,
                isActive: false,
                phase: 'discussion',
                votes: new Map(),
                chatMessages: [],
              },
            });
          }, 3000);
        }
      } else {
        updates.tribunal = { ...state.tribunal, timer: newTimer };
      }

      // AI chat messages during discussion
      if (state.tribunal.phase === 'discussion' && Math.random() < dt * 0.8) {
        const aliveAI = players.filter(p => p.id !== state.localPlayerId && p.state === 'alive' && p.role !== 'thrall');
        if (aliveAI.length > 0) {
          const speaker = aliveAI[Math.floor(Math.random() * aliveAI.length)];
          const msg = generateAIChatMessage(speaker, players);
          const chatMessages = [...state.tribunal.chatMessages, msg];
          updates.tribunal = { ...(updates.tribunal || state.tribunal), chatMessages };
        }
      }
    }

    set(updates as Partial<GameState>);
  },
}));

// ---- Helper: Generate Mini Game Data ----
function generateMiniGameData(type: string): Record<string, unknown> {
  switch (type) {
    case 'wire_connect': {
      const colors = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7'];
      const shuffled = [...colors].sort(() => Math.random() - 0.5);
      return { leftColors: colors, rightColors: shuffled, connections: [] as number[], nextConnect: 0 };
    }
    case 'calibration': {
      return {
        target1: 50 + Math.random() * 50,
        target2: 50 + Math.random() * 50,
        target3: 50 + Math.random() * 50,
        current1: Math.random() * 100,
        current2: Math.random() * 100,
        current3: Math.random() * 100,
      };
    }
    case 'data_download': {
      return { progress: 0, speed: 1, total: 100 };
    }
    case 'sample_analysis': {
      const patterns = ['circle', 'triangle', 'square', 'diamond'];
      const target = patterns[Math.floor(Math.random() * patterns.length)];
      return { target, samples: patterns.slice().sort(() => Math.random() - 0.5), selected: null };
    }
    case 'engine_prime': {
      const sequence = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4));
      return { sequence, input: [] as number[], nextIndex: 0 };
    }
    case 'comms_relay': {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      return { code, input: '' };
    }
    case 'pressure_seal': {
      const targetAngle = Math.random() * 360;
      return { targetAngle, currentAngle: Math.random() * 360, tolerance: 15 };
    }
    case 'filter_replace': {
      const slots = Array.from({ length: 4 }, (_, i) => ({
        id: i,
        dirty: Math.random() > 0.5,
        replaced: false,
      }));
      return { slots, dragging: null };
    }
    default:
      return {};
  }
}

// ---- Helper: Update AI Players ----
function updateAIPlayers(state: GameState, players: Player[], dt: number) {
  const settings = DIFFICULTY_SETTINGS[state.difficulty];

  players.forEach((player) => {
    if (player.id === state.localPlayerId) return;
    if (player.state !== 'alive') return;
    if (!player.aiBehavior) return;

    const ai = player.aiBehavior;

    if (player.role === 'researcher') {
      // Researcher AI: move between tasks, complete them
      ai.idleTimer -= dt;

      if (ai.idleTimer <= 0 && !player.isMoving) {
        // Find next uncompleted task
        const nextTask = player.tasks.find(t => !t.completed);
        if (nextTask) {
          player.targetPosition = { ...nextTask.position };
          player.isMoving = true;
        } else {
          // Wander to random room
          const randomRoom = STATION_ROOMS[Math.floor(Math.random() * STATION_ROOMS.length)];
          player.targetPosition = {
            x: randomRoom.position.x + 30 + Math.random() * (randomRoom.width - 60),
            y: randomRoom.position.y + 30 + Math.random() * (randomRoom.height - 60),
          };
          player.isMoving = true;
        }
        ai.idleTimer = 2 + Math.random() * 5;
      }

      // Auto-complete tasks when AI is near task position
      if (!player.isMoving) {
        const nearTask = player.tasks.find(t =>
          !t.completed && distance(player.position, t.position) < 40
        );
        if (nearTask) {
          ai.moveTimer -= dt;
          if (ai.moveTimer <= 0) {
            nearTask.completed = true;
            player.completedTasks++;
            ai.moveTimer = 3 + Math.random() * 4;
          }
        }
      }

      // Report dead bodies
      state.deadBodies.forEach(body => {
        if (!body.discovered && body.playerId !== player.id) {
          if (distance(player.position, body.position) < 100) {
            body.discovered = true;
            setTimeout(() => {
              useGameStore.getState().reportBody(player.id, body.playerId);
            }, 1000 + Math.random() * 2000);
          }
        }
      });

      // Emergency tribunal (random chance when suspicious)
      ai.suspicionTimer -= dt;
      if (ai.suspicionTimer <= 0 && state.tribunalCallCooldown <= 0 && !state.tribunal.isActive) {
        // Check if near central hub emergency button
        const hub = getRoomById('central_hub');
        if (player.currentRoom === 'central_hub' && Math.random() < 0.1) {
          // Call tribunal with some probability
        }
        ai.suspicionTimer = 30 + Math.random() * 60;
      }

    } else {
      // Thrall AI: hunt researchers, use vents, sabotage
      ai.killTimer -= dt;
      ai.ventTimer -= dt;

      if (ai.killTimer <= 0 && player.killCooldown <= 0) {
        // Look for nearby researchers to kill
        const nearbyTargets = state.players.filter(p =>
          p.id !== player.id && p.role === 'researcher' && p.state === 'alive' &&
          distance(p.position, player.position) < 150
        );

        // Check no witnesses
        const witnesses = state.players.filter(p =>
          p.id !== player.id && p.state === 'alive' &&
          distance(p.position, player.position) < 250
        );

        if (nearbyTargets.length > 0 && witnesses.length <= 2) {
          const target = nearbyTargets[0];
          // Move toward target
          player.targetPosition = { ...target.position };
          player.isMoving = true;

          if (distance(player.position, target.position) < 80) {
            useGameStore.getState().killPlayer(player.id, target.id);
            ai.killTimer = 5 + Math.random() * 10;
          }
        } else {
          // Move to a location with fewer witnesses
          const waypoint = CORRIDOR_WAYPOINTS[Math.floor(Math.random() * CORRIDOR_WAYPOINTS.length)];
          player.targetPosition = { ...waypoint };
          player.isMoving = true;
          ai.killTimer = 3 + Math.random() * 5;
        }
      } else if (ai.ventTimer <= 0 && Math.random() < 0.02) {
        // Use vent occasionally
        const ventInRoom = VENT_CONNECTIONS.find(v => v.from === player.currentRoom || v.to === player.currentRoom);
        if (ventInRoom) {
          const ventPos = ventInRoom.from === player.currentRoom ? ventInRoom.fromPos : ventInRoom.toPos;
          if (distance(player.position, ventPos) < 60) {
            useGameStore.getState().useVent(player.id);
            ai.ventTimer = 20 + Math.random() * 30;
          } else {
            player.targetPosition = { ...ventPos };
            player.isMoving = true;
          }
        }
        ai.ventTimer = 10;
      } else if (Math.random() < 0.005 && !state.activeSabotage) {
        // Sabotage occasionally
        const sabotageTypes: SabotageType[] = ['oxygen', 'reactor', 'communications'];
        useGameStore.getState().sabotage(sabotageTypes[Math.floor(Math.random() * sabotageTypes.length)]);
      } else if (!player.isMoving) {
        // Wander
        const randomRoom = STATION_ROOMS[Math.floor(Math.random() * STATION_ROOMS.length)];
        player.targetPosition = {
          x: randomRoom.position.x + 30 + Math.random() * (randomRoom.width - 60),
          y: randomRoom.position.y + 30 + Math.random() * (randomRoom.height - 60),
        };
        player.isMoving = true;
      }
    }
  });
}

// ---- Helper: Generate AI Vote ----
function generateAIVote(voter: Player, allPlayers: Player[], tribunal: TribunalState): string | 'skip' {
  const alivePlayers = allPlayers.filter(p => p.state === 'alive' && p.id !== voter.id);
  
  if (voter.role === 'thrall') {
    // Thrall AI: vote for a researcher, never vote for fellow thrall
    const researchers = alivePlayers.filter(p => p.role === 'researcher');
    if (researchers.length > 0) {
      return researchers[Math.floor(Math.random() * researchers.length)].id;
    }
    return 'skip';
  }

  // Researcher AI: vote based on suspicion
  const suspicionScores = alivePlayers.map(p => ({
    id: p.id,
    score: p.suspicionScore + (Math.random() * 30 - 15),
  }));

  suspicionScores.sort((a, b) => b.score - a.score);
  
  // 40% chance to skip if no strong suspicion
  if (suspicionScores[0]?.score < 20 && Math.random() < 0.4) {
    return 'skip';
  }

  return suspicionScores[0]?.id || 'skip';
}

// ---- Helper: Generate AI Chat Message ----
function generateAIChatMessage(speaker: Player, allPlayers: Player[]): ChatMessage {
  const templates = speaker.role === 'thrall' ? AI_DEFENSE_MESSAGES : AI_SUSPICION_MESSAGES;
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  const otherPlayer = allPlayers.find(p => p.id !== speaker.id && p.state === 'alive');
  const anotherPlayer = allPlayers.find(p => p.id !== speaker.id && p.id !== otherPlayer?.id && p.state === 'alive');
  const rooms = ['Laboratory', 'Engine Room', 'Med Bay', 'Hydroponics', 'Armory', 'Comms Array', 'Storage'];
  const room = rooms[Math.floor(Math.random() * rooms.length)];

  const message = template
    .replace('{name}', otherPlayer?.name || 'someone')
    .replace('{name2}', anotherPlayer?.name || 'another person')
    .replace('{room}', room);

  return {
    playerId: speaker.id,
    playerName: speaker.name,
    playerColor: speaker.colorHex,
    message,
    timestamp: Date.now(),
    isSystem: false,
  };
}
