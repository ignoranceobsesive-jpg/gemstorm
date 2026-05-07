'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import TitleScreen from '@/components/match3/TitleScreen';
import LevelSelect from '@/components/match3/LevelSelect';
import GameBoard from '@/components/match3/GameBoard';
import ScorePanel from '@/components/match3/ScorePanel';
import LevelCompleteScreen from '@/components/match3/LevelCompleteScreen';
import GameOverScreen from '@/components/match3/GameOverScreen';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Game Screen (Board + Score Panel) ────────────────────────────
function GameScreen() {
  const phase = useGameStore(s => s.phase);

  return (
    <div className="w-full min-h-screen flex flex-col sm:flex-row"
      style={{ background: 'linear-gradient(135deg, #fce4ec, #f3e5f5, #e8eaf6, #e0f7fa, #fff3e0)' }}
    >
      {/* ─── Mobile: Score Panel on top ─── */}
      <div className="sm:hidden flex-shrink-0 border-b border-pink-200/50">
        <ScorePanel />
      </div>

      {/* ─── Center: Game Board ─── */}
      <div className="flex-1 flex items-center justify-center min-h-0 relative">
        <GameBoard />
      </div>

      {/* ─── Desktop: Score Panel on right ─── */}
      <div className="hidden sm:block sm:w-72 xl:w-80 flex-shrink-0 h-screen overflow-y-auto border-l border-pink-200/50 bg-white/30">
        <ScorePanel />
      </div>

      {/* ─── Overlays ─── */}
      <AnimatePresence>
        {phase === 'levelComplete' && <LevelCompleteScreen />}
        {phase === 'gameOver' && <GameOverScreen />}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function Home() {
  const phase = useGameStore(s => s.phase);

  return (
    <main className="w-full min-h-screen">
      <AnimatePresence mode="wait">
        {phase === 'menu' && (
          <motion.div
            key="title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <TitleScreen />
          </motion.div>
        )}

        {phase === 'levelSelect' && (
          <motion.div
            key="levels"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <LevelSelect />
          </motion.div>
        )}

        {(phase === 'playing' || phase === 'animating') && (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <GameScreen />
          </motion.div>
        )}

        {(phase === 'levelComplete' || phase === 'gameOver') && (
          <motion.div
            key="game-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <GameScreen />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
