'use client';

import React from 'react';
import { useGameStore } from '@/game/store';
import MainMenu from '@/components/game/MainMenu';
import CharacterSelect from '@/components/game/CharacterSelect';
import GameWorld from '@/components/game/GameWorld';

export default function Home() {
  const screen = useGameStore(s => s.screen);

  return (
    <main className="w-full h-screen overflow-hidden">
      {screen === 'menu' && <MainMenu />}
      {screen === 'characterSelect' && <CharacterSelect />}
      {screen === 'game' && <GameWorld />}
      {screen === 'gameOver' && <GameWorld />}
      {screen === 'victory' && <GameWorld />}
    </main>
  );
}
