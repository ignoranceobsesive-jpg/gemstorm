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

const CANDY_EMOJIS = ['🍬', '🍭', '🧁', '🍩', '🍫', '🍰', '🍪', '🎂', '🍡', '🌈'];

// Pre-computed floating candy positions
const FLOAT_COUNT = 20;
const floatConfigs = Array.from({ length: FLOAT_COUNT }, (_, i) => ({
  left: seededRandom(i * 5 + 1) * 100,
  duration: 6 + seededRandom(i * 5 + 2) * 8,
  delay: seededRandom(i * 5 + 3) * 4,
  emojiIdx: Math.floor(seededRandom(i * 5 + 4) * CANDY_EMOJIS.length),
  size: 20 + seededRandom(i * 5 + 5) * 16,
}));

export default function TitleScreen() {
  const totalStars = useGameStore(s => s.totalStars);
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const goToMenu = useGameStore(s => s.goToMenu);

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #fce4ec, #f3e5f5, #e8eaf6, #e0f7fa, #fff3e0)',
      }}
    >
      {/* Floating candy emojis */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {floatConfigs.map((config, i) => (
          <motion.div
            key={i}
            className="absolute select-none"
            style={{
              left: `${config.left}%`,
              fontSize: config.size,
            }}
            animate={{
              y: ['110vh', '-10vh'],
              rotate: [0, 360],
              opacity: [0, 0.6, 0.6, 0],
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

      {/* Decorative circles */}
      <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-pink-300/20 blur-xl" />
      <div className="absolute bottom-20 right-10 w-40 h-40 rounded-full bg-purple-300/20 blur-xl" />
      <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-amber-300/20 blur-xl" />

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
                  boxShadow: `0 4px 15px ${candy.color}55`,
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

        {/* Title */}
        <motion.h1
          className="text-5xl sm:text-7xl font-black mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-amber-500 bg-clip-text text-transparent drop-shadow-sm">
            GEMSTORM
          </span>
        </motion.h1>

        <motion.div
          className="text-lg sm:text-xl font-bold mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <span className="bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">
            🍬 Match · Chain · Conquer 🍭
          </span>
        </motion.div>

        <motion.p
          className="text-pink-400/70 text-sm font-medium mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          The sweetest puzzle game ever!
        </motion.p>

        {/* Stats */}
        {totalStars > 0 && (
          <motion.div
            className="flex items-center justify-center gap-4 mb-6 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-1.5 bg-white/60 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span className="font-bold text-amber-600">{totalStars}</span>
            </div>
            <div className="bg-white/60 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm">
              Level <span className="font-bold text-purple-600">{maxLevelUnlocked}</span> unlocked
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
            className="px-12 py-4 rounded-3xl font-black text-xl text-white flex items-center gap-3 shadow-xl transition-all"
            style={{
              background: 'linear-gradient(135deg, #ec4899, #a855f7)',
              boxShadow: '0 6px 30px rgba(236,72,153,0.4), 0 2px 10px rgba(168,85,247,0.3)',
            }}
            whileHover={{ scale: 1.07, boxShadow: '0 8px 40px rgba(236,72,153,0.5)' }}
            whileTap={{ scale: 0.95 }}
          >
            <Play className="w-6 h-6 fill-white" />
            PLAY!
          </motion.button>

          {totalStars === 0 && (
            <motion.p
              className="text-sm text-pink-400 mt-2 font-medium"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🍭 Swap candies to match 3 or more! 🍬
            </motion.p>
          )}
        </motion.div>

        {/* Features */}
        <motion.div
          className="mt-10 grid grid-cols-3 gap-6 max-w-sm mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {[
            { emoji: '💣', label: 'Candy Bombs' },
            { emoji: '⚡', label: 'Sugar Shock' },
            { emoji: '🌈', label: 'Rainbow Swirl' },
          ].map((feat) => (
            <div key={feat.label} className="text-center bg-white/50 backdrop-blur-sm rounded-2xl p-3 shadow-sm">
              <div className="text-3xl mb-1">{feat.emoji}</div>
              <div className="text-xs text-pink-500 font-bold">{feat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
