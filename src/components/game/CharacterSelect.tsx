'use client';

import React from 'react';
import { useGameStore } from '@/game/store';
import GameSetup from '@/components/game/GameSetup';

export default function CharacterSelect() {
  // Delegate to GameSetup which handles the setup screen
  return <GameSetup />;
}
