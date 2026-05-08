'use client';

import React, { useState, useEffect } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, CHAPTERS, WeatherParticle } from '@/game/match3/types';
import { Star, Volume2, VolumeX, Zap, Coins, Fish, ShoppingBag } from 'lucide-react';
import { startMusic, stopMusic } from '@/game/match3/sound';

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

const CANDY_ITEMS = ['⚡', '💣', '🔥', '💎', '⚡', '🚀', '💀', '⚡', '💥', '🔥'];

const GEM_NAMES = ['ruby', 'sapphire', 'emerald', 'amethyst', 'topaz', 'diamond'] as const;

// ─── Animated Energy Particles on Title ────────────────────────────
function TitleParticles() {
  const [particles, setParticles] = useState<WeatherParticle[]>(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      speed: 0.3 + Math.random() * 1,
      size: 1 + Math.random() * 4,
      opacity: 0.15 + Math.random() * 0.5,
      drift: (Math.random() - 0.5) * 0.4,
      rotation: Math.random() * 360,
      type: ['spark', 'neon', 'cosmic', 'magic'][Math.floor(i / 8)] as WeatherParticle['type'],
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => prev.map(p => {
        let newY = p.y + p.speed * 0.4;
        let newX = p.x + p.drift * 0.4;
        let newRotation = p.rotation + 0.5;
        if (newY > 105) { newY = -5; newX = Math.random() * 100; }
        if (newX > 105) newX = -5;
        if (newX < -5) newX = 105;
        return { ...p, x: newX, y: newY, rotation: newRotation };
      }));
    }, 60);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            opacity: p.opacity,
            transform: `rotate(${p.rotation}deg)`,
          }}
        >
          {p.type === 'spark' ? (
            <div style={{ width: p.size * 0.5, height: p.size * 0.5, background: '#00ff88', borderRadius: '50%', boxShadow: '0 0 8px #00ff88, 0 0 16px #00ff8844' }} />
          ) : p.type === 'neon' ? (
            <div style={{ width: p.size, height: p.size, background: '#e040fb', borderRadius: '50%', boxShadow: '0 0 10px #e040fb, 0 0 20px #e040fb44' }} />
          ) : p.type === 'cosmic' ? (
            <div style={{ width: p.size * 0.6, height: p.size * 0.6, background: '#7c4dff', borderRadius: '50%', boxShadow: '0 0 10px #7c4dff, 0 0 20px rgba(255,214,0,0.3)' }} />
          ) : (
            <div style={{ width: p.size * 0.4, height: p.size * 0.4, background: '#d500f9', borderRadius: '50%', boxShadow: '0 0 8px #d500f9, 0 0 16px #d500f944' }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function TitleScreen() {
  const totalStars = useGameStore(s => s.totalStars);
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const coins = useGameStore(s => s.coins);
  const aquariumItems = useGameStore(s => s.aquariumItems);
  const goToMenu = useGameStore(s => s.goToMenu);
  const goToAquarium = useGameStore(s => s.goToAquarium);
  const goToShop = useGameStore(s => s.goToShop);
  const musicEnabled = useGameStore(s => s.musicEnabled);
  const toggleMusic = useGameStore(s => s.toggleMusic);

  const handlePlay = () => {
    if (musicEnabled) {
      startMusic('neon');
    }
    goToMenu();
  };

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/backgrounds/main_menu.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#050510',
      }}
    >
      {/* Gradient overlay on top of background image */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(5,5,16,0.7) 0%, rgba(10,10,37,0.5) 30%, rgba(21,0,32,0.6) 50%, rgba(10,10,37,0.5) 70%, rgba(5,5,16,0.7) 100%)' }} />
      {/* Animated star field - CSS only */}
      <div className="absolute inset-0">
        {Array.from({ length: 40 }, (_, i) => (
          <div
            key={`star-${i}`}
            className="absolute rounded-full animate-pulse-glow"
            style={{
              width: 1 + seededRandom(i * 3) * 2,
              height: 1 + seededRandom(i * 3) * 2,
              left: `${seededRandom(i * 7) * 100}%`,
              top: `${seededRandom(i * 11) * 100}%`,
              background: i % 3 === 0 ? '#00e5ff' : i % 3 === 1 ? '#e040fb' : '#ffd600',
              animationDuration: `${2 + seededRandom(i * 13) * 3}s`,
              animationDelay: `${seededRandom(i * 17) * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Energy particles */}
      <TitleParticles />

      {/* Floating items - CSS only */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 15 }, (_, i) => (
          <div
            key={`float-${i}`}
            className="absolute select-none animate-fade-in"
            style={{
              left: `${seededRandom(i * 5 + 1) * 100}%`,
              fontSize: 18 + seededRandom(i * 5 + 5) * 14,
              animation: `float ${6 + seededRandom(i * 5 + 2) * 8}s linear ${seededRandom(i * 5 + 3) * 4}s infinite`,
              opacity: 0.35,
            }}
          >
            {CANDY_ITEMS[Math.floor(seededRandom(i * 5 + 4) * CANDY_ITEMS.length)]}
          </div>
        ))}
      </div>

      {/* Decorative neon orbs */}
      <div className="absolute top-[8%] left-[8%] w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="absolute bottom-[12%] right-[5%] w-56 h-56 rounded-full bg-purple-500/10 blur-3xl" />
      <div className="absolute top-[40%] right-[15%] w-40 h-40 rounded-full bg-amber-500/8 blur-3xl" />
      <div className="absolute bottom-[35%] left-[3%] w-36 h-36 rounded-full bg-red-500/8 blur-3xl" />

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.5) 100%)' }} />

      {/* Content - NO framer-motion, all CSS */}
      <div className="relative z-10 text-center">
        {/* Gem row */}
        <div className="mb-6">
          <div className="flex items-center justify-center gap-2">
            {GEM_COLORS.map((candy, i) => (
              <div
                key={candy.id}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl shadow-lg animate-float"
                style={{
                  animationDelay: `${i * 0.15}s`,
                  animationDuration: '1.5s',
                }}
              >
                <img
                  src={`/images/gems/${GEM_NAMES[i]}_64.png`}
                  alt={candy.label}
                  className="w-full h-full object-contain drop-shadow-lg"
                  style={{ filter: `drop-shadow(0 4px 8px ${candy.color}66)` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="mb-2 animate-title-glow" style={{ filter: 'drop-shadow(0 0 30px rgba(0,229,255,0.5)) drop-shadow(0 0 60px rgba(224,64,251,0.3))' }}>
          <img
            src="/images/showcase/logo_wide.png"
            alt="GEMSTORM"
            className="w-64 sm:w-80 mx-auto"
          />
        </div>
        <h1 className="text-5xl sm:text-7xl font-black mb-2 animate-title-glow sr-only">
          <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400 bg-clip-text text-transparent">
            GEMSTORM
          </span>
        </h1>

        <div className="text-base sm:text-lg font-black mb-2">
          <span className="bg-gradient-to-r from-cyan-400 via-red-400 to-amber-400 bg-clip-text text-transparent">
            ⚡ Match · Chain · Dominate 🔥
          </span>
        </div>

        <p className="text-cyan-300/50 text-sm font-bold mb-8">
          100 Levels · 10 Realms · Infinite Power!
        </p>

        {/* Stats */}
        {totalStars > 0 && (
          <div className="flex items-center justify-center gap-3 mb-4 text-sm flex-wrap">
            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-sm px-3 py-1.5 rounded-full border border-cyan-500/20">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-bold text-amber-300">{totalStars}</span>
            </div>
            <div className="bg-white/5 backdrop-blur-sm px-3 py-1.5 rounded-full border border-cyan-500/20 text-cyan-300/60">
              Level <span className="font-bold text-cyan-400">{maxLevelUnlocked}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-sm px-3 py-1.5 rounded-full border border-yellow-500/20">
              <Coins className="w-3.5 h-3.5 text-yellow-400" />
              <span className="font-bold text-yellow-300">{coins}</span>
            </div>
          </div>
        )}

        {/* Quick nav */}
        {totalStars > 0 && (
          <div className="flex items-center justify-center gap-3 mb-5">
            <button
              onClick={goToAquarium}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-cyan-300 hover:scale-105 active:scale-95 transition-transform"
              style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)' }}
            >
              <Fish className="w-3.5 h-3.5" />Aquarium {aquariumItems.length > 0 && <span className="text-[10px] opacity-50">({aquariumItems.length}🐟)</span>}
            </button>
            <button
              onClick={goToShop}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-yellow-300 hover:scale-105 active:scale-95 transition-transform"
              style={{ background: 'rgba(255,214,0,0.08)', border: '1px solid rgba(255,214,0,0.2)' }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />Shop
            </button>
          </div>
        )}

        {/* Play button + Music toggle */}
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handlePlay}
            className="px-12 py-4 rounded-3xl font-black text-xl text-white flex items-center gap-3 shadow-xl transition-transform hover:scale-105 active:scale-95 animate-pulse-glow"
            style={{
              background: 'linear-gradient(135deg, #00e5ff, #aa00ff, #ff3d7f)',
              boxShadow: '0 6px 30px rgba(0,229,255,0.3), 0 0 60px rgba(170,0,255,0.2), 0 2px 10px rgba(255,61,127,0.2)',
            }}
          >
            <Zap className="w-6 h-6 fill-white" />
            PLAY!
          </button>

          {/* Music toggle */}
          <button
            onClick={toggleMusic}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 backdrop-blur-sm border border-cyan-500/15 text-white/40 hover:text-white/70 transition-colors text-xs active:scale-95"
          >
            {musicEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {musicEnabled ? 'Music ON' : 'Music OFF'}
          </button>

          {totalStars === 0 && (
            <p className="text-sm text-cyan-300/40 mt-2 font-bold animate-pulse-glow">
              ⚡ Swipe or tap to swap gems! 🔥
            </p>
          )}
        </div>

        {/* Season previews */}
        <div className="mt-10 grid grid-cols-5 gap-2 max-w-sm mx-auto">
          {CHAPTERS.slice(0, 5).map((ch) => (
            <div
              key={ch.id}
              className="text-center rounded-xl p-2"
              style={{
                background: `${ch.colors.bg1}88`,
                border: `1px solid ${ch.colors.accent}22`,
              }}
            >
              <div className="text-xl mb-0.5">{ch.emoji}</div>
              <div className="text-[7px] font-black uppercase tracking-wider" style={{ color: `${ch.colors.accent}88` }}>{ch.name.split(' ')[0]}</div>
            </div>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-2 max-w-sm mx-auto">
          {CHAPTERS.slice(5).map((ch) => (
            <div
              key={ch.id}
              className="text-center rounded-xl p-2"
              style={{
                background: `${ch.colors.bg1}88`,
                border: `1px solid ${ch.colors.accent}22`,
              }}
            >
              <div className="text-xl mb-0.5">{ch.emoji}</div>
              <div className="text-[7px] font-black uppercase tracking-wider" style={{ color: `${ch.colors.accent}88` }}>{ch.name.split(' ')[0]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
