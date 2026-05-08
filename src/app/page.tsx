'use client';

import React, { useSyncExternalStore } from 'react';
import { useGameStore } from '@/game/match3/store';
import TitleScreen from '@/components/match3/TitleScreen';
import LevelSelect from '@/components/match3/LevelSelect';
import GameBoard from '@/components/match3/GameBoard';
import ScorePanel from '@/components/match3/ScorePanel';
import LevelCompleteScreen from '@/components/match3/LevelCompleteScreen';
import GameOverScreen from '@/components/match3/GameOverScreen';
import Aquarium from '@/components/match3/Aquarium';
import Shop from '@/components/match3/Shop';
import GameFinishedScreen from '@/components/match3/GameFinishedScreen';

// ─── Hydration-safe client detection ──────────────────────────────
const emptySubscribe = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,   // client snapshot
    () => false   // server snapshot
  );
}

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

      {/* Overlays */}
      {phase === 'levelComplete' && <LevelCompleteScreen />}
      {phase === 'gameOver' && <GameOverScreen />}
    </div>
  );
}

// ─── Loading Screen (shown during SSR and hydration) ──────────────
function LoadingScreen() {
  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #050510 0%, #0a0a25 30%, #150020 50%, #0a0a25 70%, #050510 100%)' }}
    >
      <div className="text-6xl mb-6 animate-pulse">⚡</div>
      <h1
        className="text-4xl sm:text-5xl font-black mb-3"
        style={{
          background: 'linear-gradient(135deg, #00e5ff, #aa00ff, #ff3d7f)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 0 20px rgba(0,229,255,0.4))',
        }}
      >
        GEMSTORM
      </h1>
      <p className="text-cyan-300/40 text-sm font-bold animate-pulse">Loading...</p>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function Home() {
  const isClient = useIsClient();
  const phase = useGameStore(s => s.phase);

  // During SSR and initial hydration, show a simple loading screen
  // This prevents framer-motion opacity:0 flash that caused the
  // game to appear briefly then disappear
  if (!isClient) {
    return <LoadingScreen />;
  }

  return (
    <main className="w-full min-h-screen" style={{ background: '#050510' }}>
      {phase === 'menu' && <TitleScreen />}
      {phase === 'levelSelect' && <LevelSelect />}
      {(phase === 'playing' || phase === 'animating') && <GameScreen />}
      {(phase === 'levelComplete' || phase === 'gameOver') && <GameScreen />}
      {phase === 'aquarium' && <Aquarium />}
      {phase === 'shop' && <Shop />}
      {phase === 'gameFinished' && <GameFinishedScreen />}
    </main>
  );
}
