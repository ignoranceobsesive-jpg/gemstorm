'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, getChapterForLevel, getWobbleMessage, REVIVE_OPTIONS } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Home, Flame, Skull, Coins, Tv, Sparkles, Heart, X } from 'lucide-react';
import WobbleMascot from './WobbleMascot';

// ─── Ad Simulation Modal ───────────────────────────────────────────
function AdModal({ onComplete, onCancel }: { onComplete: () => void; onCancel: () => void }) {
  const [countdown, setCountdown] = useState(5);
  useEffect(() => {
    if (countdown <= 0) { onComplete(); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, onComplete]);

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.9)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="w-full max-w-xs p-6 text-center rounded-3xl" style={{ background: 'linear-gradient(135deg, #1a0030, #0a001a)', border: '2px solid rgba(170,0,255,0.3)' }}>
        <div className="text-5xl mb-3">📺</div>
        <h3 className="text-lg font-black text-purple-300 mb-2">Watch Ad to Revive?</h3>
        <p className="text-xs text-purple-200/50 mb-4">Watch a short video to continue playing with 5 extra moves!</p>
        <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: 'rgba(170,0,255,0.1)' }}>
          <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, #aa00ff, #e040fb)' }} animate={{ width: `${(5 - countdown) * 20}%` }} />
        </div>
        <div className="text-3xl font-black text-purple-300 mb-3">{countdown}s</div>
        {countdown <= 0 && (
          <motion.button onClick={onComplete} className="px-8 py-2 rounded-xl font-black text-sm text-white" style={{ background: 'linear-gradient(135deg, #aa00ff, #e040fb)' }} initial={{ scale: 0 }} animate={{ scale: 1 }}>
            Continue! 🎮
          </motion.button>
        )}
        {countdown > 0 && (
          <button onClick={onCancel} className="text-xs text-gray-500 mt-2">Cancel</button>
        )}
      </div>
    </motion.div>
  );
}

export default function GameOverScreen() {
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const level = useGameStore(s => s.level);
  const retryLevel = useGameStore(s => s.retryLevel);
  const goToMenu = useGameStore(s => s.goToMenu);
  const isBossLevel = useGameStore(s => s.isBossLevel);
  const bossName = useGameStore(s => s.bossName);
  const bossEmoji = useGameStore(s => s.bossEmoji);
  const coins = useGameStore(s => s.coins);
  const reviveWithCoins = useGameStore(s => s.reviveWithCoins);
  const reviveWithAd = useGameStore(s => s.reviveWithAd);
  const reviveWithFreeAbility = useGameStore(s => s.reviveWithFreeAbility);
  const reviveUsedThisLevel = useGameStore(s => s.reviveUsedThisLevel);
  const reviveCount = useGameStore(s => s.reviveCount);

  const progress = Math.floor((score / targetScore) * 100);
  const chapter = getChapterForLevel(level);
  const [showAdModal, setShowAdModal] = useState(false);
  const [showReviveOptions, setShowReviveOptions] = useState(true);

  const coinReviveCost = reviveUsedThisLevel ? 200 : 100;
  const canAffordRevive = coins >= coinReviveCost;
  // Allow up to 2 revives per level
  const canReviveMore = reviveCount < 2;

  const handleAdRevive = () => setShowAdModal(true);

  const handleAdComplete = () => {
    setShowAdModal(false);
    reviveWithAd();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundImage: 'url(/images/backgrounds/game_over.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: chapter.colors.bg1, backdropFilter: 'blur(12px)' }}>
      {/* Overlay gradient */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}cc, ${chapter.colors.bg2}cc, ${chapter.colors.bg3}cc)` }} />
      {/* Ad modal */}
      <AnimatePresence>
        {showAdModal && <AdModal onComplete={handleAdComplete} onCancel={() => setShowAdModal(false)} />}
      </AnimatePresence>

      <motion.div className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-2xl" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}f5, ${chapter.colors.bg2}f5)`, border: '3px solid rgba(255,23,68,0.33)', boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 30px rgba(255,23,68,0.1)' }} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,23,68,0.05), transparent 60%)' }} />

        {/* Wobble mascot */}
        <motion.div className="mb-3" initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
          <WobbleMascot mood="sad" message={getWobbleMessage('gameOver')} size="md" showMessage={true} />
        </motion.div>

        {/* Title */}
        <motion.h2 className="text-2xl font-black mb-2" style={{ color: '#ff1744', textShadow: '0 0 15px rgba(255,23,68,0.3)' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Skull className="w-6 h-6 inline mr-1" />{isBossLevel ? `${bossEmoji} Boss Survived!` : 'Out of Moves!'}
        </motion.h2>

        <motion.p className="text-sm font-bold mb-4 opacity-30" initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} transition={{ delay: 0.4 }}>
          Level {level} · Needed {targetScore.toLocaleString()} pts
          {isBossLevel && <span className="block mt-1">Boss: {bossName}</span>}
        </motion.p>

        {/* Score display */}
        <motion.div className="mb-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <div className="text-3xl font-black" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}33` }}>{score.toLocaleString()}</div>
          <div className="text-sm opacity-30">{progress}% of target</div>
        </motion.div>

        {/* Progress bar */}
        <motion.div className="h-3 rounded-full overflow-hidden mb-4" style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.15)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, #ff1744, ${chapter.colors.accent})`, boxShadow: '0 0 10px rgba(255,23,68,0.3)' }} initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }} transition={{ duration: 1, delay: 0.7 }} />
        </motion.div>

        {/* ═══ REVIVE OPTIONS ═══════════════════════════════════ */}
        {canReviveMore && (
          <motion.div className="mb-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <div className="text-[10px] font-black text-center mb-2" style={{ color: '#ff9100', textShadow: '0 0 8px rgba(255,145,0,0.3)' }}>
              💫 CONTINUE PLAYING?
            </div>

            <div className="flex gap-2">
              {/* Watch Ad Revive */}
              <motion.button
                onClick={handleAdRevive}
                className="flex-1 py-2.5 rounded-xl font-bold text-[11px] text-white flex flex-col items-center gap-0.5"
                style={{ background: 'linear-gradient(135deg, #aa00ff, #e040fb)', boxShadow: '0 2px 12px rgba(170,0,255,0.3)' }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Tv className="w-4 h-4" />
                <span>Watch Ad</span>
                <span className="text-[8px] opacity-70">+5 moves</span>
              </motion.button>

              {/* Coin Revive */}
              <motion.button
                onClick={() => reviveWithCoins()}
                disabled={!canAffordRevive}
                className="flex-1 py-2.5 rounded-xl font-bold text-[11px] text-white flex flex-col items-center gap-0.5"
                style={{
                  background: canAffordRevive ? 'linear-gradient(135deg, #ffd600, #ff9100)' : 'rgba(80,80,80,0.3)',
                  boxShadow: canAffordRevive ? '0 2px 12px rgba(255,214,0,0.3)' : 'none',
                  color: canAffordRevive ? 'white' : 'rgba(150,150,150,0.5)',
                }}
                whileHover={canAffordRevive ? { scale: 1.03 } : {}}
                whileTap={canAffordRevive ? { scale: 0.97 } : {}}
              >
                <Coins className="w-4 h-4" />
                <span>{coinReviveCost} Coins</span>
                <span className="text-[8px] opacity-70">+8 moves</span>
              </motion.button>

              {/* Free Last Chance */}
              {!reviveUsedThisLevel && (
                <motion.button
                  onClick={() => reviveWithFreeAbility()}
                  className="flex-1 py-2.5 rounded-xl font-bold text-[11px] text-white flex flex-col items-center gap-0.5"
                  style={{ background: 'linear-gradient(135deg, #00e5ff, #0097a7)', boxShadow: '0 2px 12px rgba(0,229,255,0.3)' }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Last Chance</span>
                  <span className="text-[8px] opacity-70">+3 moves</span>
                </motion.button>
              )}
            </div>

            {reviveUsedThisLevel && (
              <div className="text-[9px] text-amber-300/40 mt-1 font-bold">Revive used! Next revive costs more.</div>
            )}
          </motion.div>
        )}

        {/* Regular action buttons */}
        <motion.div className="flex flex-col gap-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <button onClick={retryLevel} className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg" style={{ background: 'linear-gradient(135deg, #ff1744, #ff3d7f)', boxShadow: '0 4px 20px rgba(255,23,68,0.3)' }}>
            <Flame className="w-4 h-4" />Rise Again! 💪
          </button>
          <button onClick={goToMenu} className="w-full py-2.5 rounded-xl font-bold text-xs opacity-30 hover:opacity-60 flex items-center justify-center gap-2 transition-colors">
            <Home className="w-3.5 h-3.5" />Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
