'use client';

import React from 'react';
import { useGameStore } from '@/game/store';
import { SURVIVORS } from '@/game/types';

export default function CharacterSelect() {
  const selectSurvivor = useGameStore(s => s.selectSurvivor);
  const selectedSurvivor = useGameStore(s => s.selectedSurvivor);
  const startGame = useGameStore(s => s.startGame);
  const setScreen = useGameStore(s => s.setScreen);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0a0a1a] flex flex-col items-center justify-center">
      {/* Rain effect via CSS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-px bg-gradient-to-b from-transparent via-blue-300/20 to-transparent"
            style={{
              left: `${Math.random() * 100}%`,
              height: `${20 + Math.random() * 40}px`,
              animation: `rain ${1 + Math.random() * 2}s linear infinite`,
              animationDelay: `${Math.random() * 2}s`,
              opacity: 0.3,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-5xl w-full px-4">
        <h2 className="text-3xl md:text-4xl font-bold tracking-widest text-gray-300 mb-2">CHOOSE YOUR SURVIVOR</h2>
        <div className="w-40 h-0.5 bg-gradient-to-r from-transparent via-red-600 to-transparent mb-8" />
        <p className="text-gray-500 text-sm mb-8 tracking-wider">Each carries a burden. Each carries a gift.</p>

        {/* Survivor Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full mb-8">
          {SURVIVORS.map((survivor) => {
            const isSelected = selectedSurvivor === survivor.id;
            const cardClass = isSelected
              ? 'group relative p-5 text-left transition-all duration-300 border bg-gray-900/80 border-red-600/70 scale-105 shadow-lg shadow-red-900/30'
              : 'group relative p-5 text-left transition-all duration-300 border bg-gray-900/40 border-gray-700/30 hover:bg-gray-900/60 hover:border-gray-600/50';
            return (
              <button
                key={survivor.id}
                onClick={() => selectSurvivor(survivor.id)}
                className={cardClass}
              >
                {/* Survivor avatar area */}
                <div
                  className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold"
                  style={{
                    backgroundColor: `${survivor.color}22`,
                    border: `2px solid ${survivor.color}`,
                    color: survivor.color,
                  }}
                >
                  {survivor.name.charAt(0)}
                </div>

                <h3 className="text-center font-bold tracking-widest text-lg mb-1" style={{ color: survivor.color }}>
                  {survivor.name}
                </h3>
                <p className="text-center text-xs text-gray-400 mb-2 tracking-wider">{survivor.class}</p>
                <div className="w-12 h-px bg-gray-700 mx-auto mb-2" />
                <p className="text-center text-xs text-yellow-500/80 font-medium">{survivor.trait}</p>
                <p className="text-center text-[10px] text-gray-500 mt-2 leading-relaxed">{survivor.description}</p>

                {isSelected && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center">
                    <span className="text-[8px] text-white">✓</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => setScreen('menu')}
            className="px-6 py-3 bg-gray-900/40 border border-gray-700/50 text-gray-400 tracking-widest hover:bg-gray-800/40 transition-all text-sm"
          >
            BACK
          </button>
          <button
            onClick={() => {
              if (selectedSurvivor) startGame();
            }}
            disabled={!selectedSurvivor}
            className={
              selectedSurvivor
                ? 'px-8 py-3 tracking-widest text-lg transition-all duration-300 bg-red-900/40 border border-red-600/60 text-red-200 hover:bg-red-900/60 hover:shadow-lg hover:shadow-red-900/30'
                : 'px-8 py-3 tracking-widest text-lg transition-all duration-300 bg-gray-900/30 border border-gray-800/50 text-gray-600 cursor-not-allowed'
            }
          >
            BEGIN NIGHT 1
          </button>
        </div>

        {/* Lore hint */}
        <p className="text-gray-700 text-[10px] mt-6 tracking-[0.2em] text-center max-w-md">
          The rain has not stopped for 47 days. Apartment No. 9 is your only shelter.
          The Note appeared on the third night. It writes itself now.
        </p>
      </div>

      <style jsx>{`
        @keyframes rain {
          0% { transform: translateY(-100vh); }
          100% { transform: translateY(100vh); }
        }
      `}</style>
    </div>
  );
}
