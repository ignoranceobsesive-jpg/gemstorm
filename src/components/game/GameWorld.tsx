'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useGameStore } from '@/game/store';
import { CRAFTING_RECIPES, ITEM_DATA, RULE_DATA, ENEMY_DATA } from '@/game/types';
import type { Position } from '@/game/types';

const TILE = 32;

export default function GameWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const mousePosRef = useRef<Position>({ x: 0, y: 0 });
  const mouseDownRef = useRef(false);
  const lastFrameRef = useRef(0);
  const animRef = useRef<number>(0);
  const canvasRectRef = useRef<DOMRect | null>(null);

  // Store state
  const screen = useGameStore(s => s.screen);
  const phase = useGameStore(s => s.phase);
  const night = useGameStore(s => s.night);
  const player = useGameStore(s => s.player);
  const rooms = useGameStore(s => s.rooms);
  const enemies = useGameStore(s => s.enemies);
  const projectiles = useGameStore(s => s.projectiles);
  const noisemakers = useGameStore(s => s.noisemakers);
  const damageNumbers = useGameStore(s => s.damageNumbers);
  const ruleState = useGameStore(s => s.ruleState);
  const nightTimer = useGameStore(s => s.nightTimer);
  const dayTimer = useGameStore(s => s.dayTimer);
  const currentWave = useGameStore(s => s.currentWave);
  const totalWaves = useGameStore(s => s.totalWaves);
  const breathingActive = useGameStore(s => s.breathingActive);
  const phantomKnocking = useGameStore(s => s.phantomKnocking);
  const interactionPrompt = useGameStore(s => s.interactionPrompt);
  const lastEventMessage = useGameStore(s => s.lastEventMessage);
  const eventMessageTimer = useGameStore(s => s.eventMessageTimer);
  const showInventory = useGameStore(s => s.showInventory);
  const showCrafting = useGameStore(s => s.showCrafting);
  const showNote = useGameStore(s => s.showNote);
  const showTV = useGameStore(s => s.showTV);
  const showGameOver = useGameStore(s => s.showGameOver);
  const showVictory = useGameStore(s => s.showVictory);
  const hudVisible = useGameStore(s => s.hudVisible);
  const tvMessages = useGameStore(s => s.tvMessages);
  const noteEntries = useGameStore(s => s.noteEntries);
  const xp = useGameStore(s => s.xp);
  const fragmentsFound = useGameStore(s => s.fragmentsFound);
  const transitionTimer = useGameStore(s => s.transitionTimer);
  const anomalies = useGameStore(s => s.anomalies);

  const updateGame = useGameStore(s => s.updateGame);
  const toggleFlashlight = useGameStore(s => s.toggleFlashlight);
  const switchWeapon = useGameStore(s => s.switchWeapon);
  const toggleInventory = useGameStore(s => s.toggleInventory);
  const toggleCrafting = useGameStore(s => s.toggleCrafting);
  const toggleNote = useGameStore(s => s.toggleNote);
  const toggleTV = useGameStore(s => s.toggleTV);
  const useItem = useGameStore(s => s.useItem);
  const throwNoisemaker = useGameStore(s => s.throwNoisemaker);
  const restartGame = useGameStore(s => s.restartGame);
  const getCanvasOffset = useGameStore(s => s.getCanvasOffset);

  // Canvas rendering
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const p = player;
    const offset = getCanvasOffset();

    // Resize canvas
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== rect.width || canvas.height !== rect.height) {
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(offset.x, offset.y);

    // ---- ROOMS ----
    for (const room of rooms) {
      // Floor
      ctx.fillStyle = room.floorColor;
      ctx.fillRect(room.x, room.y, room.width, room.height);

      // Room name
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, room.x + room.width / 2, room.y + 16);

      // Walls
      ctx.strokeStyle = '#2a2a4a';
      ctx.lineWidth = 2;
      ctx.strokeRect(room.x, room.y, room.width, room.height);

      // Containers
      for (const container of room.containers) {
        ctx.fillStyle = container.searched ? `${container.color}44` : container.color;
        ctx.fillRect(container.x, container.y, container.width, container.height);
        ctx.strokeStyle = container.searched ? '#555' : '#888';
        ctx.lineWidth = 1;
        ctx.strokeRect(container.x, container.y, container.width, container.height);
        if (!container.searched) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = '8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('⬡', container.x + container.width / 2, container.y + container.height / 2 + 3);
        }
      }

      // Barricades
      for (const barricade of room.barricades) {
        if (barricade.broken) {
          ctx.fillStyle = '#3a1515';
          ctx.fillRect(barricade.x, barricade.y, barricade.width, barricade.height);
        } else {
          const hpPct = barricade.health / barricade.maxHealth;
          const r = Math.floor(139 + (1 - hpPct) * 100);
          const g = Math.floor(69 * hpPct);
          const b = Math.floor(19 * hpPct);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(barricade.x, barricade.y, barricade.width, barricade.height);
          // Health bar
          const barW = barricade.direction === 'horizontal' ? barricade.width : 4;
          const barH = barricade.direction === 'horizontal' ? 3 : barricade.height;
          const barX = barricade.x;
          const barY = barricade.direction === 'horizontal' ? barricade.y - 6 : barricade.y;
          ctx.fillStyle = '#333';
          ctx.fillRect(barX, barY, barW, barH);
          ctx.fillStyle = hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#eab308' : '#ef4444';
          ctx.fillRect(barX, barY, barW * hpPct, barH);
        }
      }

      // Hiding spots
      for (const spot of room.hidingSpots) {
        ctx.fillStyle = spot.color + '66';
        ctx.fillRect(spot.x, spot.y, spot.width, spot.height);
        ctx.strokeStyle = '#4a6741';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(spot.x, spot.y, spot.width, spot.height);
        ctx.setLineDash([]);
      }

      // Interactables
      for (const interactable of room.interactables) {
        ctx.fillStyle = interactable.used ? `${interactable.color}44` : interactable.color;
        ctx.fillRect(interactable.x, interactable.y, interactable.width, interactable.height);
        ctx.strokeStyle = interactable.used ? '#555' : '#aaa';
        ctx.lineWidth = 1;
        ctx.strokeRect(interactable.x, interactable.y, interactable.width, interactable.height);

        // Label
        ctx.fillStyle = '#ddd';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(interactable.name, interactable.x + interactable.width / 2, interactable.y - 4);
      }

      // Connections (doorways)
      for (const conn of room.connections) {
        ctx.fillStyle = room.floorColor;
        ctx.fillRect(conn.doorX, conn.doorY, conn.width, 6);
      }
    }

    // ---- NOISEMAKERS ----
    for (const nm of noisemakers) {
      const pulse = Math.sin(Date.now() * 0.01) * 5;
      ctx.beginPath();
      ctx.arc(nm.x, nm.y, 10 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96, 165, 250, 0.3)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(nm.x, nm.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#60a5fa';
      ctx.fill();
      // Sound wave rings
      const ringRadius = 20 + (1 - nm.timer / nm.maxTimer) * 80;
      ctx.beginPath();
      ctx.arc(nm.x, nm.y, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(96, 165, 250, ${0.3 * (nm.timer / nm.maxTimer)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // ---- ENEMIES ----
    for (const enemy of enemies) {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);

      if (enemy.type === 'smiler') {
        // Smiler: just a face
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(-6, -4, 4, 4);
        ctx.fillRect(2, -4, 4, 4);
        // Smile
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0.1, Math.PI - 0.1);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (enemy.type === 'giant') {
        // Giant: huge dark shape
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fillStyle = '#1a1a2e';
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Eyes
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(-10, -8, 6, 6);
        ctx.fillRect(4, -8, 6, 6);
        // Notebook
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-8, 4, 16, 12);
        // HP bar
        const hpPct = enemy.health / enemy.maxHealth;
        ctx.fillStyle = '#333';
        ctx.fillRect(-25, -38, 50, 4);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(-25, -38, 50 * hpPct, 4);
        // Name
        ctx.fillStyle = '#c084fc';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('THE WRITER', 0, -42);
      } else if (enemy.type === 'mimic') {
        // Mimic: looks like a survivor
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = enemy.isAttacking ? '#f97316' : '#4ade80';
        ctx.fill();
        if (enemy.isAttacking) {
          ctx.fillStyle = '#fff';
          ctx.font = '8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', 0, -14);
        }
      } else {
        // Standard enemies
        const size = enemy.type === 'armored' ? 14 : 10;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fillStyle = enemy.color;
        ctx.fill();
        ctx.strokeStyle = '#fff3';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (enemy.type === 'armored') {
          // Armor plating visual
          ctx.beginPath();
          ctx.arc(0, 0, size - 3, 0, Math.PI * 2);
          ctx.strokeStyle = '#999';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        if (enemy.type === 'runner') {
          // Speed lines
          ctx.strokeStyle = '#dc2626aa';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-8, -4); ctx.lineTo(-14, -4);
          ctx.moveTo(-8, 0); ctx.lineTo(-16, 0);
          ctx.moveTo(-8, 4); ctx.lineTo(-14, 4);
          ctx.stroke();
        }

        if (enemy.type === 'spitter') {
          ctx.fillStyle = '#65a30d';
          ctx.fillRect(-3, 6, 6, 4);
        }

        // Stun indicator
        if (enemy.stunTimer > 0) {
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('★', 0, -16);
        }
      }

      // HP bar (for non-giant)
      if (enemy.type !== 'giant') {
        const hpPct = enemy.health / enemy.maxHealth;
        ctx.fillStyle = '#333';
        ctx.fillRect(-12, -18, 24, 3);
        ctx.fillStyle = hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#eab308' : '#ef4444';
        ctx.fillRect(-12, -18, 24 * hpPct, 3);
      }

      ctx.restore();
    }

    // ---- PROJECTILES ----
    for (const proj of projectiles) {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = proj.color;
      ctx.fill();
      // Trail
      ctx.beginPath();
      ctx.moveTo(proj.x, proj.y);
      ctx.lineTo(proj.x - proj.vx * 3, proj.y - proj.vy * 3);
      ctx.strokeStyle = proj.color + '66';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // ---- PLAYER ----
    ctx.save();
    ctx.translate(p.x, p.y);

    // Flashlight cone
    if (p.flashlight && phase === 'night') {
      ctx.save();
      ctx.rotate(p.direction);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, p.flashlightRange, -p.flashlightAngle, p.flashlightAngle);
      ctx.closePath();
      const flashGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.flashlightRange);
      flashGrad.addColorStop(0, 'rgba(255, 240, 200, 0.12)');
      flashGrad.addColorStop(0.7, 'rgba(255, 240, 200, 0.04)');
      flashGrad.addColorStop(1, 'rgba(255, 240, 200, 0)');
      ctx.fillStyle = flashGrad;
      ctx.fill();
      ctx.restore();
    }

    // Player body
    const playerColor = p.survivor?.color || '#22c55e';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = p.isHidden ? playerColor + '44' : playerColor;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Direction indicator
    ctx.save();
    ctx.rotate(p.direction);
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(8, -4);
    ctx.lineTo(8, 4);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();

    // Weapon visual
    const weapon = p.weapons[p.currentWeaponIndex];
    if (weapon) {
      ctx.save();
      ctx.rotate(p.direction);
      ctx.fillStyle = weapon.color;
      if (weapon.category === 'melee') {
        ctx.fillRect(8, -2, 18, 4);
      } else {
        ctx.fillRect(10, -2, 14, 3);
      }
      ctx.restore();
    }

    ctx.restore();

    // ---- DAMAGE NUMBERS ----
    for (const dmg of damageNumbers) {
      ctx.fillStyle = dmg.color;
      ctx.font = `bold ${12 + dmg.value * 0.1}px monospace`;
      ctx.textAlign = 'center';
      ctx.globalAlpha = Math.min(1, dmg.timer * 2);
      ctx.fillText(dmg.value > 0 ? `-${dmg.value}` : `+${Math.abs(dmg.value)}`, dmg.x, dmg.y);
      ctx.globalAlpha = 1;
    }

    ctx.restore(); // camera transform

    // ---- NIGHT OVERLAY (darkness) ----
    if (phase === 'night') {
      // Dark vignette
      const vigGrad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 100,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.7
      );
      vigGrad.addColorStop(0, 'rgba(0,0,0,0.3)');
      vigGrad.addColorStop(1, 'rgba(0,0,0,0.7)');
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Breathing warning
      if (breathingActive) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Phantom knocking
      if (phantomKnocking) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    // Rain effect on canvas (subtle)
    if (phase === 'night' || phase === 'nightTransition') {
      ctx.strokeStyle = 'rgba(150, 170, 200, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 40; i++) {
        const rx = Math.random() * canvas.width;
        const ry = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 1, ry + 10 + Math.random() * 15);
        ctx.stroke();
      }
    }

  }, [player, rooms, enemies, projectiles, noisemakers, damageNumbers, phase, breathingActive, phantomKnocking, getCanvasOffset]);

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    const dt = lastFrameRef.current ? Math.min((timestamp - lastFrameRef.current) / 1000, 0.05) : 0.016;
    lastFrameRef.current = timestamp;

    updateGame(dt, keysRef.current, mousePosRef.current, canvasRectRef.current, mouseDownRef.current);
    render();

    animRef.current = requestAnimationFrame(gameLoop);
  }, [updateGame, render]);

  // Start game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateRect = () => {
      canvasRectRef.current = canvas.getBoundingClientRect();
    };
    updateRect();
    window.addEventListener('resize', updateRect);

    animRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', updateRect);
    };
  }, [gameLoop]);

  // Input handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current.add(key);

      // Prevent default for game keys
      if (['w', 'a', 's', 'd', 'e', 'q', 'r', 'f', 'b', 'j', 'g', 'h', 't', 'y', 'z', 'x', 'v', 'm', '1', '2', '3', '4', '5', '6'].includes(key)) {
        e.preventDefault();
      }

      // Single-press actions
      if (key === 'e') {
        keysRef.current.add('e_pressed');
        setTimeout(() => keysRef.current.delete('e_pressed'), 100);
      }
      if (key === 'f') toggleFlashlight();
      if (key === 'q') toggleNote();
      if (key === 'i') toggleInventory();
      if (key === 'c') toggleCrafting();
      if (key === 'b') useItem('bandage');
      if (key === 'j') useItem('painkillers');
      if (key === 'g') useItem('antiseptic');
      if (key === 'h') useItem('firstAidKit');
      if (key === 't') throwNoisemaker();
      if (key === '1') switchWeapon(0);
      if (key === '2') switchWeapon(1);
      if (key === '3') switchWeapon(2);
      if (key === '4') switchWeapon(3);
      if (key === '5') switchWeapon(4);
      if (key === '6') switchWeapon(5);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseDown = () => { mouseDownRef.current = true; };
    const handleMouseUp = () => { mouseDownRef.current = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [toggleFlashlight, toggleNote, toggleInventory, toggleCrafting, useItem, throwNoisemaker, switchWeapon]);

  // Mouse down state for continuous firing
  useEffect(() => {
    const interval = setInterval(() => {
      if (mouseDownRef.current) {
        // Handled in game loop via keys
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const weapon = player.weapons[player.currentWeaponIndex];

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050510]">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ cursor: 'crosshair' }}
      />

      {/* ---- HUD ---- */}
      {hudVisible && !showGameOver && !showVictory && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Top bar */}
          <div className="flex justify-between items-start p-3 pointer-events-auto">
            {/* Left: Health & Infection */}
            <div className="flex flex-col gap-1.5 min-w-[180px]">
              {/* Health */}
              <div className="flex items-center gap-2">
                <span className="text-red-400 text-xs font-bold w-8">HP</span>
                <div className="flex-1 h-3 bg-gray-900/80 rounded-sm overflow-hidden border border-gray-700/50">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${(player.health / player.maxHealth) * 100}%`,
                      backgroundColor: player.health > 50 ? '#22c55e' : player.health > 25 ? '#eab308' : '#ef4444',
                    }}
                  />
                </div>
                <span className="text-xs text-gray-300 w-10 text-right">{Math.round(player.health)}</span>
              </div>
              {/* Infection */}
              <div className="flex items-center gap-2">
                <span className="text-green-400 text-xs font-bold w-8">INF</span>
                <div className="flex-1 h-3 bg-gray-900/80 rounded-sm overflow-hidden border border-gray-700/50">
                  <div
                    className="h-full bg-green-600 transition-all duration-300"
                    style={{ width: `${(player.infection / player.maxInfection) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-gray-300 w-10 text-right">{Math.round(player.infection)}</span>
              </div>
              {/* Stamina */}
              <div className="flex items-center gap-2">
                <span className="text-yellow-400 text-xs font-bold w-8">STA</span>
                <div className="flex-1 h-2 bg-gray-900/80 rounded-sm overflow-hidden border border-gray-700/50">
                  <div
                    className="h-full bg-yellow-500 transition-all duration-300"
                    style={{ width: `${(player.stamina / player.maxStamina) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Center: Night & Phase info */}
            <div className="text-center">
              <div className="text-xs text-gray-500 tracking-widest">NIGHT {night} / 7</div>
              <div className={`text-lg font-bold tracking-wider ${
                phase === 'night' ? 'text-red-400' : phase === 'day' ? 'text-yellow-400' : 'text-purple-400'
              }`}>
                {phase === 'day' ? `DAY — ${Math.ceil(dayTimer)}s` :
                 phase === 'night' ? `NIGHT — ${Math.ceil(nightTimer)}s` :
                 'TRANSITIONING...'}
              </div>
              {phase === 'night' && (
                <div className="text-xs text-gray-400">
                  Wave {currentWave}/{totalWaves}
                </div>
              )}
            </div>

            {/* Right: Weapon & Ammo */}
            <div className="text-right min-w-[140px]">
              <div className="text-xs text-gray-500 tracking-wider">WEAPON</div>
              <div className="text-sm font-bold text-gray-200">{weapon?.name || 'NONE'}</div>
              {weapon && weapon.category !== 'melee' && (
                <div className="text-xs text-yellow-400">
                  {weapon.currentAmmo === Infinity ? '∞' : weapon.currentAmmo} / {weapon.totalAmmo === Infinity ? '∞' : weapon.totalAmmo}
                </div>
              )}
              {weapon?.type === 'katana' && weapon.durability !== undefined && (
                <div className="text-xs text-orange-400">Dur: {weapon.durability}/{weapon.maxDurability}</div>
              )}
              <div className="text-[10px] text-gray-600 mt-1">[{player.weapons.map((_, i) => i + 1).join('] [')}]</div>
            </div>
          </div>

          {/* Rule Warning */}
          {ruleState.active && phase === 'night' && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 text-center">
              <div className={`px-4 py-2 border ${
                ruleState.violated
                  ? 'bg-red-900/50 border-red-600 text-red-300 animate-pulse'
                  : breathingActive || phantomKnocking
                    ? 'bg-yellow-900/50 border-yellow-600 text-yellow-300 animate-pulse'
                    : 'bg-gray-900/50 border-gray-600 text-gray-300'
              }`}>
                <div className="text-xs tracking-widest">
                  RULE: {ruleState.reversed ? '⚠ REVERSED — ' : ''}{RULE_DATA[ruleState.rule]?.name}
                </div>
                <div className="text-[10px] mt-0.5">{ruleState.description}</div>
              </div>
            </div>
          )}

          {/* Breathing/Knocking active warning */}
          {(breathingActive || phantomKnocking) && (
            <div className="absolute top-36 left-1/2 -translate-x-1/2">
              <div className="text-red-400 text-sm font-bold tracking-widest animate-pulse">
                {breathingActive ? '⏸ IT BREATHES...' : '🌑 PHANTOM KNOCKING...'}
              </div>
            </div>
          )}

          {/* Event message */}
          {eventMessageTimer > 0 && lastEventMessage && (
            <div className="absolute bottom-32 left-1/2 -translate-x-1/2 text-center">
              <div className="px-4 py-2 bg-gray-900/80 border border-gray-700/50 text-sm text-gray-200 max-w-md">
                {lastEventMessage}
              </div>
            </div>
          )}

          {/* Interaction prompt */}
          {interactionPrompt && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2">
              <div className="px-3 py-1.5 bg-yellow-900/50 border border-yellow-600/50 text-yellow-200 text-sm">
                {interactionPrompt}
              </div>
            </div>
          )}

          {/* Bottom bar: Quick items & controls */}
          <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
            {/* Fragment tracker */}
            <div className="flex gap-2">
              {['ves', 'kara', 'nox'].map(frag => (
                <div
                  key={frag}
                  className={`w-8 h-8 flex items-center justify-center text-xs font-bold border
                    ${fragmentsFound.includes(frag)
                      ? 'bg-purple-900/50 border-purple-500 text-purple-300'
                      : 'bg-gray-900/50 border-gray-700 text-gray-600'
                    }`}
                >
                  {frag.toUpperCase()}
                </div>
              ))}
            </div>

            {/* Flashlight & XP */}
            <div className="flex items-center gap-3">
              <div className={`text-xs ${player.flashlight ? 'text-yellow-400' : 'text-gray-600'}`}>
                🔦 [F]
              </div>
              <div className="text-xs text-gray-400">
                XP: {xp}
              </div>
            </div>

            {/* Controls hint */}
            <div className="text-[10px] text-gray-600 text-right">
              <div>[I] Inventory  [C] Craft  [Q] Note</div>
              <div>[E] Interact  [F] Light  [R] Reload</div>
            </div>
          </div>
        </div>
      )}

      {/* Night Transition Overlay */}
      {phase === 'nightTransition' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20">
          <div className="text-center">
            <div className="text-4xl font-bold text-red-400 tracking-widest animate-pulse">
              NIGHT {night} FALLS
            </div>
            <div className="text-gray-400 mt-4 tracking-wider">
              {ruleState.description || 'The darkness comes...'}
            </div>
            <div className="text-gray-600 mt-2 text-sm">
              {Math.ceil(transitionTimer)}s
            </div>
          </div>
        </div>
      )}

      {/* TV Overlay */}
      {showTV && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 pointer-events-auto" onClick={() => toggleTV()}>
          <div className="bg-gray-950 border border-gray-700 p-6 max-w-lg w-full mx-4">
            <div className="text-xs text-gray-500 tracking-widest mb-3">— APARTMENT 9 — EMERGENCY BROADCAST —</div>
            <div className="space-y-3">
              {tvMessages.map((msg, i) => (
                <p key={i} className="text-green-400 text-sm font-mono leading-relaxed">{msg}</p>
              ))}
            </div>
            <div className="text-gray-600 text-xs mt-4">[Click anywhere to close]</div>
          </div>
        </div>
      )}

      {/* Note Overlay */}
      {showNote && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 pointer-events-auto" onClick={() => toggleNote()}>
          <div className="bg-amber-950/90 border border-amber-800 p-6 max-w-md w-full mx-4 transform -rotate-1">
            <div className="text-amber-300 text-xs tracking-widest mb-3">— THE NOTE —</div>
            <div className="space-y-2">
              {noteEntries.map((entry, i) => (
                <p key={i} className="text-amber-100/80 text-sm font-mono">{entry}</p>
              ))}
            </div>
            <div className="text-amber-800 text-xs mt-4">[Q or click to close]</div>
          </div>
        </div>
      )}

      {/* Inventory Overlay */}
      {showInventory && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 pointer-events-auto">
          <div className="bg-gray-950 border border-gray-700 p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-gray-200 font-bold tracking-widest">INVENTORY</h3>
              <button onClick={() => toggleInventory()} className="text-gray-500 hover:text-gray-300 text-sm">[I] Close</button>
            </div>
            {player.inventory.length === 0 ? (
              <p className="text-gray-600 text-sm">Your backpack is empty.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {player.inventory.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (['bandage', 'painkillers', 'antiseptic', 'firstAidKit'].includes(item.type)) {
                        useItem(item.type);
                      }
                    }}
                    className="p-3 bg-gray-900/50 border border-gray-800 hover:border-gray-600 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }} />
                      <span className="text-gray-200 text-sm">{item.name}</span>
                      <span className="text-gray-500 text-xs ml-auto">x{item.quantity}</span>
                    </div>
                    <div className="text-gray-600 text-[10px] mt-1">{item.description}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Weapons */}
            <h4 className="text-gray-400 text-xs tracking-widest mt-6 mb-2">WEAPONS</h4>
            <div className="space-y-1">
              {player.weapons.map((w, i) => (
                <div
                  key={i}
                  className={`p-2 border text-sm flex justify-between items-center ${
                    i === player.currentWeaponIndex ? 'border-red-600/50 bg-red-900/20' : 'border-gray-800 bg-gray-900/30'
                  }`}
                >
                  <span className="text-gray-200">{w.name}</span>
                  <span className="text-gray-500 text-xs">
                    {w.category === 'melee' ? '∞' : `${w.currentAmmo}/${w.totalAmmo}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Crafting Overlay */}
      {showCrafting && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 pointer-events-auto">
          <div className="bg-gray-950 border border-gray-700 p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-gray-200 font-bold tracking-widest">CRAFTING — WORKBENCH</h3>
              <button onClick={() => toggleCrafting()} className="text-gray-500 hover:text-gray-300 text-sm">[C] Close</button>
            </div>
            <div className="space-y-2">
              {CRAFTING_RECIPES.map((recipe) => {
                const canCraft = recipe.ingredients.every(ing => {
                  const item = player.inventory.find(i => i.type === ing.type);
                  return item && item.quantity >= ing.quantity;
                });
                return (
                  <button
                    key={recipe.id}
                    onClick={() => canCraft && useGameStore.getState().craftItem(recipe.id)}
                    disabled={!canCraft}
                    className={`w-full p-3 border text-left transition-colors ${
                      canCraft ? 'border-gray-600 bg-gray-900/50 hover:bg-gray-800/50' : 'border-gray-800 bg-gray-900/20 opacity-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-gray-200 text-sm">{recipe.name}</span>
                      <span className="text-gray-500 text-[10px]">{recipe.requiresWorkbench ? '🔧 Workbench' : '✋ Hand'}</span>
                    </div>
                    <div className="text-gray-500 text-xs mt-1">{recipe.description}</div>
                    <div className="flex gap-2 mt-1.5 flex-wrap">
                      {recipe.ingredients.map((ing, i) => {
                        const has = player.inventory.find(it => it.type === ing.type);
                        const hasEnough = has && has.quantity >= ing.quantity;
                        return (
                          <span key={i} className={`text-[10px] ${hasEnough ? 'text-green-400' : 'text-red-400'}`}>
                            {ITEM_DATA[ing.type]?.name || ing.type} x{ing.quantity}
                          </span>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Game Over */}
      {showGameOver && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-40 pointer-events-auto">
          <div className="text-center">
            <div className="text-6xl font-bold text-red-600 tracking-widest mb-4">YOU DIED</div>
            <div className="text-gray-400 mb-2">The Note claims another name.</div>
            <div className="text-gray-500 text-sm mb-6">
              Survived {night - 1} night{night - 1 !== 1 ? 's' : ''} · {xp} XP earned
            </div>
            <button
              onClick={() => restartGame()}
              className="px-8 py-3 bg-red-900/40 border border-red-600/60 text-red-200 tracking-widest
                hover:bg-red-900/60 transition-all"
            >
              TRY AGAIN
            </button>
          </div>
        </div>
      )}

      {/* Victory */}
      {showVictory && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-40 pointer-events-auto">
          <div className="text-center max-w-md mx-4">
            {useGameStore.getState().trueNameKnown ? (
              <>
                <div className="text-5xl font-bold text-purple-400 tracking-widest mb-4">VESKARANOX</div>
                <div className="text-gray-300 mb-4">
                  You spoke the Giant&apos;s true name. The Note crumbles. The rain stops for the first time in 47 days.
                </div>
                <div className="text-purple-400 text-sm mb-2">✦ TRUE ENDING ACHIEVED ✦</div>
              </>
            ) : (
              <>
                <div className="text-4xl font-bold text-yellow-400 tracking-widest mb-4">YOU SURVIVED</div>
                <div className="text-gray-400 mb-4">
                  You endured 7 nights, but the Giant still writes. The truth remains undiscovered.
                </div>
                <div className="text-yellow-600 text-sm mb-2">◇ NORMAL ENDING ◇</div>
              </>
            )}
            <div className="text-gray-500 text-sm mb-6">{xp} XP · {fragmentsFound.length}/3 fragments</div>
            <button
              onClick={() => restartGame()}
              className="px-8 py-3 bg-purple-900/40 border border-purple-600/60 text-purple-200 tracking-widest
                hover:bg-purple-900/60 transition-all"
            >
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
