'use client';

import React from 'react';
import { useGameStore } from '@/game/store';
import { FACTIONS, FactionId } from '@/game/types';
import { Zap, Trophy, Swords, Skull } from 'lucide-react';

function getFactionTheme(factionId: FactionId) {
  return FACTIONS.find(f => f.id === factionId)!;
}

function PlayerCard({
  player,
  isCurrentPlayer,
  compact,
}: {
  player: ReturnType<typeof useGameStore.getState>['players'][0];
  isCurrentPlayer: boolean;
  compact?: boolean;
}) {
  const faction = getFactionTheme(player.faction);

  return (
    <div
      className={`
        relative rounded-lg transition-all duration-300
        backdrop-blur-md border
        ${compact ? 'p-2' : 'p-3'}
        ${
          player.eliminated
            ? 'opacity-40 grayscale border-zinc-700/40 bg-zinc-900/30'
            : isCurrentPlayer
              ? 'bg-black/40 border-transparent'
              : 'bg-black/25 border-white/[0.06]'
        }
      `}
      style={
        !player.eliminated && isCurrentPlayer
          ? {
              borderColor: faction.color,
              boxShadow: `0 0 12px ${faction.glowColor}, 0 0 24px ${faction.glowColor}, inset 0 0 12px ${faction.glowColor}`,
            }
          : undefined
      }
    >
      {/* Current player indicator pulse */}
      {isCurrentPlayer && !player.eliminated && (
        <span
          className="absolute -top-1 -right-1 flex h-3 w-3"
          aria-hidden="true"
        >
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: faction.color }}
          />
          <span
            className="relative inline-flex rounded-full h-3 w-3"
            style={{ backgroundColor: faction.color }}
          />
        </span>
      )}

      {/* Header: Name + Faction */}
      <div className={`flex items-center gap-2 ${compact ? 'mb-1.5' : 'mb-2'}`}>
        <span className={`${compact ? 'text-base' : 'text-lg'} leading-none`} role="img" aria-label={faction.name}>
          {faction.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div
            className={`${compact ? 'text-[11px]' : 'text-sm'} font-bold truncate ${
              player.eliminated ? 'text-zinc-500' : 'text-zinc-100'
            }`}
          >
            {player.name}
            {player.isAI && (
              <span className="ml-1 text-[9px] font-medium text-zinc-500 uppercase tracking-wider">
                AI
              </span>
            )}
          </div>
          {!compact && (
            <div
              className="text-[11px] font-semibold truncate"
              style={{ color: player.eliminated ? '#71717a' : faction.color }}
            >
              {faction.name}
            </div>
          )}
        </div>
        {player.eliminated && (
          <Skull className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
        )}
      </div>

      {/* Stats Row */}
      {!player.eliminated && (
        <div className={`grid grid-cols-3 gap-1 ${compact ? '' : ''}`}>
          {/* Energy */}
          <div className="flex items-center gap-1 bg-black/30 rounded px-1 py-0.5">
            <Zap className="w-2.5 h-2.5 shrink-0" style={{ color: '#FBBF24' }} />
            <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-amber-300 tabular-nums`}>
              {player.energy}
            </span>
          </div>

          {/* Victory Points */}
          <div className="flex items-center gap-1 bg-black/30 rounded px-1 py-0.5">
            <Trophy className="w-2.5 h-2.5 shrink-0" style={{ color: '#A855F7' }} />
            <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-purple-300 tabular-nums`}>
              {player.victoryPoints}
            </span>
          </div>

          {/* Actions Remaining */}
          <div className="flex items-center gap-1 bg-black/30 rounded px-1 py-0.5">
            <Swords className="w-2.5 h-2.5 shrink-0" style={{ color: isCurrentPlayer ? faction.color : '#a1a1aa' }} />
            <span
              className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold tabular-nums`}
              style={{ color: isCurrentPlayer ? faction.colorLight : '#a1a1aa' }}
            >
              {player.actionsRemaining}
            </span>
          </div>
        </div>
      )}

      {/* Ability label for current player - desktop only */}
      {isCurrentPlayer && !player.eliminated && !compact && (
        <div
          className="mt-2 text-[10px] font-medium tracking-wide uppercase px-1"
          style={{ color: faction.colorLight, opacity: 0.7 }}
        >
          {faction.abilityName} &middot; {faction.abilityCost}⚡
        </div>
      )}
    </div>
  );
}

export default function PlayerPanel() {
  const players = useGameStore(s => s.players);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);
  const turnNumber = useGameStore(s => s.turnNumber);

  return (
    <div className="flex flex-col gap-1.5 p-2 lg:p-3 lg:w-64 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-0.5 px-0.5">
        <h2 className="text-[10px] lg:text-xs font-bold uppercase tracking-widest text-zinc-500">
          Commanders
        </h2>
        <span className="text-[9px] lg:text-[10px] font-mono text-zinc-600 tabular-nums">
          T{turnNumber}
        </span>
      </div>

      {/* Player Cards */}
      <div className="flex flex-col gap-1.5">
        {players.map((player, idx) => (
          <PlayerCard
            key={player.id}
            player={player}
            isCurrentPlayer={idx === currentPlayerIndex && !player.eliminated}
            compact={true}
          />
        ))}
      </div>

      {/* Legend / Info - desktop only */}
      <div className="hidden lg:block mt-auto pt-3 border-t border-white/5">
        <div className="flex items-center gap-3 text-[10px] text-zinc-600 px-1">
          <span className="flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-amber-500" /> Energy
          </span>
          <span className="flex items-center gap-1">
            <Trophy className="w-2.5 h-2.5 text-purple-500" /> VP
          </span>
          <span className="flex items-center gap-1">
            <Swords className="w-2.5 h-2.5 text-zinc-500" /> Actions
          </span>
        </div>
        <p className="text-[10px] text-zinc-700 mt-1 px-1">
          12 VP to win · Control all Nexuses
        </p>
      </div>
    </div>
  );
}
