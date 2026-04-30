// ============================================================
// THE NOTE: APOCALYPSE — Game Store (Zustand)
// ============================================================
import { create } from 'zustand';
import type {
  GameScreen, GamePhase, NightRule, EnemyType, WeaponType, SurvivorId,
  RoomId, ItemType, Player, Enemy, Room, Weapon, NightRuleState,
  Anomaly, InventoryItem, Position
} from './types';
import {
  SURVIVORS, WEAPON_DATA, ENEMY_DATA, NIGHT_RULES, RULE_DATA,
  CRAFTING_RECIPES, ITEM_DATA, TV_MESSAGES, NOTE_ENTRIES
} from './types';
import { createRooms, NIGHT_WAVES } from './map';

interface NoisemakerEntity {
  id: string;
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
}

interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  range: number;
  traveled: number;
  fromPlayer: boolean;
  color: string;
  armorPiercing: boolean;
}

interface DamageNumber {
  id: string;
  x: number;
  y: number;
  value: number;
  timer: number;
  color: string;
}

interface GameState {
  screen: GameScreen;
  phase: GamePhase;
  night: number;
  dayTimer: number;
  nightTimer: number;
  nightDuration: number;
  dayDuration: number;
  transitionTimer: number;
  player: Player;
  selectedSurvivor: SurvivorId | null;
  rooms: Room[];
  enemies: Enemy[];
  projectiles: Projectile[];
  noisemakers: NoisemakerEntity[];
  damageNumbers: DamageNumber[];
  currentWave: number;
  totalWaves: number;
  waveTimer: number;
  waveDelay: number;
  ruleState: NightRuleState;
  anomalies: Anomaly[];
  breathingActive: boolean;
  phantomKnocking: boolean;
  xp: number;
  rainShards: number;
  totalXp: number;
  fragmentsFound: string[];
  giantWriterAlive: boolean;
  trueNameKnown: boolean;
  showInventory: boolean;
  showCrafting: boolean;
  showNote: boolean;
  showTV: boolean;
  showGameOver: boolean;
  showVictory: boolean;
  hudVisible: boolean;
  tvMessages: string[];
  noteEntries: string[];
  interactionPrompt: string | null;
  lastEventMessage: string;
  eventMessageTimer: number;
  lastLightningTime: number;
  screenShake: number;
  setScreen: (screen: GameScreen) => void;
  selectSurvivor: (id: SurvivorId) => void;
  startGame: () => void;
  startNight: () => void;
  startDay: () => void;
  updateGame: (dt: number, keys: Set<string>, mousePos: Position, canvasRect: DOMRect | null, mouseDown: boolean) => void;
  searchContainer: (containerId: string) => void;
  repairBarricade: (barricadeId: string) => void;
  interactWith: (interactableId: string) => void;
  craftItem: (recipeId: string) => void;
  useItem: (itemType: ItemType) => void;
  toggleFlashlight: () => void;
  switchWeapon: (index: number) => void;
  toggleInventory: () => void;
  toggleCrafting: () => void;
  toggleNote: () => void;
  toggleTV: () => void;
  hidePlayer: (spotId: string) => void;
  unhidePlayer: () => void;
  throwNoisemaker: () => void;
  throwPipeBomb: (targetX: number, targetY: number) => void;
  restartGame: () => void;
  getCanvasOffset: () => { x: number; y: number };
}

let nextEnemyId = 0;
let nextProjectileId = 0;
let nextDamageId = 0;
let nextNoisemakerId = 0;

function createWeapon(type: WeaponType): Weapon {
  const data = WEAPON_DATA[type];
  const ammo = type === 'crowbar' || type === 'katana' ? Infinity : data.magSize;
  const totalAmmo = type === 'pistol' ? 24 : type === 'shotgun' ? 12 : type === 'sniper' ? 10 : type === 'resonanceDisruptor' ? 1 : 0;
  return {
    ...data,
    currentAmmo: ammo,
    totalAmmo,
    durability: type === 'katana' ? 100 : undefined,
    maxDurability: type === 'katana' ? 100 : undefined,
  };
}

function createPlayer(survivorId: SurvivorId): Player {
  const survivor = SURVIVORS.find(s => s.id === survivorId)!;
  return {
    x: 4 * 32 + 16,
    y: 5 * 32 + 16,
    width: 20,
    height: 20,
    speed: 2.5 + survivor.speedBonus,
    health: 100 + survivor.healthBonus,
    maxHealth: 100 + survivor.healthBonus,
    infection: 0,
    maxInfection: 100,
    stamina: 100,
    maxStamina: 100,
    direction: 0,
    weapons: [createWeapon('crowbar')],
    currentWeaponIndex: 0,
    flashlight: true,
    flashlightAngle: Math.PI / 5,
    flashlightRange: 200,
    isMoving: false,
    isAttacking: false,
    attackCooldown: 0,
    lastAttackTime: 0,
    isHidden: false,
    hiddenSpot: null,
    inventory: [
      { type: 'bandage', name: 'Bandage', quantity: 2, description: 'Restores 15 health [B]', color: '#fca5a5' },
    ],
    survivor,
    interactionTarget: null,
  };
}

function spawnEnemy(type: EnemyType, target: Position, barricadeTarget?: string): Enemy {
  const data = ENEMY_DATA[type];
  const side = Math.floor(Math.random() * 4);
  let x: number, y: number;
  const cx = 11 * 32, cy = 10 * 32;
  const spread = 12 * 32;
  switch (side) {
    case 0: x = cx - spread + Math.random() * spread * 2; y = cy - spread; break;
    case 1: x = cx + spread; y = cy - spread + Math.random() * spread * 2; break;
    case 2: x = cx - spread + Math.random() * spread * 2; y = cy + spread; break;
    default: x = cx - spread; y = cy - spread + Math.random() * spread * 2; break;
  }
  return {
    id: `enemy_${nextEnemyId++}`,
    type,
    x, y,
    health: data.health,
    maxHealth: data.health,
    speed: data.speed,
    damage: data.damage,
    color: data.color,
    attackCooldown: type === 'spitter' ? 2000 : type === 'giant' ? 1500 : 1000,
    lastAttack: 0,
    target: { ...target },
    path: [],
    pathIndex: 0,
    stunTimer: 0,
    infectionDamage: data.infectionDamage,
    isAttacking: false,
    attackTarget: barricadeTarget ? 'barricade' : 'player',
    attackTargetId: barricadeTarget || null,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'menu',
  phase: 'day',
  night: 1,
  dayTimer: 0,
  nightTimer: 0,
  nightDuration: 90,
  dayDuration: 60,
  transitionTimer: 0,
  player: createPlayer('kai'),
  selectedSurvivor: null,
  rooms: createRooms(),
  enemies: [],
  projectiles: [],
  noisemakers: [],
  damageNumbers: [],
  currentWave: 0,
  totalWaves: 2,
  waveTimer: 0,
  waveDelay: 15,
  ruleState: { rule: 'none', active: false, violated: false, violationTimer: 0, reversed: false, description: '', warningText: '' },
  anomalies: [],
  breathingActive: false,
  phantomKnocking: false,
  xp: 0,
  rainShards: 0,
  totalXp: 0,
  fragmentsFound: [],
  giantWriterAlive: true,
  trueNameKnown: false,
  showInventory: false,
  showCrafting: false,
  showNote: false,
  showTV: false,
  showGameOver: false,
  showVictory: false,
  hudVisible: true,
  tvMessages: [],
  noteEntries: NOTE_ENTRIES[1] || [],
  interactionPrompt: null,
  lastEventMessage: '',
  eventMessageTimer: 0,
  lastLightningTime: 0,
  screenShake: 0,

  setScreen: (screen) => set({ screen }),
  selectSurvivor: (id) => set({ selectedSurvivor: id }),

  startGame: () => {
    const { selectedSurvivor } = get();
    if (!selectedSurvivor) return;
    const player = createPlayer(selectedSurvivor);
    const rooms = createRooms();
    set({
      screen: 'game', phase: 'day', night: 1, dayTimer: 60, nightTimer: 0,
      player, rooms, enemies: [], projectiles: [], noisemakers: [], damageNumbers: [],
      currentWave: 0, totalWaves: NIGHT_WAVES[1]?.length || 2, waveTimer: 0,
      ruleState: { rule: 'none', active: false, violated: false, violationTimer: 0, reversed: false, description: '', warningText: '' },
      anomalies: [], breathingActive: false, phantomKnocking: false,
      xp: 0, rainShards: 0, fragmentsFound: [], giantWriterAlive: true, trueNameKnown: false,
      showInventory: false, showCrafting: false, showNote: false, showTV: false,
      showGameOver: false, showVictory: false, hudVisible: true,
      noteEntries: NOTE_ENTRIES[1] || [],
      lastEventMessage: 'Night 1 approaches. Prepare yourself.', eventMessageTimer: 5,
    });
  },

  startNight: () => {
    const { night } = get();
    const rule = NIGHT_RULES[night - 1] || 'none';
    const ruleInfo = RULE_DATA[rule];
    set({
      phase: 'night', nightTimer: get().nightDuration,
      currentWave: 0, totalWaves: NIGHT_WAVES[night]?.length || 2, waveTimer: 3,
      ruleState: { rule, active: true, violated: false, violationTimer: 0, reversed: false, description: ruleInfo.description, warningText: ruleInfo.warning },
      breathingActive: false, phantomKnocking: false,
      lastEventMessage: `Night ${night} begins. Rule: ${ruleInfo.name} — ${ruleInfo.description}`, eventMessageTimer: 5,
    });
  },

  startDay: () => {
    const { night, xp } = get();
    const newNight = night + 1;
    if (newNight > 7) {
      const { fragmentsFound, player } = get();
      if (fragmentsFound.includes('ves') && fragmentsFound.includes('kara') && fragmentsFound.includes('nox') &&
          player.weapons.some(w => w.type === 'resonanceDisruptor')) {
        set({ screen: 'victory', showVictory: true, trueNameKnown: true });
      } else {
        set({ screen: 'victory', showVictory: true, trueNameKnown: false });
      }
      return;
    }
    set({
      phase: 'day', night: newNight, dayTimer: get().dayDuration,
      enemies: [], projectiles: [], noisemakers: [],
      currentWave: 0, totalWaves: NIGHT_WAVES[newNight]?.length || 2, waveTimer: 0,
      ruleState: { rule: 'none', active: false, violated: false, violationTimer: 0, reversed: false, description: '', warningText: '' },
      anomalies: [], noteEntries: NOTE_ENTRIES[newNight] || [],
      xp: xp + 20, totalXp: get().totalXp + 20,
      lastEventMessage: `Dawn breaks. Night ${newNight} approaches.`, eventMessageTimer: 5,
    });
  },

  updateGame: (dt, keys, mousePos, canvasRect, isMouseDown) => {
    const state = get();
    if (state.screen !== 'game' || state.showGameOver || state.showVictory) return;
    if (state.showInventory || state.showCrafting || state.showNote || state.showTV) return;

    const player = { ...state.player };
    const enemies = state.enemies.map(e => ({ ...e }));
    const projectiles = state.projectiles.map(p => ({ ...p }));
    const noisemakers = state.noisemakers.map(n => ({ ...n }));
    const damageNumbers = state.damageNumbers.map(d => ({ ...d }));
    const rooms = state.rooms.map(r => ({
      ...r,
      containers: r.containers.map(c => ({ ...c })),
      barricades: r.barricades.map(b => ({ ...b })),
      interactables: r.interactables.map(i => ({ ...i })),
    }));
    const ruleState = { ...state.ruleState };
    let breathingActive = state.breathingActive;
    let phantomKnocking = state.phantomKnocking;
    let screenShake = state.screenShake;
    let lastEventMessage = state.lastEventMessage;
    let eventMessageTimer = state.eventMessageTimer;
    let interactionPrompt: string | null = null;
    let hudVisible = state.hudVisible;
    let anomalies = state.anomalies.map(a => ({ ...a }));
    const fragmentsFound = [...state.fragmentsFound];
    let giantWriterAlive = state.giantWriterAlive;
    let trueNameKnown = state.trueNameKnown;

    if (eventMessageTimer > 0) eventMessageTimer -= dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 10);

    // Helper: update flashlight direction
    const updateDirection = () => {
      if (canvasRect) {
        const mx = mousePos.x - canvasRect.left;
        const my = mousePos.y - canvasRect.top;
        player.direction = Math.atan2(my - player.y, mx - player.x);
      }
    };

    // Helper: detect interactions
    const detectInteractions = () => {
      for (const room of rooms) {
        for (const container of room.containers) {
          if (!container.searched) {
            const dist = Math.hypot(player.x - (container.x + container.width / 2), player.y - (container.y + container.height / 2));
            if (dist < 60) {
              interactionPrompt = `[E] Search ${container.name}`;
              player.interactionTarget = container.id;
              return;
            }
          }
        }
        for (const barricade of room.barricades) {
          if (barricade.health < barricade.maxHealth && !barricade.broken) {
            const dist = Math.hypot(player.x - (barricade.x + barricade.width / 2), player.y - (barricade.y + barricade.height / 2));
            if (dist < 60) {
              interactionPrompt = `[E] Repair ${barricade.name}`;
              player.interactionTarget = barricade.id;
              return;
            }
          }
        }
        for (const interactable of room.interactables) {
          const dist = Math.hypot(player.x - (interactable.x + interactable.width / 2), player.y - (interactable.y + interactable.height / 2));
          if (dist < 60) {
            interactionPrompt = `[E] ${interactable.description}`;
            player.interactionTarget = interactable.id;
            return;
          }
        }
        for (const spot of room.hidingSpots) {
          const dist = Math.hypot(player.x - (spot.x + spot.width / 2), player.y - (spot.y + spot.height / 2));
          if (dist < 60 && !player.isHidden) {
            interactionPrompt = `[E] Hide in ${spot.name}`;
            player.interactionTarget = spot.id;
            return;
          }
        }
      }
    };

    // Helper: handle E key interaction
    const handleInteraction = () => {
      const targetId = player.interactionTarget;
      if (!targetId) return;
      for (const room of rooms) {
        const container = room.containers.find(c => c.id === targetId && !c.searched);
        if (container) { get().searchContainer(targetId); return; }
        const barricade = room.barricades.find(b => b.id === targetId);
        if (barricade && barricade.health < barricade.maxHealth && !barricade.broken) { get().repairBarricade(targetId); return; }
        const interactable = room.interactables.find(i => i.id === targetId);
        if (interactable) { get().interactWith(targetId); return; }
        const spot = room.hidingSpots.find(s => s.id === targetId);
        if (spot && !player.isHidden) { player.isHidden = true; player.hiddenSpot = spot.id; return; }
      }
    };

    // ===== DAY PHASE =====
    if (state.phase === 'day') {
      let dayTimer = state.dayTimer - dt;
      if (dayTimer <= 0) {
        set({ phase: 'nightTransition', transitionTimer: 3, screenShake: 3, lastEventMessage: 'Night falls...', eventMessageTimer: 3 });
        return;
      }

      if (!player.isHidden) {
        let dx = 0, dy = 0;
        if (keys.has('w') || keys.has('arrowup')) dy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) dy += 1;
        if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
        if (keys.has('d') || keys.has('arrowright')) dx += 1;
        if (dx !== 0 || dy !== 0) {
          const len = Math.sqrt(dx * dx + dy * dy);
          dx /= len; dy /= len;
          player.x += dx * player.speed;
          player.y += dy * player.speed;
          player.isMoving = true;
        } else {
          player.isMoving = false;
        }
      }

      updateDirection();
      detectInteractions();

      if (keys.has('e_pressed')) {
        handleInteraction();
        // Unhide if pressing E while hidden
        if (player.isHidden) {
          player.isHidden = false;
          player.hiddenSpot = null;
        }
      }

      set({ dayTimer, player, rooms, interactionPrompt, screenShake, lastEventMessage, eventMessageTimer });
      return;
    }

    // ===== NIGHT TRANSITION =====
    if (state.phase === 'nightTransition') {
      let transitionTimer = state.transitionTimer - dt;
      if (transitionTimer <= 0) { get().startNight(); return; }
      set({ transitionTimer, screenShake: 3 });
      return;
    }

    // ===== NIGHT PHASE =====
    if (state.phase === 'night') {
      let nightTimer = state.nightTimer - dt;
      let currentWave = state.currentWave;
      let waveTimer = state.waveTimer;

      // --- RULE SYSTEM ---
      if (ruleState.rule === 'freeze' && ruleState.active) {
        if (!breathingActive && Math.random() < 0.003) {
          breathingActive = true;
          setTimeout(() => {
            const s = get();
            if (s.breathingActive) set({ breathingActive: false });
          }, 3000);
        }
        if (breathingActive && player.isMoving && !ruleState.reversed && !ruleState.violated) {
          ruleState.violated = true;
          ruleState.violationTimer = 3;
          lastEventMessage = '⚠ RULE VIOLATED! You moved while it breathed!';
          eventMessageTimer = 4;
          player.health -= 15;
          screenShake = 5;
        }
        if (breathingActive && !player.isMoving && ruleState.reversed && !ruleState.violated) {
          ruleState.violated = true;
          ruleState.violationTimer = 3;
          lastEventMessage = '⚠ RULE VIOLATED! You should have moved!';
          eventMessageTimer = 4;
          player.health -= 15;
          screenShake = 5;
        }
      }

      if (ruleState.rule === 'dark' && ruleState.active) {
        if (!phantomKnocking && Math.random() < 0.004) {
          phantomKnocking = true;
          setTimeout(() => {
            const s = get();
            if (s.phantomKnocking) set({ phantomKnocking: false });
          }, 4000);
        }
        if (phantomKnocking && player.flashlight && !ruleState.reversed && !ruleState.violated) {
          ruleState.violated = true;
          ruleState.violationTimer = 3;
          lastEventMessage = '⚠ RULE VIOLATED! Your light was on during the knocking!';
          eventMessageTimer = 4;
          player.health -= 15;
          screenShake = 5;
        }
        if (phantomKnocking && !player.flashlight && ruleState.reversed && !ruleState.violated) {
          ruleState.violated = true;
          ruleState.violationTimer = 3;
          lastEventMessage = '⚠ RULE VIOLATED! You should have kept your light on!';
          eventMessageTimer = 4;
          player.health -= 15;
          screenShake = 5;
        }
      }

      if (ruleState.rule === 'quiet' && ruleState.active && currentWave === 0 && waveTimer > 0) {
        if (player.isAttacking && !ruleState.reversed && !ruleState.violated) {
          ruleState.violated = true;
          ruleState.violationTimer = 3;
          lastEventMessage = '⚠ RULE VIOLATED! You fired before the first break!';
          eventMessageTimer = 4;
          player.health -= 15;
          screenShake = 5;
        }
      }

      if (ruleState.violationTimer > 0) {
        ruleState.violationTimer -= dt;
        if (ruleState.violationTimer <= 0) ruleState.violated = false;
      }

      // Anomaly system (night 3+)
      if (state.night >= 3 && Math.random() < 0.0005) {
        const anomalyEffects: Anomaly['effect'][] = ['reverseRule', 'falseDawn', 'eraseHud', 'darknessPulse'];
        const effect = anomalyEffects[Math.floor(Math.random() * anomalyEffects.length)];
        const anomaly: Anomaly = {
          id: `anomaly_${Date.now()}`,
          name: effect === 'reverseRule' ? 'Rule Reversal' : effect === 'falseDawn' ? 'False Dawn' : effect === 'eraseHud' ? 'HUD Erasure' : 'Darkness Pulse',
          description: 'Reality warps...',
          effect, duration: 5, active: true, timer: 5,
        };
        anomalies.push(anomaly);
        lastEventMessage = `⚠ ANOMALY: ${anomaly.name}!`;
        eventMessageTimer = 4;
        screenShake = 8;
        if (effect === 'reverseRule') ruleState.reversed = !ruleState.reversed;
        if (effect === 'eraseHud') hudVisible = false;
      }

      anomalies = anomalies.map(a => {
        const newA = { ...a, timer: a.timer - dt };
        if (newA.timer <= 0) {
          if (a.effect === 'eraseHud') hudVisible = true;
          if (a.effect === 'reverseRule') ruleState.reversed = !ruleState.reversed;
          return null;
        }
        return newA;
      }).filter((a): a is Anomaly => a !== null);

      // --- WAVE SPAWNING ---
      if (waveTimer > 0) {
        waveTimer -= dt;
        if (waveTimer <= 0) {
          const nightWaves = NIGHT_WAVES[state.night];
          if (nightWaves && currentWave < nightWaves.length) {
            const wave = nightWaves[currentWave];
            for (const group of wave) {
              for (let i = 0; i < group.count; i++) {
                let barricadeId: string | undefined;
                for (const room of rooms) {
                  for (const b of room.barricades) {
                    if (!b.broken) { barricadeId = b.id; break; }
                  }
                  if (barricadeId) break;
                }
                const enemy = spawnEnemy(group.type, { x: player.x, y: player.y }, barricadeId);
                enemies.push(enemy);
              }
            }
            currentWave++;
            if (currentWave < (nightWaves?.length || 0)) waveTimer = state.waveDelay;
            lastEventMessage = `Wave ${currentWave} incoming!`;
            eventMessageTimer = 3;
          }
        }
      }

      // --- PLAYER MOVEMENT ---
      if (!player.isHidden) {
        let dx = 0, dy = 0;
        if (keys.has('w') || keys.has('arrowup')) dy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) dy += 1;
        if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
        if (keys.has('d') || keys.has('arrowright')) dx += 1;
        const shouldFreeze = breathingActive && ruleState.rule === 'freeze' && !ruleState.reversed;
        if ((dx !== 0 || dy !== 0) && !shouldFreeze) {
          const len = Math.sqrt(dx * dx + dy * dy);
          dx /= len; dy /= len;
          player.x += dx * player.speed;
          player.y += dy * player.speed;
          player.direction = Math.atan2(dy, dx);
          player.isMoving = true;
        } else {
          player.isMoving = false;
        }
      }

      updateDirection();

      // --- ATTACKING ---
      const weapon = player.weapons[player.currentWeaponIndex];
      if (isMouseDown && weapon) {
        const now = Date.now();
        const cooldownMs = 1000 / weapon.fireRate;
        if (now - player.lastAttackTime >= cooldownMs) {
          player.lastAttackTime = now;
          player.isAttacking = true;

          if (weapon.category === 'melee') {
            const attackAngle = player.direction;
            for (const enemy of enemies) {
              const dist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
              if (dist < weapon.range) {
                const angleToEnemy = Math.atan2(enemy.y - player.y, enemy.x - player.x);
                let angleDiff = Math.abs(attackAngle - angleToEnemy);
                if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff;
                if (angleDiff < Math.PI / 3) {
                  const dmg = (weapon.armorPiercing || enemy.type !== 'armored') ? weapon.damage : weapon.damage * 0.5;
                  enemy.health -= dmg;
                  damageNumbers.push({ id: `dmg_${nextDamageId++}`, x: enemy.x, y: enemy.y - 10, value: Math.round(dmg), timer: 1, color: '#ef4444' });
                  enemy.stunTimer = 0.3;
                }
              }
            }
            if (weapon.type === 'katana' && weapon.durability !== undefined) {
              weapon.durability -= 1;
              if (weapon.durability <= 0) {
                player.weapons.splice(player.currentWeaponIndex, 1);
                player.currentWeaponIndex = Math.min(player.currentWeaponIndex, player.weapons.length - 1);
              }
            }
          } else if (weapon.category === 'ranged' || weapon.category === 'special') {
            if (weapon.currentAmmo > 0) {
              weapon.currentAmmo--;
              const speed = 8;
              const spread = weapon.spread ? (Math.random() - 0.5) * weapon.spread * Math.PI / 180 : 0;
              const angle = player.direction + spread;
              projectiles.push({
                id: `proj_${nextProjectileId++}`, x: player.x, y: player.y,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                damage: weapon.damage, range: weapon.range, traveled: 0,
                fromPlayer: true, color: weapon.category === 'special' ? '#c084fc' : '#fbbf24',
                armorPiercing: weapon.armorPiercing || false,
              });
              if (weapon.type === 'shotgun') {
                for (let i = 0; i < 4; i++) {
                  const pelletSpread = (Math.random() - 0.5) * 30 * Math.PI / 180;
                  const pelletAngle = player.direction + pelletSpread;
                  projectiles.push({
                    id: `proj_${nextProjectileId++}`, x: player.x, y: player.y,
                    vx: Math.cos(pelletAngle) * speed, vy: Math.sin(pelletAngle) * speed,
                    damage: weapon.damage * 0.5, range: weapon.range * 0.7, traveled: 0,
                    fromPlayer: true, color: '#fbbf24', armorPiercing: false,
                  });
                }
              }
            }
          }
          setTimeout(() => { const p = get().player; set({ player: { ...p, isAttacking: false } }); }, 200);
        }
      }

      // --- UPDATE PROJECTILES ---
      const newProjectiles: Projectile[] = [];
      for (const proj of projectiles) {
        proj.x += proj.vx;
        proj.y += proj.vy;
        proj.traveled += Math.hypot(proj.vx, proj.vy);
        if (proj.traveled > proj.range) continue;
        let projHit = false;
        if (proj.fromPlayer) {
          for (const enemy of enemies) {
            const dist = Math.hypot(enemy.x - proj.x, enemy.y - proj.y);
            if (dist < 15) {
              const dmg = proj.armorPiercing ? proj.damage : (enemy.type === 'armored' ? proj.damage * 0.4 : proj.damage);
              enemy.health -= dmg;
              damageNumbers.push({ id: `dmg_${nextDamageId++}`, x: enemy.x, y: enemy.y - 10, value: Math.round(dmg), timer: 1, color: '#ef4444' });
              enemy.stunTimer = 0.3;
              if (enemy.type === 'giant' && proj.color === '#c084fc' && trueNameKnown) {
                enemy.health = 0;
                giantWriterAlive = false;
                lastEventMessage = 'VESKARANOX! The Giant Writer falls!';
                eventMessageTimer = 10;
                screenShake = 15;
              }
              projHit = true;
              break;
            }
          }
        } else {
          const dist = Math.hypot(player.x - proj.x, player.y - proj.y);
          if (dist < 15) {
            player.health -= proj.damage;
            damageNumbers.push({ id: `dmg_${nextDamageId++}`, x: player.x, y: player.y - 10, value: Math.round(proj.damage), timer: 1, color: '#ef4444' });
            projHit = true;
          }
        }
        if (!projHit) newProjectiles.push(proj);
      }

      // --- UPDATE ENEMIES ---
      const aliveEnemies: Enemy[] = [];
      let xpGained = 0;
      for (const enemy of enemies) {
        if (enemy.health <= 0) {
          xpGained += enemy.type === 'giant' ? 100 : enemy.type === 'armored' ? 15 : 10;
          damageNumbers.push({ id: `dmg_${nextDamageId++}`, x: enemy.x, y: enemy.y - 20, value: xpGained, timer: 1.5, color: '#22c55e' });
          continue;
        }
        if (enemy.stunTimer > 0) { enemy.stunTimer -= dt; aliveEnemies.push(enemy); continue; }
        if (enemy.type === 'smiler') { aliveEnemies.push(enemy); continue; }

        // Mimic reveal
        if (enemy.type === 'mimic') {
          const distToPlayer = Math.hypot(enemy.x - player.x, enemy.y - player.y);
          if (distToPlayer < 60) { enemy.color = '#f97316'; enemy.isAttacking = true; }
        }

        // Movement
        let targetX = player.x;
        let targetY = player.y;
        for (const nm of noisemakers) {
          const distToNM = Math.hypot(enemy.x - nm.x, enemy.y - nm.y);
          if (distToNM < 200) { targetX = nm.x; targetY = nm.y; break; }
        }
        if (player.isHidden && player.survivor?.id === 'lena') {
          targetX = player.x + (Math.random() - 0.5) * 300;
          targetY = player.y + (Math.random() - 0.5) * 300;
        }

        const dx = targetX - enemy.x;
        const dy = targetY - enemy.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 20) {
          enemy.x += (dx / dist) * enemy.speed;
          enemy.y += (dy / dist) * enemy.speed;
        }

        // Melee attack
        if (dist < 30) {
          const now = Date.now();
          if (now - enemy.lastAttack >= enemy.attackCooldown) {
            enemy.lastAttack = now;
            enemy.isAttacking = true;
            player.health -= enemy.damage;
            player.infection += enemy.infectionDamage;
            damageNumbers.push({ id: `dmg_${nextDamageId++}`, x: player.x, y: player.y - 10, value: enemy.damage, timer: 1, color: '#ef4444' });
            screenShake = 3;
            setTimeout(() => { const e = get().enemies.find(en => en.id === enemy.id); if (e) e.isAttacking = false; }, 300);
          }
        }

        // Spitter ranged
        if (enemy.type === 'spitter' && dist < 150 && dist > 40) {
          const now = Date.now();
          if (now - enemy.lastAttack >= enemy.attackCooldown) {
            enemy.lastAttack = now;
            const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
            newProjectiles.push({
              id: `proj_${nextProjectileId++}`, x: enemy.x, y: enemy.y,
              vx: Math.cos(angle) * 4, vy: Math.sin(angle) * 4,
              damage: enemy.damage, range: 200, traveled: 0,
              fromPlayer: false, color: '#65a30d', armorPiercing: false,
            });
          }
        }

        // Giant tears barricades
        if (enemy.type === 'giant') {
          for (const room of rooms) {
            for (const barricade of room.barricades) {
              if (!barricade.broken) {
                const bDist = Math.hypot(enemy.x - (barricade.x + barricade.width / 2), enemy.y - (barricade.y + barricade.height / 2));
                if (bDist < 50) {
                  barricade.health -= enemy.damage * 0.5;
                  if (barricade.health <= 0) {
                    barricade.broken = true;
                    barricade.health = 0;
                    lastEventMessage = `${barricade.name} has been DESTROYED!`;
                    eventMessageTimer = 3;
                    screenShake = 8;
                  }
                }
              }
            }
          }
        }

        aliveEnemies.push(enemy);
      }

      // Update noisemakers
      const aliveNoisemakers = noisemakers.filter(nm => { nm.timer -= dt; return nm.timer > 0; });
      const aliveDamageNumbers = damageNumbers.filter(d => { d.timer -= dt; d.y -= 20 * dt; return d.timer > 0; });

      // Check death
      player.health = Math.max(0, Math.min(player.maxHealth, player.health));
      player.infection = Math.max(0, Math.min(player.maxInfection, player.infection));
      if (player.health <= 0 || player.infection >= player.maxInfection) {
        set({ showGameOver: true, player, enemies: aliveEnemies });
        return;
      }

      // Night complete check
      if (nightTimer <= 0 || (aliveEnemies.length === 0 && currentWave >= (NIGHT_WAVES[state.night]?.length || 0) && waveTimer <= 0)) {
        get().startDay();
        return;
      }

      // Check true name
      if (fragmentsFound.includes('ves') && fragmentsFound.includes('kara') && fragmentsFound.includes('nox')) {
        trueNameKnown = true;
      }

      set({
        nightTimer, currentWave, waveTimer, player,
        enemies: aliveEnemies, projectiles: newProjectiles,
        noisemakers: aliveNoisemakers, damageNumbers: aliveDamageNumbers,
        ruleState, breathingActive, phantomKnocking, anomalies,
        screenShake, hudVisible, giantWriterAlive, trueNameKnown, fragmentsFound,
        lastEventMessage, eventMessageTimer, interactionPrompt,
        xp: state.xp + xpGained, totalXp: state.totalXp + xpGained,
      });
    }
  },

  searchContainer: (containerId) => {
    const state = get();
    const player = { ...state.player, inventory: [...state.player.inventory] };
    const rooms = state.rooms.map(r => ({ ...r, containers: r.containers.map(c => ({ ...c })) }));
    let lastEventMessage = state.lastEventMessage;
    let eventMessageTimer = state.eventMessageTimer;

    for (const room of rooms) {
      const container = room.containers.find(c => c.id === containerId);
      if (container && !container.searched) {
        container.searched = true;
        const itemsToAdd = [...container.items];
        if (player.survivor?.id === 'kai' && itemsToAdd.length > 0) {
          itemsToAdd.push(itemsToAdd[0]);
        }
        for (const itemType of itemsToAdd) {
          const data = ITEM_DATA[itemType];
          if (data) {
            const existing = player.inventory.find(i => i.type === itemType);
            if (existing) { existing.quantity += 1; }
            else { player.inventory.push({ type: itemType, name: data.name, quantity: 1, description: data.description, color: data.color }); }
          }
        }
        lastEventMessage = `Found: ${itemsToAdd.map(i => ITEM_DATA[i]?.name || i).join(', ')}`;
        eventMessageTimer = 3;
        break;
      }
    }
    set({ player, rooms, lastEventMessage, eventMessageTimer });
  },

  repairBarricade: (barricadeId) => {
    const state = get();
    const rooms = state.rooms.map(r => ({ ...r, barricades: r.barricades.map(b => ({ ...b })) }));
    let lastEventMessage = state.lastEventMessage;
    let eventMessageTimer = state.eventMessageTimer;
    const repairAmount = 25 * (state.player.survivor?.id === 'mira' ? 1.2 : 1);
    for (const room of rooms) {
      const barricade = room.barricades.find(b => b.id === barricadeId);
      if (barricade && !barricade.broken) {
        barricade.health = Math.min(barricade.maxHealth, barricade.health + repairAmount);
        lastEventMessage = `Repaired ${barricade.name} (+${Math.round(repairAmount)} HP)`;
        eventMessageTimer = 3;
        break;
      }
    }
    set({ rooms, lastEventMessage, eventMessageTimer });
  },

  interactWith: (interactableId) => {
    const state = get();
    const player = { ...state.player, inventory: [...state.player.inventory] };
    const rooms = state.rooms.map(r => ({ ...r, interactables: r.interactables.map(i => ({ ...i })) }));
    let lastEventMessage = state.lastEventMessage;
    let eventMessageTimer = state.eventMessageTimer;
    const fragmentsFound = [...state.fragmentsFound];
    let tvMessages = [...state.tvMessages];
    let showTV = state.showTV;
    let showCrafting = state.showCrafting;

    for (const room of rooms) {
      const interactable = room.interactables.find(i => i.id === interactableId);
      if (interactable) {
        switch (interactable.type) {
          case 'tv': {
            const tvData = TV_MESSAGES.find(t => t.night === state.night);
            if (tvData) {
              tvMessages = tvData.messages;
              showTV = true;
              if (state.night >= 4 && !fragmentsFound.includes('ves')) {
                fragmentsFound.push('ves');
                player.inventory.push({ type: 'fragment_ves', name: 'Fragment: VES', quantity: 1, description: 'True Name fragment found via TV', color: '#c084fc' });
                lastEventMessage = '🌟 You found the VES fragment in the static!';
                eventMessageTimer = 5;
              }
            }
            break;
          }
          case 'workbench': { showCrafting = true; break; }
          case 'diary': {
            if (!interactable.used) {
              interactable.used = true;
              if (!fragmentsFound.includes('kara')) {
                fragmentsFound.push('kara');
                player.inventory.push({ type: 'fragment_kara', name: 'Fragment: KARA', quantity: 1, description: 'True Name fragment found in diary', color: '#c084fc' });
                lastEventMessage = '🌟 You found the KARA fragment in the diary!';
                eventMessageTimer = 5;
              }
              player.inventory.push({ type: 'hair', name: 'Hair', quantity: 1, description: 'Disruptor component', color: '#78350f' });
            }
            break;
          }
          case 'basementHatch': {
            const hasKey = player.inventory.some(i => i.type === 'basementKey');
            if (hasKey) {
              player.x = 19 * 32 + 16;
              player.y = 17 * 32 + 16;
              lastEventMessage = 'You descend into the basement...';
              eventMessageTimer = 3;
            } else {
              lastEventMessage = 'The hatch is locked. You need a key.';
              eventMessageTimer = 3;
            }
            break;
          }
          case 'airdrop': {
            if (!interactable.used) {
              interactable.used = true;
              const airdropItems: ItemType[] = ['scrap', 'gunpowder', 'battery', 'chemicals'];
              if (state.night >= 3 && !fragmentsFound.includes('nox')) {
                airdropItems.push('fragment_nox');
                fragmentsFound.push('nox');
                lastEventMessage = '🌟 Airdrop! You found the NOX fragment!';
                eventMessageTimer = 5;
              } else {
                lastEventMessage = 'Airdrop supplies collected!';
                eventMessageTimer = 3;
              }
              if (!player.inventory.some(i => i.type === 'basementKey') && Math.random() < 0.5) {
                airdropItems.push('basementKey');
                lastEventMessage += ' Found the basement key!';
              }
              for (const itemType of airdropItems) {
                const data = ITEM_DATA[itemType];
                if (data) {
                  const existing = player.inventory.find(i => i.type === itemType);
                  if (existing) { existing.quantity += 1; }
                  else { player.inventory.push({ type: itemType, name: data.name, quantity: 1, description: data.description, color: data.color }); }
                }
              }
            }
            break;
          }
          case 'note': { set({ showNote: true, noteEntries: NOTE_ENTRIES[state.night] || [] }); break; }
          case 'weaponsLocker': {
            if (!interactable.used) {
              interactable.used = true;
              if (!player.weapons.some(w => w.type === 'shotgun')) {
                player.weapons.push(createWeapon('shotgun'));
                lastEventMessage = 'Found a Shotgun in the locker!';
              } else {
                player.inventory.push({ type: 'shotgunShells', name: 'Shotgun Shells', quantity: 6, description: '6 shells', color: '#b45309' });
                lastEventMessage = 'Found shotgun shells in the locker!';
              }
              eventMessageTimer = 3;
            }
            break;
          }
        }
        break;
      }
    }
    set({ player, rooms, fragmentsFound, tvMessages, showTV, showCrafting, lastEventMessage, eventMessageTimer });
  },

  craftItem: (recipeId) => {
    const state = get();
    const recipe = CRAFTING_RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;
    const player = { ...state.player, inventory: [...state.player.inventory], weapons: [...state.player.weapons] };
    const canCraft = recipe.ingredients.every(ing => {
      const item = player.inventory.find(i => i.type === ing.type);
      return item && item.quantity >= ing.quantity;
    });
    if (!canCraft) return;

    for (const ingredient of recipe.ingredients) {
      const item = player.inventory.find(i => i.type === ingredient.type)!;
      item.quantity -= ingredient.quantity;
    }
    player.inventory = player.inventory.filter(i => i.quantity > 0);

    const resultData = ITEM_DATA[recipe.result];
    if (recipe.result === 'resonanceDisruptor') {
      player.weapons.push(createWeapon('resonanceDisruptor'));
    } else if (recipe.result === 'pistolAmmo') {
      const pistol = player.weapons.find(w => w.type === 'pistol');
      if (pistol) pistol.totalAmmo += recipe.resultQuantity;
    } else if (recipe.result === 'shotgunShells') {
      const shotgun = player.weapons.find(w => w.type === 'shotgun');
      if (shotgun) shotgun.totalAmmo += recipe.resultQuantity;
    } else if (recipe.result === 'sniperRounds') {
      const sniper = player.weapons.find(w => w.type === 'sniper');
      if (sniper) sniper.totalAmmo += recipe.resultQuantity;
    } else if (resultData) {
      const existing = player.inventory.find(i => i.type === recipe.result);
      if (existing) { existing.quantity += recipe.resultQuantity; }
      else { player.inventory.push({ type: recipe.result, name: resultData.name, quantity: recipe.resultQuantity, description: resultData.description, color: resultData.color }); }
    }

    const fragmentsFound = [...state.fragmentsFound];
    if (fragmentsFound.includes('ves') && fragmentsFound.includes('kara') && fragmentsFound.includes('nox')) {
      set({ trueNameKnown: true });
    }

    set({ player, fragmentsFound, lastEventMessage: `Crafted: ${recipe.name}`, eventMessageTimer: 3 });
  },

  useItem: (itemType) => {
    const state = get();
    const player = { ...state.player, inventory: [...state.player.inventory] };
    let lastEventMessage = state.lastEventMessage;
    let eventMessageTimer = state.eventMessageTimer;

    const item = player.inventory.find(i => i.type === itemType);
    if (!item || item.quantity <= 0) return;

    switch (itemType) {
      case 'bandage': player.health = Math.min(player.maxHealth, player.health + 15); lastEventMessage = 'Used bandage (+15 HP)'; break;
      case 'painkillers': player.health = Math.min(player.maxHealth, player.health + 5); player.infection = Math.max(0, player.infection - 5); lastEventMessage = 'Took painkillers'; break;
      case 'antiseptic': player.infection = Math.max(0, player.infection - 15); lastEventMessage = 'Used antiseptic (-15 infection)'; break;
      case 'firstAidKit': player.health = Math.min(player.maxHealth, player.health + 40); lastEventMessage = 'Used First Aid Kit (+40 HP)'; break;
      default: return;
    }

    item.quantity -= 1;
    player.inventory = player.inventory.filter(i => i.quantity > 0);
    eventMessageTimer = 3;
    set({ player, lastEventMessage, eventMessageTimer });
  },

  toggleFlashlight: () => {
    const player = { ...get().player };
    player.flashlight = !player.flashlight;
    set({ player });
  },

  switchWeapon: (index) => {
    const player = { ...get().player };
    if (index >= 0 && index < player.weapons.length) {
      player.currentWeaponIndex = index;
      set({ player });
    }
  },

  toggleInventory: () => set({ showInventory: !get().showInventory, showCrafting: false }),
  toggleCrafting: () => set({ showCrafting: !get().showCrafting, showInventory: false }),
  toggleNote: () => set({ showNote: !get().showNote }),
  toggleTV: () => set({ showTV: !get().showTV }),

  hidePlayer: (spotId) => {
    const player = { ...get().player };
    player.isHidden = true;
    player.hiddenSpot = spotId;
    set({ player });
  },

  unhidePlayer: () => {
    const player = { ...get().player };
    player.isHidden = false;
    player.hiddenSpot = null;
    set({ player });
  },

  throwNoisemaker: () => {
    const state = get();
    const player = { ...state.player, inventory: [...state.player.inventory] };
    const item = player.inventory.find(i => i.type === 'noisemaker');
    if (!item) return;
    item.quantity -= 1;
    player.inventory = player.inventory.filter(i => i.quantity > 0);
    const throwDist = 150;
    const nm: NoisemakerEntity = {
      id: `nm_${nextNoisemakerId++}`,
      x: player.x + Math.cos(player.direction) * throwDist,
      y: player.y + Math.sin(player.direction) * throwDist,
      timer: 10 * (player.survivor?.id === 'torque' ? 1.3 : 1),
      maxTimer: 10 * (player.survivor?.id === 'torque' ? 1.3 : 1),
    };
    set({ player, noisemakers: [...state.noisemakers, nm], lastEventMessage: 'Noisemaker thrown!', eventMessageTimer: 2 });
  },

  throwPipeBomb: (targetX, targetY) => {
    const state = get();
    const player = { ...state.player, inventory: [...state.player.inventory] };
    const item = player.inventory.find(i => i.type === 'pipeBomb');
    if (!item) return;
    item.quantity -= 1;
    player.inventory = player.inventory.filter(i => i.quantity > 0);
    const enemies = state.enemies.map(e => ({ ...e }));
    const damageNumbers = state.damageNumbers.map(d => ({ ...d }));
    const radius = 80;
    const damage = 60;
    for (const enemy of enemies) {
      const dist = Math.hypot(enemy.x - targetX, enemy.y - targetY);
      if (dist < radius) {
        const dmg = dist < radius * 0.5 ? damage : damage * 0.5;
        enemy.health -= dmg;
        damageNumbers.push({ id: `dmg_${nextDamageId++}`, x: enemy.x, y: enemy.y - 10, value: Math.round(dmg), timer: 1, color: '#f97316' });
      }
    }
    set({ player, enemies, damageNumbers, screenShake: 8, lastEventMessage: 'BOOM! Pipe bomb detonated!', eventMessageTimer: 3 });
  },

  restartGame: () => {
    nextEnemyId = 0;
    nextProjectileId = 0;
    nextDamageId = 0;
    nextNoisemakerId = 0;
    set({
      screen: 'menu', phase: 'day', night: 1, dayTimer: 0, nightTimer: 0,
      player: createPlayer('kai'), selectedSurvivor: null,
      rooms: createRooms(), enemies: [], projectiles: [], noisemakers: [], damageNumbers: [],
      currentWave: 0, totalWaves: 2, waveTimer: 0,
      ruleState: { rule: 'none', active: false, violated: false, violationTimer: 0, reversed: false, description: '', warningText: '' },
      anomalies: [], breathingActive: false, phantomKnocking: false,
      xp: 0, rainShards: 0, totalXp: 0, fragmentsFound: [],
      giantWriterAlive: true, trueNameKnown: false,
      showInventory: false, showCrafting: false, showNote: false, showTV: false,
      showGameOver: false, showVictory: false, hudVisible: true,
      tvMessages: [], noteEntries: NOTE_ENTRIES[1] || [],
      interactionPrompt: null, lastEventMessage: '', eventMessageTimer: 0, screenShake: 0,
    });
  },

  getCanvasOffset: () => {
    const { player, screenShake } = get();
    const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake * 2 : 0;
    const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake * 2 : 0;
    return { x: -player.x + 400 + shakeX, y: -player.y + 300 + shakeY };
  },
}));
