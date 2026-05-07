'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Star, Lock, Play, ArrowLeft } from 'lucide-react';

export default function LevelSelect() {
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const totalStars = useGameStore(s => s.totalStars);
  const startLevel = useGameStore(s => s.startLevel);
  const goToTitle = useGameStore(s => s.goToTitle);

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-start sm:justify-center p-4 pt-16 sm:pt-4 overflow-y-auto"
      style={{
        background: 'linear-gradient(135deg, #fce4ec, #f3e5f5, #e8eaf6, #e0f7fa, #fff3e0)',
      }}
    >
      {/* Back button */}
      <motion.button
        onClick={goToTitle}
        className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-white/70 hover:bg-white/90 border border-pink-200 flex items-center justify-center text-pink-500 hover:text-pink-600 transition-colors z-10 shadow-sm"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <ArrowLeft className="w-5 h-5" />
      </motion.button>

      {/* Title */}
      <motion.div
        className="text-center mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-pink-500 via-purple-500 to-amber-500 bg-clip-text text-transparent mb-1">
          Choose Your Level
        </h1>
        <p className="text-pink-400 text-sm font-medium">Pick a sweet challenge! 🍬</p>
        <div className="flex items-center justify-center gap-1.5 mt-2">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span className="text-sm font-bold text-amber-600">{totalStars}</span>
          <span className="text-xs text-pink-400">/ {LEVELS.length * 3}</span>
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
                  ? 'bg-white/80 border-2 border-pink-200 hover:border-pink-400 hover:bg-white/95 cursor-pointer shadow-md hover:shadow-lg'
                  : 'bg-white/30 border-2 border-gray-200 opacity-50 cursor-not-allowed'
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              whileHover={isUnlocked ? { scale: 1.03, y: -2 } : {}}
              whileTap={isUnlocked ? { scale: 0.97 } : {}}
            >
              {/* Lock overlay */}
              {!isUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/50 z-10">
                  <Lock className="w-6 h-6 text-gray-400" />
                </div>
              )}

              {/* Level number + emoji */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-pink-400 uppercase">Level {level.id}</span>
                <span className="text-xl">{level.emoji}</span>
              </div>

              {/* Level name */}
              <div className="text-sm font-bold text-gray-700 mb-1">{level.name}</div>
              <div className="text-[10px] text-pink-400 mb-3">{level.description}</div>

              {/* Stars */}
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3].map(s => (
                  <Star
                    key={s}
                    className={`w-5 h-5 transition-all ${
                      s <= stars
                        ? 'text-amber-400 fill-amber-400 drop-shadow-sm'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>

              {/* Target & High Score */}
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-gray-400">Target: {level.targetScore.toLocaleString()}</span>
                {highScore > 0 && (
                  <span className="text-purple-500 font-bold">Best: {highScore.toLocaleString()}</span>
                )}
              </div>

              {/* Play indicator */}
              {isUnlocked && (
                <div className="absolute top-3 right-3">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center shadow-sm">
                    <Play className="w-3 h-3 fill-white text-white" />
                  </div>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Footer */}
      <motion.p
        className="text-xs text-pink-400/70 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        ⭐ Exceed the target score for more stars! ⭐
      </motion.p>
    </div>
  );
}
