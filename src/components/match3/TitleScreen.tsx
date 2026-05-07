'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Play, Star } from 'lucide-react';

// Deterministic pseudo-random based on seed
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

// Pre-computed orb positions (deterministic, no hydration mismatch)
const ORB_COUNT = 30;
const orbConfigs = Array.from({ length: ORB_COUNT }, (_, i) => ({
  width: 8 + seededRandom(i * 3 + 1) * 20,
  height: 8 + seededRandom(i * 3 + 2) * 20,
  left: seededRandom(i * 3 + 3) * 100,
  duration: 5 + seededRandom(i * 3 + 4) * 10,
  delay: seededRandom(i * 3 + 5) * 5,
}));

export default function TitleScreen() {
  const totalStars = useGameStore(s => s.totalStars);
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const goToMenu = useGameStore(s => s.goToMenu);

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-gradient-to-b from-[#0a0520] via-[#0d0830] to-[#050510]">
      {/* Animated background gems */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {orbConfigs.map((orb, i) => {
          const gem = GEM_COLORS[i % GEM_COLORS.length];
          return (
            <motion.div
              key={i}
              className="absolute rounded-full opacity-20"
              style={{
                width: orb.width,
                height: orb.height,
                backgroundColor: gem.color,
                boxShadow: `0 0 20px ${gem.color}66`,
                left: `${orb.left}%`,
              }}
              animate={{
                y: [200, -200],
                opacity: [0, 0.3, 0],
              }}
              transition={{
                duration: orb.duration,
                repeat: Infinity,
                delay: orb.delay,
                ease: 'linear',
              }}
            />
          );
        })}
      </div>

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 12 }}
          className="mb-2"
        >
          <div className="flex items-center justify-center gap-1 mb-4">
            {GEM_COLORS.map((gem, i) => (
              <motion.div
                key={gem.id}
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full"
                style={{
                  background: `radial-gradient(circle at 35% 35%, ${gem.color}, ${gem.glow})`,
                  boxShadow: `0 0 12px ${gem.color}44`,
                }}
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 * i, type: 'spring' }}
              />
            ))}
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          className="text-5xl sm:text-7xl font-black mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">
            GEMSTORM
          </span>
        </motion.h1>

        <motion.p
          className="text-zinc-500 text-sm sm:text-base font-medium mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Match · Chain · Conquer
        </motion.p>

        {/* Stats */}
        {totalStars > 0 && (
          <motion.div
            className="flex items-center justify-center gap-4 mb-8 text-xs text-zinc-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-bold text-amber-300">{totalStars}</span>
            </div>
            <span className="text-zinc-700">|</span>
            <div>
              Level <span className="font-bold text-purple-400">{maxLevelUnlocked}</span> unlocked
            </div>
          </motion.div>
        )}

        {/* Play button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col items-center gap-3"
        >
          <motion.button
            onClick={goToMenu}
            className="px-10 py-4 rounded-2xl font-black text-lg text-white flex items-center gap-3 transition-all"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              boxShadow: '0 4px 25px rgba(124,58,237,0.4), 0 0 50px rgba(124,58,237,0.1)',
            }}
            whileHover={{ scale: 1.05, boxShadow: '0 6px 35px rgba(124,58,237,0.5)' }}
            whileTap={{ scale: 0.95 }}
          >
            <Play className="w-5 h-5 fill-white" />
            PLAY
          </motion.button>

          {totalStars === 0 && (
            <motion.p
              className="text-xs text-zinc-600 mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Swap gems to match 3 or more!
            </motion.p>
          )}
        </motion.div>

        {/* Features */}
        <motion.div
          className="mt-12 grid grid-cols-3 gap-4 max-w-sm mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {[
            { emoji: '💣', label: 'Bomb Gems' },
            { emoji: '⚡', label: 'Lightning' },
            { emoji: '🌈', label: 'Rainbow' },
          ].map((feat) => (
            <div key={feat.label} className="text-center">
              <div className="text-2xl mb-1">{feat.emoji}</div>
              <div className="text-[10px] text-zinc-600 font-medium">{feat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
