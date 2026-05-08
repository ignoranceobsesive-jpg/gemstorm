'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import TitleScreen from '@/components/match3/TitleScreen';
import LevelSelect from '@/components/match3/LevelSelect';
import GameBoard from '@/components/match3/GameBoard';
import ScorePanel from '@/components/match3/ScorePanel';
import LevelCompleteScreen from '@/components/match3/LevelCompleteScreen';
import GameOverScreen from '@/components/match3/GameOverScreen';

// ─── Game Screen (Board + Score Panel) ────────────────────────────
function GameScreen() {
  const phase = useGameStore(s => s.phase);

  return (
    <div className="w-full min-h-screen flex flex-col sm:flex-row relative" style={{ background: '#050510' }}>
      {/* Mobile: Score Panel on top */}
      <div className="sm:hidden flex-shrink-0">
        <ScorePanel />
      </div>

      {/* Center: Game Board */}
      <div className="flex-1 flex items-center justify-center min-h-0 relative">
        <GameBoard />
      </div>

      {/* Desktop: Score Panel on right */}
      <div className="hidden sm:block sm:w-72 xl:w-80 flex-shrink-0 h-screen overflow-y-auto custom-scrollbar">
        <ScorePanel />
      </div>

      {/* Overlays - rendered as fixed position inside the game screen */}
      {phase === 'levelComplete' && <LevelCompleteScreen />}
      {phase === 'gameOver' && <GameOverScreen />}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function Home() {
  const phase = useGameStore(s => s.phase);

  return (
    <main className="w-full min-h-screen" style={{ background: '#050510' }}>
      {phase === 'menu' && <TitleScreen />}
      {phase === 'levelSelect' && <LevelSelect />}
      {(phase === 'playing' || phase === 'animating') && <GameScreen />}
      {(phase === 'levelComplete' || phase === 'gameOver') && <GameScreen />}
    </main>
  );
}
