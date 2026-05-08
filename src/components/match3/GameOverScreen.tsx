'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, getChapterForLevel, getCharacterMessage } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { RotateCcw, Home, Flame, Skull } from 'lucide-react';

function StormMascotDefiant({ message }: { message: string }) {
  const chapter = getChapterForLevel(useGameStore.getState().level);
  return (
    <motion.div
      className="flex flex-col items-center mb-4"
      initial={{ scale: 0, y: -20 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: 'spring', delay: 0.2 }}
    >
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${chapter.colors.bg1}, ${chapter.colors.bg2})`,
          border: '3px solid rgba(255,23,68,0.4)',
          boxShadow: '0 8px 20px rgba(255,23,68,0.15)',
        }}
      >
        <span className="text-4xl">🐉</span>
      </div>
      <motion.div
        className="mt-2 relative rounded-2xl px-4 py-2 shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${chapter.colors.bg1}f0, ${chapter.colors.bg2}f0)`,
          border: '2px solid rgba(255,23,68,0.3)',
          boxShadow: '0 4px 15px rgba(255,23,68,0.1)',
        }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 border-l-2 border-t-2 transform rotate-45"
          style={{ background: chapter.colors.bg1, borderColor: 'rgba(255,23,68,0.3)' }} />
        <span className="text-sm font-black" style={{ color: '#ff1744', textShadow: '0 0 10px rgba(255,23,68,0.3)' }}>
          {message}
        </span>
      </motion.div>
    </motion.div>
  );
}

export default function GameOverScreen() {
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const level = useGameStore(s => s.level);
  const retryLevel = useGameStore(s => s.retryLevel);
  const goToMenu = useGameStore(s => s.goToMenu);

  const progress = Math.floor((score / targetScore) * 100);
  const chapter = getChapterForLevel(level);
  const [charMessage] = useState(() => getCharacterMessage('gameOver'));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: `linear-gradient(135deg, ${chapter.colors.bg1}ee, ${chapter.colors.bg2}ee, ${chapter.colors.bg3}ee)`,
        backdropFilter: 'blur(12px)',
      }}
    >
      <motion.div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-2xl"
        style={{
          background: `linear-gradient(135deg, ${chapter.colors.bg1}f5, ${chapter.colors.bg2}f5)`,
          border: `3px solid rgba(255,23,68,0.33)`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 30px rgba(255,23,68,0.1)`,
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Inner danger glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,23,68,0.05), transparent 60%)' }} />

        {/* Character */}
        <StormMascotDefiant message={charMessage} />

        {/* Title */}
        <motion.h2
          className="text-2xl font-black mb-2"
          style={{ color: '#ff1744', textShadow: '0 0 15px rgba(255,23,68,0.3)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Skull className="w-6 h-6 inline mr-1" />
          Out of Moves!
        </motion.h2>

        <motion.p
          className="text-sm font-bold mb-6 opacity-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 0.4 }}
        >
          Level {level} · Needed {targetScore.toLocaleString()} pts
        </motion.p>

        {/* Score display */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-3xl font-black" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}33` }}>
            {score.toLocaleString()}
          </div>
          <div className="text-sm opacity-30">{progress}% of target</div>
        </motion.div>

        {/* Progress bar - DANGER STYLE */}
        <motion.div
          className="h-3 rounded-full overflow-hidden mb-8"
          style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.15)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, #ff1744, ${chapter.colors.accent})`,
              boxShadow: '0 0 10px rgba(255,23,68,0.3)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, delay: 0.7 }}
          >
            <div className="absolute inset-x-0 top-0 h-[50%] rounded-t-full"
              style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.2), transparent)' }} />
          </motion.div>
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
              background: 'linear-gradient(135deg, #ff1744, #ff3d7f)',
              boxShadow: '0 4px 20px rgba(255,23,68,0.3)',
            }}
          >
            <Flame className="w-4 h-4" />
            Rise Again! 💪
          </button>

          <button
            onClick={goToMenu}
            className="w-full py-2.5 rounded-xl font-bold text-xs opacity-30 hover:opacity-60 flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
