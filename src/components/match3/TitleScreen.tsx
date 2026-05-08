'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, CHAPTERS, Season, getSeasonParticleType, WeatherParticle } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Star, Volume2, VolumeX } from 'lucide-react';
import { startMusic, stopMusic, isMusicPlaying } from '@/game/match3/sound';

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

const CANDY_EMOJIS = ['🍬', '🍭', '🧁', '🍩', '🍫', '🍰', '🍪', '🎂', '🍡', '🌈'];

const FLOAT_COUNT = 25;
const floatConfigs = Array.from({ length: FLOAT_COUNT }, (_, i) => ({
  left: seededRandom(i * 5 + 1) * 100,
  duration: 6 + seededRandom(i * 5 + 2) * 8,
  delay: seededRandom(i * 5 + 3) * 4,
  emojiIdx: Math.floor(seededRandom(i * 5 + 4) * CANDY_EMOJIS.length),
  size: 20 + seededRandom(i * 5 + 5) * 16,
}));

// ─── Animated Season Particles on Title ────────────────────────────
function TitleParticles() {
  const [particles, setParticles] = useState<WeatherParticle[]>(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      speed: 0.2 + Math.random() * 0.8,
      size: 2 + Math.random() * 5,
      opacity: 0.15 + Math.random() * 0.4,
      drift: (Math.random() - 0.5) * 0.3,
      rotation: Math.random() * 360,
      type: ['petal', 'spark', 'star', 'magic', 'cosmic'][Math.floor(i / 6)] as WeatherParticle['type'],
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => prev.map(p => {
        let newY = p.y + p.speed * 0.5;
        let newX = p.x + p.drift * 0.5;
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
          {p.type === 'petal' ? (
            <div style={{ width: p.size, height: p.size * 0.6, background: '#ff80ab', borderRadius: '50% 0 50% 50%' }} />
          ) : p.type === 'spark' ? (
            <div style={{ width: p.size * 0.5, height: p.size * 0.5, background: '#ffd54f', borderRadius: '50%', boxShadow: '0 0 6px #ffd54f' }} />
          ) : p.type === 'star' ? (
            <span style={{ fontSize: p.size * 1.2, filter: 'drop-shadow(0 0 4px rgba(255,215,0,0.5))' }}>✨</span>
          ) : p.type === 'magic' ? (
            <div style={{ width: p.size * 0.4, height: p.size * 0.4, background: '#ce93d8', borderRadius: '50%', boxShadow: '0 0 8px #ce93d8' }} />
          ) : (
            <div style={{ width: p.size * 0.6, height: p.size * 0.6, background: '#7c4dff', borderRadius: '50%', boxShadow: '0 0 8px #7c4dff' }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function TitleScreen() {
  const totalStars = useGameStore(s => s.totalStars);
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const goToMenu = useGameStore(s => s.goToMenu);
  const musicEnabled = useGameStore(s => s.musicEnabled);
  const toggleMusic = useGameStore(s => s.toggleMusic);
  const [mounted] = useState(() => true);

  const handlePlay = () => {
    if (musicEnabled) {
      startMusic('spring');
    }
    goToMenu();
  };

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1a0033 0%, #0d0d2b 15%, #1a1a4e 30%, #4a148c 45%, #7b1fa2 55%, #e91e63 70%, #ff6f00 85%, #ffd600 100%)',
      }}
    >
      {/* Animated star field background */}
      <div className="absolute inset-0">
        {mounted && Array.from({ length: 40 }, (_, i) => (
          <motion.div
            key={`star-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              width: 1 + seededRandom(i * 3) * 3,
              height: 1 + seededRandom(i * 3) * 3,
              left: `${seededRandom(i * 7) * 100}%`,
              top: `${seededRandom(i * 11) * 100}%`,
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2 + seededRandom(i * 13) * 3,
              repeat: Infinity,
              delay: seededRandom(i * 17) * 2,
            }}
          />
        ))}
      </div>

      {/* Title particles */}
      <TitleParticles />

      {/* Floating candy emojis */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {floatConfigs.map((config, i) => (
          <motion.div
            key={i}
            className="absolute select-none"
            style={{ left: `${config.left}%`, fontSize: config.size }}
            animate={{
              y: ['110vh', '-10vh'],
              rotate: [0, 360],
              opacity: [0, 0.5, 0.5, 0],
            }}
            transition={{
              duration: config.duration,
              repeat: Infinity,
              delay: config.delay,
              ease: 'linear',
            }}
          >
            {CANDY_EMOJIS[config.emojiIdx]}
          </motion.div>
        ))}
      </div>

      {/* Decorative neon orbs */}
      <div className="absolute top-[10%] left-[10%] w-48 h-48 rounded-full bg-purple-500/20 blur-3xl" />
      <div className="absolute bottom-[15%] right-[5%] w-56 h-56 rounded-full bg-pink-500/15 blur-3xl" />
      <div className="absolute top-[40%] right-[20%] w-40 h-40 rounded-full bg-amber-500/15 blur-3xl" />
      <div className="absolute bottom-[40%] left-[5%] w-32 h-32 rounded-full bg-cyan-500/15 blur-3xl" />

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Candy gems row */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 12 }}
          className="mb-4"
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            {GEM_COLORS.map((candy, i) => (
              <motion.div
                key={candy.id}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${candy.color}, ${candy.glow})`,
                  border: '2px solid rgba(255,255,255,0.6)',
                  boxShadow: `0 4px 15px ${candy.color}55, 0 0 20px ${candy.color}33`,
                }}
                initial={{ y: -60, opacity: 0, rotate: -20 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.1 * i, type: 'spring' }}
              >
                <div className="w-full h-full flex items-center justify-center text-white text-lg sm:text-xl font-bold drop-shadow">
                  {candy.emoji}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Title with neon glow */}
        <motion.h1
          className="text-5xl sm:text-7xl font-black mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            filter: 'drop-shadow(0 0 30px rgba(236,72,153,0.5)) drop-shadow(0 0 60px rgba(168,85,247,0.3))',
          }}
        >
          <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            GEMSTORM
          </span>
        </motion.h1>

        <motion.div
          className="text-lg sm:text-xl font-bold mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <span className="bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">
            🍬 Match · Chain · Conquer 🍭
          </span>
        </motion.div>

        <motion.p
          className="text-pink-300/70 text-sm font-medium mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          100 Levels · 10 Seasons · Infinite Fun!
        </motion.p>

        {/* Stats */}
        {totalStars > 0 && (
          <motion.div
            className="flex items-center justify-center gap-4 mb-6 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm border border-white/10">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-bold text-amber-300">{totalStars}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm border border-white/10 text-purple-300">
              Level <span className="font-bold text-pink-300">{maxLevelUnlocked}</span> unlocked
            </div>
          </motion.div>
        )}

        {/* Play button + Music toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col items-center gap-3"
        >
          <motion.button
            onClick={handlePlay}
            className="px-12 py-4 rounded-3xl font-black text-xl text-white flex items-center gap-3 shadow-xl transition-all"
            style={{
              background: 'linear-gradient(135deg, #e91e63, #9c27b0, #3f51b5)',
              boxShadow: '0 6px 30px rgba(233,30,99,0.4), 0 0 60px rgba(156,39,176,0.2), 0 2px 10px rgba(63,81,181,0.3)',
            }}
            whileHover={{ scale: 1.07, boxShadow: '0 8px 40px rgba(233,30,99,0.5), 0 0 80px rgba(156,39,176,0.3)' }}
            whileTap={{ scale: 0.95 }}
          >
            <Play className="w-6 h-6 fill-white" />
            PLAY!
          </motion.button>

          {/* Music toggle */}
          <motion.button
            onClick={toggleMusic}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/60 hover:text-white/90 transition-colors text-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            {musicEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {musicEnabled ? 'Music ON' : 'Music OFF'}
          </motion.button>

          {totalStars === 0 && (
            <motion.p
              className="text-sm text-pink-300/70 mt-2 font-medium"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🍭 Swipe or tap to swap candies! 🍬
            </motion.p>
          )}
        </motion.div>

        {/* Season previews */}
        <motion.div
          className="mt-10 grid grid-cols-5 gap-2 max-w-sm mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {CHAPTERS.slice(0, 5).map((ch) => (
            <div
              key={ch.id}
              className="text-center bg-white/5 backdrop-blur-sm rounded-xl p-2 border border-white/10"
            >
              <div className="text-xl mb-0.5">{ch.emoji}</div>
              <div className="text-[8px] text-white/50 font-bold">{ch.name.split(' ')[0]}</div>
            </div>
          ))}
        </motion.div>
        <motion.div
          className="mt-2 grid grid-cols-5 gap-2 max-w-sm mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          {CHAPTERS.slice(5).map((ch) => (
            <div
              key={ch.id}
              className="text-center bg-white/5 backdrop-blur-sm rounded-xl p-2 border border-white/10"
            >
              <div className="text-xl mb-0.5">{ch.emoji}</div>
              <div className="text-[8px] text-white/50 font-bold">{ch.name.split(' ')[0]}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
