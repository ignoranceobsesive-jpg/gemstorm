'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/game/store';
import {
  STATION_ROOMS, WORLD_WIDTH, WORLD_HEIGHT,
  getRoomById, distance, VENT_CONNECTIONS,
} from '@/game/station';
import { Room, Position, RoomId } from '@/game/types';

// ---- Particle Types ----
interface BubbleParticle {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  opacity: number;
  life: number;
  maxLife: number;
}

interface DebrisParticle {
  x: number;
  y: number;
  size: number;
  angle: number;
  rotSpeed: number;
  driftX: number;
  driftY: number;
  opacity: number;
  life: number;
  maxLife: number;
}

// ---- Constants ----
const PLAYER_RADIUS = 14;
const INTERACTION_RANGE = 70;
const KILL_RANGE = 80;
const VENT_RANGE = 60;
const CAMERA_LERP = 0.08;
const MOVE_SPEED = 160;
const MINIMAP_SCALE = 0.07;
const MINIMAP_PADDING = 12;

// ---- Fog of War helper ----
function getVisibleRooms(currentRoomId: RoomId): Set<RoomId> {
  const visible = new Set<RoomId>();
  visible.add(currentRoomId);

  const currentRoom = STATION_ROOMS.find(r => r.id === currentRoomId);
  if (currentRoom) {
    // Add connected rooms
    currentRoom.connections.forEach(conn => {
      visible.add(conn.toRoom);
    });
    // Also add rooms that connect TO this room
    STATION_ROOMS.forEach(room => {
      room.connections.forEach(conn => {
        if (conn.toRoom === currentRoomId) {
          visible.add(room.id);
        }
      });
    });
  }
  return visible;
}

// ---- Direction triangle points ----
function getDirectionTriangle(x: number, y: number, direction: number, size: number): [number, number][] {
  const s = size;
  switch (direction) {
    case 0: // down
      return [[x, y + s], [x - s * 0.6, y - s * 0.3], [x + s * 0.6, y - s * 0.3]];
    case 1: // left
      return [[x - s, y], [x + s * 0.3, y - s * 0.6], [x + s * 0.3, y + s * 0.6]];
    case 2: // up
      return [[x, y - s], [x - s * 0.6, y + s * 0.3], [x + s * 0.6, y + s * 0.3]];
    case 3: // right
      return [[x + s, y], [x - s * 0.3, y - s * 0.6], [x - s * 0.3, y + s * 0.6]];
    default:
      return [[x, y + s], [x - s * 0.6, y - s * 0.3], [x + s * 0.6, y - s * 0.3]];
  }
}

// ---- Object rendering helper ----
function drawRoomObject(ctx: CanvasRenderingContext2D, obj: Room['objects'][0], camX: number, camY: number, time: number) {
  const ox = obj.position.x - camX;
  const oy = obj.position.y - camY;

  ctx.save();

  // Base shape
  ctx.fillStyle = obj.color;
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;

  switch (obj.type) {
    case 'desk':
    case 'table':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Surface highlight
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(ox + 2, oy + 2, obj.width - 4, 4);
      break;

    case 'monitor':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      // Screen glow
      ctx.fillStyle = '#0a3a2a';
      ctx.fillRect(ox + 3, oy + 3, obj.width - 6, obj.height - 6);
      ctx.fillStyle = `rgba(0, 255, 150, ${0.15 + Math.sin(time * 2 + ox * 0.1) * 0.08})`;
      ctx.fillRect(ox + 3, oy + 3, obj.width - 6, obj.height - 6);
      break;

    case 'terminal':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Terminal screen
      ctx.fillStyle = '#0a2a1a';
      ctx.fillRect(ox + 5, oy + 5, obj.width - 10, obj.height * 0.5);
      ctx.fillStyle = `rgba(0, 200, 100, ${0.2 + Math.sin(time * 3 + oy * 0.05) * 0.1})`;
      ctx.fillRect(ox + 5, oy + 5, obj.width - 10, obj.height * 0.5);
      break;

    case 'tank':
      // Glass tank
      ctx.fillStyle = 'rgba(0, 60, 120, 0.6)';
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeStyle = 'rgba(100, 180, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Water shimmer
      ctx.fillStyle = `rgba(0, 150, 255, ${0.08 + Math.sin(time * 1.5 + ox) * 0.04})`;
      ctx.fillRect(ox + 3, oy + 3, obj.width - 6, obj.height - 6);
      // Bubbles in tank
      for (let i = 0; i < 3; i++) {
        const bx = ox + 8 + (i * obj.width / 3);
        const by = oy + obj.height - 10 - ((time * 20 + i * 15) % obj.height);
        ctx.beginPath();
        ctx.arc(bx, by, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(150, 220, 255, 0.3)';
        ctx.fill();
      }
      break;

    case 'machine':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Machine details
      ctx.fillStyle = 'rgba(255, 100, 50, 0.3)';
      ctx.fillRect(ox + 5, oy + 5, 8, 8);
      ctx.fillStyle = `rgba(255, 200, 0, ${0.2 + Math.sin(time * 4) * 0.15})`;
      ctx.fillRect(ox + obj.width - 12, oy + 5, 6, 6);
      break;

    case 'bed':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      // Pillow
      ctx.fillStyle = '#d1d5db';
      ctx.fillRect(ox + 4, oy + 3, obj.width - 8, 10);
      // Blanket
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(ox + 2, oy + 14, obj.width - 4, obj.height - 16);
      break;

    case 'crate':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeStyle = 'rgba(255,200,100,0.15)';
      ctx.lineWidth = 1;
      // Cross pattern
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + obj.width, oy + obj.height);
      ctx.moveTo(ox + obj.width, oy);
      ctx.lineTo(ox, oy + obj.height);
      ctx.stroke();
      break;

    case 'locker':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Handle
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(ox + obj.width - 8, oy + obj.height * 0.4, 3, 8);
      break;

    case 'chair':
      ctx.beginPath();
      ctx.arc(ox + obj.width / 2, oy + obj.height / 2, obj.width / 2, 0, Math.PI * 2);
      ctx.fillStyle = obj.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();
      break;

    case 'valve':
      ctx.beginPath();
      ctx.arc(ox + obj.width / 2, oy + obj.height / 2, obj.width / 2, 0, Math.PI * 2);
      ctx.fillStyle = obj.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cross handle
      ctx.beginPath();
      ctx.moveTo(ox + 2, oy + obj.height / 2);
      ctx.lineTo(ox + obj.width - 2, oy + obj.height / 2);
      ctx.moveTo(ox + obj.width / 2, oy + 2);
      ctx.lineTo(ox + obj.width / 2, oy + obj.height - 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      break;

    case 'panel':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Blinking lights
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(ox + 8 + i * 12, oy + obj.height / 2, 3, 0, Math.PI * 2);
        ctx.fillStyle = i === 0
          ? `rgba(0, 255, 100, ${0.5 + Math.sin(time * 3) * 0.3})`
          : i === 1
            ? `rgba(255, 200, 0, ${0.3 + Math.sin(time * 2 + 1) * 0.2})`
            : 'rgba(100,100,100,0.3)';
        ctx.fill();
      }
      break;

    case 'pipe':
      ctx.fillRect(ox, oy, obj.width, obj.height);
      // Pipe joints
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      for (let px = 0; px < obj.width; px += 40) {
        ctx.fillRect(ox + px, oy - 2, 8, obj.height + 4);
      }
      break;

    default:
      ctx.fillRect(ox, oy, obj.width, obj.height);
      break;
  }

  // Interactive glow
  if (obj.interactive) {
    ctx.strokeStyle = `rgba(0, 200, 255, ${0.15 + Math.sin(time * 2) * 0.08})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox - 2, oy - 2, obj.width + 4, obj.height + 4);
  }

  ctx.restore();
}

// ---- Main Component ----
export default function GameWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const keysRef = useRef<Set<string>>(new Set());
  const cameraRef = useRef<Position>({ x: 0, y: 0 });
  const timeRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const bubblesRef = useRef<BubbleParticle[]>([]);
  const debrisRef = useRef<DebrisParticle[]>([]);
  // Store selectors - minimal to avoid re-renders
  const localPlayerId = useGameStore(s => s.localPlayerId);
  const screen = useGameStore(s => s.screen);
  const activeSabotage = useGameStore(s => s.activeSabotage);
  const miniGameActive = useGameStore(s => s.miniGame.isActive);

  // ---- Initialize particles ----
  useEffect(() => {
    bubblesRef.current = Array.from({ length: 25 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      r: 1.5 + Math.random() * 3,
      speed: 8 + Math.random() * 15,
      drift: (Math.random() - 0.5) * 6,
      opacity: 0.15 + Math.random() * 0.3,
      life: Math.random() * 10,
      maxLife: 5 + Math.random() * 10,
    }));
    debrisRef.current = Array.from({ length: 15 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      size: 1 + Math.random() * 2,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.5,
      driftX: (Math.random() - 0.5) * 3,
      driftY: (Math.random() - 0.5) * 2,
      opacity: 0.1 + Math.random() * 0.2,
      life: Math.random() * 15,
      maxLife: 10 + Math.random() * 15,
    }));
  }, []);

  // ---- Keyboard input ----
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key.toLowerCase());

      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.miniGame.isActive) return;

      const localPlayer = state.players.find(p => p.id === state.localPlayerId);
      if (!localPlayer || localPlayer.state !== 'alive') return;

      switch (e.key.toLowerCase()) {
        case 'e': {
          // Interact with nearest task
          const nearestTask = localPlayer.tasks.find(t => {
            if (t.completed) return false;
            return distance(localPlayer.position, t.position) < INTERACTION_RANGE;
          });
          if (nearestTask) {
            state.interactTask(nearestTask.id);
          }
          break;
        }
        case 'r': {
          // Report nearby dead body
          const nearbyBody = state.deadBodies.find(b =>
            distance(localPlayer.position, b.position) < INTERACTION_RANGE
          );
          if (nearbyBody) {
            state.reportBody(localPlayer.id, nearbyBody.playerId);
          }
          break;
        }
        case 'q': {
          // Call emergency tribunal when near central_hub button
          if (localPlayer.currentRoom === 'central_hub' || localPlayer.currentRoom === 'command_center') {
            const hub = getRoomById('central_hub');
            const buttonPos = { x: hub.position.x + hub.width / 2, y: hub.position.y + hub.height / 2 };
            if (distance(localPlayer.position, buttonPos) < 150) {
              state.callTribunal(localPlayer.id, 'emergency');
            }
          }
          break;
        }
        case ' ': {
          // Kill nearby player (Thrall only)
          e.preventDefault();
          if (localPlayer.role !== 'thrall') break;
          if (localPlayer.killCooldown > 0) break;

          const nearbyVictim = state.players.find(p =>
            p.id !== localPlayer.id &&
            p.state === 'alive' &&
            p.visible &&
            distance(localPlayer.position, p.position) < KILL_RANGE
          );
          if (nearbyVictim) {
            state.killPlayer(localPlayer.id, nearbyVictim.id);
          }
          break;
        }
        case 'v': {
          // Use vent (Thrall only)
          if (localPlayer.role !== 'thrall') break;
          state.useVent(localPlayer.id);
          break;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // ---- Render function ----
  const render = useCallback((
    ctx: CanvasRenderingContext2D,
    state: ReturnType<typeof useGameStore.getState>,
    dt: number,
  ) => {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const time = timeRef.current;
    const localPlayer = state.players.find(p => p.id === state.localPlayerId);

    if (!localPlayer) return;

    // ---- Camera: smooth follow local player ----
    const targetCamX = localPlayer.position.x - W / 2;
    const targetCamY = localPlayer.position.y - H / 2;
    cameraRef.current.x += (targetCamX - cameraRef.current.x) * CAMERA_LERP;
    cameraRef.current.y += (targetCamY - cameraRef.current.y) * CAMERA_LERP;

    // Clamp camera to world bounds
    cameraRef.current.x = Math.max(0, Math.min(WORLD_WIDTH - W, cameraRef.current.x));
    cameraRef.current.y = Math.max(0, Math.min(WORLD_HEIGHT - H, cameraRef.current.y));

    const camX = cameraRef.current.x;
    const camY = cameraRef.current.y;

    // Screen shake
    let shakeX = 0;
    let shakeY = 0;
    if (state.screenShake > 0) {
      shakeX = (Math.random() - 0.5) * state.screenShake * 2;
      shakeY = (Math.random() - 0.5) * state.screenShake * 2;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // ---- Deep ocean background ----
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.8);
    bgGrad.addColorStop(0, '#030a18');
    bgGrad.addColorStop(0.5, '#020815');
    bgGrad.addColorStop(1, '#010510');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // ---- Caustic light patterns ----
    ctx.save();
    ctx.globalAlpha = 0.02;
    for (let i = 0; i < 8; i++) {
      const cx = (i * 350 + Math.sin(time * 0.3 + i * 1.5) * 120) - camX * 0.3;
      const cy = (100 + Math.cos(time * 0.2 + i * 2) * 80) - camY * 0.3;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 200);
      grad.addColorStop(0, 'rgba(80, 180, 255, 0.5)');
      grad.addColorStop(0.5, 'rgba(40, 120, 200, 0.2)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 200, cy - 200, 400, 400);
    }
    ctx.restore();

    // ---- Fog of war: determine visible rooms ----
    const visibleRooms = getVisibleRooms(localPlayer.currentRoom);

    // ---- Draw rooms ----
    STATION_ROOMS.forEach(room => {
      const rx = room.position.x - camX;
      const ry = room.position.y - camY;
      const rw = room.width;
      const rh = room.height;

      // Skip rooms completely off screen
      if (rx + rw < -50 || rx > W + 50 || ry + rh < -50 || ry > H + 50) return;

      const isVisible = visibleRooms.has(room.id);

      ctx.save();

      // Floor
      ctx.fillStyle = room.floorColor;
      ctx.fillRect(rx, ry, rw, rh);

      // Floor caustics (only for visible rooms)
      if (isVisible) {
        ctx.save();
        ctx.globalAlpha = 0.03;
        for (let cx = 0; cx < rw; cx += 60) {
          for (let cy = 0; cy < rh; cy += 60) {
            const offsetX = Math.sin(time * 0.8 + cx * 0.05 + cy * 0.03) * 10;
            const offsetY = Math.cos(time * 0.6 + cx * 0.03 + cy * 0.05) * 10;
            ctx.fillStyle = 'rgba(80, 200, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(rx + cx + offsetX + 30, ry + cy + offsetY + 30, 15 + Math.sin(time + cx) * 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Walls
      ctx.strokeStyle = room.wallColor;
      ctx.lineWidth = 6;
      ctx.strokeRect(rx, ry, rw, rh);

      // Accent strip along bottom wall
      ctx.fillStyle = room.accentColor;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(rx, ry + rh - 4, rw, 4);
      ctx.globalAlpha = 1;

      // Room name label
      ctx.fillStyle = isVisible ? 'rgba(200, 230, 255, 0.5)' : 'rgba(100, 120, 140, 0.3)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, rx + rw / 2, ry + 18);

      // Dark room overlay
      if (room.isDark && isVisible) {
        ctx.fillStyle = 'rgba(0, 0, 10, 0.25)';
        ctx.fillRect(rx, ry, rw, rh);
      }

      // Draw objects (only if visible)
      if (isVisible) {
        room.objects.forEach(obj => {
          drawRoomObject(ctx, obj, camX, camY, time);
        });

        // Task markers
        room.taskPositions.forEach((taskPos) => {
          const tx = taskPos.x - camX;
          const ty = taskPos.y - camY;

          // Check if this is a task for the local player
          const isLocalTask = localPlayer.tasks.some(t =>
            t.position.x === taskPos.x && t.position.y === taskPos.y && !t.completed
          );

          if (isLocalTask) {
            // Glowing task indicator
            ctx.save();
            ctx.globalAlpha = 0.2 + Math.sin(time * 3) * 0.1;
            const glowGrad = ctx.createRadialGradient(tx, ty, 0, tx, ty, 25);
            glowGrad.addColorStop(0, 'rgba(0, 255, 200, 0.6)');
            glowGrad.addColorStop(0.5, 'rgba(0, 200, 150, 0.2)');
            glowGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = glowGrad;
            ctx.fillRect(tx - 25, ty - 25, 50, 50);
            ctx.restore();

            // Task diamond icon
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(Math.PI / 4 + Math.sin(time * 2) * 0.1);
            ctx.fillStyle = 'rgba(0, 255, 200, 0.7)';
            ctx.fillRect(-5, -5, 10, 10);
            ctx.strokeStyle = 'rgba(0, 255, 200, 0.9)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-5, -5, 10, 10);
            ctx.restore();
          } else {
            // Generic task spot
            ctx.save();
            ctx.globalAlpha = 0.15;
            ctx.beginPath();
            ctx.arc(tx, ty, 8, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(100, 150, 200, 0.3)';
            ctx.fill();
            ctx.restore();
          }
        });

        // Vent shaft indicator
        if (room.ventShaft) {
          const vx = room.ventShaft.x - camX;
          const vy = room.ventShaft.y - camY;

          // Dark circle
          ctx.beginPath();
          ctx.arc(vx, vy, 16, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(20, 10, 10, 0.8)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(80, 60, 40, 0.6)';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Grate pattern
          ctx.strokeStyle = 'rgba(60, 50, 40, 0.5)';
          ctx.lineWidth = 1;
          for (let i = -10; i <= 10; i += 5) {
            ctx.beginPath();
            ctx.moveTo(vx + i, vy - 12);
            ctx.lineTo(vx + i, vy + 12);
            ctx.stroke();
          }

          // Arrow if thrall
          if (localPlayer.role === 'thrall') {
            const nearVent = distance(localPlayer.position, room.ventShaft) < VENT_RANGE;
            if (nearVent) {
              ctx.save();
              ctx.globalAlpha = 0.5 + Math.sin(time * 4) * 0.3;
              ctx.fillStyle = '#ef4444';
              ctx.font = 'bold 14px monospace';
              ctx.textAlign = 'center';
              ctx.fillText('▼', vx, vy - 20);
              ctx.restore();
            }
          }
        }

        // Emergency button
        if (room.hasEmergencyButton) {
          const bx = rx + rw / 2;
          const by = ry + rh / 2 + 40;

          // Button base
          ctx.beginPath();
          ctx.arc(bx, by, 12, 0, Math.PI * 2);
          ctx.fillStyle = '#7f1d1d';
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Pulsing glow
          ctx.save();
          ctx.globalAlpha = 0.3 + Math.sin(time * 3) * 0.15;
          const btnGlow = ctx.createRadialGradient(bx, by, 0, bx, by, 25);
          btnGlow.addColorStop(0, 'rgba(239, 68, 68, 0.5)');
          btnGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = btnGlow;
          ctx.fillRect(bx - 25, by - 25, 50, 50);
          ctx.restore();

          // Button text
          ctx.fillStyle = '#fca5a5';
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('ALERT', bx, by + 3);
        }
      }

      // Fog of war overlay for non-visible rooms
      if (!isVisible) {
        ctx.fillStyle = 'rgba(0, 2, 10, 0.85)';
        ctx.fillRect(rx, ry, rw, rh);

        // Unknown room indicator
        ctx.fillStyle = 'rgba(40, 60, 80, 0.3)';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('???', rx + rw / 2, ry + rh / 2);
      }

      // Connection doors
      room.connections.forEach(conn => {
        const dx = conn.fromPosition.x - camX;
        const dy = conn.fromPosition.y - camY;

        ctx.fillStyle = conn.type === 'door' ? 'rgba(200, 180, 100, 0.3)' : 'rgba(80, 100, 120, 0.3)';
        ctx.fillRect(dx - 12, dy - 4, 24, 8);

        if (conn.locked) {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.strokeRect(dx - 12, dy - 4, 24, 8);
        }
      });

      ctx.restore();
    });

    // ---- Draw dead bodies ----
    state.deadBodies.forEach(body => {
      const bodyRoom = STATION_ROOMS.find(r => r.id === body.room);
      if (!bodyRoom) return;

      // Only render if in visible room
      if (!visibleRooms.has(body.room)) return;

      const bx = body.position.x - camX;
      const by = body.position.y - camY;

      // Body silhouette
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.ellipse(bx, by, 12, 8, Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = body.color;
      ctx.fill();

      // X mark
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by - 8);
      ctx.lineTo(bx + 8, by + 8);
      ctx.moveTo(bx + 8, by - 8);
      ctx.lineTo(bx - 8, by + 8);
      ctx.stroke();

      // Discovery glow
      if (!body.discovered) {
        ctx.globalAlpha = 0.2 + Math.sin(time * 2) * 0.1;
        const bodyGlow = ctx.createRadialGradient(bx, by, 0, bx, by, 30);
        bodyGlow.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
        bodyGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = bodyGlow;
        ctx.fillRect(bx - 30, by - 30, 60, 60);
      }
      ctx.restore();
    });

    // ---- Draw players ----
    state.players.forEach(player => {
      // Skip dead/ejected players
      if (player.state !== 'alive') return;
      // Skip invisible players (in vents) unless they're the local player
      if (!player.visible && player.id !== state.localPlayerId) return;
      // Skip players in non-visible rooms (fog of war)
      if (!visibleRooms.has(player.currentRoom) && player.id !== state.localPlayerId) return;

      const px = player.position.x - camX;
      const py = player.position.y - camY;

      // Skip if off screen
      if (px < -50 || px > W + 50 || py < -50 || py > H + 50) return;

      const isLocal = player.id === state.localPlayerId;

      ctx.save();

      // Local player pulsing outline
      if (isLocal) {
        ctx.beginPath();
        ctx.arc(px, py, PLAYER_RADIUS + 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 + Math.sin(time * 3) * 0.1})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Player body circle
      ctx.beginPath();
      ctx.arc(px, py, PLAYER_RADIUS, 0, Math.PI * 2);

      // Fill with player color (brighter for local)
      if (isLocal) {
        ctx.fillStyle = player.colorHex;
        ctx.shadowColor = player.colorHex;
        ctx.shadowBlur = 10;
      } else {
        ctx.fillStyle = player.colorHex + 'cc';
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Border
      ctx.strokeStyle = isLocal ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isLocal ? 2.5 : 1.5;
      ctx.stroke();

      // Direction indicator triangle
      const triPoints = getDirectionTriangle(px, py, player.direction, PLAYER_RADIUS + 2);
      ctx.beginPath();
      ctx.moveTo(triPoints[0][0], triPoints[0][1]);
      ctx.lineTo(triPoints[1][0], triPoints[1][1]);
      ctx.lineTo(triPoints[2][0], triPoints[2][1]);
      ctx.closePath();
      ctx.fillStyle = isLocal ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)';
      ctx.fill();

      // Name label
      ctx.fillStyle = isLocal ? 'rgba(255,255,255,0.95)' : 'rgba(200,220,255,0.75)';
      ctx.font = `${isLocal ? 'bold ' : ''}11px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(player.name.split('.').pop()?.trim() || player.name, px, py - PLAYER_RADIUS - 8);

      // Thrall indicator (only for local player if they're thrall)
      if (isLocal && player.role === 'thrall') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
        ctx.font = '8px monospace';
        ctx.fillText('THRALL', px, py + PLAYER_RADIUS + 14);
      }

      ctx.restore();
    });

    // ---- Atmospheric particles (bubbles & debris) ----
    // Update and draw bubbles
    bubblesRef.current.forEach(b => {
      b.life += dt;
      if (b.life > b.maxLife) {
        b.x = camX + Math.random() * W;
        b.y = camY + H + 10;
        b.life = 0;
        b.maxLife = 5 + Math.random() * 10;
      }

      b.y -= b.speed * dt;
      b.x += b.drift * dt + Math.sin(time * 2 + b.x * 0.01) * 0.3;

      const bx = b.x - camX;
      const by = b.y - camY;

      if (bx < -20 || bx > W + 20 || by < -20 || by > H + 20) return;

      ctx.save();
      ctx.globalAlpha = b.opacity * Math.min(1, (b.maxLife - b.life) / 2);
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#4488cc';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      // Highlight
      ctx.beginPath();
      ctx.arc(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200, 230, 255, 0.4)';
      ctx.fill();
      ctx.restore();
    });

    // Update and draw debris
    debrisRef.current.forEach(d => {
      d.life += dt;
      if (d.life > d.maxLife) {
        d.x = camX + Math.random() * W;
        d.y = camY + Math.random() * H;
        d.life = 0;
        d.maxLife = 10 + Math.random() * 15;
      }

      d.x += d.driftX * dt;
      d.y += d.driftY * dt;
      d.angle += d.rotSpeed * dt;

      const dx = d.x - camX;
      const dy = d.y - camY;

      if (dx < -20 || dx > W + 20 || dy < -20 || dy > H + 20) return;

      ctx.save();
      ctx.globalAlpha = d.opacity * Math.min(1, (d.maxLife - d.life) / 3);
      ctx.translate(dx, dy);
      ctx.rotate(d.angle);
      ctx.fillStyle = 'rgba(120, 140, 160, 0.5)';
      ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size * 0.6);
      ctx.restore();
    });

    // ---- Screen edge distortion (vignette) ----
    const vignetteGrad = ctx.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.7);
    vignetteGrad.addColorStop(0, 'transparent');
    vignetteGrad.addColorStop(0.7, 'rgba(0, 5, 15, 0.3)');
    vignetteGrad.addColorStop(1, 'rgba(0, 2, 10, 0.7)');
    ctx.fillStyle = vignetteGrad;
    ctx.fillRect(0, 0, W, H);

    // ---- Alert flash ----
    if (state.alertFlash) {
      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = state.alertFlash;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // ---- Sabotage warning flash ----
    if (state.activeSabotage) {
      ctx.save();
      ctx.globalAlpha = 0.05 + Math.sin(time * 6) * 0.03;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    ctx.restore(); // end shake transform
  }, []);

  // ---- Game loop ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set initial camera to player position
    const initialState = useGameStore.getState();
    const localPlayer = initialState.players.find(p => p.id === initialState.localPlayerId);
    if (localPlayer) {
      cameraRef.current.x = localPlayer.position.x - (canvas.width || window.innerWidth) / 2;
      cameraRef.current.y = localPlayer.position.y - (canvas.height || window.innerHeight) / 2;
    }

    const gameLoop = (timestamp: number) => {
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05); // cap dt
      lastTimeRef.current = timestamp;
      timeRef.current += dt;

      // Resize canvas if needed
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      const state = useGameStore.getState();

      // Only update game if playing
      if (state.phase === 'playing' && !state.miniGame.isActive) {
        // Handle WASD movement for local player
        const localPlayer = state.players.find(p => p.id === state.localPlayerId);
        if (localPlayer && localPlayer.state === 'alive') {
          const keys = keysRef.current;
          let dx = 0;
          let dy = 0;

          if (keys.has('w') || keys.has('arrowup')) dy -= 1;
          if (keys.has('s') || keys.has('arrowdown')) dy += 1;
          if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
          if (keys.has('d') || keys.has('arrowright')) dx += 1;

          // Normalize diagonal movement
          if (dx !== 0 && dy !== 0) {
            const norm = 1 / Math.sqrt(2);
            dx *= norm;
            dy *= norm;
          }

          if (dx !== 0 || dy !== 0) {
            const newTarget = {
              x: localPlayer.position.x + dx * MOVE_SPEED * dt,
              y: localPlayer.position.y + dy * MOVE_SPEED * dt,
            };

            // Clamp to world bounds
            newTarget.x = Math.max(20, Math.min(WORLD_WIDTH - 20, newTarget.x));
            newTarget.y = Math.max(20, Math.min(WORLD_HEIGHT - 20, newTarget.y));

            state.movePlayer(localPlayer.id, newTarget);
          } else {
            // Stop moving when no keys pressed
            if (localPlayer.isMoving) {
              state.movePlayer(localPlayer.id, { ...localPlayer.position });
            }
          }
        }

        // Update game state (AI movement, cooldowns, sabotage, etc.)
        state.updateGame(dt);
      }

      // Render
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      render(ctx, state, dt);

      animFrameRef.current = requestAnimationFrame(gameLoop);
    };

    lastTimeRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [render]);

  // ---- Derive HUD data from store (re-read on every render) ----
  const state = useGameStore.getState();
  const localPlayer = state.players.find(p => p.id === localPlayerId);
  const playerRole = localPlayer?.role || 'researcher';
  const playerState = localPlayer?.state || 'alive';
  const playerName = localPlayer?.name || 'Unknown';
  const playerColor = localPlayer?.colorHex || '#06b6d4';
  const killCooldown = localPlayer?.killCooldown || 0;
  const killCooldownMax = localPlayer?.killCooldownMax || 25;
  const completedTasks = state.players
    .filter(p => p.role === 'researcher')
    .reduce((sum, p) => sum + p.tasks.filter(t => t.completed).length, 0);
  const totalTasks = state.totalTaskCount;
  const localTasks = localPlayer?.tasks || [];

  // Proximity checks
  const nearBody = localPlayer && playerState === 'alive'
    ? state.deadBodies.find(b => distance(localPlayer.position, b.position) < INTERACTION_RANGE)
    : undefined;
  const nearTask = localPlayer && playerState === 'alive'
    ? localTasks.find(t => !t.completed && distance(localPlayer.position, t.position) < INTERACTION_RANGE)
    : undefined;
  const nearEmergencyButton = localPlayer && playerState === 'alive' && (
    localPlayer.currentRoom === 'central_hub' || localPlayer.currentRoom === 'command_center'
  );
  const nearVent = localPlayer && playerState === 'alive' && playerRole === 'thrall'
    ? VENT_CONNECTIONS.find(v =>
        (v.from === localPlayer.currentRoom && distance(localPlayer.position, v.fromPos) < VENT_RANGE) ||
        (v.to === localPlayer.currentRoom && distance(localPlayer.position, v.toPos) < VENT_RANGE)
      )
    : undefined;
  const nearVictim = localPlayer && playerState === 'alive' && playerRole === 'thrall' && killCooldown <= 0
    ? state.players.find(p =>
        p.id !== localPlayer.id &&
        p.state === 'alive' &&
        p.visible &&
        distance(localPlayer.position, p.position) < KILL_RANGE
      )
    : undefined;

  // ---- Mini-map data ----
  const minimapW = WORLD_WIDTH * MINIMAP_SCALE;
  const minimapH = WORLD_HEIGHT * MINIMAP_SCALE;
  const playerMapX = localPlayer ? (localPlayer.position.x / WORLD_WIDTH) * minimapW : 0;
  const playerMapY = localPlayer ? (localPlayer.position.y / WORLD_HEIGHT) * minimapH : 0;

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ imageRendering: 'auto' }}
      />

      {/* ===== HUD OVERLAY ===== */}
      <div className="absolute inset-0 pointer-events-none z-10">

        {/* ---- Top-Left: Role Badge & Character Info ---- */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg backdrop-blur-sm border"
            style={{
              background: playerRole === 'thrall'
                ? 'rgba(127, 29, 29, 0.7)'
                : 'rgba(6, 78, 59, 0.7)',
              borderColor: playerRole === 'thrall'
                ? 'rgba(239, 68, 68, 0.4)'
                : 'rgba(16, 185, 129, 0.4)',
            }}
          >
            <div
              className="w-7 h-7 rounded-full border-2"
              style={{
                backgroundColor: playerColor,
                borderColor: playerRole === 'thrall' ? '#ef4444' : '#10b981',
              }}
            />
            <div>
              <div className="text-xs font-bold text-white/90">{playerName}</div>
              <div className="text-[10px] font-mono uppercase tracking-wider"
                style={{ color: playerRole === 'thrall' ? '#fca5a5' : '#6ee7b7' }}>
                {playerRole === 'thrall' ? '⬥ Thrall' : '⬥ Researcher'}
              </div>
            </div>
          </div>

          {/* Kill cooldown (Thrall only) */}
          {playerRole === 'thrall' && (
            <div className="px-3 py-1.5 rounded-lg backdrop-blur-sm border border-red-900/40 bg-red-950/60">
              <div className="text-[10px] font-mono text-red-300/70 uppercase">Kill Cooldown</div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-20 h-1.5 rounded-full bg-red-950 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.max(0, (1 - killCooldown / killCooldownMax)) * 100}%`,
                      backgroundColor: killCooldown <= 0 ? '#22c55e' : '#ef4444',
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono text-red-200/60">
                  {killCooldown > 0 ? `${Math.ceil(killCooldown)}s` : 'READY'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* ---- Top-Right: Task Progress ---- */}
        <div className="absolute top-4 right-4 w-56">
          <div className="px-3 py-2 rounded-lg backdrop-blur-sm border border-cyan-900/40 bg-slate-950/70">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono text-cyan-300/70 uppercase">Protocol Progress</span>
              <span className="text-[10px] font-mono text-cyan-200/80">
                {completedTasks}/{totalTasks}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: totalTasks > 0 ? `${(completedTasks / totalTasks) * 100}%` : '0%',
                  background: 'linear-gradient(90deg, #06b6d4, #22d3ee)',
                }}
              />
            </div>

            {/* Task list */}
            <div className="mt-2 max-h-32 overflow-y-auto custom-scrollbar">
              {localTasks.map(task => (
                <div key={task.id} className="flex items-center gap-1.5 py-0.5">
                  <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-emerald-400' : 'bg-cyan-600'}`} />
                  <span className={`text-[9px] font-mono leading-tight ${task.completed ? 'text-slate-500 line-through' : 'text-cyan-200/60'}`}>
                    {task.description.length > 30 ? task.description.slice(0, 30) + '…' : task.description}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---- Center: Sabotage Warning ---- */}
        {state.activeSabotage && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse">
            <div className="px-6 py-3 rounded-lg bg-red-950/90 border-2 border-red-500/60 text-center backdrop-blur-sm">
              <div className="text-red-400 font-black text-lg uppercase tracking-wider">
                ⚠ {state.activeSabotage.type === 'oxygen' ? 'OXYGEN DEPLETION' :
                    state.activeSabotage.type === 'reactor' ? 'REACTOR MELTDOWN' : 'COMMS DISRUPTION'}
              </div>
              <div className="text-red-300/70 text-sm font-mono mt-1">
                {Math.ceil(state.activeSabotage.timeRemaining)}s remaining
              </div>
            </div>
          </div>
        )}

        {/* ---- Bottom-Center: Action Buttons (context-sensitive) ---- */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="flex gap-2 pointer-events-auto">
            {/* Interact with task */}
            {nearTask && playerState === 'alive' && (
              <button
                onClick={() => useGameStore.getState().interactTask(nearTask.id)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-cyan-950/80 border-cyan-500/40 text-cyan-200 hover:bg-cyan-900/80 transition-colors"
              >
                <span className="text-cyan-400 mr-1">[E]</span> Complete Task
              </button>
            )}

            {/* Report body */}
            {nearBody && playerState === 'alive' && (
              <button
                onClick={() => useGameStore.getState().reportBody(localPlayerId, nearBody.playerId)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-amber-950/80 border-amber-500/40 text-amber-200 hover:bg-amber-900/80 transition-colors"
              >
                <span className="text-amber-400 mr-1">[R]</span> Report Body
              </button>
            )}

            {/* Emergency tribunal */}
            {nearEmergencyButton && playerState === 'alive' && state.tribunalCallCooldown <= 0 && (
              <button
                onClick={() => useGameStore.getState().callTribunal(localPlayerId, 'emergency')}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-red-950/80 border-red-500/40 text-red-200 hover:bg-red-900/80 transition-colors"
              >
                <span className="text-red-400 mr-1">[Q]</span> Emergency Tribunal
              </button>
            )}

            {/* Kill (Thrall) */}
            {nearVictim && playerRole === 'thrall' && killCooldown <= 0 && (
              <button
                onClick={() => useGameStore.getState().killPlayer(localPlayerId, nearVictim.id)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-red-950/80 border-red-600/50 text-red-100 hover:bg-red-800/80 transition-colors animate-pulse"
              >
                <span className="text-red-300 mr-1">[Space]</span> Kill {nearVictim.name.split('.').pop()?.trim()}
              </button>
            )}

            {/* Use vent (Thrall) */}
            {nearVent && playerRole === 'thrall' && (
              <button
                onClick={() => useGameStore.getState().useVent(localPlayerId)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-purple-950/80 border-purple-500/40 text-purple-200 hover:bg-purple-900/80 transition-colors"
              >
                <span className="text-purple-400 mr-1">[V]</span> Use Vent
              </button>
            )}
          </div>
        </div>

        {/* ---- Bottom-Left: Controls Hint ---- */}
        <div className="absolute bottom-4 left-4">
          <div className="px-3 py-2 rounded-lg backdrop-blur-sm border border-slate-800/50 bg-slate-950/60 max-w-xs">
            <div className="text-[9px] font-mono text-slate-400/60 space-y-0.5">
              <div><span className="text-cyan-400/70">WASD</span> Move</div>
              <div><span className="text-cyan-400/70">E</span> Interact &nbsp; <span className="text-cyan-400/70">R</span> Report Body</div>
              <div><span className="text-cyan-400/70">Q</span> Emergency &nbsp; <span className="text-cyan-400/70">Space</span> Kill{playerRole === 'thrall' ? '' : ' (N/A)'}</div>
              <div><span className="text-cyan-400/70">V</span> Vent{playerRole === 'thrall' ? '' : ' (N/A)'}</div>
            </div>
          </div>
        </div>

        {/* ---- Bottom-Right: Mini-map ---- */}
        <div className="absolute bottom-4 right-4">
          <div
            className="rounded-lg border border-cyan-900/40 bg-slate-950/80 backdrop-blur-sm overflow-hidden"
            style={{ width: minimapW + MINIMAP_PADDING * 2, height: minimapH + MINIMAP_PADDING * 2 }}
          >
            <svg
              width={minimapW + MINIMAP_PADDING * 2}
              height={minimapH + MINIMAP_PADDING * 2}
              className="absolute inset-0"
            >
              {/* Room rectangles */}
              {STATION_ROOMS.map(room => {
                const visible = visibleRooms.has(room.id);
                return (
                  <rect
                    key={room.id}
                    x={MINIMAP_PADDING + (room.position.x / WORLD_WIDTH) * minimapW}
                    y={MINIMAP_PADDING + (room.position.y / WORLD_HEIGHT) * minimapH}
                    width={(room.width / WORLD_WIDTH) * minimapW}
                    height={(room.height / WORLD_HEIGHT) * minimapH}
                    fill={visible ? room.accentColor + '40' : 'rgba(30,40,50,0.5)'}
                    stroke={visible ? room.accentColor + '80' : 'rgba(50,60,70,0.3)'}
                    strokeWidth={0.8}
                  />
                );
              })}

              {/* Player dot */}
              {localPlayer && (
                <circle
                  cx={MINIMAP_PADDING + playerMapX}
                  cy={MINIMAP_PADDING + playerMapY}
                  r={3}
                  fill={playerColor}
                  stroke="white"
                  strokeWidth={1}
                />
              )}

              {/* Other visible players */}
              {state.players
                .filter(p => p.id !== localPlayerId && p.state === 'alive' && p.visible && visibleRooms.has(p.currentRoom))
                .map(p => (
                  <circle
                    key={p.id}
                    cx={MINIMAP_PADDING + (p.position.x / WORLD_WIDTH) * minimapW}
                    cy={MINIMAP_PADDING + (p.position.y / WORLD_HEIGHT) * minimapH}
                    r={2}
                    fill={p.colorHex + 'aa'}
                    stroke={p.colorHex}
                    strokeWidth={0.5}
                  />
                ))}

              {/* Dead bodies on minimap */}
              {state.deadBodies
                .filter(b => visibleRooms.has(b.room))
                .map(b => (
                  <g key={b.playerId}>
                    <line
                      x1={MINIMAP_PADDING + (b.position.x / WORLD_WIDTH) * minimapW - 2}
                      y1={MINIMAP_PADDING + (b.position.y / WORLD_HEIGHT) * minimapH - 2}
                      x2={MINIMAP_PADDING + (b.position.x / WORLD_WIDTH) * minimapW + 2}
                      y2={MINIMAP_PADDING + (b.position.y / WORLD_HEIGHT) * minimapH + 2}
                      stroke="#ef4444"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={MINIMAP_PADDING + (b.position.x / WORLD_WIDTH) * minimapW + 2}
                      y1={MINIMAP_PADDING + (b.position.y / WORLD_HEIGHT) * minimapH - 2}
                      x2={MINIMAP_PADDING + (b.position.x / WORLD_WIDTH) * minimapW - 2}
                      y2={MINIMAP_PADDING + (b.position.y / WORLD_HEIGHT) * minimapH + 2}
                      stroke="#ef4444"
                      strokeWidth={1.5}
                    />
                  </g>
                ))}
            </svg>
          </div>
        </div>

        {/* ---- Game Over / Victory Overlay ---- */}
        {(screen === 'gameOver' || screen === 'victory') && state.gameResult && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">
            <div className="text-center p-8 rounded-xl border max-w-md"
              style={{
                background: state.gameResult.winner === 'researchers'
                  ? 'rgba(6, 78, 59, 0.8)'
                  : 'rgba(127, 29, 29, 0.8)',
                borderColor: state.gameResult.winner === 'researchers'
                  ? 'rgba(16, 185, 129, 0.4)'
                  : 'rgba(239, 68, 68, 0.4)',
              }}>
              <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-wider">
                {state.gameResult.winner === 'researchers' ? '🔬 Researchers Win!' : '🦑 Thralls Win!'}
              </h2>
              <p className="text-white/70 text-sm mb-4">{state.gameResult.reason}</p>
              <div className="text-white/50 text-xs font-mono space-y-1">
                <div>Tasks: {state.gameResult.stats.tasksCompleted}/{state.gameResult.stats.totalTasks}</div>
                <div>Time: {Math.floor(state.gameResult.stats.timeElapsed / 60)}m {Math.floor(state.gameResult.stats.timeElapsed % 60)}s</div>
                <div>You {state.gameResult.playerSurvived ? 'survived' : 'were eliminated'}</div>
              </div>
              <button
                className="mt-6 px-6 py-2 rounded-lg font-bold text-sm uppercase tracking-wider pointer-events-auto
                  bg-cyan-900/60 border border-cyan-500/40 text-cyan-200 hover:bg-cyan-800/60 transition-colors"
                onClick={() => useGameStore.getState().setScreen('menu')}
              >
                Return to Surface
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Custom scrollbar styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 200, 255, 0.2);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 200, 255, 0.4);
        }
      `}} />
    </div>
  );
}
