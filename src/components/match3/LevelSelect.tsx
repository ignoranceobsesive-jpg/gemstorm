'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, GEM_COLORS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Star, Lock, Zap, Trophy, Play, ArrowLeft } from 'lucide-react';

export default function LevelSelect() {
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const totalStars = useGameStore(s => s.totalStars);
  const startLevel = useGameStore(s => s.startLevel);
  const goToTitle = useGameStore(s => s.goToTitle);

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-start sm:justify-center p-4 pt-16 sm:pt-4 overflow-y-auto bg-gradient-to-b from-[#0a0520] via-[#0d0830] to-[#050510]">
      {/* Back button */}
      <motion.button
        onClick={goToTitle}
        className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors z-10"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <ArrowLeft className="w-5 h-5" />
      </motion.button>

      {/* Title */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent mb-2">
          GEMSTORM
        </h1>
        <p className="text-zinc-500 text-sm font-medium">Choose your battlefield</p>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="text-sm font-bold text-amber-300">{totalStars}</span>
          <span className="text-xs text-zinc-500">/ {LEVELS.length * 3}</span>
        </div>
      </motion.div>

      {/* Level Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg w-full mb-6">
        {LEVELS.map((level, index) => {
          const isUnlocked = level.id <= maxLevelUnlocked;
          const stars = levelStars[level.id] || 0;
          const highScore = highScores[level.id] || 0;

          return (
            <motion.button
              key={level.id}
              onClick={() => isUnlocked && startLevel(level.id)}
              disabled={!isUnlocked}
              className={`relative rounded-2xl p-4 text-left transition-all ${
                isUnlocked
                  ? 'bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] hover:border-purple-500/30 cursor-pointer'
                  : 'bg-white/[0.01] border border-white/[0.03] opacity-50 cursor-not-allowed'
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={isUnlocked ? { scale: 1.03 } : {}}
              whileTap={isUnlocked ? { scale: 0.97 } : {}}
            >
              {/* Lock overlay */}
              {!isUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 z-10">
                  <Lock className="w-6 h-6 text-zinc-600" />
                </div>
              )}

              {/* Level number */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-zinc-500 uppercase">Level {level.id}</span>
                {isUnlocked && (
                  <Play className="w-4 h-4 text-purple-400" />
                )}
              </div>

              {/* Level name */}
              <div className="text-sm font-bold text-zinc-200 mb-1">{level.name}</div>
              <div className="text-[10px] text-zinc-500 mb-3">{level.description}</div>

              {/* Stars */}
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3].map(s => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= stars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-zinc-700'
                    }`}
                  />
                ))}
              </div>

              {/* Target & High Score */}
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-zinc-600">Target: {level.targetScore.toLocaleString()}</span>
                {highScore > 0 && (
                  <span className="text-purple-400 font-semibold">Best: {highScore.toLocaleString()}</span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Footer hint */}
      <motion.p
        className="text-xs text-zinc-600 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        Earn stars by exceeding the target score! ⭐⭐⭐
      </motion.p>
    </div>
  );
}
