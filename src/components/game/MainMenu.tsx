'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useGameStore } from '@/game/store';

// ---- Bubble particle ----
interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  opacity: number;
}

// ---- Plankton particle ----
interface Plankton {
  x: number;
  y: number;
  size: number;
  glow: number;
  speed: number;
  angle: number;
}

export default function MainMenu() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const bubblesRef = useRef<Bubble[]>([]);
  const planktonRef = useRef<Plankton[]>([]);
  const setScreen = useGameStore(s => s.setScreen);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null);
  const timeRef = useRef(0);

  // Initialize particles
  useEffect(() => {
    bubblesRef.current = Array.from({ length: 40 }, () => ({
      x: Math.random() * 1200,
      y: 400 + Math.random() * 600,
      r: 2 + Math.random() * 6,
      speed: 0.3 + Math.random() * 1.2,
      drift: (Math.random() - 0.5) * 0.5,
      opacity: 0.2 + Math.random() * 0.5,
    }));
    planktonRef.current = Array.from({ length: 60 }, () => ({
      x: Math.random() * 1200,
      y: Math.random() * 800,
      size: 1 + Math.random() * 3,
      glow: Math.random(),
      speed: 0.1 + Math.random() * 0.4,
      angle: Math.random() * Math.PI * 2,
    }));
  }, []);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      timeRef.current += 0.016;

      // Deep sea background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#020818');
      grad.addColorStop(0.3, '#040d2a');
      grad.addColorStop(0.7, '#061535');
      grad.addColorStop(1, '#0a1e45');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Caustic light rays from above
      ctx.save();
      ctx.globalAlpha = 0.03;
      for (let i = 0; i < 5; i++) {
        const x = 200 + i * 200 + Math.sin(timeRef.current * 0.3 + i) * 50;
        ctx.beginPath();
        ctx.moveTo(x - 30, 0);
        ctx.lineTo(x + 30, 0);
        ctx.lineTo(x + 80 + Math.sin(timeRef.current * 0.5 + i) * 20, H);
        ctx.lineTo(x - 80 + Math.sin(timeRef.current * 0.5 + i) * 20, H);
        ctx.closePath();
        ctx.fillStyle = '#4488cc';
        ctx.fill();
      }
      ctx.restore();

      // Bioluminescent plankton
      planktonRef.current.forEach(p => {
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        p.angle += (Math.random() - 0.5) * 0.1;
        p.glow = 0.3 + Math.sin(timeRef.current * 2 + p.x * 0.01) * 0.7;

        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        ctx.save();
        ctx.globalAlpha = p.glow * 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = '#00ffaa';
        ctx.fill();
        ctx.globalAlpha = p.glow * 0.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
        ctx.fillStyle = '#00ffaa';
        ctx.fill();
        ctx.restore();
      });

      // Bubbles
      bubblesRef.current.forEach(b => {
        b.y -= b.speed;
        b.x += b.drift + Math.sin(timeRef.current + b.x * 0.01) * 0.3;

        if (b.y < -20) {
          b.y = H + 10;
          b.x = Math.random() * W;
        }

        ctx.save();
        ctx.globalAlpha = b.opacity;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#4488cc';
        ctx.lineWidth = 1;
        ctx.stroke();
        // Highlight
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(200, 230, 255, 0.5)';
        ctx.fill();
        ctx.restore();
      });

      // Deep sea floor silhouette
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) {
        const y = H - 30 + Math.sin(x * 0.02 + timeRef.current * 0.2) * 10 + Math.sin(x * 0.05) * 15;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = '#020510';
      ctx.fill();
      ctx.restore();

      // Distant station silhouette
      ctx.save();
      ctx.globalAlpha = 0.15;
      const stX = W * 0.5;
      const stY = H * 0.45;
      ctx.fillStyle = '#1a3050';
      // Main dome
      ctx.beginPath();
      ctx.ellipse(stX, stY + 30, 180, 80, 0, Math.PI, 0);
      ctx.fill();
      // Tower
      ctx.fillRect(stX - 20, stY - 80, 40, 100);
      // Side pods
      ctx.beginPath();
      ctx.ellipse(stX - 120, stY + 10, 50, 30, 0, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(stX + 120, stY + 10, 50, 30, 0, Math.PI, 0);
      ctx.fill();
      // Windows
      ctx.fillStyle = '#44aaff';
      ctx.globalAlpha = 0.3 + Math.sin(timeRef.current * 0.5) * 0.1;
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(stX - 60 + i * 18, stY - 10, 4, 6);
      }
      ctx.restore();

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Vignette overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)',
      }} />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        {/* Title */}
        <div className="mb-2 text-center">
          <h1 className="text-6xl md:text-8xl font-black tracking-widest text-transparent bg-clip-text"
            style={{
              backgroundImage: 'linear-gradient(180deg, #00ffcc 0%, #0088ff 50%, #0044aa 100%)',
              textShadow: '0 0 40px rgba(0, 150, 255, 0.3)',
              filter: 'drop-shadow(0 0 20px rgba(0, 150, 255, 0.4))',
            }}>
            DEEP BREACH
          </h1>
          <div className="text-sm md:text-base tracking-[0.5em] text-cyan-300/60 mt-2 uppercase font-mono">
            Nereus-7 Research Station
          </div>
          <div className="w-48 h-px mx-auto mt-3 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        </div>

        {/* Subtitle */}
        <p className="text-cyan-200/40 text-sm md:text-base max-w-md text-center mb-10 px-4 font-mono">
          Something lurks beneath the surface. Trust no one. Survive the deep.
        </p>

        {/* Menu buttons */}
        <div className="flex flex-col gap-4 w-72">
          <button
            onClick={() => setScreen('setup')}
            onMouseEnter={() => setHoveredBtn('play')}
            onMouseLeave={() => setHoveredBtn(null)}
            className="relative px-8 py-4 rounded-lg font-bold text-lg uppercase tracking-wider transition-all duration-300 overflow-hidden group"
            style={{
              background: hoveredBtn === 'play'
                ? 'linear-gradient(135deg, #0066cc, #00aaff)'
                : 'linear-gradient(135deg, #003366, #005599)',
              color: '#e0f0ff',
              border: '1px solid rgba(0, 150, 255, 0.4)',
              boxShadow: hoveredBtn === 'play'
                ? '0 0 30px rgba(0, 150, 255, 0.4), inset 0 0 30px rgba(0, 150, 255, 0.1)'
                : '0 0 15px rgba(0, 150, 255, 0.2)',
            }}
          >
            <span className="relative z-10">Dive In</span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          </button>

          <button
            onClick={() => setShowHowToPlay(true)}
            onMouseEnter={() => setHoveredBtn('howto')}
            onMouseLeave={() => setHoveredBtn(null)}
            className="relative px-8 py-3 rounded-lg font-semibold text-base uppercase tracking-wider transition-all duration-300 overflow-hidden group"
            style={{
              background: hoveredBtn === 'howto'
                ? 'rgba(0, 100, 150, 0.3)'
                : 'rgba(0, 60, 100, 0.2)',
              color: '#88ccff',
              border: '1px solid rgba(0, 150, 255, 0.25)',
            }}
          >
            <span className="relative z-10">How to Play</span>
          </button>
        </div>

        {/* Version */}
        <div className="absolute bottom-6 text-cyan-900/40 text-xs font-mono">
          v0.1.0 — Depth: 11,847m
        </div>
      </div>

      {/* How to Play Modal */}
      {showHowToPlay && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowHowToPlay(false)}>
          <div className="bg-slate-900/95 border border-cyan-900/50 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6"
            onClick={e => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-cyan-400 mb-4">How to Play</h2>
            
            <div className="space-y-4 text-cyan-100/80 text-sm">
              <div>
                <h3 className="text-cyan-300 font-semibold mb-1">🎯 Objective</h3>
                <p>You are aboard Nereus-7, a deep sea research station. Among the crew are Thralls — alien parasites that have taken over crew members. Complete all protocols or eject all Thralls to win.</p>
              </div>
              
              <div>
                <h3 className="text-cyan-300 font-semibold mb-1">👥 Roles</h3>
                <p><span className="text-blue-400 font-semibold">Researcher:</span> Complete tasks (protocols), find and eject Thralls, report dead bodies.</p>
                <p><span className="text-red-400 font-semibold">Thrall:</span> Eliminate researchers without getting caught. Use maintenance shafts to travel unseen. Sabotage critical systems.</p>
              </div>
              
              <div>
                <h3 className="text-cyan-300 font-semibold mb-1">🎮 Controls</h3>
                <p><b>WASD</b> — Move &nbsp;|&nbsp; <b>Mouse</b> — Aim &nbsp;|&nbsp; <b>E</b> — Interact/Task</p>
                <p><b>R</b> — Report Body &nbsp;|&nbsp; <b>Q</b> — Emergency Tribunal</p>
                <p><b>Space</b> — Kill (Thrall only) &nbsp;|&nbsp; <b>V</b> — Use Vent (Thrall only)</p>
              </div>
              
              <div>
                <h3 className="text-cyan-300 font-semibold mb-1">⚖️ Tribunal</h3>
                <p>When a body is reported or emergency is called, a Tribunal begins. Discuss and vote to eject suspected Thralls — or skip if unsure.</p>
              </div>
              
              <div>
                <h3 className="text-cyan-300 font-semibold mb-1">🔴 Sabotage</h3>
                <p>Thralls can sabotage Oxygen, Reactor, or Communications. If not fixed in time, Thralls win instantly!</p>
              </div>
            </div>

            <button
              onClick={() => setShowHowToPlay(false)}
              className="mt-6 w-full py-2 rounded-lg bg-cyan-900/40 border border-cyan-700/30 text-cyan-300 font-semibold hover:bg-cyan-800/40 transition-colors"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
