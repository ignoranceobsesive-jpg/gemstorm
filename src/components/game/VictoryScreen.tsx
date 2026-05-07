'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/game/store';
import { FACTIONS } from '@/game/types';
import { Trophy, RotateCcw, Home, Crown, Zap, Skull } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Confetti / Particle CSS                                            */
/* ------------------------------------------------------------------ */

const PARTICLE_COUNT = 40;

function getParticleStyle(i: number, color: string) {
  const size = 4 + Math.random() * 8;
  const left = Math.random() * 100;
  const delay = Math.random() * 3;
  const duration = 2.5 + Math.random() * 3;
  const drift = (Math.random() - 0.5) * 60;

  return {
    position: 'absolute' as const,
    top: '-5%',
    left: `${left}%`,
    width: `${size}px`,
    height: `${size}px`,
    backgroundColor: color,
    borderRadius: Math.random() > 0.5 ? '50%' : '2px',
    opacity: 0.7 + Math.random() * 0.3,
    animation: `confettiFall ${duration}s ${delay}s ease-in infinite`,
    '--drift': `${drift}px`,
  } as React.CSSProperties;
}

/* ------------------------------------------------------------------ */
/*  Ranking row                                                        */
/* ------------------------------------------------------------------ */

function PlayerRankRow({
  player,
  rank,
  factionColor,
  factionColorLight,
  factionEmoji,
  factionName,
  isWinner,
}: {
  player: ReturnType<typeof useGameStore.getState>['players'][0];
  rank: number;
  factionColor: string;
  factionColorLight: string;
  factionEmoji: string;
  factionName: string;
  isWinner: boolean;
}) {
  const rankBadge = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.8 + rank * 0.15, duration: 0.4, ease: 'easeOut' }}
      className={`
        flex items-center gap-3 px-4 py-3 rounded-lg border
        backdrop-blur-md transition-all
        ${
          isWinner
            ? 'bg-black/40 border-transparent'
            : player.eliminated
              ? 'bg-black/15 border-white/[0.04] opacity-40'
              : 'bg-black/25 border-white/[0.06]'
        }
      `}
      style={
        isWinner
          ? {
              borderColor: factionColor,
              boxShadow: `0 0 16px ${factionColor}33, 0 0 32px ${factionColor}1A, inset 0 0 16px ${factionColor}0D`,
            }
          : undefined
      }
    >
      {/* Rank */}
      <span className="text-lg w-8 text-center shrink-0">{rankBadge}</span>

      {/* Faction emoji */}
      <span className="text-xl shrink-0" role="img" aria-label={factionName}>
        {factionEmoji}
      </span>

      {/* Name + faction */}
      <div className="min-w-0 flex-1">
        <div
          className={`text-sm font-bold truncate ${
            isWinner ? 'text-zinc-50' : player.eliminated ? 'text-zinc-600' : 'text-zinc-300'
          }`}
        >
          {player.name}
          {player.isAI && (
            <span className="ml-1 text-[9px] font-semibold text-zinc-600 uppercase tracking-wider">
              AI
            </span>
          )}
        </div>
        <div
          className="text-[10px] font-semibold truncate"
          style={{ color: player.eliminated ? '#52525b' : factionColor }}
        >
          {factionName}
        </div>
      </div>

      {/* Eliminated badge */}
      {player.eliminated && (
        <Skull className="w-3.5 h-3.5 text-zinc-700 shrink-0" />
      )}

      {/* Victory Points */}
      <div
        className="flex items-center gap-1 shrink-0 bg-black/40 rounded-md px-2 py-1"
        style={isWinner ? { borderColor: factionColor, borderWidth: 1 } : undefined}
      >
        <Trophy className="w-3 h-3" style={{ color: isWinner ? factionColor : '#71717a' }} />
        <span
          className="text-xs font-bold tabular-nums"
          style={{ color: isWinner ? factionColorLight : '#a1a1aa' }}
        >
          {player.victoryPoints}
        </span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main VictoryScreen                                                 */
/* ------------------------------------------------------------------ */

export default function VictoryScreen() {
  const winnerId = useGameStore(s => s.winnerId);
  const players = useGameStore(s => s.players);
  const goToSetup = useGameStore(s => s.goToSetup);
  const goToTitle = useGameStore(s => s.goToTitle);

  // Find winner and their faction
  const winner = useMemo(
    () => players.find(p => p.id === winnerId) ?? null,
    [players, winnerId],
  );
  const winnerFaction = useMemo(
    () => (winner ? FACTIONS.find(f => f.id === winner.faction) : null),
    [winner],
  );

  // Sort players by VP descending for ranking
  const rankedPlayers = useMemo(
    () =>
      [...players]
        .sort((a, b) => {
          if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
          return b.victoryPoints - a.victoryPoints;
        }),
    [players],
  );

  // Confetti particle colors: mix of winner faction color and gold/white
  const particleColors = useMemo(() => {
    if (!winnerFaction) return ['#FBBF24', '#F97316', '#FDE68A', '#FFFFFF'];
    return [
      winnerFaction.color,
      winnerFaction.colorLight,
      '#FBBF24',
      '#FDE68A',
      '#FFFFFF',
      winnerFaction.glowColor,
    ];
  }, [winnerFaction]);

  if (!winner || !winnerFaction) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm overflow-hidden"
      >
        {/* ---- Ambient background glow ---- */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 60% 40% at 50% 35%, ${winnerFaction.color}15 0%, transparent 70%),
              radial-gradient(ellipse 40% 30% at 50% 60%, ${winnerFaction.glowColor}10 0%, transparent 60%),
              radial-gradient(circle at 20% 80%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 100%)
            `,
          }}
        />

        {/* ---- Confetti / Particles ---- */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
            <div
              key={i}
              style={getParticleStyle(i, particleColors[i % particleColors.length])}
            />
          ))}
        </div>

        {/* ---- Star-field twinkles (CSS only) ---- */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={`star-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                width: `${1 + Math.random() * 2}px`,
                height: `${1 + Math.random() * 2}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                opacity: 0.3 + Math.random() * 0.5,
                animation: `twinkle ${2 + Math.random() * 3}s ${Math.random() * 2}s ease-in-out infinite alternate`,
              }}
            />
          ))}
        </div>

        {/* ---- Content ---- */}
        <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-md px-6 py-8">
          {/* Crown icon */}
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
            className="relative"
          >
            <Crown
              className="w-12 h-12"
              style={{ color: winnerFaction.colorLight }}
              strokeWidth={1.5}
            />
            <div
              className="absolute inset-0 blur-lg"
              style={{ backgroundColor: winnerFaction.glowColor, opacity: 0.4 }}
            />
          </motion.div>

          {/* Winner Faction Emoji */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 0.4 }}
            className="relative"
          >
            <span
              className="text-6xl sm:text-7xl block"
              role="img"
              aria-label={winnerFaction.name}
            >
              {winnerFaction.emoji}
            </span>
            <div
              className="absolute inset-0 blur-2xl rounded-full"
              style={{ backgroundColor: winnerFaction.glowColor, opacity: 0.35 }}
            />
          </motion.div>

          {/* VICTORY label */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-center"
          >
            <h1
              className="text-3xl sm:text-4xl font-black uppercase tracking-[0.2em]"
              style={{
                color: winnerFaction.colorLight,
                textShadow: `0 0 20px ${winnerFaction.glowColor}, 0 0 40px ${winnerFaction.glowColor}`,
              }}
            >
              Victory
            </h1>
          </motion.div>

          {/* Winner Name */}
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.65, duration: 0.5 }}
            className="text-center"
          >
            <p className="text-xl sm:text-2xl font-bold text-zinc-100">{winner.name}</p>
            <p
              className="text-sm font-semibold mt-0.5"
              style={{ color: winnerFaction.color }}
            >
              {winnerFaction.name}
            </p>
          </motion.div>

          {/* VP score for winner */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.75, duration: 0.4, type: 'spring', stiffness: 150 }}
            className="flex items-center gap-2 bg-black/40 backdrop-blur-md rounded-lg px-4 py-2 border border-white/[0.08]"
            style={{
              boxShadow: `0 0 16px ${winnerFaction.glowColor}33`,
            }}
          >
            <Zap className="w-4 h-4" style={{ color: '#FBBF24' }} />
            <span className="text-sm font-bold text-amber-300 tabular-nums">
              {winner.victoryPoints}
            </span>
            <Trophy className="w-4 h-4" style={{ color: winnerFaction.color }} />
            <span className="text-sm font-bold tabular-nums" style={{ color: winnerFaction.colorLight }}>
              VP
            </span>
          </motion.div>

          {/* ---- Rankings ---- */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85, duration: 0.4 }}
            className="w-full flex flex-col gap-2"
          >
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 px-1 mb-1">
              Final Standings
            </h2>
            {rankedPlayers.map((player, idx) => {
              const faction = FACTIONS.find(f => f.id === player.faction)!;
              return (
                <PlayerRankRow
                  key={player.id}
                  player={player}
                  rank={idx + 1}
                  factionColor={faction.color}
                  factionColorLight={faction.colorLight}
                  factionEmoji={faction.emoji}
                  factionName={faction.name}
                  isWinner={player.id === winnerId}
                />
              );
            })}
          </motion.div>

          {/* ---- Action Buttons ---- */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-stretch gap-3 w-full mt-2"
          >
            {/* PLAY AGAIN */}
            <button
              onClick={goToSetup}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all duration-200 border backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 hover:scale-[1.02] active:scale-[0.98]"
              style={{
                backgroundColor: `${winnerFaction.color}22`,
                borderColor: winnerFaction.color,
                color: winnerFaction.colorLight,
                boxShadow: `0 0 20px ${winnerFaction.glowColor}33`,
              }}
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>

            {/* MAIN MENU */}
            <button
              onClick={goToTitle}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-sm uppercase tracking-wider bg-zinc-900/50 border-zinc-700/40 text-zinc-400 transition-all duration-200 border backdrop-blur-md focus:outline-none focus-visible:ring-2 hover:bg-zinc-800/60 hover:text-zinc-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Home className="w-4 h-4" />
              Main Menu
            </button>
          </motion.div>
        </div>

      </motion.div>
    </AnimatePresence>
  );
}
