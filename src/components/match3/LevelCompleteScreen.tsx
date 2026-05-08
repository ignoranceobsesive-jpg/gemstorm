'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, CHAPTERS, getChapterForLevel, getWobbleMessage } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ArrowRight, RotateCcw, Home, Trophy, Zap, Flame, Coins, ShoppingBag, Fish } from 'lucide-react';
import WobbleMascot from './WobbleMascot';

export default function LevelCompleteScreen() {
  const level = useGameStore(s => s.level);
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const nextLevel = useGameStore(s => s.nextLevel);
  const retryLevel = useGameStore(s => s.retryLevel);
  const goToMenu = useGameStore(s => s.goToMenu);
  const isBossLevel = useGameStore(s => s.isBossLevel);
  const bossDefeated = useGameStore(s => s.bossDefeated);
  const bossName = useGameStore(s => s.bossName);
  const bossEmoji = useGameStore(s => s.bossEmoji);
  const powerUps = useGameStore(s => s.powerUps);
  const lastCoinAward = useGameStore(s => s.lastCoinAward);
  const coins = useGameStore(s => s.coins);
  const goToShop = useGameStore(s => s.goToShop);
  const goToAquarium = useGameStore(s => s.goToAquarium);

  const stars = levelStars[level] || 0;
  const highScore = highScores[level] || 0;
  const isNewHighScore = score >= highScore;
  const isLastLevel = level >= LEVELS.length;
  const [showStars, setShowStars] = useState(0);
  const [showCoinAnimation, setShowCoinAnimation] = useState(false);

  const chapter = getChapterForLevel(level);
  const nextChapter = level < LEVELS.length ? getChapterForLevel(level + 1) : chapter;
  const isNewChapter = level % 10 === 0 && level < LEVELS.length;

  useEffect(() => {
    const timers = [
      setTimeout(() => setShowStars(1), 400),
      setTimeout(() => setShowStars(2), 800),
      setTimeout(() => setShowStars(3), 1200),
      setTimeout(() => setShowCoinAnimation(true), 1500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundImage: 'url(/images/backgrounds/level_complete.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: chapter.colors.bg1, backdropFilter: 'blur(12px)' }}>
      {/* Overlay gradient */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}cc, ${chapter.colors.bg2}cc, ${chapter.colors.bg3}cc)` }} />
      {/* Confetti */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: isBossLevel && bossDefeated ? 60 : 40 }, (_, i) => (
          <motion.div key={i} className="absolute w-3 h-3" style={{ left: `${5 + (i * 3) % 90}%`, top: '-5%', backgroundColor: ['#00e5ff', '#ff3d7f', '#ffd600', '#aa00ff', '#00e676', '#ff6b00'][i % 6], boxShadow: `0 0 6px ${['#00e5ff', '#ff3d7f', '#ffd600', '#aa00ff', '#00e676', '#ff6b00'][i % 6]}66`, borderRadius: i % 2 === 0 ? 0 : '50%' }} animate={{ y: [0, '110vh'], x: [(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 200], rotate: [0, 720], opacity: [1, 0.5, 0] }} transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2, ease: 'easeIn' }} />
        ))}
      </div>

      <motion.div className="w-full max-w-sm rounded-3xl p-5 sm:p-7 text-center relative overflow-hidden shadow-2xl" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}f5, ${chapter.colors.bg2}f5)`, border: `3px solid ${chapter.colors.accent}44`, boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${chapter.colors.accent}22` }} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 30%, ${chapter.colors.accent}08, transparent 60%)` }} />

        {/* Wobble Mascot */}
        <motion.div className="mb-3" initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
          <WobbleMascot mood="celebrating" message={getWobbleMessage(isBossLevel && bossDefeated ? 'bossDefeated' : 'levelComplete')} size="md" showMessage={true} />
        </motion.div>

        {/* Boss Defeated */}
        {isBossLevel && bossDefeated && (
          <motion.div className="mb-3" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.3 }}>
            <div className="rounded-2xl p-2.5" style={{ background: 'linear-gradient(135deg, rgba(255,23,68,0.1), rgba(255,145,0,0.1))', border: '2px solid rgba(255,23,68,0.3)' }}>
              <div className="flex items-center justify-center gap-2 mb-0.5">
                <span className="text-2xl">{bossEmoji}</span>
                <span className="text-xl">💀</span>
              </div>
              <div className="font-black text-sm" style={{ color: '#ff1744', textShadow: '0 0 15px rgba(255,23,68,0.3)' }}>BOSS ELIMINATED!</div>
              <div className="text-[9px] opacity-50">{bossName} has fallen!</div>
            </div>
          </motion.div>
        )}

        {/* Trophy */}
        <motion.div className="mb-2" initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
          <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #ff9100, #ff6d00)', border: '3px solid rgba(255,255,255,0.3)', boxShadow: '0 4px 20px rgba(255,145,0,0.3)' }}>
            <img src="/images/ui/crown.png" alt="Victory" className="w-7 h-7 object-contain" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2 className="text-2xl font-black mb-1" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}44` }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {isBossLevel && bossDefeated ? '👹 Boss Dominated!' : '⚡ Level Dominated!'}
        </motion.h2>

        <motion.p className="text-sm font-bold mb-3 opacity-40" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 0.4 }}>
          {LEVELS.find(l => l.id === level)?.emoji} {LEVELS.find(l => l.id === level)?.name}
        </motion.p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-5 mb-3">
          {[1, 2, 3].map(s => (
            <motion.div key={s} initial={{ scale: 0, y: 20 }} animate={s <= showStars ? { scale: 1, y: 0 } : { scale: 0.6, y: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: s * 0.3 }}>
              <img
                src={s <= Math.min(stars, showStars) ? '/images/ui/star_filled.png' : '/images/ui/star_empty.png'}
                alt={s <= Math.min(stars, showStars) ? 'Star' : 'Empty'}
                className="w-12 h-12 object-contain transition-all duration-300"
                style={s <= Math.min(stars, showStars) ? { filter: 'drop-shadow(0 2px 8px rgba(251,191,36,0.4))' } : {}}
              />
            </motion.div>
          ))}
        </div>

        {/* Score + Coins */}
        <motion.div className="mb-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="text-3xl font-black" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}33` }}>{score.toLocaleString()}</div>
          <div className="text-xs opacity-30">Target: {targetScore.toLocaleString()}{isNewHighScore && <span className="ml-2 text-amber-400 font-bold">🔥 New Best!</span>}</div>

          {/* Coin reward animation */}
          <AnimatePresence>
            {showCoinAnimation && lastCoinAward > 0 && (
              <motion.div className="mt-2 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full mx-auto w-fit" style={{ background: 'rgba(255,214,0,0.12)', border: '1px solid rgba(255,214,0,0.3)' }} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring' }}>
                <Coins className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-black text-yellow-400">+{lastCoinAward}</span>
                <span className="text-[9px] text-yellow-300/50">coins earned!</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Power-up rewards */}
        {stars >= 2 && (
          <motion.div className="mb-3 p-2 rounded-xl text-center" style={{ background: `${chapter.colors.accent}0a`, border: `1px solid ${chapter.colors.accent}18` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            <div className="text-[9px] font-black uppercase tracking-wider mb-1" style={{ color: `${chapter.colors.accent}66` }}>💎 Power-Ups</div>
            <div className="flex items-center justify-center gap-3 text-xs">
              <span>🔨 ×{powerUps.hammer}</span>
              <span>🔀 ×{powerUps.shuffle}</span>
              <span>➕ ×{powerUps.extraMoves}</span>
            </div>
          </motion.div>
        )}

        {/* Next chapter preview */}
        {isNewChapter && (
          <motion.div className="mb-3 p-2.5 rounded-xl text-left" style={{ background: `${nextChapter.colors.bg2}66`, border: `1px solid ${nextChapter.colors.accent}33` }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{nextChapter.emoji}</span>
              <span className="text-xs font-black" style={{ color: nextChapter.colors.accent }}>Next: Chapter {nextChapter.id} — {nextChapter.name}</span>
            </div>
            <p className="text-[10px] opacity-50 leading-relaxed">📖 {nextChapter.storyIntro}</p>
          </motion.div>
        )}

        {/* Action buttons */}
        <motion.div className="flex flex-col gap-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          {!isLastLevel && (
            <button onClick={nextLevel} className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg" style={{ background: `linear-gradient(135deg, ${chapter.colors.accent}, ${chapter.colors.particle})`, boxShadow: `0 4px 20px ${chapter.colors.accent}44` }}>
              Next Level <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {isLastLevel && (
            <button onClick={() => useGameStore.getState().goToGameFinished()} className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-lg" style={{ background: 'linear-gradient(135deg, #ffd600, #ff9100)', boxShadow: '0 4px 20px rgba(255,214,0,0.3)' }}>
              <Trophy className="w-4 h-4" />Claim Victory! 🏆
            </button>
          )}
          <div className="flex gap-2">
            <button onClick={() => goToAquarium()} className="flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all hover:scale-[1.02]" style={{ background: `${chapter.colors.bg2}88`, border: `2px solid ${chapter.colors.accent}33`, color: chapter.colors.accent }}>
              <Fish className="w-3 h-3" />Aquarium
            </button>
            <button onClick={() => goToShop()} className="flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all hover:scale-[1.02]" style={{ background: `${chapter.colors.bg2}88`, border: `2px solid ${chapter.colors.accent}33`, color: chapter.colors.accent }}>
              <ShoppingBag className="w-3 h-3" />Shop
            </button>
          </div>
          <button onClick={retryLevel} className="w-full py-2.5 rounded-xl font-bold text-xs opacity-30 hover:opacity-60 flex items-center justify-center gap-2 transition-colors">
            <RotateCcw className="w-3.5 h-3.5" />Play Again
          </button>
          <button onClick={goToMenu} className="w-full py-2 rounded-xl font-bold text-xs opacity-20 hover:opacity-50 flex items-center justify-center gap-2 transition-colors">
            <Home className="w-3.5 h-3.5" />Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
