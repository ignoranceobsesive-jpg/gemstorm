'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { motion } from 'framer-motion';
import { RotateCcw, Home, Target, XCircle } from 'lucide-react';

export default function GameOverScreen() {
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const level = useGameStore(s => s.level);
  const retryLevel = useGameStore(s => s.retryLevel);
  const goToMenu = useGameStore(s => s.goToMenu);

  const progress = Math.floor((score / targetScore) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-orange-500/15 backdrop-blur-md p-4">
      <motion.div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #fff5f0, #fff0f5, #faf5ff)',
          border: '3px solid rgba(251,146,60,0.3)',
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Sad candy icon */}
        <motion.div
          className="mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-orange-300 to-amber-400 flex items-center justify-center shadow-lg"
            style={{ border: '3px solid rgba(255,255,255,0.6)' }}>
            <span className="text-4xl">😢</span>
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-2xl font-black text-gray-700 mb-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Out of Moves!
        </motion.h2>

        <motion.p
          className="text-sm text-orange-400 font-medium mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Level {level} · You needed {targetScore.toLocaleString()} points 🍬
        </motion.p>

        {/* Score display */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-3xl font-black text-gray-700 mb-1">{score.toLocaleString()}</div>
          <div className="text-sm text-gray-400">{progress}% of target</div>
        </motion.div>

        {/* Progress bar */}
        <motion.div
          className="h-3 rounded-full bg-pink-100 overflow-hidden mb-8 border border-pink-200/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #fb923c, #f97316)',
              width: `${progress}%`,
            }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, delay: 0.7 }}
          />
        </motion.div>

        {/* Action buttons */}
        <motion.div
          className="flex flex-col gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <button
            onClick={retryLevel}
            className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #fb923c, #f97316)',
              boxShadow: '0 4px 15px rgba(251,146,60,0.3)',
            }}
          >
            <RotateCcw className="w-4 h-4" />
            Try Again! 💪
          </button>

          <button
            onClick={goToMenu}
            className="w-full py-2.5 rounded-xl font-medium text-xs text-gray-400 hover:text-pink-500 flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
