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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <motion.div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(20,5,10,0.97), rgba(10,5,15,0.99))',
          border: '1px solid rgba(239,68,68,0.2)',
          boxShadow: '0 0 60px rgba(239,68,68,0.08)',
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* X icon */}
        <motion.div
          className="mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 border-2 border-red-500/20 flex items-center justify-center">
            <XCircle className="w-10 h-10 text-red-400" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-2xl font-black text-white mb-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Out of Moves!
        </motion.h2>

        <motion.p
          className="text-sm text-zinc-400 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Level {level} · You needed {targetScore.toLocaleString()} points
        </motion.p>

        {/* Score display */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-3xl font-black text-white mb-1">{score.toLocaleString()}</div>
          <div className="text-sm text-zinc-500">{progress}% of target</div>
        </motion.div>

        {/* Progress bar */}
        <motion.div
          className="h-2 rounded-full bg-white/5 overflow-hidden mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #ef4444, #f97316)',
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
            className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #ef4444, #f97316)',
              boxShadow: '0 4px 15px rgba(239,68,68,0.3)',
            }}
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>

          <button
            onClick={goToMenu}
            className="w-full py-2.5 rounded-xl font-medium text-xs text-zinc-500 hover:text-zinc-300 flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
