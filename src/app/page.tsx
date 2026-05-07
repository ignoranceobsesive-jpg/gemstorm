'use client';

import React, { useState } from 'react';
import { useGameStore } from '@/game/store';
import { FACTIONS } from '@/game/types';
import TitleScreen from '@/components/game/TitleScreen';
import GameSetup from '@/components/game/GameSetup';
import HexBoard from '@/components/game/HexBoard';
import PlayerPanel from '@/components/game/PlayerPanel';
import ActionPanel from '@/components/game/ActionPanel';
import GameLog from '@/components/game/GameLog';
import VictoryScreen from '@/components/game/VictoryScreen';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, ScrollText, X, ChevronUp, AlertTriangle } from 'lucide-react';

// ─── Notification Toast ──────────────────────────────────────────
function NotificationToast() {
  const notifications = useGameStore(s => s.notifications);
  const dangerWarning = useGameStore(s => s.dangerWarning);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
      {/* Danger warning */}
      <AnimatePresence>
        {dangerWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="px-4 py-2.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-sm font-semibold flex items-center gap-2 backdrop-blur-md shadow-lg shadow-red-900/30"
          >
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            {dangerWarning}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game notifications */}
      <AnimatePresence>
        {notifications.map(notif => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className={`px-4 py-2.5 rounded-xl border text-sm font-medium backdrop-blur-md shadow-lg pointer-events-auto max-w-sm ${
              notif.type === 'danger'
                ? 'bg-red-950/70 border-red-500/40 text-red-200 shadow-red-900/20'
                : notif.type === 'success'
                  ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200 shadow-emerald-900/20'
                  : notif.type === 'warning'
                    ? 'bg-amber-950/70 border-amber-500/40 text-amber-200 shadow-amber-900/20'
                    : 'bg-slate-900/70 border-slate-500/40 text-slate-200 shadow-slate-900/20'
            }`}
          >
            {notif.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── Mobile Turn Banner ──────────────────────────────────────────
function MobileTurnBanner() {
  const players = useGameStore(s => s.players);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);
  const turnNumber = useGameStore(s => s.turnNumber);
  const currentPlayer = players[currentPlayerIndex];
  if (!currentPlayer) return null;

  const faction = FACTIONS.find(f => f.id === currentPlayer.faction)!;

  return (
    <div
      className="flex items-center justify-between px-3 py-2 border-b"
      style={{
        background: `linear-gradient(90deg, ${faction.colorDark}30, rgba(10,10,20,0.9), ${faction.colorDark}30)`,
        borderColor: `${faction.color}25`,
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg">{faction.emoji}</span>
        <div>
          <div className="text-xs font-bold text-zinc-200 leading-tight">
            {currentPlayer.name}&apos;s Turn
          </div>
          <div className="text-[10px] font-semibold" style={{ color: faction.color }}>
            {faction.name} · Turn {turnNumber}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-black/40 rounded px-1.5 py-0.5">
          <span className="text-[10px] text-amber-400">⚡</span>
          <span className="text-xs font-bold text-amber-300">{currentPlayer.energy}</span>
        </div>
        <div className="flex items-center gap-1 bg-black/40 rounded px-1.5 py-0.5">
          <span className="text-[10px] text-purple-400">🏆</span>
          <span className="text-xs font-bold text-purple-300">{currentPlayer.victoryPoints}</span>
        </div>
        <div className="flex items-center gap-1 bg-black/40 rounded px-1.5 py-0.5">
          <span className="text-[10px] text-zinc-400">⚔️</span>
          <span className="text-xs font-bold text-zinc-300">{currentPlayer.actionsRemaining}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Mobile Bottom Sheet ─────────────────────────────────────────
function MobileBottomSheet({
  isOpen,
  onClose,
  title,
  icon,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />
          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 lg:hidden max-h-[70vh] rounded-t-2xl overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, rgba(15,10,30,0.98), rgba(5,5,15,0.99))',
              border: '1px solid rgba(124,58,237,0.2)',
              borderBottom: 'none',
            }}
          >
            {/* Handle */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <div className="flex items-center gap-2 text-zinc-300">
                {icon}
                <span className="text-sm font-bold uppercase tracking-wider">{title}</span>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[60vh] p-3">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Main Game Layout ────────────────────────────────────────────
function GameLayout() {
  const phase = useGameStore(s => s.phase);
  const [mobilePanel, setMobilePanel] = useState<'players' | 'log' | null>(null);

  return (
    <div className="w-full h-screen flex flex-col lg:flex-row bg-[#050510]">
      {/* ─── Mobile Turn Banner ─── */}
      <div className="lg:hidden flex-shrink-0">
        <MobileTurnBanner />
      </div>

      {/* ─── Desktop Left Sidebar ─── */}
      <div className="hidden lg:block lg:w-60 xl:w-64 flex-shrink-0 h-full overflow-y-auto border-r border-white/[0.06] bg-black/20">
        <PlayerPanel />
      </div>

      {/* ─── Center Board Area ─── */}
      <div className="flex-1 flex flex-col h-full min-h-0 relative">
        <div className="flex-1 relative min-h-0">
          <HexBoard />
          {/* Shift overlay */}
          {phase === 'shifting' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-purple-900/40 backdrop-blur-sm rounded-xl px-8 py-4 border border-purple-500/30">
                <p className="text-purple-300 text-xl font-bold animate-pulse">🌀 The Rift Shifts...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Desktop Right Sidebar ─── */}
      <div className="hidden lg:flex lg:w-72 xl:w-80 flex-shrink-0 h-full flex-col border-l border-white/[0.06] bg-black/20">
        <ActionPanel />
        <div className="flex-1 min-h-0">
          <GameLog />
        </div>
      </div>

      {/* ─── Mobile Bottom Action Bar ─── */}
      <div className="lg:hidden flex-shrink-0 border-t border-white/[0.06] bg-black/40 backdrop-blur-md safe-area-bottom">
        <ActionPanel />
      </div>

      {/* ─── Mobile Floating Buttons ─── */}
      <div className="lg:hidden fixed bottom-20 right-3 flex flex-col gap-2 z-30">
        <button
          onClick={() => setMobilePanel(mobilePanel === 'players' ? null : 'players')}
          className="w-11 h-11 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-300 hover:bg-purple-800/70 flex items-center justify-center backdrop-blur-md shadow-lg shadow-purple-900/30 transition-all"
          aria-label="Show players"
        >
          <Users className="w-5 h-5" />
        </button>
        <button
          onClick={() => setMobilePanel(mobilePanel === 'log' ? null : 'log')}
          className="w-11 h-11 rounded-full bg-slate-900/60 border border-slate-500/40 text-slate-300 hover:bg-slate-800/70 flex items-center justify-center backdrop-blur-md shadow-lg shadow-slate-900/30 transition-all"
          aria-label="Show log"
        >
          <ScrollText className="w-5 h-5" />
        </button>
      </div>

      {/* ─── Mobile Bottom Sheets ─── */}
      <MobileBottomSheet
        isOpen={mobilePanel === 'players'}
        onClose={() => setMobilePanel(null)}
        title="Commanders"
        icon={<Users className="w-4 h-4" />}
      >
        <PlayerPanel />
      </MobileBottomSheet>

      <MobileBottomSheet
        isOpen={mobilePanel === 'log'}
        onClose={() => setMobilePanel(null)}
        title="Event Log"
        icon={<ScrollText className="w-4 h-4" />}
      >
        <GameLog />
      </MobileBottomSheet>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────
export default function Home() {
  const phase = useGameStore(s => s.phase);

  return (
    <main className="w-full min-h-screen overflow-hidden bg-[#050510]">
      {phase === 'title' && <TitleScreen />}
      {phase === 'setup' && <GameSetup />}
      {(phase === 'playing' || phase === 'shifting') && <GameLayout />}
      {phase === 'victory' && <VictoryScreen />}
      <NotificationToast />
    </main>
  );
}
