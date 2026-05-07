'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/store';
import { CHARACTERS, Difficulty } from '@/game/types';

export default function GameSetup() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  const difficulty = useGameStore(s => s.difficulty);
  const setDifficulty = useGameStore(s => s.setDifficulty);
  const playerCount = useGameStore(s => s.playerCount);
  const setPlayerCount = useGameStore(s => s.setPlayerCount);
  const chosenRole = useGameStore(s => s.chosenRole);
  const setChosenRole = useGameStore(s => s.setChosenRole);
  const startGame = useGameStore(s => s.startGame);
  const setScreen = useGameStore(s => s.setScreen);

  const [selectedChar, setSelectedChar] = useState(0);
  const [hoveredChar, setHoveredChar] = useState<number | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  // Ambient animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      timeRef.current += 0.016;
      const W = canvas.width, H = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#020818');
      grad.addColorStop(1, '#0a1e45');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Floating particles
      ctx.save();
      for (let i = 0; i < 30; i++) {
        const x = (i * 47 + timeRef.current * 20 * (i % 3 + 1)) % W;
        const y = (i * 31 + Math.sin(timeRef.current + i) * 30) % H;
        ctx.globalAlpha = 0.15 + Math.sin(timeRef.current * 2 + i) * 0.1;
        ctx.fillStyle = '#00ccaa';
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', resize); };
  }, []);

  const handleStart = () => {
    setIsStarting(true);
    setTimeout(() => {
      startGame();
    }, 500);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%)',
      }} />

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4">
        <h2 className="text-3xl md:text-4xl font-black text-cyan-400 tracking-wider mb-1">MISSION BRIEFING</h2>
        <p className="text-cyan-300/40 text-sm font-mono mb-6">Select your identity and parameters</p>

        <div className="w-full max-w-3xl flex flex-col md:flex-row gap-6">
          {/* Character Selection */}
          <div className="flex-1">
            <h3 className="text-cyan-300 font-bold mb-3 text-lg">Select Operative</h3>
            <div className="grid grid-cols-5 gap-2">
              {CHARACTERS.map((char, i) => (
                <button
                  key={char.id}
                  onClick={() => setSelectedChar(i)}
                  onMouseEnter={() => setHoveredChar(i)}
                  onMouseLeave={() => setHoveredChar(null)}
                  className="relative flex flex-col items-center p-2 rounded-lg transition-all duration-200"
                  style={{
                    background: selectedChar === i
                      ? 'rgba(0, 150, 255, 0.2)'
                      : hoveredChar === i
                        ? 'rgba(0, 100, 200, 0.1)'
                        : 'rgba(0, 50, 100, 0.05)',
                    border: `2px solid ${selectedChar === i ? 'rgba(0, 200, 255, 0.6)' : 'rgba(0, 100, 200, 0.15)'}`,
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full mb-1"
                    style={{
                      backgroundColor: char.colorHex,
                      boxShadow: selectedChar === i ? `0 0 15px ${char.colorHex}60` : 'none',
                    }}
                  />
                  <span className="text-[10px] text-cyan-200/70 text-center leading-tight">{char.name.split(' ').pop()}</span>
                </button>
              ))}
            </div>
            {/* Selected character details */}
            <div className="mt-3 p-3 rounded-lg bg-slate-900/60 border border-cyan-900/30">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white"
                  style={{ backgroundColor: CHARACTERS[selectedChar].colorHex }}
                >
                  {CHARACTERS[selectedChar].name[0]}
                </div>
                <div>
                  <div className="text-cyan-200 font-bold">{CHARACTERS[selectedChar].name}</div>
                  <div className="text-cyan-400/60 text-sm">{CHARACTERS[selectedChar].specialty}</div>
                  <div className="text-cyan-500/40 text-xs">Color: {CHARACTERS[selectedChar].color}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Role preference */}
            <div>
              <h3 className="text-cyan-300 font-bold mb-2 text-lg">Role Preference</h3>
              <div className="flex gap-2">
                {(['researcher', 'random', 'thrall'] as const).map(role => (
                  <button
                    key={role}
                    onClick={() => setChosenRole(role === 'random' ? (Math.random() > 0.5 ? 'researcher' : 'thrall') : role)}
                    className={`flex-1 py-2 px-3 rounded-lg font-semibold text-sm uppercase tracking-wide transition-all ${
                      (role === 'researcher' && chosenRole === 'researcher') || (role === 'thrall' && chosenRole === 'thrall')
                        ? 'bg-cyan-700/40 border-2 border-cyan-400/50 text-cyan-200'
                        : role === 'random'
                          ? 'bg-slate-800/40 border-2 border-slate-600/30 text-slate-300'
                          : 'bg-slate-800/30 border-2 border-slate-700/20 text-slate-400'
                    }`}
                  >
                    {role === 'researcher' ? '🔬 Researcher' : role === 'thrall' ? '🦑 Thrall' : '🎲 Random'}
                  </button>
                ))}
              </div>
            </div>

            {/* Player Count */}
            <div>
              <h3 className="text-cyan-300 font-bold mb-2 text-lg">Crew Size: {playerCount}</h3>
              <input
                type="range"
                min={4}
                max={10}
                value={playerCount}
                onChange={e => setPlayerCount(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <div className="flex justify-between text-xs text-cyan-500/40">
                <span>4</span><span>10</span>
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <h3 className="text-cyan-300 font-bold mb-2 text-lg">Difficulty</h3>
              <div className="flex gap-2">
                {(['easy', 'normal', 'hard'] as Difficulty[]).map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-2 rounded-lg font-semibold text-sm uppercase tracking-wide transition-all ${
                      difficulty === d
                        ? d === 'easy'
                          ? 'bg-green-700/40 border-2 border-green-400/50 text-green-200'
                          : d === 'normal'
                            ? 'bg-yellow-700/40 border-2 border-yellow-400/50 text-yellow-200'
                            : 'bg-red-700/40 border-2 border-red-400/50 text-red-200'
                        : 'bg-slate-800/30 border-2 border-slate-700/20 text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => setScreen('menu')}
                className="px-6 py-3 rounded-lg bg-slate-800/40 border border-slate-600/30 text-slate-300 font-semibold hover:bg-slate-700/40 transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleStart}
                disabled={isStarting}
                className="flex-1 py-3 rounded-lg font-bold text-lg uppercase tracking-wider transition-all duration-300"
                style={{
                  background: isStarting
                    ? 'linear-gradient(135deg, #003344, #005566)'
                    : 'linear-gradient(135deg, #005599, #0088cc)',
                  color: '#e0f0ff',
                  border: '1px solid rgba(0, 150, 255, 0.4)',
                  boxShadow: isStarting ? 'none' : '0 0 20px rgba(0, 150, 255, 0.3)',
                  opacity: isStarting ? 0.7 : 1,
                }}
              >
                {isStarting ? 'Descending...' : 'Begin Mission'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
