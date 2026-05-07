'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Target, Trophy } from 'lucide-react';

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
    <div className="flex flex-col gap-3 p-3 sm:p-4">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={goToMenu}
          className="w-9 h-9 rounded-xl bg-white/70 hover:bg-white border border-pink-200 flex items-center justify-center text-pink-500 hover:text-pink-600 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="text-xs font-bold text-pink-400 uppercase tracking-wider">Level {level}</div>
          <div className="text-sm font-bold text-gray-700">{levelDef?.emoji} {levelDef?.name}</div>
        </div>
        <button
          onClick={retryLevel}
          className="w-9 h-9 rounded-xl bg-white/70 hover:bg-white border border-pink-200 flex items-center justify-center text-pink-500 hover:text-pink-600 transition-colors shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5 bg-white/60 rounded-xl p-3 border border-pink-100">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-emerald-500" />
            <span className="font-bold text-gray-500">Progress</span>
          </div>
          <span className="font-bold text-gray-600">
            {score.toLocaleString()} / {targetScore.toLocaleString()}
          </span>
        </div>
        <div className="h-4 rounded-full bg-pink-100 overflow-hidden border border-pink-200/50">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: progress >= 1
                ? 'linear-gradient(90deg, #34d399, #10b981)'
                : 'linear-gradient(90deg, #f472b6, #a855f7)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-2">
        {/* Moves */}
        <motion.div
          className={`rounded-2xl p-3 text-center shadow-sm ${
            isLowMoves
              ? 'bg-red-50 border-2 border-red-300'
              : 'bg-white/70 border-2 border-pink-100'
          }`}
          animate={isLowMoves ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.8, repeat: isLowMoves ? Infinity : 0 }}
        >
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Moves</div>
          <div className={`text-3xl font-black ${
            isLowMoves ? 'text-red-500' : 'text-gray-700'
          }`}>
            {movesLeft}
          </div>
          {isLowMoves && <div className="text-[10px] text-red-400 font-bold">Low! 😰</div>}
        </motion.div>

        {/* Combo */}
        <div className={`rounded-2xl p-3 text-center shadow-sm ${
          combo >= 2
            ? 'bg-amber-50 border-2 border-amber-300'
            : 'bg-white/70 border-2 border-pink-100'
        }`}>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Combo</div>
          <div className={`text-3xl font-black ${
            combo >= 3 ? 'text-amber-500' : combo >= 2 ? 'text-orange-500' : 'text-gray-300'
          }`}>
            {combo > 0 ? `x${combo}` : '—'}
          </div>
          {combo >= 2 && <div className="text-[10px] text-amber-500 font-bold">🍬 Sweet!</div>}
        </div>
      </div>

      {/* Score display */}
      <div className="bg-white/70 rounded-2xl p-4 border-2 border-pink-100 shadow-sm text-center">
        <div className="flex items-center justify-center gap-1.5 mb-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Score</span>
        </div>
        <motion.div
          className="text-4xl font-black text-gray-700"
          key={score}
          initial={{ scale: 1.3, color: '#ec4899' }}
          animate={{ scale: 1, color: '#374151' }}
          transition={{ duration: 0.3 }}
        >
          {score.toLocaleString()}
        </motion.div>
      </div>

      {/* How to play hint */}
      <div className="text-[10px] text-pink-400 text-center leading-relaxed mt-1 bg-white/40 rounded-xl p-2">
        🍬 Swap adjacent candies to match 3+!<br />
        Match 4 → 💣 Bomb · Match 5 → 🌈 Rainbow
      </div>
    </div>
  );
}
