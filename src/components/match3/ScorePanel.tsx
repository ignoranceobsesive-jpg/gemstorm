'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, GEM_COLORS } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Zap, Target, Trophy, Star } from 'lucide-react';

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
      {/* Top bar - Level & Menu */}
      <div className="flex items-center justify-between">
        <button
          onClick={goToMenu}
          className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Level {level}</div>
          <div className="text-sm font-bold text-zinc-200">{levelDef?.name}</div>
        </div>
        <button
          onClick={retryLevel}
          className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-zinc-400">Progress</span>
          </div>
          <span className="font-bold text-zinc-300">
            {score.toLocaleString()} / {targetScore.toLocaleString()}
          </span>
        </div>
        <div className="h-3 rounded-full bg-white/5 border border-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: progress >= 1
                ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                : 'linear-gradient(90deg, #a855f7, #7c3aed)',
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
          className={`rounded-xl p-3 border text-center ${
            isLowMoves
              ? 'bg-red-950/30 border-red-500/30'
              : 'bg-white/[0.03] border-white/[0.06]'
          }`}
          animate={isLowMoves ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.8, repeat: isLowMoves ? Infinity : 0 }}
        >
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Moves</div>
          <div className={`text-2xl font-black ${
            isLowMoves ? 'text-red-400' : 'text-zinc-100'
          }`}>
            {movesLeft}
          </div>
        </motion.div>

        {/* Combo */}
        <div className={`rounded-xl p-3 border text-center ${
          combo >= 2
            ? 'bg-amber-950/30 border-amber-500/30'
            : 'bg-white/[0.03] border-white/[0.06]'
        }`}>
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Combo</div>
          <div className={`text-2xl font-black ${
            combo >= 3 ? 'text-amber-400' : combo >= 2 ? 'text-orange-400' : 'text-zinc-100'
          }`}>
            {combo > 0 ? `x${combo}` : '-'}
          </div>
        </div>
      </div>

      {/* Score breakdown */}
      <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 space-y-2">
        <div className="flex items-center gap-1.5 mb-2">
          <Trophy className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Score</span>
        </div>
        <motion.div
          className="text-3xl font-black text-center"
          key={score}
          initial={{ scale: 1.2, color: '#a855f7' }}
          animate={{ scale: 1, color: '#e4e4e7' }}
          transition={{ duration: 0.3 }}
        >
          {score.toLocaleString()}
        </motion.div>
      </div>

      {/* How to play hint */}
      <div className="text-[10px] text-zinc-600 text-center leading-relaxed mt-1">
        Swap adjacent gems to match 3+ in a row!<br />
        Match 4 for 💣 Bomb · Match 5 for 🌈 Rainbow
      </div>
    </div>
  );
}
