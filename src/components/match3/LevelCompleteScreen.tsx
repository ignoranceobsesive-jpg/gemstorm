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

  useEffect(() => {
    const timers = [
      setTimeout(() => setShowStars(1), 400),
      setTimeout(() => setShowStars(2), 800),
      setTimeout(() => setShowStars(3), 1200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-pink-500/20 backdrop-blur-md p-4">
      <motion.div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #fff5f7, #fff0f5, #faf5ff)',
          border: '3px solid rgba(236,72,153,0.3)',
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Confetti dots */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 30 }, (_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: `${10 + (i * 3) % 80}%`,
                top: `${5 + (i * 7) % 90}%`,
                backgroundColor: ['#ff6b9d', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff922b'][i % 6],
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
                y: [0, -20, -40],
              }}
              transition={{
                duration: 1 + Math.random(),
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        {/* Trophy */}
        <motion.div
          className="mb-4"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shadow-lg"
            style={{ border: '3px solid rgba(255,255,255,0.6)' }}>
            <Trophy className="w-10 h-10 text-white drop-shadow" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-2xl font-black text-gray-700 mb-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          🎉 Level Complete!
        </motion.h2>

        <motion.p
          className="text-sm text-pink-400 font-medium mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {LEVELS.find(l => l.id === level)?.emoji} {LEVELS.find(l => l.id === level)?.name}
        </motion.p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-5 mb-6">
          {[1, 2, 3].map(s => (
            <motion.div
              key={s}
              initial={{ scale: 0, y: 20 }}
              animate={s <= showStars ? { scale: 1, y: 0 } : { scale: 0.6, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: s * 0.3 }}
            >
              <Star
                className={`w-14 h-14 transition-all duration-300 ${
                  s <= Math.min(stars, showStars)
                    ? 'text-amber-400 fill-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.4)]'
                    : 'text-gray-300'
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
          <div className="text-3xl font-black text-gray-700 mb-1">{score.toLocaleString()}</div>
          <div className="text-xs text-gray-400">
            Target: {targetScore.toLocaleString()}
            {isNewHighScore && (
              <span className="ml-2 text-amber-500 font-bold flex items-center gap-1 justify-center mt-1">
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
              className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #ec4899, #a855f7)',
                boxShadow: '0 4px 15px rgba(236,72,153,0.3)',
              }}
            >
              Next Level
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={retryLevel}
            className="w-full py-3 rounded-2xl font-bold text-sm text-pink-600 bg-pink-50 border-2 border-pink-200 flex items-center justify-center gap-2 hover:bg-pink-100 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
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
