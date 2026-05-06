'use client';

import React from 'react';
import { useGameStore } from '@/game/store';
import MainMenu from '@/components/game/MainMenu';
import GameSetup from '@/components/game/GameSetup';
import GameWorld from '@/components/game/GameWorld';
import TribunalOverlay from '@/components/game/TribunalOverlay';
import MiniGameOverlay from '@/components/game/MiniGameOverlay';

export default function Home() {
  const screen = useGameStore(s => s.screen);

  return (
    <main className="w-full h-screen overflow-hidden bg-[#020818]">
      {screen === 'menu' && <MainMenu />}
      {screen === 'setup' && <GameSetup />}
      {(screen === 'game' || screen === 'gameOver' || screen === 'victory') && (
        <>
          <GameWorld />
          <TribunalOverlay />
          <MiniGameOverlay />
        </>
      )}
      {screen === 'tribunal' && (
        <>
          <GameWorld />
          <TribunalOverlay />
        </>
      )}
    </main>
  );
}
