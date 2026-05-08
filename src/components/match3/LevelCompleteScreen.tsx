'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, CHAPTERS, getChapterForLevel, getCharacterMessage } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Star, ArrowRight, RotateCcw, Home, Trophy, Sparkles } from 'lucide-react';

// ─── Character Mascot ─────────────────────────────────────────────
function CandyFairy({ message, jumping = false }: { message?: string; jumping?: boolean }) {
  return (
    <motion.div
      className="flex flex-col items-center"
      animate={jumping ? { y: [0, -10, 0] } : {}}
      transition={jumping ? { duration: 0.6, repeat: Infinity } : {}}
    >
      <motion.div
        className="relative"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', delay: 0.2 }}
      >
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-300 via-purple-300 to-cyan-300 flex items-center justify-center shadow-xl"
          style={{ border: '3px solid rgba(255,255,255,0.7)', boxShadow: '0 8px 30px rgba(236,72,153,0.3), 0 0 40px rgba(168,85,247,0.2)' }}>
          <span className="text-5xl">🧚</span>
        </div>
        {/* Sparkle ring */}
        <motion.div
          className="absolute -inset-3 rounded-full border-2 border-dashed border-pink-300/40"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
      </motion.div>

      {/* Speech bubble */}
      {message && (
        <motion.div
          className="mt-2 relative bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg border-2 border-pink-200"
          initial={{ opacity: 0, scale: 0.5, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white/95 border-l-2 border-t-2 border-pink-200 transform rotate-45" />
          <span className="text-sm font-bold text-pink-600 whitespace-nowrap">{message}</span>
        </motion.div>
      )}
    </motion.div>
  );
}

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
  const [charMessage, setCharMessage] = useState('');

  const chapter = getChapterForLevel(level);
  const nextChapter = level < LEVELS.length ? getChapterForLevel(level + 1) : chapter;
  const isNewChapter = level % 10 === 0 && level < LEVELS.length;

  useEffect(() => {
    setCharMessage(getCharacterMessage('levelComplete'));
    const timers = [
      setTimeout(() => setShowStars(1), 400),
      setTimeout(() => setShowStars(2), 800),
      setTimeout(() => setShowStars(3), 1200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: `linear-gradient(135deg, ${chapter.colors.bg1}cc, ${chapter.colors.bg2}cc, ${chapter.colors.bg3}cc)`,
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Confetti */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 40 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 rounded-sm"
            style={{
              left: `${5 + (i * 3) % 90}%`,
              top: '-5%',
              backgroundColor: ['#ff6b9d', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff922b'][i % 6],
            }}
            animate={{
              y: [0, '110vh'],
              x: [(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 200],
              rotate: [0, 720],
              opacity: [1, 0.5, 0],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: 'easeIn',
            }}
          />
        ))}
      </div>

      <motion.div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-2xl"
        style={{
          background: `linear-gradient(135deg, ${chapter.colors.bg1}f0, ${chapter.colors.bg2}f0)`,
          border: `3px solid ${chapter.colors.accent}44`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.2), 0 0 40px ${chapter.colors.accent}22`,
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Character mascot */}
        <div className="mb-4">
          <CandyFairy message={charMessage} jumping={stars >= 2} />
        </div>

        {/* Trophy */}
        <motion.div
          className="mb-3"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shadow-lg"
            style={{ border: '3px solid rgba(255,255,255,0.6)' }}>
            <Trophy className="w-8 h-8 text-white drop-shadow" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-2xl font-black mb-1"
          style={{ color: chapter.colors.accent }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          🎉 Level Complete!
        </motion.h2>

        <motion.p
          className="text-sm font-medium mb-4 opacity-60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.4 }}
        >
          {LEVELS.find(l => l.id === level)?.emoji} {LEVELS.find(l => l.id === level)?.name}
        </motion.p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-5 mb-5">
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
                    : 'text-gray-300/50'
                }`}
              />
            </motion.div>
          ))}
        </div>

        {/* Score */}
        <motion.div
          className="mb-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div className="text-3xl font-black" style={{ color: chapter.colors.accent }}>{score.toLocaleString()}</div>
          <div className="text-xs opacity-50">
            Target: {targetScore.toLocaleString()}
            {isNewHighScore && (
              <span className="ml-2 text-amber-500 font-bold flex items-center gap-1 justify-center mt-1">
                <Sparkles className="w-3 h-3" /> New Best!
              </span>
            )}
          </div>
        </motion.div>

        {/* Story snippet for next chapter */}
        {isNewChapter && (
          <motion.div
            className="mb-5 p-3 rounded-xl text-left"
            style={{
              background: `${nextChapter.colors.bg1}66`,
              border: `1px solid ${nextChapter.colors.accent}33`,
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{nextChapter.emoji}</span>
              <span className="text-xs font-bold" style={{ color: nextChapter.colors.accent }}>
                Next: Chapter {nextChapter.id} — {nextChapter.name}
              </span>
            </div>
            <p className="text-[11px] opacity-60 leading-relaxed">
              📖 {nextChapter.storyIntro}
            </p>
          </motion.div>
        )}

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
                background: `linear-gradient(135deg, ${chapter.colors.accent}, ${chapter.colors.bg2})`,
                boxShadow: `0 4px 15px ${chapter.colors.accent}44`,
              }}
            >
              Next Level
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={retryLevel}
            className="w-full py-3 rounded-2xl font-bold text-sm bg-white/50 backdrop-blur-sm border-2 flex items-center justify-center gap-2 hover:bg-white/70 transition-all"
            style={{ color: chapter.colors.accent, borderColor: `${chapter.colors.accent}44` }}
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>

          <button
            onClick={goToMenu}
            className="w-full py-2.5 rounded-xl font-medium text-xs opacity-50 hover:opacity-80 flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
