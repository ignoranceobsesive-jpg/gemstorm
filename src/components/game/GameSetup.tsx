'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useGameStore } from '@/game/store';
import { FACTIONS, FactionId } from '@/game/types';

// ── Animation variants ──────────────────────────────────────────────

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.3 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const factionCardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
};

const playerPanelVariants: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, x: 30, transition: { duration: 0.2 } },
};

// ── Helper: which factions are taken by other players ────────────────

function getTakenFactions(
  playerFactions: (FactionId | null)[],
  playerCount: number,
  currentPlayerIndex: number
): Set<FactionId> {
  const taken = new Set<FactionId>();
  for (let i = 0; i < playerCount; i++) {
    if (i !== currentPlayerIndex && playerFactions[i]) {
      taken.add(playerFactions[i]!);
    }
  }
  return taken;
}

// ── Faction card component ──────────────────────────────────────────

interface FactionCardProps {
  faction: (typeof FACTIONS)[number];
  isSelected: boolean;
  isTaken: boolean;
  takenBy: string | null;
  onSelect: () => void;
}

function FactionCard({ faction, isSelected, isTaken, takenBy, onSelect }: FactionCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      variants={factionCardVariants}
      onClick={!isTaken ? onSelect : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative rounded-xl p-4 text-left transition-colors duration-200
        ${isTaken ? 'cursor-not-allowed' : 'cursor-pointer'}
      `}
      style={{
        background: isTaken
          ? 'rgba(30, 30, 40, 0.4)'
          : isSelected
            ? `linear-gradient(135deg, ${faction.colorDark}40, ${faction.color}20)`
            : isHovered
              ? `linear-gradient(135deg, ${faction.colorDark}25, ${faction.color}10)`
              : 'rgba(20, 20, 30, 0.5)',
        border: isSelected
          ? `2px solid ${faction.color}`
          : isTaken
            ? '2px solid rgba(60, 60, 70, 0.3)'
            : `2px solid ${isHovered ? faction.color + '60' : 'rgba(80, 80, 100, 0.25)'}`,
        boxShadow: isSelected
          ? `0 0 20px ${faction.glowColor}, 0 0 40px ${faction.glowColor}, inset 0 0 15px ${faction.color}15`
          : isHovered && !isTaken
            ? `0 0 10px ${faction.glowColor}`
            : 'none',
        backdropFilter: 'blur(12px)',
      }}
      whileTap={!isTaken ? { scale: 0.97 } : undefined}
    >
      {/* Glow overlay when selected */}
      {isSelected && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 30%, ${faction.color}15, transparent 70%)`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        />
      )}

      {/* Header */}
      <div className="relative flex items-center gap-3 mb-3">
        <span
          className="text-2xl"
          style={{ opacity: isTaken ? 0.3 : 1 }}
        >
          {faction.emoji}
        </span>
        <div className="flex-1 min-w-0">
          <h4
            className="font-bold text-sm truncate"
            style={{
              color: isTaken ? 'rgba(120, 120, 130, 0.6)' : faction.color,
            }}
          >
            {faction.name}
          </h4>
          {isTaken && takenBy && (
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Taken by {takenBy}
            </span>
          )}
        </div>
        {isSelected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ backgroundColor: faction.color }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        )}
      </div>

      {/* Description */}
      <p
        className="text-xs leading-relaxed mb-3"
        style={{
          color: isTaken ? 'rgba(100, 100, 110, 0.4)' : 'rgba(200, 200, 210, 0.7)',
        }}
      >
        {faction.description}
      </p>

      {/* Ability */}
      <div
        className="rounded-lg px-3 py-2"
        style={{
          background: isTaken
            ? 'rgba(30, 30, 40, 0.3)'
            : `${faction.colorDark}20`,
          border: `1px solid ${isTaken ? 'rgba(60, 60, 70, 0.2)' : faction.color + '20'}`,
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <span
            className="font-semibold text-xs"
            style={{
              color: isTaken ? 'rgba(100, 100, 110, 0.4)' : faction.colorLight,
            }}
          >
            ⚡ {faction.abilityName}
          </span>
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{
              background: isTaken ? 'rgba(40, 40, 50, 0.3)' : faction.color + '20',
              color: isTaken ? 'rgba(100, 100, 110, 0.4)' : faction.colorLight,
            }}
          >
            {faction.abilityCost} energy
          </span>
        </div>
        <p
          className="text-[10px] leading-relaxed"
          style={{
            color: isTaken ? 'rgba(100, 100, 110, 0.3)' : 'rgba(180, 180, 190, 0.6)',
          }}
        >
          {faction.abilityDescription}
        </p>
      </div>
    </motion.button>
  );
}

// ── Player panel component ──────────────────────────────────────────

interface PlayerPanelProps {
  index: number;
  totalPlayers: number;
}

function PlayerPanel({ index, totalPlayers }: PlayerPanelProps) {
  const playerNames = useGameStore(s => s.playerNames);
  const playerFactions = useGameStore(s => s.playerFactions);
  const playerCount = useGameStore(s => s.playerCount);
  const setPlayerName = useGameStore(s => s.setPlayerName);
  const setPlayerFaction = useGameStore(s => s.setPlayerFaction);
  const [expandedFaction, setExpandedFaction] = useState(false);

  const name = playerNames[index] || '';
  const selectedFaction = playerFactions[index];
  const takenFactions = getTakenFactions(playerFactions, playerCount, index);
  const selectedFactionData = FACTIONS.find(f => f.id === selectedFaction);

  const playerLabel = `Player ${index + 1}`;

  return (
    <motion.div
      variants={playerPanelVariants}
      layout
      className="rounded-2xl overflow-hidden"
      style={{
        background: selectedFactionData
          ? `linear-gradient(180deg, ${selectedFactionData.colorDark}15, rgba(15, 15, 25, 0.7))`
          : 'rgba(15, 15, 25, 0.6)',
        border: selectedFactionData
          ? `1px solid ${selectedFactionData.color}30`
          : '1px solid rgba(80, 80, 100, 0.2)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Player header */}
      <div className="flex items-center gap-3 p-4 pb-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
          style={{
            background: selectedFactionData
              ? `linear-gradient(135deg, ${selectedFactionData.colorDark}, ${selectedFactionData.color})`
              : 'rgba(60, 60, 80, 0.4)',
            color: selectedFactionData ? '#fff' : 'rgba(160, 160, 180, 0.6)',
            boxShadow: selectedFactionData ? `0 0 12px ${selectedFactionData.glowColor}` : 'none',
          }}
        >
          {selectedFactionData ? selectedFactionData.emoji : index + 1}
        </div>
        <div className="flex-1">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-0.5">
            {playerLabel}
          </div>
          {selectedFactionData && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs font-semibold"
              style={{ color: selectedFactionData.color }}
            >
              {selectedFactionData.name}
            </motion.div>
          )}
        </div>
      </div>

      {/* Name input */}
      <div className="px-4 pb-3">
        <input
          type="text"
          value={name}
          onChange={e => setPlayerName(index, e.target.value)}
          placeholder="Enter commander name..."
          maxLength={20}
          className="w-full px-3 py-2 rounded-lg text-sm bg-white/5 border border-white/10
                     text-zinc-100 placeholder:text-zinc-600 outline-none
                     focus:border-white/25 focus:bg-white/[0.07] transition-colors"
          style={
            selectedFactionData
              ? { borderColor: selectedFactionData.color + '30' }
              : undefined
          }
        />
      </div>

      {/* Faction selector toggle */}
      <div className="px-4 pb-3">
        <button
          onClick={() => setExpandedFaction(!expandedFaction)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm
                     bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-colors"
          style={
            selectedFactionData
              ? { borderColor: selectedFactionData.color + '30' }
              : undefined
          }
        >
          <span className="text-zinc-400">
            {selectedFactionData ? (
              <span style={{ color: selectedFactionData.color }}>
                {selectedFactionData.emoji} {selectedFactionData.name}
              </span>
            ) : (
              'Choose your faction...'
            )}
          </span>
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            animate={{ rotate: expandedFaction ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-zinc-500"
          >
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </motion.svg>
        </button>
      </div>

      {/* Faction grid (expandable) */}
      <AnimatePresence>
        {expandedFaction && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FACTIONS.map(faction => {
                const isTaken = takenFactions.has(faction.id);
                const takenByName = isTaken
                  ? playerNames[
                      playerFactions.findIndex(
                        (f, fi) => fi !== index && f === faction.id
                      )
                    ] || `Player ${playerFactions.findIndex((f, fi) => fi !== index && f === faction.id) + 1}`
                  : null;

                return (
                  <FactionCard
                    key={faction.id}
                    faction={faction}
                    isSelected={selectedFaction === faction.id}
                    isTaken={isTaken}
                    takenBy={takenByName}
                    onSelect={() => {
                      if (selectedFaction === faction.id) {
                        setPlayerFaction(index, null);
                      } else {
                        setPlayerFaction(index, faction.id);
                        setExpandedFaction(false);
                      }
                    }}
                  />
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Main GameSetup component ────────────────────────────────────────

export default function GameSetup() {
  const playerCount = useGameStore(s => s.playerCount);
  const playerNames = useGameStore(s => s.playerNames);
  const playerFactions = useGameStore(s => s.playerFactions);
  const setPlayerCount = useGameStore(s => s.setPlayerCount);
  const startGame = useGameStore(s => s.startGame);
  const goToTitle = useGameStore(s => s.goToTitle);

  const [isStarting, setIsStarting] = useState(false);

  // Can start only if every player has a name and a faction
  const canStart = useMemo(() => {
    for (let i = 0; i < playerCount; i++) {
      const name = playerNames[i]?.trim();
      const faction = playerFactions[i];
      if (!name || !faction) return false;
    }
    // Also ensure no duplicate factions
    const selected = playerFactions.slice(0, playerCount).filter(Boolean);
    const unique = new Set(selected);
    if (unique.size !== selected.length) return false;
    return true;
  }, [playerCount, playerNames, playerFactions]);

  const handleStart = () => {
    if (!canStart || isStarting) return;
    setIsStarting(true);
    setTimeout(() => {
      startGame();
    }, 600);
  };

  return (
    <div className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden">
      {/* Dark space background */}
      <div className="fixed inset-0 -z-20">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 20% 20%, rgba(40, 10, 50, 0.3) 0%, transparent 50%), ' +
              'radial-gradient(ellipse at 80% 80%, rgba(10, 30, 40, 0.3) 0%, transparent 50%), ' +
              'radial-gradient(ellipse at 50% 50%, rgba(15, 15, 30, 1) 0%, rgba(5, 5, 12, 1) 100%)',
          }}
        />
      </div>

      {/* Starfield dots */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 2 + 1,
              height: Math.random() * 2 + 1,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: `rgba(200, 200, 220, ${0.15 + Math.random() * 0.35})`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <motion.div
        className="relative z-10 flex flex-col min-h-screen"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {/* Header */}
        <motion.header variants={itemVariants} className="pt-6 pb-4 px-4 text-center">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-black tracking-widest text-transparent bg-clip-text"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #F97316 0%, #22C55E 40%, #06B6D4 70%, #A855F7 100%)',
            }}
          >
            NEXUS RIFT
          </h1>
          <p className="text-zinc-500 text-xs sm:text-sm uppercase tracking-[0.3em] mt-2 font-mono">
            War Council — Configure Your Forces
          </p>
          <div className="w-40 h-px mx-auto mt-3 bg-gradient-to-r from-transparent via-zinc-600/50 to-transparent" />
        </motion.header>

        {/* Player count selector */}
        <motion.section variants={itemVariants} className="px-4 pb-4 max-w-4xl mx-auto w-full">
          <div
            className="rounded-xl p-4 sm:p-5"
            style={{
              background: 'rgba(15, 15, 25, 0.5)',
              border: '1px solid rgba(80, 80, 100, 0.2)',
              backdropFilter: 'blur(16px)',
            }}
          >
            <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-semibold mb-3">
              Number of Commanders
            </h2>
            <div className="flex gap-3">
              {[2, 3, 4].map(count => {
                const isActive = playerCount === count;
                return (
                  <motion.button
                    key={count}
                    onClick={() => setPlayerCount(count)}
                    className={`
                      flex-1 py-3 rounded-xl font-bold text-lg transition-colors duration-200
                      ${isActive ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}
                    `}
                    style={{
                      background: isActive
                        ? 'linear-gradient(135deg, rgba(249, 115, 22, 0.25), rgba(34, 197, 94, 0.15))'
                        : 'rgba(30, 30, 45, 0.4)',
                      border: isActive
                        ? '2px solid rgba(249, 115, 22, 0.5)'
                        : '2px solid rgba(60, 60, 80, 0.25)',
                      boxShadow: isActive
                        ? '0 0 20px rgba(249, 115, 22, 0.15)'
                        : 'none',
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <div className="text-2xl">{count}</div>
                    <div className="text-[10px] uppercase tracking-wider mt-0.5 opacity-70">
                      {count === 2 ? 'Duel' : count === 3 ? 'Triad' : 'War'}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Player panels */}
        <motion.section
          variants={containerVariants}
          className="px-4 pb-6 max-w-4xl mx-auto w-full flex-1"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {Array.from({ length: playerCount }).map((_, i) => (
                <PlayerPanel
                  key={`player-${i}`}
                  index={i}
                  totalPlayers={playerCount}
                />
              ))}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Bottom action bar */}
        <motion.footer
          variants={itemVariants}
          className="sticky bottom-0 z-20 px-4 py-4 sm:py-5"
          style={{
            background:
              'linear-gradient(to top, rgba(5, 5, 12, 0.95) 60%, transparent 100%)',
          }}
        >
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            {/* Back button */}
            <motion.button
              onClick={goToTitle}
              className="px-5 py-3 rounded-xl font-semibold text-sm uppercase tracking-wider
                         bg-white/5 border border-white/10 text-zinc-400
                         hover:bg-white/10 hover:text-zinc-200 transition-colors"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              ← Back
            </motion.button>

            {/* Start button */}
            <motion.button
              onClick={handleStart}
              disabled={!canStart || isStarting}
              className={`
                flex-1 py-3 rounded-xl font-bold text-base sm:text-lg uppercase tracking-wider
                transition-all duration-300
                ${canStart && !isStarting
                  ? 'cursor-pointer'
                  : 'cursor-not-allowed opacity-40'
                }
              `}
              style={{
                background: canStart && !isStarting
                  ? 'linear-gradient(135deg, #C2410C, #F97316)'
                  : 'rgba(40, 40, 55, 0.5)',
                color: canStart && !isStarting ? '#fff' : 'rgba(120, 120, 140, 0.6)',
                border: canStart && !isStarting
                  ? '1px solid rgba(249, 115, 22, 0.6)'
                  : '1px solid rgba(60, 60, 80, 0.3)',
                boxShadow: canStart && !isStarting
                  ? '0 0 25px rgba(249, 115, 22, 0.3), 0 0 50px rgba(249, 115, 22, 0.1)'
                  : 'none',
              }}
              whileHover={canStart && !isStarting ? { scale: 1.02 } : undefined}
              whileTap={canStart && !isStarting ? { scale: 0.98 } : undefined}
            >
              {isStarting ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="inline-block"
                  >
                    ⚡
                  </motion.span>
                  Opening the Rift...
                </span>
              ) : (
                'Start Game'
              )}
            </motion.button>
          </div>
        </motion.footer>
      </motion.div>
    </div>
  );
}
