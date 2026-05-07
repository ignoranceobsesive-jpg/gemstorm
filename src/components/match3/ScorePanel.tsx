'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Target, Trophy, Sparkles } from 'lucide-react';

export default function ScorePanel() {
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const movesLeft = useGameStore(s => s.movesLeft);
  const combo = useGameStore(s => s.combo);
  const level = useGameStore(s => s.level);
  const goToMenu = useGameStore(s => s.goToMenu);
  const retryLevel = useGameStore(s => s.retryLevel);

  const levelDef = LEVELS.find(l => l.id === level);
  const progress = Math.min(score / targetScore, 1);
  const isLowMoves = movesLeft <= 5;

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={goToMenu}
          className="w-10 h-10 rounded-xl bg-white hover:bg-pink-50 border-2 border-pink-200 flex items-center justify-center text-pink-500 hover:text-pink-600 transition-all shadow-sm hover:shadow"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">Level {level}</div>
          <div className="text-sm font-black text-gray-700">{levelDef?.emoji} {levelDef?.name}</div>
        </div>
        <button
          onClick={retryLevel}
          className="w-10 h-10 rounded-xl bg-white hover:bg-pink-50 border-2 border-pink-200 flex items-center justify-center text-pink-500 hover:text-pink-600 transition-all shadow-sm hover:shadow"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Progress section */}
      <div className="bg-white rounded-2xl p-4 border-2 border-pink-100 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Target className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Progress</span>
          </div>
          <span className="text-xs font-black text-gray-600">
            {score.toLocaleString()} / {targetScore.toLocaleString()}
          </span>
        </div>
        <div className="h-5 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
          <motion.div
            className="h-full rounded-full relative overflow-hidden"
            style={{
              background: progress >= 1
                ? 'linear-gradient(90deg, #34d399, #10b981)'
                : 'linear-gradient(90deg, #f472b6, #a855f7, #ec4899)',
              boxShadow: progress >= 1 ? '0 0 12px rgba(16,185,129,0.3)' : '0 0 12px rgba(168,85,247,0.2)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 80, damping: 12 }}
          >
            {/* Shimmer effect */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                animation: 'shimmer 2s infinite',
              }}
            />
          </motion.div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Moves */}
        <motion.div
          className={`rounded-2xl p-4 text-center shadow-sm ${
            isLowMoves
              ? 'bg-red-50 border-2 border-red-300'
              : 'bg-white border-2 border-pink-100'
          }`}
          animate={isLowMoves ? { scale: [1, 1.03, 1] } : {}}
          transition={{ duration: 0.6, repeat: isLowMoves ? Infinity : 0 }}
        >
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Moves</div>
          <div className={`text-4xl font-black leading-none ${
            isLowMoves ? 'text-red-500' : 'text-gray-700'
          }`}>
            {movesLeft}
          </div>
          {isLowMoves && (
            <div className="text-[10px] text-red-400 font-bold mt-1">Running out! 😰</div>
          )}
        </motion.div>

        {/* Combo */}
        <div className={`rounded-2xl p-4 text-center shadow-sm ${
          combo >= 2
            ? 'bg-amber-50 border-2 border-amber-300'
            : 'bg-white border-2 border-pink-100'
        }`}>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Combo</div>
          <div className={`text-4xl font-black leading-none ${
            combo >= 3 ? 'text-amber-500' : combo >= 2 ? 'text-orange-500' : 'text-gray-300'
          }`}>
            {combo > 0 ? `×${combo}` : '—'}
          </div>
          {combo >= 2 && (
            <div className="text-[10px] text-amber-500 font-bold mt-1 flex items-center justify-center gap-0.5">
              <Sparkles className="w-3 h-3" /> Sweet!
            </div>
          )}
        </div>
      </div>

      {/* Score */}
      <div className="bg-gradient-to-br from-white to-pink-50 rounded-2xl p-5 border-2 border-pink-200 shadow-sm text-center">
        <div className="flex items-center justify-center gap-1.5 mb-3">
          <Trophy className="w-5 h-5 text-amber-500" />
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Score</span>
        </div>
        <motion.div
          className="text-5xl font-black text-gray-700"
          key={score}
          initial={{ scale: 1.3, color: '#ec4899' }}
          animate={{ scale: 1, color: '#1f2937' }}
          transition={{ duration: 0.4, type: 'spring' }}
        >
          {score.toLocaleString()}
        </motion.div>
      </div>

      {/* Help text */}
      <div className="bg-pink-50/50 rounded-xl p-3 border border-pink-100">
        <p className="text-[11px] text-pink-500 text-center leading-relaxed font-medium">
          🍭 Swap adjacent candies to match 3+!<br />
          Match 4 → 💣 Bomb &nbsp;·&nbsp; Match 5 → 🌈 Rainbow
        </p>
      </div>
    </div>
  );
}
