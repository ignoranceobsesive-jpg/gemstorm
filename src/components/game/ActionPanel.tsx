'use client';

import React from 'react';
import { useGameStore } from '@/game/store';
import { ACTIONS, ActionType, FACTIONS } from '@/game/types';
import { Move, Flag, Zap, Shield, SkipForward, Swords, Battery } from 'lucide-react';

const ACTION_ICONS: Record<string, React.ElementType> = {
  move: Move,
  flag: Flag,
  zap: Zap,
  shield: Shield,
};

function ActionButton({
  action,
  canAfford,
  isSelected,
  factionColor,
  factionGlow,
  factionColorLight,
  onSelect,
}: {
  action: (typeof ACTIONS)[number];
  canAfford: boolean;
  isSelected: boolean;
  factionColor: string;
  factionGlow: string;
  factionColorLight: string;
  onSelect: () => void;
}) {
  const Icon = ACTION_ICONS[action.icon] ?? Zap;
  const disabled = !canAfford;

  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={`
        relative flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg
        backdrop-blur-md border text-left transition-all duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1
        ${
          disabled
            ? 'bg-zinc-900/30 border-zinc-800/30 text-zinc-600 cursor-not-allowed opacity-50'
            : isSelected
              ? 'bg-black/50 border-transparent cursor-pointer'
              : 'bg-black/25 border-white/[0.06] hover:bg-black/40 hover:border-white/10 cursor-pointer text-zinc-200'
        }
      `}
      style={
        !disabled && isSelected
          ? {
              borderColor: factionColor,
              boxShadow: `0 0 10px ${factionGlow}, inset 0 0 8px ${factionGlow}`,
              color: factionColorLight,
            }
          : undefined
      }
      title={action.description}
      aria-pressed={isSelected}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-bold truncate">{action.label}</div>
        <div className="text-[9px] text-zinc-500 truncate hidden sm:block">{action.description}</div>
      </div>
      <span
        className={`text-[11px] font-bold tabular-nums shrink-0 ${
          disabled ? 'text-zinc-700' : 'text-amber-400'
        }`}
      >
        {action.cost}⚡
      </span>
    </button>
  );
}

export default function ActionPanel() {
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);
  const players = useGameStore(s => s.players);
  const selectedAction = useGameStore(s => s.selectedAction);
  const selectAction = useGameStore(s => s.selectAction);
  const endTurn = useGameStore(s => s.endTurn);
  const turnNumber = useGameStore(s => s.turnNumber);

  const currentPlayer = players[currentPlayerIndex];

  if (!currentPlayer) return null;

  const faction = FACTIONS.find(f => f.id === currentPlayer.faction)!;
  const canAfford = (cost: number) => currentPlayer.energy >= cost && currentPlayer.actionsRemaining > 0;

  const handleSelectAction = (type: ActionType) => {
    selectAction(selectedAction === type ? null : type);
  };

  return (
    <div className="w-full flex flex-col gap-2 p-2 lg:p-3 backdrop-blur-md bg-black/20 lg:bg-black/30 lg:border lg:border-white/[0.06] lg:rounded-xl">
      {/* Turn Info Header - Desktop only */}
      <div className="hidden lg:flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg" role="img" aria-label={faction.name}>
            {faction.emoji}
          </span>
          <div>
            <div className="text-xs font-bold text-zinc-200">
              Turn {turnNumber} &mdash; {currentPlayer.name}&apos;s Turn
            </div>
            <div
              className="text-[10px] font-semibold"
              style={{ color: faction.color }}
            >
              {faction.name}
            </div>
          </div>
        </div>
      </div>

      {/* Current Player Quick Stats */}
      <div className="flex items-center gap-2 lg:gap-3">
        <div
          className="flex items-center gap-1 bg-black/40 rounded-md px-1.5 py-0.5 lg:px-2 lg:py-1 border border-amber-900/30"
        >
          <Battery className="w-3 h-3 text-amber-400" />
          <span className="text-[11px] lg:text-xs font-bold text-amber-300 tabular-nums">
            {currentPlayer.energy}
          </span>
        </div>
        <div
          className="flex items-center gap-1 bg-black/40 rounded-md px-1.5 py-0.5 lg:px-2 lg:py-1 border border-white/5"
        >
          <Swords className="w-3 h-3 text-zinc-400" />
          <span className="text-[11px] lg:text-xs font-bold text-zinc-300 tabular-nums">
            {currentPlayer.actionsRemaining} left
          </span>
        </div>
        {/* VP display - desktop only */}
        <div className="hidden lg:flex items-center gap-1 bg-black/40 rounded-md px-2 py-1 border border-purple-900/30">
          <span className="text-xs">🏆</span>
          <span className="text-xs font-bold text-purple-300 tabular-nums">
            {currentPlayer.victoryPoints} VP
          </span>
        </div>
        {/* Faction ability label - desktop only */}
        <div className="hidden lg:block ml-auto text-[10px] font-medium tracking-wide uppercase" style={{ color: faction.colorLight, opacity: 0.7 }}>
          {faction.abilityName} · {faction.abilityCost}⚡
        </div>
      </div>

      {/* Divider - desktop only */}
      <div className="hidden lg:block h-px bg-white/5" />

      {/* Action Buttons */}
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-1 lg:gap-1.5">
        {ACTIONS.map(action => (
          <ActionButton
            key={action.type}
            action={action}
            canAfford={canAfford(action.cost)}
            isSelected={selectedAction === action.type}
            factionColor={faction.color}
            factionGlow={faction.glowColor}
            factionColorLight={faction.colorLight}
            onSelect={() => handleSelectAction(action.type)}
          />
        ))}
      </div>

      {/* End Turn Button */}
      <button
        onClick={() => endTurn()}
        className={`
          w-full flex items-center justify-center gap-1.5 px-3 py-2 lg:py-2.5
          rounded-lg font-bold text-xs lg:text-sm uppercase tracking-wider
          transition-all duration-200 backdrop-blur-md border
          focus:outline-none focus-visible:ring-2
          ${
            currentPlayer.actionsRemaining <= 0
              ? 'bg-amber-900/40 border-amber-600/50 text-amber-200 hover:bg-amber-900/60 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
              : 'bg-zinc-800/50 border-zinc-700/40 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-300'
          }
        `}
      >
        <SkipForward className="w-3.5 h-3.5" />
        End Turn
        {currentPlayer.actionsRemaining <= 0 && (
          <span className="text-[9px] font-semibold text-amber-400/80 normal-case tracking-normal hidden lg:inline">
            No actions left
          </span>
        )}
      </button>
    </div>
  );
}
