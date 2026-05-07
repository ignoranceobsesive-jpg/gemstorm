'use client';

import React, { useRef, useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { AnimatePresence, motion } from 'framer-motion';
import { Scroll, Zap } from 'lucide-react';

type LogType = 'system' | 'player' | 'shift';

function classifyEntry(playerName: string, action: string): LogType {
  if (playerName === 'System' || playerName === 'The Rift') {
    if (
      action.toUpperCase().includes('SINK') ||
      action.toUpperCase().includes('RISE') ||
      action.toUpperCase().includes('STORM') ||
      action.toUpperCase().includes('DRIFT') ||
      playerName === 'The Rift'
    ) {
      return 'shift';
    }
    return 'system';
  }
  return 'player';
}

const TYPE_STYLES: Record<LogType, { border: string; bg: string; accent: string; label: string }> = {
  system: {
    border: 'border-amber-500/20',
    bg: 'bg-amber-950/20',
    accent: 'text-amber-400',
    label: 'SYS',
  },
  player: {
    border: 'border-white/[0.06]',
    bg: 'bg-black/20',
    accent: 'text-zinc-200',
    label: 'ACT',
  },
  shift: {
    border: 'border-purple-500/25',
    bg: 'bg-purple-950/25',
    accent: 'text-purple-300',
    label: 'RIFT',
  },
};

function LogEntryItem({
  entry,
}: {
  entry: ReturnType<typeof useGameStore.getState>['log'][0];
}) {
  const type = classifyEntry(entry.playerName, entry.action);
  const styles = TYPE_STYLES[type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.95 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`
        flex gap-1.5 px-2 py-1.5 rounded-md border
        backdrop-blur-sm transition-colors
        ${styles.border} ${styles.bg}
      `}
    >
      {/* Turn badge */}
      <span className="shrink-0 flex flex-col items-center justify-center">
        <span className="text-[8px] font-bold text-zinc-600 uppercase leading-none">
          T
        </span>
        <span className="text-[10px] font-bold tabular-nums text-zinc-400 leading-tight">
          {entry.turn}
        </span>
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span className="text-xs leading-none" role="img" aria-label="faction">
            {entry.factionEmoji}
          </span>
          <span
            className={`text-[10px] font-semibold truncate ${styles.accent}`}
          >
            {entry.playerName}
          </span>
          <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider shrink-0">
            {entry.action}
          </span>
        </div>
        <p className="text-[9px] text-zinc-500 leading-snug mt-0.5 line-clamp-2">
          {entry.details}
        </p>
      </div>
    </motion.div>
  );
}

export default function GameLog() {
  const log = useGameStore(s => s.log);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new entries appear
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const raf = requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
    return () => cancelAnimationFrame(raf);
  }, [log.length]);

  if (log.length === 0) {
    return (
      <div
        className="
          w-full rounded-xl p-3
          backdrop-blur-xl bg-black/30 border border-white/[0.06]
          flex flex-col items-center justify-center gap-2 text-zinc-600
        "
      >
        <Scroll className="w-4 h-4" />
        <span className="text-[9px] font-semibold uppercase tracking-widest">
          No events yet
        </span>
      </div>
    );
  }

  return (
    <div
      className="
        w-full rounded-xl
        backdrop-blur-xl bg-black/30 border border-white/[0.06]
        flex flex-col
      "
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-white/[0.06]">
        <Scroll className="w-3 h-3 text-zinc-500" />
        <h3 className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">
          Event Log
        </h3>
        <span className="ml-auto text-[8px] font-mono text-zinc-600 tabular-nums">
          {log.length}
        </span>
      </div>

      {/* Scrollable log entries */}
      <div
        ref={scrollRef}
        className="
          max-h-48 lg:max-h-64 overflow-y-auto p-1.5 flex flex-col gap-1
          [&::-webkit-scrollbar]:w-1
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-white/10
          [&::-webkit-scrollbar-thumb:hover]:bg-white/20
        "
        role="log"
        aria-live="polite"
        aria-label="Game event log"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {log.map(entry => (
            <LogEntryItem key={entry.id} entry={entry} />
          ))}
        </AnimatePresence>
      </div>

      {/* Footer hint - desktop only */}
      <div className="hidden lg:flex items-center justify-center gap-1 px-3 py-1 border-t border-white/[0.04]">
        <Zap className="w-2 h-2 text-zinc-700" />
        <span className="text-[7px] font-semibold text-zinc-700 uppercase tracking-wider">
          Nexus Rift Battle Feed
        </span>
      </div>
    </div>
  );
}
