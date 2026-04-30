'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/game/store';

// Rain drop for the menu background
interface RainDrop {
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
}

// Whisper particle
interface Whisper {
  x: number;
  y: number;
  text: string;
  opacity: number;
  speed: number;
  drift: number;
  life: number;
  maxLife: number;
}

const WHISPER_TEXTS = [
  'don\'t move', 'it breathes', 'the note knows', 'VESKARANOX',
  'follow the rules', 'they come in rain', 'apartment 9',
  'the writer walks', 'your name is written', 'stay inside',
  'the building listens', 'kill the light', 'freeze',
  'three names', 'one truth', 'can you hear it?',
  'the rain never stops', 'something watches', 'don\'t look',
];

export default function MainMenu() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setScreen = useGameStore(s => s.setScreen);
  const rainRef = useRef<RainDrop[]>([]);
  const whispersRef = useRef<Whisper[]>([]);
  const lightningRef = useRef(0);
  const frameRef = useRef(0);
  const animRef = useRef<number>(0);

  const initRain = useCallback(() => {
    const drops: RainDrop[] = [];
    for (let i = 0; i < 200; i++) {
      drops.push({
        x: Math.random() * 900,
        y: Math.random() * 700,
        speed: 4 + Math.random() * 8,
        length: 10 + Math.random() * 20,
        opacity: 0.1 + Math.random() * 0.4,
      });
    }
    rainRef.current = drops;
  }, []);

  const initWhispers = useCallback(() => {
    const ws: Whisper[] = [];
    for (let i = 0; i < 8; i++) {
      ws.push(createWhisper());
    }
    whispersRef.current = ws;
  }, []);

  const createWhisper = (): Whisper => ({
    x: Math.random() * 800,
    y: 100 + Math.random() * 500,
    text: WHISPER_TEXTS[Math.floor(Math.random() * WHISPER_TEXTS.length)],
    opacity: 0,
    speed: 0.2 + Math.random() * 0.3,
    drift: (Math.random() - 0.5) * 0.5,
    life: 0,
    maxLife: 200 + Math.random() * 300,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = 900;
    canvas.height = 700;

    initRain();
    initWhispers();

    const animate = () => {
      frameRef.current++;
      const frame = frameRef.current;

      // Lightning
      if (lightningRef.current > 0) {
        lightningRef.current -= 0.05;
      } else if (Math.random() < 0.003) {
        lightningRef.current = 1;
      }

      // Clear
      ctx.fillStyle = `rgba(10, 10, 26, ${0.9 - lightningRef.current * 0.3})`;
      ctx.fillRect(0, 0, 900, 700);

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 400);
      skyGrad.addColorStop(0, `rgba(15, 15, 35, ${0.8 + lightningRef.current * 0.2})`);
      skyGrad.addColorStop(1, `rgba(25, 25, 50, ${0.6 + lightningRef.current * 0.3})`);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 900, 400);

      // City skyline silhouette
      ctx.fillStyle = `rgba(8, 8, 20, ${0.9 - lightningRef.current * 0.4})`;
      ctx.beginPath();
      ctx.moveTo(0, 420);
      // Building silhouettes
      const buildings = [
        [0, 420], [0, 350], [40, 350], [40, 300], [80, 300], [80, 360],
        [120, 360], [120, 280], [160, 280], [160, 340], [200, 340], [200, 290],
        [220, 290], [220, 250], [260, 250], [260, 310], [300, 310], [300, 270],
        [340, 270], [340, 330], [380, 330], [380, 240], [420, 240], [420, 350],
        [460, 350], [460, 290], [500, 290], [500, 320], [540, 320], [540, 260],
        [560, 260], [560, 230], [600, 230], [600, 300], [640, 300], [640, 350],
        [680, 350], [680, 280], [720, 280], [720, 310], [760, 310], [760, 340],
        [800, 340], [800, 290], [840, 290], [840, 370], [900, 370], [900, 420],
      ];
      for (const [x, y] of buildings) {
        ctx.lineTo(x, y);
      }
      ctx.lineTo(900, 700);
      ctx.lineTo(0, 700);
      ctx.closePath();
      ctx.fill();

      // City fires (orange glows)
      const fires = [[130, 350], [350, 330], [550, 310], [750, 340]];
      for (const [fx, fy] of fires) {
        const fireGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, 40 + Math.sin(frame * 0.05) * 10);
        fireGrad.addColorStop(0, 'rgba(255, 100, 20, 0.4)');
        fireGrad.addColorStop(0.5, 'rgba(255, 60, 10, 0.15)');
        fireGrad.addColorStop(1, 'rgba(255, 30, 0, 0)');
        ctx.fillStyle = fireGrad;
        ctx.fillRect(fx - 60, fy - 60, 120, 120);
      }

      // Rain
      const rain = rainRef.current;
      ctx.strokeStyle = `rgba(150, 170, 200, 0.3)`;
      ctx.lineWidth = 1;
      for (const drop of rain) {
        ctx.globalAlpha = drop.opacity;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 1, drop.y + drop.length);
        ctx.stroke();

        drop.y += drop.speed;
        drop.x -= 0.5;
        if (drop.y > 700) {
          drop.y = -drop.length;
          drop.x = Math.random() * 900;
        }
      }
      ctx.globalAlpha = 1;

      // Lightning flash overlay
      if (lightningRef.current > 0.5) {
        ctx.fillStyle = `rgba(200, 210, 255, ${(lightningRef.current - 0.5) * 0.3})`;
        ctx.fillRect(0, 0, 900, 700);
      }

      // Fog layers
      for (let i = 0; i < 3; i++) {
        const fogX = (frame * 0.3 * (i + 1)) % 1200 - 150;
        const fogGrad = ctx.createRadialGradient(fogX, 450 + i * 30, 0, fogX, 450 + i * 30, 200);
        fogGrad.addColorStop(0, 'rgba(40, 50, 70, 0.15)');
        fogGrad.addColorStop(1, 'rgba(40, 50, 70, 0)');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 350, 900, 200);
      }

      // Whisper particles
      const whispers = whispersRef.current;
      ctx.font = '12px monospace';
      for (let i = 0; i < whispers.length; i++) {
        const w = whispers[i];
        w.life++;
        w.x += w.drift;
        w.y -= w.speed;

        // Fade in/out
        const progress = w.life / w.maxLife;
        if (progress < 0.2) {
          w.opacity = progress / 0.2 * 0.4;
        } else if (progress > 0.8) {
          w.opacity = (1 - progress) / 0.2 * 0.4;
        } else {
          w.opacity = 0.4;
        }

        ctx.fillStyle = `rgba(180, 160, 200, ${w.opacity})`;
        ctx.fillText(w.text, w.x, w.y);

        if (w.life >= w.maxLife) {
          whispers[i] = createWhisper();
        }
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [initRain, initWhispers]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0a0a1a]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Title & Menu Overlay */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-8xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-red-400 via-red-600 to-red-900"
            style={{ textShadow: '0 0 40px rgba(220, 38, 38, 0.5), 0 0 80px rgba(220, 38, 38, 0.2)' }}>
            THE NOTE
          </h1>
          <h2 className="text-2xl md:text-4xl tracking-[0.5em] text-gray-400 mt-2 font-light">
            APOCALYPSE
          </h2>
          <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-red-600 to-transparent mx-auto mt-4" />
          <p className="text-gray-600 mt-4 text-sm tracking-widest">APARTMENT NO. 9</p>
        </div>

        {/* Menu Buttons */}
        <div className="flex flex-col gap-4 w-64">
          <button
            onClick={() => setScreen('characterSelect')}
            className="group relative px-8 py-4 bg-red-900/30 border border-red-800/50 text-red-200 text-lg tracking-widest hover:bg-red-900/50 hover:border-red-600/70 transition-all duration-300"
          >
            <span className="relative z-10">SURVIVE</span>
          </button>

          <button
            className="px-8 py-3 bg-gray-900/30 border border-gray-700/50 text-gray-400 tracking-widest hover:bg-gray-800/40 hover:border-gray-600/70 transition-all duration-300 text-sm"
            onClick={() => {
              // Show controls
            }}
          >
            CONTROLS
          </button>
        </div>

        {/* Creature Showcase */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 text-xs text-gray-600 tracking-widest">
          <span className="animate-pulse">◉ SHAMBLER</span>
          <span className="animate-pulse" style={{ animationDelay: '0.5s' }}>◉ SMILER</span>
          <span className="animate-pulse" style={{ animationDelay: '1s' }}>◉ THE WRITER</span>
        </div>

        {/* Bottom tagline */}
        <div className="absolute bottom-24 text-center">
          <p className="text-gray-700 text-xs tracking-[0.3em]">7 NIGHTS · 3 NAMES · 1 TRUTH</p>
        </div>
      </div>
    </div>
  );
}
