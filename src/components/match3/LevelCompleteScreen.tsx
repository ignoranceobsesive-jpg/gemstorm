'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Star, ArrowRight, RotateCcw, Home, Trophy, Sparkles } from 'lucide-react';

export default function LevelCompleteScreen() {
  const level = useGameStore(s => s.level);
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const nextLevel = useGameStore(s => s.nextLevel);
  const retryLevel = useGameStore(s => s.retryLevel);
  const goToMenu = useGameStore(s => s.goToMenu);

  const stars = levelStars[level] || 0;
  const highScore = highScores[level] || 0;
  const isNewHighScore = score >= highScore;
  const isLastLevel = level >= LEVELS.length;
  const [showStars, setShowStars] = useState(0);

  // Animate stars appearing
  useEffect(() => {
    const timers = [
      setTimeout(() => setShowStars(1), 400),
      setTimeout(() => setShowStars(2), 800),
      setTimeout(() => setShowStars(3), 1200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <motion.div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(15,10,40,0.97), rgba(5,5,20,0.99))',
          border: '1px solid rgba(124,58,237,0.3)',
          boxShadow: '0 0 60px rgba(124,58,237,0.15)',
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Background sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 20 }, (_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-amber-400"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
              }}
              transition={{
                duration: 1 + Math.random(),
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        {/* Victory badge */}
        <motion.div
          className="mb-4"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center">
            <Trophy className="w-10 h-10 text-amber-400" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-2xl font-black text-white mb-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Level Complete!
        </motion.h2>

        <motion.p
          className="text-sm text-zinc-400 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {LEVELS.find(l => l.id === level)?.name}
        </motion.p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-4 mb-6">
          {[1, 2, 3].map(s => (
            <motion.div
              key={s}
              initial={{ scale: 0, y: 20 }}
              animate={s <= showStars ? { scale: 1, y: 0 } : { scale: 0.6, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: s * 0.3 }}
            >
              <Star
                className={`w-12 h-12 transition-all duration-300 ${
                  s <= Math.min(stars, showStars)
                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                    : 'text-zinc-700'
                }`}
              />
            </motion.div>
          ))}
        </div>

        {/* Score */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div className="text-3xl font-black text-white mb-1">{score.toLocaleString()}</div>
          <div className="text-xs text-zinc-500">
            Target: {targetScore.toLocaleString()}
            {isNewHighScore && (
              <span className="ml-2 text-amber-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> New Best!
              </span>
            )}
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          className="flex flex-col gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {!isLastLevel && (
            <button
              onClick={nextLevel}
              className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                boxShadow: '0 4px 15px rgba(124,58,237,0.3)',
              }}
            >
              Next Level
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={retryLevel}
            className="w-full py-3 rounded-xl font-bold text-sm text-zinc-300 bg-white/5 border border-white/10 flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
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
