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

interface PlanktonParticle {
  x: number;
  y: number;
  r: number;
  speed: number;
  pulseOffset: number;
  color: string;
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

// ---- Direction angle helper ----
function getDirectionAngle(direction: number): number {
  switch (direction) {
    case 0: return Math.PI / 2;   // down
    case 1: return Math.PI;       // left
    case 2: return -Math.PI / 2;  // up
    case 3: return 0;             // right
    default: return Math.PI / 2;
  }
}

// ---- Draw Among-Us style player bean ----
function drawPlayerBean(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  color: string,
  direction: number,
  isMoving: boolean,
  time: number,
  isLocal: boolean,
  name: string,
  showThrall: boolean,
) {
  ctx.save();
  ctx.translate(x, y);

  // Walking bob
  const bob = isMoving ? Math.sin(time * 12) * 2 : 0;
  ctx.translate(0, bob);

  const angle = getDirectionAngle(direction);
  ctx.rotate(angle);

  const bw = PLAYER_RADIUS * 1.6; // body width
  const bh = PLAYER_RADIUS * 2.0; // body height

  // ---- Shadow beneath player ----
  ctx.save();
  ctx.rotate(-angle); // un-rotate for shadow
  ctx.translate(0, -bob); // un-bob for shadow
  ctx.beginPath();
  ctx.ellipse(0, PLAYER_RADIUS * 0.7, bw * 0.7, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.restore();

  // ---- Local player glow ----
  if (isLocal) {
    ctx.save();
    ctx.rotate(-angle);
    const glowGrad = ctx.createRadialGradient(0, 0, PLAYER_RADIUS * 0.5, 0, 0, PLAYER_RADIUS * 2.5);
    glowGrad.addColorStop(0, color + '40');
    glowGrad.addColorStop(0.5, color + '15');
    glowGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(-PLAYER_RADIUS * 3, -PLAYER_RADIUS * 3, PLAYER_RADIUS * 6, PLAYER_RADIUS * 6);
    ctx.restore();
  }

  // ---- Backpack (on the back/left side) ----
  ctx.beginPath();
  const bpW = bw * 0.3;
  const bpH = bh * 0.45;
  const bpX = -bw * 0.58;
  const bpY = -bh * 0.05;
  ctx.moveTo(bpX, bpY);
  ctx.quadraticCurveTo(bpX - bpW, bpY, bpX - bpW, bpY + bpH * 0.3);
  ctx.quadraticCurveTo(bpX - bpW, bpY + bpH, bpX, bpY + bpH);
  ctx.closePath();
  ctx.fillStyle = color + 'aa';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // ---- Body bean shape ----
  ctx.beginPath();
  // Right side (front)
  ctx.moveTo(bw * 0.25, -bh * 0.48);
  ctx.quadraticCurveTo(bw * 0.55, -bh * 0.48, bw * 0.55, -bh * 0.15);
  ctx.quadraticCurveTo(bw * 0.55, bh * 0.25, bw * 0.4, bh * 0.45);
  // Leg gap
  ctx.lineTo(bw * 0.12, bh * 0.45);
  ctx.lineTo(bw * 0.12, bh * 0.48);
  ctx.quadraticCurveTo(bw * 0.12, bh * 0.52, bw * 0.08, bh * 0.52);
  ctx.lineTo(-bw * 0.08, bh * 0.52);
  ctx.quadraticCurveTo(-bw * 0.12, bh * 0.52, -bw * 0.12, bh * 0.48);
  ctx.lineTo(-bw * 0.12, bh * 0.45);
  // Left leg
  ctx.lineTo(-bw * 0.4, bh * 0.45);
  ctx.quadraticCurveTo(-bw * 0.55, bh * 0.25, -bw * 0.55, -bh * 0.15);
  ctx.quadraticCurveTo(-bw * 0.55, -bh * 0.48, -bw * 0.25, -bh * 0.48);
  ctx.closePath();

  // Body gradient fill
  const bodyGrad = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
  bodyGrad.addColorStop(0, color + 'cc');
  bodyGrad.addColorStop(0.4, color);
  bodyGrad.addColorStop(1, color + 'dd');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Body outline
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // ---- Body highlight ----
  ctx.beginPath();
  ctx.ellipse(bw * 0.05, -bh * 0.1, bw * 0.2, bh * 0.25, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();

  // ---- Visor/Helmet ----
  const vx = bw * 0.12;
  const vy = -bh * 0.22;
  const vw = bw * 0.42;
  const vh = bh * 0.28;

  ctx.beginPath();
  const vr = vh * 0.4;
  ctx.moveTo(vx, vy - vh / 2 + vr);
  ctx.quadraticCurveTo(vx, vy - vh / 2, vx + vr, vy - vh / 2);
  ctx.lineTo(vx + vw - vr, vy - vh / 2);
  ctx.quadraticCurveTo(vx + vw, vy - vh / 2, vx + vw, vy - vh / 2 + vr);
  ctx.lineTo(vx + vw, vy + vh / 2 - vr);
  ctx.quadraticCurveTo(vx + vw, vy + vh / 2, vx + vw - vr, vy + vh / 2);
  ctx.lineTo(vx + vr, vy + vh / 2);
  ctx.quadraticCurveTo(vx, vy + vh / 2, vx, vy + vh / 2 - vr);
  ctx.closePath();

  // Visor gradient
  const visorGrad = ctx.createLinearGradient(vx, vy - vh / 2, vx, vy + vh / 2);
  visorGrad.addColorStop(0, 'rgba(180, 230, 255, 0.85)');
  visorGrad.addColorStop(0.4, 'rgba(120, 200, 255, 0.7)');
  visorGrad.addColorStop(1, 'rgba(60, 140, 200, 0.6)');
  ctx.fillStyle = visorGrad;
  ctx.fill();

  // Visor border
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Visor reflection
  ctx.beginPath();
  ctx.ellipse(vx + vw * 0.3, vy - vh * 0.15, vw * 0.15, vh * 0.12, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fill();

  // ---- Local player pulsing border (un-rotate) ----
  ctx.restore();
  if (isLocal) {
    ctx.save();
    ctx.translate(x, y);
    const pulseAlpha = 0.25 + Math.sin(time * 3) * 0.12;
    ctx.beginPath();
    ctx.ellipse(0, 0, PLAYER_RADIUS * 1.8, PLAYER_RADIUS * 1.6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${pulseAlpha})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -time * 30;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ---- Name label ----
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = isLocal ? 'rgba(255,255,255,0.95)' : 'rgba(200,220,255,0.75)';
  ctx.font = `${isLocal ? 'bold ' : ''}11px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(name.split('.').pop()?.trim() || name, 0, -PLAYER_RADIUS * 2.2 + bob);

  // Name background
  const nameWidth = ctx.measureText(name.split('.').pop()?.trim() || name).width;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-nameWidth / 2 - 3, -PLAYER_RADIUS * 2.2 + bob - 9, nameWidth + 6, 12);
  ctx.fillStyle = isLocal ? 'rgba(255,255,255,0.95)' : 'rgba(200,220,255,0.75)';
  ctx.fillText(name.split('.').pop()?.trim() || name, 0, -PLAYER_RADIUS * 2.2 + bob);
  ctx.restore();

  // ---- Thrall indicator ----
  if (showThrall) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THRALL', 0, PLAYER_RADIUS * 2.0 + bob);
    ctx.restore();
  }
}

// ---- Enhanced Object rendering helper ----
function drawRoomObject(ctx: CanvasRenderingContext2D, obj: Room['objects'][0], camX: number, camY: number, time: number) {
  const ox = obj.position.x - camX;
  const oy = obj.position.y - camY;

  ctx.save();

  // ---- Drop shadow for all objects (gradient approach, no filter) ----
  ctx.save();
  const shadowGrad = ctx.createRadialGradient(
    ox + obj.width / 2, oy + obj.height / 2 + 2, 0,
    ox + obj.width / 2, oy + obj.height / 2 + 2, Math.max(obj.width, obj.height)
  );
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0.15)');
  shadowGrad.addColorStop(0.7, 'rgba(0,0,0,0.05)');
  shadowGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(ox - 5, oy - 2, obj.width + 10, obj.height + 10);
  ctx.restore();

  // Base shape
  ctx.fillStyle = obj.color;
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;

  switch (obj.type) {
    case 'desk':
    case 'table': {
      // 3D desk effect
      ctx.fillStyle = obj.color;
      ctx.fillRect(ox, oy, obj.width, obj.height);
      // Top surface highlight
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(ox + 2, oy + 2, obj.width - 4, 6);
      // Front face (3D depth)
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(ox, oy + obj.height - 4, obj.width, 4);
      // Edge highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Bolts in corners
      ctx.fillStyle = 'rgba(200,200,200,0.3)';
      for (const bx of [4, obj.width - 6]) {
        for (const by of [4, obj.height - 6]) {
          ctx.beginPath();
          ctx.arc(ox + bx, oy + by, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'monitor': {
      // Monitor frame
      ctx.fillStyle = '#1a1a2e';
      const frameP = 4;
      ctx.fillRect(ox - frameP, oy - frameP, obj.width + frameP * 2, obj.height + frameP * 2);
      ctx.fillRect(ox, oy, obj.width, obj.height);
      // Screen glow
      const screenGlow = 0.2 + Math.sin(time * 2 + ox * 0.1) * 0.1;
      ctx.fillStyle = '#0a3a2a';
      ctx.fillRect(ox + 3, oy + 3, obj.width - 6, obj.height - 6);
      ctx.fillStyle = `rgba(0, 255, 150, ${screenGlow})`;
      ctx.fillRect(ox + 3, oy + 3, obj.width - 6, obj.height - 6);
      // Scan lines
      ctx.save();
      ctx.globalAlpha = 0.08;
      for (let sy = oy + 3; sy < oy + obj.height - 3; sy += 3) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(ox + 3, sy, obj.width - 6, 1);
      }
      ctx.restore();
      // Screen reflection
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(ox + 4, oy + 4, (obj.width - 8) * 0.6, (obj.height - 8) * 0.3);
      break;
    }

    case 'terminal': {
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Terminal screen
      ctx.fillStyle = '#0a2a1a';
      ctx.fillRect(ox + 5, oy + 5, obj.width - 10, obj.height * 0.5);
      const termGlow = 0.25 + Math.sin(time * 3 + oy * 0.05) * 0.12;
      ctx.fillStyle = `rgba(0, 200, 100, ${termGlow})`;
      ctx.fillRect(ox + 5, oy + 5, obj.width - 10, obj.height * 0.5);
      // Scan lines
      ctx.save();
      ctx.globalAlpha = 0.06;
      for (let sy = oy + 5; sy < oy + obj.height * 0.5; sy += 2) {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(ox + 5, sy, obj.width - 10, 1);
      }
      ctx.restore();
      // Keyboard
      ctx.fillStyle = 'rgba(80,80,100,0.4)';
      ctx.fillRect(ox + 5, oy + obj.height * 0.55, obj.width - 10, obj.height * 0.3);
      // Blinking cursor
      ctx.fillStyle = `rgba(0,255,100,${0.5 + Math.sin(time * 5) * 0.5})`;
      ctx.fillRect(ox + 10, oy + 10, 2, 6);
      break;
    }

    case 'tank': {
      // Glass tank with rounded corners
      const tkR = 4;
      ctx.beginPath();
      ctx.moveTo(ox + tkR, oy);
      ctx.lineTo(ox + obj.width - tkR, oy);
      ctx.quadraticCurveTo(ox + obj.width, oy, ox + obj.width, oy + tkR);
      ctx.lineTo(ox + obj.width, oy + obj.height - tkR);
      ctx.quadraticCurveTo(ox + obj.width, oy + obj.height, ox + obj.width - tkR, oy + obj.height);
      ctx.lineTo(ox + tkR, oy + obj.height);
      ctx.quadraticCurveTo(ox, oy + obj.height, ox, oy + obj.height - tkR);
      ctx.lineTo(ox, oy + tkR);
      ctx.quadraticCurveTo(ox, oy, ox + tkR, oy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 60, 120, 0.6)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(100, 180, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Water level animation
      const waterLevel = 0.7 + Math.sin(time * 1.2 + ox * 0.01) * 0.05;
      const waterY = oy + obj.height * (1 - waterLevel);
      ctx.save();
      ctx.beginPath();
      // Wavy water surface
      ctx.moveTo(ox + 3, waterY);
      for (let wx = ox + 3; wx <= ox + obj.width - 3; wx += 4) {
        ctx.lineTo(wx, waterY + Math.sin(time * 3 + wx * 0.15) * 2);
      }
      ctx.lineTo(ox + obj.width - 3, oy + obj.height - 3);
      ctx.lineTo(ox + 3, oy + obj.height - 3);
      ctx.closePath();
      ctx.fillStyle = `rgba(0, 140, 255, ${0.15 + Math.sin(time * 1.5 + ox) * 0.05})`;
      ctx.fill();
      ctx.restore();

      // Bubbles in tank
      for (let i = 0; i < 5; i++) {
        const bx = ox + 8 + (i * obj.width / 5);
        const by = oy + obj.height - 8 - ((time * 18 + i * 20) % (obj.height * waterLevel));
        ctx.beginPath();
        ctx.arc(bx, by, 1.5 + Math.sin(i) * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(150, 220, 255, 0.4)';
        ctx.fill();
        // Bubble highlight
        ctx.beginPath();
        ctx.arc(bx - 0.5, by - 0.5, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 240, 255, 0.5)';
        ctx.fill();
      }
      // Glass reflection
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(ox + 3, oy + 3, 4, obj.height - 6);
      break;
    }

    case 'machine': {
      // Machine body
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // 3D top edge
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(ox + 2, oy + 2, obj.width - 4, 3);
      // 3D bottom shadow
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(ox, oy + obj.height - 3, obj.width, 3);
      // Warning label
      ctx.fillStyle = 'rgba(255, 200, 0, 0.3)';
      const labelW = Math.min(16, obj.width * 0.3);
      ctx.fillRect(ox + 4, oy + 4, labelW, labelW);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.font = '5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', ox + 4 + labelW / 2, oy + 4 + labelW - 1);
      // Status lights
      const lightColor1 = `rgba(255, 100, 50, ${0.4 + Math.sin(time * 4) * 0.3})`;
      ctx.beginPath();
      ctx.arc(ox + obj.width - 8, oy + 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = lightColor1;
      ctx.fill();
      // Status light glow
      ctx.beginPath();
      ctx.arc(ox + obj.width - 8, oy + 8, 6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 100, 50, ${0.1 + Math.sin(time * 4) * 0.08})`;
      ctx.fill();
      // Vent slits
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      for (let vi = 0; vi < 3; vi++) {
        ctx.fillRect(ox + 6 + vi * 8, oy + obj.height - 12, 6, 2);
      }
      // Bolts
      ctx.fillStyle = 'rgba(180,180,180,0.3)';
      ctx.beginPath();
      ctx.arc(ox + 5, oy + obj.height - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ox + obj.width - 5, oy + obj.height - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bed': {
      ctx.fillRect(ox, oy, obj.width, obj.height);
      // Bed frame
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(ox, oy + obj.height - 3, obj.width, 3);
      // Pillow
      ctx.fillStyle = '#d1d5db';
      const pillowR = 3;
      ctx.beginPath();
      ctx.moveTo(ox + 4 + pillowR, oy + 3);
      ctx.lineTo(ox + obj.width - 4 - pillowR, oy + 3);
      ctx.quadraticCurveTo(ox + obj.width - 4, oy + 3, ox + obj.width - 4, oy + 3 + pillowR);
      ctx.lineTo(ox + obj.width - 4, oy + 12 - pillowR);
      ctx.quadraticCurveTo(ox + obj.width - 4, oy + 12, ox + obj.width - 4 - pillowR, oy + 12);
      ctx.lineTo(ox + 4 + pillowR, oy + 12);
      ctx.quadraticCurveTo(ox + 4, oy + 12, ox + 4, oy + 12 - pillowR);
      ctx.lineTo(ox + 4, oy + 3 + pillowR);
      ctx.quadraticCurveTo(ox + 4, oy + 3, ox + 4 + pillowR, oy + 3);
      ctx.fill();
      // Blanket with fold
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(ox + 2, oy + 14, obj.width - 4, obj.height - 16);
      // Blanket fold line
      ctx.strokeStyle = 'rgba(100,160,220,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox + 2, oy + 20);
      ctx.lineTo(ox + obj.width - 2, oy + 20);
      ctx.stroke();
      break;
    }

    case 'crate': {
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
      // Edge reinforcement
      ctx.strokeStyle = 'rgba(255,200,100,0.1)';
      ctx.strokeRect(ox + 3, oy + 3, obj.width - 6, obj.height - 6);
      // Corner bolts
      ctx.fillStyle = 'rgba(200,180,120,0.3)';
      for (const bx of [5, obj.width - 6]) {
        for (const by of [5, obj.height - 6]) {
          ctx.beginPath();
          ctx.arc(ox + bx, oy + by, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'locker': {
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // 3D side
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(ox + obj.width - 3, oy, 3, obj.height);
      // Handle
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(ox + obj.width - 8, oy + obj.height * 0.4, 3, 8);
      // Vents
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      for (let vi = 0; vi < 4; vi++) {
        ctx.fillRect(ox + 6, oy + 8 + vi * 12, obj.width - 18, 2);
      }
      break;
    }

    case 'chair': {
      ctx.beginPath();
      ctx.arc(ox + obj.width / 2, oy + obj.height / 2, obj.width / 2, 0, Math.PI * 2);
      ctx.fillStyle = obj.color;
      ctx.fill();
      // Chair cushion highlight
      ctx.beginPath();
      ctx.arc(ox + obj.width / 2 - 2, oy + obj.height / 2 - 2, obj.width / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
    }

    case 'valve': {
      // Valve body
      ctx.beginPath();
      ctx.arc(ox + obj.width / 2, oy + obj.height / 2, obj.width / 2, 0, Math.PI * 2);
      ctx.fillStyle = obj.color;
      ctx.fill();
      // Metallic gradient overlay
      const valveGrad = ctx.createRadialGradient(
        ox + obj.width / 2 - 3, oy + obj.height / 2 - 3, 0,
        ox + obj.width / 2, oy + obj.height / 2, obj.width / 2
      );
      valveGrad.addColorStop(0, 'rgba(255,255,255,0.15)');
      valveGrad.addColorStop(1, 'rgba(0,0,0,0.1)');
      ctx.fillStyle = valveGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Wheel handle (rotating)
      const wheelAngle = time * 0.5;
      ctx.save();
      ctx.translate(ox + obj.width / 2, oy + obj.height / 2);
      ctx.rotate(wheelAngle);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-obj.width / 2 + 2, 0);
      ctx.lineTo(obj.width / 2 - 2, 0);
      ctx.moveTo(0, -obj.height / 2 + 2);
      ctx.lineTo(0, obj.height / 2 - 2);
      ctx.stroke();
      // Center hub
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200,200,200,0.4)';
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'panel': {
      ctx.fillRect(ox, oy, obj.width, obj.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeRect(ox, oy, obj.width, obj.height);
      // Blinking lights with glow
      for (let i = 0; i < 3; i++) {
        const lx = ox + 8 + i * 12;
        const ly = oy + obj.height / 2;
        const lightColor = i === 0
          ? `rgba(0, 255, 100, ${0.5 + Math.sin(time * 3) * 0.3})`
          : i === 1
            ? `rgba(255, 200, 0, ${0.3 + Math.sin(time * 2 + 1) * 0.2})`
            : 'rgba(100,100,100,0.3)';
        // Light glow
        if (i < 2) {
          ctx.beginPath();
          ctx.arc(lx, ly, 6, 0, Math.PI * 2);
          ctx.fillStyle = lightColor.replace(/[\d.]+\)$/, '0.15)');
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(lx, ly, 3, 0, Math.PI * 2);
        ctx.fillStyle = lightColor;
        ctx.fill();
      }
      break;
    }

    case 'pipe': {
      // Pipe body with 3D effect
      const pipeH = obj.height;
      ctx.fillStyle = obj.color;
      ctx.fillRect(ox, oy, obj.width, pipeH);
      // Top highlight
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(ox, oy, obj.width, pipeH * 0.3);
      // Bottom shadow
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(ox, oy + pipeH * 0.7, obj.width, pipeH * 0.3);
      // Pipe joints with valve wheels
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      for (let px = 0; px < obj.width; px += 40) {
        ctx.fillRect(ox + px, oy - 3, 8, pipeH + 6);
        // Valve wheel at each joint
        if (px > 0) {
          const wx = ox + px + 4;
          const wy = oy + pipeH / 2;
          ctx.beginPath();
          ctx.arc(wx, wy - pipeH, 4, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(180,60,60,0.4)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      break;
    }

    default:
      ctx.fillRect(ox, oy, obj.width, obj.height);
      break;
  }

  // Interactive glow (enhanced)
  if (obj.interactive) {
    const glowAlpha = 0.2 + Math.sin(time * 2) * 0.1;
    ctx.strokeStyle = `rgba(0, 200, 255, ${glowAlpha})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox - 3, oy - 3, obj.width + 6, obj.height + 6);
    // Glow aura
    ctx.save();
    ctx.globalAlpha = glowAlpha * 0.3;
    ctx.shadowColor = 'rgba(0, 200, 255, 0.5)';
    ctx.shadowBlur = 8;
    ctx.strokeRect(ox - 3, oy - 3, obj.width + 6, obj.height + 6);
    ctx.restore();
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
  const dprRef = useRef(1);
  const bubblesRef = useRef<BubbleParticle[]>([]);
  const debrisRef = useRef<DebrisParticle[]>([]);
  const planktonRef = useRef<PlanktonParticle[]>([]);
  // Store selectors - minimal to avoid re-renders
  const localPlayerId = useGameStore(s => s.localPlayerId);
  const screen = useGameStore(s => s.screen);
  const activeSabotage = useGameStore(s => s.activeSabotage);
  const miniGameActive = useGameStore(s => s.miniGame.isActive);

  // ---- Initialize particles (doubled) ----
  useEffect(() => {
    bubblesRef.current = Array.from({ length: 50 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      r: 1 + Math.random() * 4,
      speed: 6 + Math.random() * 18,
      drift: (Math.random() - 0.5) * 8,
      opacity: 0.12 + Math.random() * 0.35,
      life: Math.random() * 10,
      maxLife: 5 + Math.random() * 10,
    }));
    debrisRef.current = Array.from({ length: 30 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      size: 0.8 + Math.random() * 2.5,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.6,
      driftX: (Math.random() - 0.5) * 4,
      driftY: (Math.random() - 0.5) * 3,
      opacity: 0.08 + Math.random() * 0.2,
      life: Math.random() * 15,
      maxLife: 10 + Math.random() * 15,
    }));
    planktonRef.current = Array.from({ length: 30 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      r: 0.8 + Math.random() * 2,
      speed: 2 + Math.random() * 6,
      pulseOffset: Math.random() * Math.PI * 2,
      color: Math.random() > 0.5 ? 'rgba(0, 255, 180,' : 'rgba(100, 200, 255,',
      opacity: 0.15 + Math.random() * 0.4,
      life: Math.random() * 12,
      maxLife: 8 + Math.random() * 12,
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
    const dpr = dprRef.current;
    const W = ctx.canvas.width / dpr;
    const H = ctx.canvas.height / dpr;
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
    ctx.scale(dpr, dpr);
    ctx.translate(shakeX, shakeY);

    // ---- Deep ocean background ----
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.8);
    bgGrad.addColorStop(0, '#040c20');
    bgGrad.addColorStop(0.5, '#030918');
    bgGrad.addColorStop(1, '#010510');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // ---- Volumetric light rays from above ----
    ctx.save();
    ctx.globalAlpha = 0.015;
    for (let i = 0; i < 5; i++) {
      const rayX = (i * 500 + Math.sin(time * 0.15 + i * 1.2) * 200) - camX * 0.2;
      const rayW = 80 + Math.sin(time * 0.3 + i) * 30;
      const rayGrad = ctx.createLinearGradient(rayX, 0, rayX, H);
      rayGrad.addColorStop(0, 'rgba(80, 180, 255, 0.6)');
      rayGrad.addColorStop(0.3, 'rgba(60, 140, 220, 0.3)');
      rayGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rayX - rayW / 2, 0);
      ctx.lineTo(rayX + rayW / 2, 0);
      ctx.lineTo(rayX + rayW * 1.5, H);
      ctx.lineTo(rayX - rayW, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // ---- Enhanced Caustic light patterns ----
    ctx.save();
    ctx.globalAlpha = 0.03;
    for (let i = 0; i < 12; i++) {
      const cx = (i * 280 + Math.sin(time * 0.3 + i * 1.5) * 150) - camX * 0.3;
      const cy = (100 + Math.cos(time * 0.2 + i * 2) * 100) - camY * 0.3;
      const radius = 180 + Math.sin(time * 0.5 + i) * 40;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, 'rgba(80, 200, 255, 0.5)');
      grad.addColorStop(0.3, 'rgba(60, 160, 220, 0.3)');
      grad.addColorStop(0.6, 'rgba(40, 120, 200, 0.15)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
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

      // ---- Floor with tile grid ----
      ctx.fillStyle = room.floorColor;
      ctx.fillRect(rx, ry, rw, rh);

      // Subtle floor grid tiles
      if (isVisible) {
        ctx.save();
        ctx.globalAlpha = 0.04;
        ctx.strokeStyle = 'rgba(100, 160, 220, 0.3)';
        ctx.lineWidth = 0.5;
        const tileSize = 32;
        for (let tx = 0; tx < rw; tx += tileSize) {
          ctx.beginPath();
          ctx.moveTo(rx + tx, ry);
          ctx.lineTo(rx + tx, ry + rh);
          ctx.stroke();
        }
        for (let ty = 0; ty < rh; ty += tileSize) {
          ctx.beginPath();
          ctx.moveTo(rx, ry + ty);
          ctx.lineTo(rx + rw, ry + ty);
          ctx.stroke();
        }
        ctx.restore();
      }

      // ---- Floor caustics (enhanced, only for visible rooms) ----
      if (isVisible) {
        ctx.save();
        ctx.globalAlpha = 0.04;
        for (let cx = 0; cx < rw; cx += 50) {
          for (let cy = 0; cy < rh; cy += 50) {
            const offsetX = Math.sin(time * 0.8 + cx * 0.05 + cy * 0.03) * 12;
            const offsetY = Math.cos(time * 0.6 + cx * 0.03 + cy * 0.05) * 12;
            const causticR = 18 + Math.sin(time + cx * 0.1) * 6;
            const causticGrad = ctx.createRadialGradient(
              rx + cx + offsetX + 25, ry + cy + offsetY + 25, 0,
              rx + cx + offsetX + 25, ry + cy + offsetY + 25, causticR
            );
            causticGrad.addColorStop(0, 'rgba(80, 220, 255, 0.5)');
            causticGrad.addColorStop(0.4, 'rgba(60, 180, 240, 0.2)');
            causticGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = causticGrad;
            ctx.fillRect(rx + cx + offsetX, ry + cy + offsetY, causticR * 2, causticR * 2);
          }
        }
        ctx.restore();
      }

      // ---- Walls with 3D depth ----
      // Outer wall highlight (3D top/left edge)
      ctx.strokeStyle = 'rgba(180, 200, 220, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, ry + rh);
      ctx.lineTo(rx, ry);
      ctx.lineTo(rx + rw, ry);
      ctx.stroke();

      // Inner shadow on floor (3D depth illusion)
      const wallShadow = ctx.createLinearGradient(rx, ry, rx, ry + 12);
      wallShadow.addColorStop(0, 'rgba(0,0,0,0.15)');
      wallShadow.addColorStop(1, 'transparent');
      ctx.fillStyle = wallShadow;
      ctx.fillRect(rx, ry, rw, 12);

      const wallShadowL = ctx.createLinearGradient(rx, ry, rx + 12, ry);
      wallShadowL.addColorStop(0, 'rgba(0,0,0,0.1)');
      wallShadowL.addColorStop(1, 'transparent');
      ctx.fillStyle = wallShadowL;
      ctx.fillRect(rx, ry, 12, rh);

      // Main wall stroke
      ctx.strokeStyle = room.wallColor;
      ctx.lineWidth = 6;
      ctx.strokeRect(rx, ry, rw, rh);

      // ---- Ambient lighting per room ----
      if (isVisible) {
        const ambientGrad = ctx.createRadialGradient(
          rx + rw / 2, ry + rh / 2, 0,
          rx + rw / 2, ry + rh / 2, Math.max(rw, rh) * 0.7
        );
        ambientGrad.addColorStop(0, room.accentColor + '08');
        ambientGrad.addColorStop(0.5, room.accentColor + '04');
        ambientGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = ambientGrad;
        ctx.fillRect(rx, ry, rw, rh);
      }

      // Accent strip along bottom wall
      ctx.fillStyle = room.accentColor;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(rx, ry + rh - 4, rw, 4);
      // Accent glow
      const accentGlow = ctx.createLinearGradient(rx, ry + rh - 12, rx, ry + rh);
      accentGlow.addColorStop(0, 'transparent');
      accentGlow.addColorStop(1, room.accentColor + '15');
      ctx.fillStyle = accentGlow;
      ctx.fillRect(rx, ry + rh - 12, rw, 12);
      ctx.globalAlpha = 1;

      // Room name label with background
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      const nameWidth = ctx.measureText(room.name).width;
      ctx.fillRect(rx + rw / 2 - nameWidth / 2 - 4, ry + 6, nameWidth + 8, 14);
      ctx.fillStyle = isVisible ? 'rgba(200, 230, 255, 0.6)' : 'rgba(100, 120, 140, 0.3)';
      ctx.fillText(room.name, rx + rw / 2, ry + 18);

      // Dark room overlay with steam/fog
      if (room.isDark && isVisible) {
        ctx.fillStyle = 'rgba(0, 0, 10, 0.3)';
        ctx.fillRect(rx, ry, rw, rh);
        // Steam/fog particles in dark rooms
        ctx.save();
        ctx.globalAlpha = 0.06;
        for (let fi = 0; fi < 4; fi++) {
          const fogX = rx + rw * 0.2 + fi * rw * 0.2 + Math.sin(time * 0.3 + fi * 2) * 30;
          const fogY = ry + rh * 0.3 + Math.cos(time * 0.2 + fi * 1.5) * 20;
          const fogR = 40 + Math.sin(time * 0.5 + fi) * 10;
          const fogGrad = ctx.createRadialGradient(fogX, fogY, 0, fogX, fogY, fogR);
          fogGrad.addColorStop(0, 'rgba(150, 160, 180, 0.3)');
          fogGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = fogGrad;
          ctx.fillRect(fogX - fogR, fogY - fogR, fogR * 2, fogR * 2);
        }
        ctx.restore();
      }

      // ---- Draw objects (only if visible) ----
      if (isVisible) {
        room.objects.forEach(obj => {
          drawRoomObject(ctx, obj, camX, camY, time);
        });

        // ---- Floor reflection effect for objects ----
        ctx.save();
        ctx.globalAlpha = 0.03;
        ctx.scale(1, -0.3);
        room.objects.forEach(obj => {
          const ox = obj.position.x - camX;
          const oy = -(obj.position.y - camY) * 3.3 - obj.height * 3;
          ctx.fillStyle = obj.color;
          ctx.fillRect(ox, oy, obj.width, obj.height);
        });
        ctx.restore();

        // Task markers
        room.taskPositions.forEach((taskPos) => {
          const tx = taskPos.x - camX;
          const ty = taskPos.y - camY;

          // Check if this is a task for the local player
          const isLocalTask = localPlayer.tasks.some(t =>
            t.position.x === taskPos.x && t.position.y === taskPos.y && !t.completed
          );

          if (isLocalTask) {
            // Enhanced glowing task indicator
            ctx.save();
            ctx.globalAlpha = 0.25 + Math.sin(time * 3) * 0.12;
            const glowGrad = ctx.createRadialGradient(tx, ty, 0, tx, ty, 30);
            glowGrad.addColorStop(0, 'rgba(0, 255, 200, 0.7)');
            glowGrad.addColorStop(0.3, 'rgba(0, 200, 150, 0.3)');
            glowGrad.addColorStop(0.7, 'rgba(0, 150, 120, 0.1)');
            glowGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = glowGrad;
            ctx.fillRect(tx - 30, ty - 30, 60, 60);
            ctx.restore();

            // Task diamond icon with inner glow
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(Math.PI / 4 + Math.sin(time * 2) * 0.1);
            ctx.fillStyle = 'rgba(0, 255, 200, 0.7)';
            ctx.fillRect(-6, -6, 12, 12);
            ctx.strokeStyle = 'rgba(0, 255, 200, 0.9)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-6, -6, 12, 12);
            // Inner highlight
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.fillRect(-3, -3, 6, 6);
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

        // ---- Vent shaft indicator (enhanced) ----
        if (room.ventShaft) {
          const vx = room.ventShaft.x - camX;
          const vy = room.ventShaft.y - camY;

          // Dark circle with gradient
          const ventGrad = ctx.createRadialGradient(vx, vy, 0, vx, vy, 18);
          ventGrad.addColorStop(0, 'rgba(10, 5, 5, 0.9)');
          ventGrad.addColorStop(0.7, 'rgba(20, 10, 10, 0.8)');
          ventGrad.addColorStop(1, 'rgba(40, 25, 15, 0.5)');
          ctx.beginPath();
          ctx.arc(vx, vy, 18, 0, Math.PI * 2);
          ctx.fillStyle = ventGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(80, 60, 40, 0.6)';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Grate pattern (enhanced)
          ctx.strokeStyle = 'rgba(60, 50, 40, 0.5)';
          ctx.lineWidth = 1;
          for (let i = -12; i <= 12; i += 5) {
            ctx.beginPath();
            ctx.moveTo(vx + i, vy - 14);
            ctx.lineTo(vx + i, vy + 14);
            ctx.stroke();
          }
          for (let i = -12; i <= 12; i += 10) {
            ctx.beginPath();
            ctx.moveTo(vx - 14, vy + i);
            ctx.lineTo(vx + 14, vy + i);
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
              ctx.fillText('\u25BC', vx, vy - 22);
              ctx.restore();
            }
          }
        }

        // ---- Emergency button (3D enhanced) ----
        if (room.hasEmergencyButton) {
          const bx = rx + rw / 2;
          const by = ry + rh / 2 + 40;

          // Button base (3D cylinder)
          ctx.beginPath();
          ctx.ellipse(bx, by + 4, 14, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#4a0e0e';
          ctx.fill();

          // Button pillar
          ctx.fillStyle = '#5c1515';
          ctx.fillRect(bx - 14, by - 8, 28, 12);

          // Button top
          ctx.beginPath();
          ctx.ellipse(bx, by - 8, 14, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#7f1d1d';
          ctx.fill();

          // Button cap (the red part)
          ctx.beginPath();
          ctx.ellipse(bx, by - 10, 10, 4.5, 0, 0, Math.PI * 2);
          const btnGrad = ctx.createRadialGradient(bx - 2, by - 11, 0, bx, by - 10, 10);
          btnGrad.addColorStop(0, '#ff4444');
          btnGrad.addColorStop(0.5, '#ef4444');
          btnGrad.addColorStop(1, '#991b1b');
          ctx.fillStyle = btnGrad;
          ctx.fill();

          // Pulsing glow
          ctx.save();
          const glowPulse = 0.35 + Math.sin(time * 3) * 0.15;
          ctx.globalAlpha = glowPulse;
          const btnGlow = ctx.createRadialGradient(bx, by - 10, 0, bx, by - 10, 30);
          btnGlow.addColorStop(0, 'rgba(239, 68, 68, 0.6)');
          btnGlow.addColorStop(0.5, 'rgba(239, 68, 68, 0.2)');
          btnGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = btnGlow;
          ctx.fillRect(bx - 30, by - 40, 60, 60);
          ctx.restore();

          // Button text
          ctx.fillStyle = '#fca5a5';
          ctx.font = 'bold 6px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('ALERT', bx, by - 8);
        }
      }

      // Fog of war overlay for non-visible rooms
      if (!isVisible) {
        ctx.fillStyle = 'rgba(0, 2, 10, 0.88)';
        ctx.fillRect(rx, ry, rw, rh);

        // Unknown room indicator
        ctx.fillStyle = 'rgba(40, 60, 80, 0.3)';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('???', rx + rw / 2, ry + rh / 2);
      }

      // Connection doors (enhanced)
      room.connections.forEach(conn => {
        const dx = conn.fromPosition.x - camX;
        const dy = conn.fromPosition.y - camY;

        if (conn.type === 'door') {
          // Door frame
          ctx.fillStyle = 'rgba(200, 180, 100, 0.2)';
          ctx.fillRect(dx - 14, dy - 6, 28, 12);
          ctx.strokeStyle = 'rgba(200, 180, 100, 0.3)';
          ctx.lineWidth = 1;
          ctx.strokeRect(dx - 14, dy - 6, 28, 12);
          // Door light
          ctx.beginPath();
          ctx.arc(dx, dy - 8, 2, 0, Math.PI * 2);
          ctx.fillStyle = conn.locked ? 'rgba(239,68,68,0.6)' : 'rgba(0,255,100,0.4)';
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(80, 100, 120, 0.3)';
          ctx.fillRect(dx - 12, dy - 4, 24, 8);
        }

        if (conn.locked) {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.strokeRect(dx - 12, dy - 4, 24, 8);
        }
      });

      ctx.restore();
    });

    // ---- Draw dead bodies (enhanced) ----
    state.deadBodies.forEach(body => {
      const bodyRoom = STATION_ROOMS.find(r => r.id === body.room);
      if (!bodyRoom) return;

      // Only render if in visible room
      if (!visibleRooms.has(body.room)) return;

      const bx = body.position.x - camX;
      const by = body.position.y - camY;

      ctx.save();

      // ---- Blood pool effect ----
      ctx.save();
      ctx.globalAlpha = 0.4;
      const bloodR = 20 + Math.sin(time * 0.5) * 2;
      const bloodGrad = ctx.createRadialGradient(bx, by + 5, 0, bx, by + 5, bloodR);
      bloodGrad.addColorStop(0, 'rgba(80, 0, 0, 0.6)');
      bloodGrad.addColorStop(0.5, 'rgba(50, 0, 0, 0.3)');
      bloodGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = bloodGrad;
      ctx.beginPath();
      ctx.ellipse(bx, by + 5, bloodR, bloodR * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ---- Collapsed body outline (bean shape lying on side) ----
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.translate(bx, by);
      ctx.rotate(Math.PI / 6); // tilted

      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = body.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Half visor (cracked look)
      ctx.beginPath();
      ctx.ellipse(6, -3, 6, 4, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(100, 160, 200, 0.3)';
      ctx.fill();

      ctx.restore();

      // ---- X eyes ----
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      // Left eye X
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 6);
      ctx.lineTo(bx - 2, by - 2);
      ctx.moveTo(bx - 2, by - 6);
      ctx.lineTo(bx - 6, by - 2);
      ctx.stroke();
      // Right eye X
      ctx.beginPath();
      ctx.moveTo(bx + 2, by - 6);
      ctx.lineTo(bx + 6, by - 2);
      ctx.moveTo(bx + 6, by - 6);
      ctx.lineTo(bx + 2, by - 2);
      ctx.stroke();
      ctx.restore();

      // ---- Discovery glow (animated pulse) ----
      if (!body.discovered) {
        ctx.save();
        const discoAlpha = 0.25 + Math.sin(time * 2.5) * 0.15;
        ctx.globalAlpha = discoAlpha;
        const bodyGlow = ctx.createRadialGradient(bx, by, 0, bx, by, 40);
        bodyGlow.addColorStop(0, 'rgba(239, 68, 68, 0.5)');
        bodyGlow.addColorStop(0.5, 'rgba(239, 68, 68, 0.15)');
        bodyGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = bodyGlow;
        ctx.fillRect(bx - 40, by - 40, 80, 80);
        ctx.restore();
      }

      ctx.restore();
    });

    // ---- Draw players (enhanced bean shape) ----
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
      if (px < -60 || px > W + 60 || py < -60 || py > H + 60) return;

      const isLocal = player.id === state.localPlayerId;

      drawPlayerBean(
        ctx, px, py,
        player.colorHex,
        player.direction,
        player.isMoving,
        time,
        isLocal,
        player.name,
        isLocal && player.role === 'thrall',
      );
    });

    // ---- Enhanced Atmospheric particles ----
    // Bubbles
    bubblesRef.current.forEach(b => {
      b.life += dt;
      if (b.life > b.maxLife) {
        b.x = camX + Math.random() * W;
        b.y = camY + H + 10;
        b.life = 0;
        b.maxLife = 5 + Math.random() * 10;
      }

      b.y -= b.speed * dt;
      b.x += b.drift * dt + Math.sin(time * 2 + b.x * 0.01) * 0.4;

      const bx = b.x - camX;
      const by = b.y - camY;

      if (bx < -20 || bx > W + 20 || by < -20 || by > H + 20) return;

      const fadeAlpha = Math.min(1, (b.maxLife - b.life) / 2);
      ctx.save();
      ctx.globalAlpha = b.opacity * fadeAlpha;

      // Bubble body (refraction effect)
      const bubbleGrad = ctx.createRadialGradient(
        bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.1,
        bx, by, b.r
      );
      bubbleGrad.addColorStop(0, 'rgba(200, 240, 255, 0.15)');
      bubbleGrad.addColorStop(0.5, 'rgba(100, 180, 240, 0.08)');
      bubbleGrad.addColorStop(1, 'rgba(60, 130, 200, 0.03)');
      ctx.fillStyle = bubbleGrad;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Bubble edge
      ctx.strokeStyle = 'rgba(100, 180, 240, 0.4)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Refraction highlight (primary)
      ctx.beginPath();
      ctx.arc(bx - b.r * 0.3, by - b.r * 0.35, b.r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(230, 245, 255, 0.5)';
      ctx.fill();

      // Secondary highlight
      ctx.beginPath();
      ctx.arc(bx + b.r * 0.2, by + b.r * 0.2, b.r * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200, 230, 255, 0.25)';
      ctx.fill();

      ctx.restore();
    });

    // Debris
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

    // ---- Bioluminescent Plankton ----
    planktonRef.current.forEach(p => {
      p.life += dt;
      if (p.life > p.maxLife) {
        p.x = camX + Math.random() * W;
        p.y = camY + Math.random() * H;
        p.life = 0;
        p.maxLife = 8 + Math.random() * 12;
      }

      p.y -= p.speed * dt;
      p.x += Math.sin(time * 1.5 + p.pulseOffset) * 0.5;

      const px = p.x - camX;
      const py = p.y - camY;

      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) return;

      const pulse = 0.5 + Math.sin(time * 3 + p.pulseOffset) * 0.5;
      const fadeAlpha = Math.min(1, (p.maxLife - p.life) / 3) * Math.min(1, p.life / 1);

      ctx.save();
      ctx.globalAlpha = p.opacity * fadeAlpha * pulse;

      // Glow
      const planktonGlow = ctx.createRadialGradient(px, py, 0, px, py, p.r * 4);
      planktonGlow.addColorStop(0, p.color + '0.4)');
      planktonGlow.addColorStop(0.5, p.color + '0.15)');
      planktonGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = planktonGlow;
      ctx.fillRect(px - p.r * 4, py - p.r * 4, p.r * 8, p.r * 8);

      // Core
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + '0.8)';
      ctx.fill();

      ctx.restore();
    });

    // ---- Enhanced vignette with chromatic aberration ----
    // Main vignette
    const vignetteGrad = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.75);
    vignetteGrad.addColorStop(0, 'transparent');
    vignetteGrad.addColorStop(0.6, 'rgba(0, 5, 15, 0.2)');
    vignetteGrad.addColorStop(0.85, 'rgba(0, 3, 12, 0.5)');
    vignetteGrad.addColorStop(1, 'rgba(0, 2, 10, 0.8)');
    ctx.fillStyle = vignetteGrad;
    ctx.fillRect(0, 0, W, H);

    // Chromatic aberration (subtle color fringing at edges)
    ctx.save();
    ctx.globalAlpha = 0.03;
    ctx.globalCompositeOperation = 'screen';
    // Red channel shifted left
    ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
    ctx.fillRect(0, 0, W * 0.05, H);
    ctx.fillRect(W * 0.95, 0, W * 0.05, H);
    // Blue channel shifted right
    ctx.fillStyle = 'rgba(0, 0, 255, 0.5)';
    ctx.fillRect(0, 0, W * 0.05, H);
    ctx.fillRect(W * 0.95, 0, W * 0.05, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    // ---- Depth fog effect (rooms further from camera center are more faded) ----
    ctx.save();
    ctx.globalAlpha = 0.05;
    const fogGrad = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.6);
    fogGrad.addColorStop(0, 'transparent');
    fogGrad.addColorStop(1, 'rgba(0, 10, 30, 0.5)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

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

    ctx.restore(); // end shake transform & dpr scale
  }, []);

  // ---- Game loop ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Detect DPR
    dprRef.current = window.devicePixelRatio || 1;

    // Set initial camera to player position
    const initialState = useGameStore.getState();
    const localPlayer = initialState.players.find(p => p.id === initialState.localPlayerId);
    if (localPlayer) {
      cameraRef.current.x = localPlayer.position.x - window.innerWidth / 2;
      cameraRef.current.y = localPlayer.position.y - window.innerHeight / 2;
    }

    const gameLoop = (timestamp: number) => {
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05); // cap dt
      lastTimeRef.current = timestamp;
      timeRef.current += dt;

      // ---- High-DPI canvas resize ----
      const dpr = window.devicePixelRatio || 1;
      dprRef.current = dpr;
      const targetW = window.innerWidth * dpr;
      const targetH = window.innerHeight * dpr;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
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

  // Compute visible rooms for HUD (minimap etc.)
  const visibleRooms = localPlayer ? getVisibleRooms(localPlayer.currentRoom) : new Set<RoomId>();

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
              animation: 'pulse-border 2s ease-in-out infinite',
            }}
          >
            <div
              className="w-7 h-7 rounded-full border-2"
              style={{
                backgroundColor: playerColor,
                borderColor: playerRole === 'thrall' ? '#ef4444' : '#10b981',
                boxShadow: `0 0 8px ${playerColor}60`,
              }}
            />
            <div>
              <div className="text-xs font-bold text-white/90">{playerName}</div>
              <div className="text-[10px] font-mono uppercase tracking-wider"
                style={{ color: playerRole === 'thrall' ? '#fca5a5' : '#6ee7b7' }}>
                {playerRole === 'thrall' ? '\u2B25 Thrall' : '\u2B25 Researcher'}
              </div>
            </div>
          </div>

          {/* Kill cooldown (Thrall only) - enhanced */}
          {playerRole === 'thrall' && (
            <div className="px-3 py-1.5 rounded-lg backdrop-blur-sm border border-red-900/40 bg-red-950/60">
              <div className="text-[10px] font-mono text-red-300/70 uppercase">Kill Cooldown</div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-20 h-1.5 rounded-full bg-red-950 overflow-hidden" style={{ boxShadow: 'inset 0 0 4px rgba(0,0,0,0.5)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.max(0, (1 - killCooldown / killCooldownMax)) * 100}%`,
                      backgroundColor: killCooldown <= 0 ? '#22c55e' : '#ef4444',
                      boxShadow: killCooldown <= 0 ? '0 0 6px #22c55e80' : '0 0 6px #ef444480',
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

        {/* ---- Top-Right: Task Progress (enhanced) ---- */}
        <div className="absolute top-4 right-4 w-56">
          <div className="px-3 py-2 rounded-lg backdrop-blur-sm border border-cyan-900/40 bg-slate-950/70">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono text-cyan-300/70 uppercase">Protocol Progress</span>
              <span className="text-[10px] font-mono text-cyan-200/80">
                {completedTasks}/{totalTasks}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden" style={{ boxShadow: 'inset 0 0 6px rgba(0,0,0,0.5)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: totalTasks > 0 ? `${(completedTasks / totalTasks) * 100}%` : '0%',
                  background: 'linear-gradient(90deg, #06b6d4, #22d3ee)',
                  boxShadow: '0 0 8px rgba(6, 182, 212, 0.4)',
                }}
              />
            </div>

            {/* Task list */}
            <div className="mt-2 max-h-32 overflow-y-auto custom-scrollbar">
              {localTasks.map(task => (
                <div key={task.id} className="flex items-center gap-1.5 py-0.5">
                  <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-emerald-400' : 'bg-cyan-600'}`}
                    style={!task.completed ? { boxShadow: '0 0 4px rgba(6,182,212,0.5)' } : {}} />
                  <span className={`text-[9px] font-mono leading-tight ${task.completed ? 'text-slate-500 line-through' : 'text-cyan-200/60'}`}>
                    {task.description.length > 30 ? task.description.slice(0, 30) + '\u2026' : task.description}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---- Center: Sabotage Warning ---- */}
        {state.activeSabotage && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse">
            <div className="px-6 py-3 rounded-lg bg-red-950/90 border-2 border-red-500/60 text-center backdrop-blur-sm"
              style={{ boxShadow: '0 0 30px rgba(239, 68, 68, 0.3)' }}>
              <div className="text-red-400 font-black text-lg uppercase tracking-wider">
                {'\u26A0'} {state.activeSabotage.type === 'oxygen' ? 'OXYGEN DEPLETION' :
                    state.activeSabotage.type === 'reactor' ? 'REACTOR MELTDOWN' : 'COMMS DISRUPTION'}
              </div>
              <div className="text-red-300/70 text-sm font-mono mt-1">
                {Math.ceil(state.activeSabotage.timeRemaining)}s remaining
              </div>
            </div>
          </div>
        )}

        {/* ---- Bottom-Center: Action Buttons (context-sensitive, enhanced) ---- */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="flex gap-2 pointer-events-auto">
            {/* Interact with task */}
            {nearTask && playerState === 'alive' && (
              <button
                onClick={() => useGameStore.getState().interactTask(nearTask.id)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-gradient-to-b from-cyan-900/80 to-cyan-950/80 border-cyan-500/40 text-cyan-200 hover:from-cyan-800/80 hover:to-cyan-900/80 transition-all"
                style={{ boxShadow: '0 0 12px rgba(6,182,212,0.2)' }}
              >
                <span className="text-cyan-400 mr-1">[E]</span> Complete Task
              </button>
            )}

            {/* Report body */}
            {nearBody && playerState === 'alive' && (
              <button
                onClick={() => useGameStore.getState().reportBody(localPlayerId, nearBody.playerId)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-gradient-to-b from-amber-900/80 to-amber-950/80 border-amber-500/40 text-amber-200 hover:from-amber-800/80 hover:to-amber-900/80 transition-all"
                style={{ boxShadow: '0 0 12px rgba(245,158,11,0.2)' }}
              >
                <span className="text-amber-400 mr-1">[R]</span> Report Body
              </button>
            )}

            {/* Emergency tribunal */}
            {nearEmergencyButton && playerState === 'alive' && state.tribunalCallCooldown <= 0 && (
              <button
                onClick={() => useGameStore.getState().callTribunal(localPlayerId, 'emergency')}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-gradient-to-b from-red-900/80 to-red-950/80 border-red-500/40 text-red-200 hover:from-red-800/80 hover:to-red-900/80 transition-all"
                style={{ boxShadow: '0 0 12px rgba(239,68,68,0.2)' }}
              >
                <span className="text-red-400 mr-1">[Q]</span> Emergency Tribunal
              </button>
            )}

            {/* Kill (Thrall) */}
            {nearVictim && playerRole === 'thrall' && killCooldown <= 0 && (
              <button
                onClick={() => useGameStore.getState().killPlayer(localPlayerId, nearVictim.id)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-gradient-to-b from-red-800/80 to-red-950/80 border-red-600/50 text-red-100 hover:from-red-700/80 hover:to-red-800/80 transition-all animate-pulse"
                style={{ boxShadow: '0 0 16px rgba(239,68,68,0.3)' }}
              >
                <span className="text-red-300 mr-1">[Space]</span> Kill {nearVictim.name.split('.').pop()?.trim()}
              </button>
            )}

            {/* Use vent (Thrall) */}
            {nearVent && playerRole === 'thrall' && (
              <button
                onClick={() => useGameStore.getState().useVent(localPlayerId)}
                className="px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider backdrop-blur-sm border
                  bg-gradient-to-b from-purple-900/80 to-purple-950/80 border-purple-500/40 text-purple-200 hover:from-purple-800/80 hover:to-purple-900/80 transition-all"
                style={{ boxShadow: '0 0 12px rgba(168,85,247,0.2)' }}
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

        {/* ---- Bottom-Right: Enhanced Mini-map ---- */}
        <div className="absolute bottom-4 right-4">
          <div
            className="rounded-lg border border-cyan-800/50 bg-slate-950/85 backdrop-blur-sm overflow-hidden"
            style={{ width: minimapW + MINIMAP_PADDING * 2, height: minimapH + MINIMAP_PADDING * 2, boxShadow: '0 0 16px rgba(6,182,212,0.15)' }}
          >
            <svg
              width={minimapW + MINIMAP_PADDING * 2}
              height={minimapH + MINIMAP_PADDING * 2}
              className="absolute inset-0"
            >
              {/* Room rectangles with labels */}
              {STATION_ROOMS.map(room => {
                const visible = visibleRooms.has(room.id);
                const roomX = MINIMAP_PADDING + (room.position.x / WORLD_WIDTH) * minimapW;
                const roomY = MINIMAP_PADDING + (room.position.y / WORLD_HEIGHT) * minimapH;
                const roomW = (room.width / WORLD_WIDTH) * minimapW;
                const roomH = (room.height / WORLD_HEIGHT) * minimapH;
                return (
                  <g key={room.id}>
                    <rect
                      x={roomX}
                      y={roomY}
                      width={roomW}
                      height={roomH}
                      fill={visible ? room.accentColor + '50' : 'rgba(20,30,40,0.6)'}
                      stroke={visible ? room.accentColor + '90' : 'rgba(40,50,60,0.4)'}
                      strokeWidth={visible ? 1 : 0.5}
                    />
                    {/* Room label */}
                    {visible && roomW > 30 && roomH > 15 && (
                      <text
                        x={roomX + roomW / 2}
                        y={roomY + roomH / 2 + 2}
                        textAnchor="middle"
                        fill="rgba(200,230,255,0.3)"
                        fontSize="4"
                        fontFamily="monospace"
                      >
                        {room.name.split(' ')[0]}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Player dot with direction indicator */}
              {localPlayer && (
                <g>
                  <circle
                    cx={MINIMAP_PADDING + playerMapX}
                    cy={MINIMAP_PADDING + playerMapY}
                    r={3.5}
                    fill={playerColor}
                    stroke="white"
                    strokeWidth={1.2}
                  />
                  {/* Direction arrow on minimap */}
                  <line
                    x1={MINIMAP_PADDING + playerMapX}
                    y1={MINIMAP_PADDING + playerMapY}
                    x2={MINIMAP_PADDING + playerMapX + [0, -5, 0, 5][localPlayer.direction]}
                    y2={MINIMAP_PADDING + playerMapY + [5, 0, -5, 0][localPlayer.direction]}
                    stroke="white"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Other visible players */}
              {state.players
                .filter(p => p.id !== localPlayerId && p.state === 'alive' && p.visible && visibleRooms.has(p.currentRoom))
                .map(p => (
                  <g key={p.id}>
                    <circle
                      cx={MINIMAP_PADDING + (p.position.x / WORLD_WIDTH) * minimapW}
                      cy={MINIMAP_PADDING + (p.position.y / WORLD_HEIGHT) * minimapH}
                      r={2.5}
                      fill={p.colorHex + 'cc'}
                      stroke={p.colorHex}
                      strokeWidth={0.8}
                    />
                    {/* Direction indicator */}
                    <line
                      x1={MINIMAP_PADDING + (p.position.x / WORLD_WIDTH) * minimapW}
                      y1={MINIMAP_PADDING + (p.position.y / WORLD_HEIGHT) * minimapH}
                      x2={MINIMAP_PADDING + (p.position.x / WORLD_WIDTH) * minimapW + [0, -3, 0, 3][p.direction]}
                      y2={MINIMAP_PADDING + (p.position.y / WORLD_HEIGHT) * minimapH + [3, 0, -3, 0][p.direction]}
                      stroke={p.colorHex}
                      strokeWidth={1}
                      strokeLinecap="round"
                    />
                  </g>
                ))}

              {/* Dead bodies on minimap */}
              {state.deadBodies
                .filter(b => visibleRooms.has(b.room))
                .map(b => (
                  <g key={b.playerId}>
                    <circle
                      cx={MINIMAP_PADDING + (b.position.x / WORLD_WIDTH) * minimapW}
                      cy={MINIMAP_PADDING + (b.position.y / WORLD_HEIGHT) * minimapH}
                      r={3}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth={1}
                    />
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
                boxShadow: state.gameResult.winner === 'researchers'
                  ? '0 0 40px rgba(16,185,129,0.2)'
                  : '0 0 40px rgba(239,68,68,0.2)',
              }}>
              <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-wider">
                {state.gameResult.winner === 'researchers' ? '\uD83D\uDD2C Researchers Win!' : '\uD83E\uDD91 Thralls Win!'}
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
                style={{ boxShadow: '0 0 12px rgba(6,182,212,0.2)' }}
                onClick={() => useGameStore.getState().setScreen('menu')}
              >
                Return to Surface
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Custom scrollbar styles + pulse border animation */}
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
        @keyframes pulse-border {
          0%, 100% { box-shadow: 0 0 8px rgba(6,182,212,0.2); }
          50% { box-shadow: 0 0 16px rgba(6,182,212,0.4); }
        }
      `}} />
    </div>
  );
}
