'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, CHAPTERS, getChapterForLevel, getCharacterMessage } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Star, ArrowRight, RotateCcw, Home, Trophy, Zap, Flame } from 'lucide-react';

function StormMascot({ message, jumping = false }: { message?: string; jumping?: boolean }) {
  return (
    <motion.div className="flex flex-col items-center" animate={jumping ? { y: [0, -10, 0] } : {}} transition={jumping ? { duration: 0.6, repeat: Infinity } : {}}>
      <motion.div className="relative" initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
        <div className="w-24 h-24 rounded-full flex items-center justify-center shadow-xl" style={{ background: 'linear-gradient(135deg, #0a0a2e, #1a1a4e, #0a0a2e)', border: '3px solid rgba(0,229,255,0.5)', boxShadow: '0 8px 30px rgba(0,229,255,0.2), 0 0 40px rgba(170,0,255,0.15)' }}>
          <span className="text-5xl">🐉</span>
        </div>
        <motion.div className="absolute -inset-3 rounded-full border-2 border-dashed border-cyan-400/30" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
      </motion.div>
      {message && (
        <motion.div className="mt-2 relative rounded-2xl px-4 py-2 shadow-lg" style={{ background: 'linear-gradient(135deg, rgba(10,10,46,0.95), rgba(26,26,78,0.95))', border: '2px solid rgba(0,229,255,0.3)', boxShadow: '0 4px 20px rgba(0,229,255,0.15)' }} initial={{ opacity: 0, scale: 0.5, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.5, type: 'spring' }}>
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 border-l-2 border-t-2 transform rotate-45" style={{ background: 'rgba(10,10,46,0.95)', borderColor: 'rgba(0,229,255,0.3)' }} />
          <span className="text-sm font-black whitespace-nowrap" style={{ color: '#00e5ff', textShadow: '0 0 10px rgba(0,229,255,0.3)' }}>{message}</span>
        </motion.div>
      )}
    </motion.div>
  );
}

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

  const stars = levelStars[level] || 0;
  const highScore = highScores[level] || 0;
  const isNewHighScore = score >= highScore;
  const isLastLevel = level >= LEVELS.length;
  const [showStars, setShowStars] = useState(0);
  const [charMessage, setCharMessage] = useState('');

  const chapter = getChapterForLevel(level);
  const nextChapter = level < LEVELS.length ? getChapterForLevel(level + 1) : chapter;
  const isNewChapter = level % 10 === 0 && level < LEVELS.length;

  useEffect(() => {
    setCharMessage(getCharacterMessage(isBossLevel && bossDefeated ? 'bossDefeated' : 'levelComplete'));
    const timers = [
      setTimeout(() => setShowStars(1), 400),
      setTimeout(() => setShowStars(2), 800),
      setTimeout(() => setShowStars(3), 1200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [isBossLevel, bossDefeated]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}ee, ${chapter.colors.bg2}ee, ${chapter.colors.bg3}ee)`, backdropFilter: 'blur(12px)' }}>
      {/* Confetti - bold neon */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: isBossLevel && bossDefeated ? 60 : 40 }, (_, i) => (
          <motion.div key={i} className="absolute w-3 h-3" style={{ left: `${5 + (i * 3) % 90}%`, top: '-5%', backgroundColor: ['#00e5ff', '#ff3d7f', '#ffd600', '#aa00ff', '#00e676', '#ff6b00'][i % 6], boxShadow: `0 0 6px ${['#00e5ff', '#ff3d7f', '#ffd600', '#aa00ff', '#00e676', '#ff6b00'][i % 6]}66`, borderRadius: i % 2 === 0 ? 0 : '50%' }} animate={{ y: [0, '110vh'], x: [(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 200], rotate: [0, 720], opacity: [1, 0.5, 0] }} transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2, ease: 'easeIn' }} />
        ))}
      </div>

      <motion.div className="w-full max-w-sm rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-2xl" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}f5, ${chapter.colors.bg2}f5)`, border: `3px solid ${chapter.colors.accent}44`, boxShadow: `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${chapter.colors.accent}22` }} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 30%, ${chapter.colors.accent}08, transparent 60%)` }} />

        {/* Character mascot */}
        <div className="relative mb-4">
          <StormMascot message={charMessage} jumping={stars >= 2} />
        </div>

        {/* ─── UNIQUE: Boss Defeated celebration ────────────────── */}
        {isBossLevel && bossDefeated && (
          <motion.div className="mb-4 relative" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.3 }}>
            <div className="rounded-2xl p-3" style={{ background: 'linear-gradient(135deg, rgba(255,23,68,0.1), rgba(255,145,0,0.1))', border: '2px solid rgba(255,23,68,0.3)' }}>
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="text-3xl">{bossEmoji}</span>
                <span className="text-2xl">💀</span>
              </div>
              <div className="font-black text-lg" style={{ color: '#ff1744', textShadow: '0 0 15px rgba(255,23,68,0.3)' }}>BOSS ELIMINATED!</div>
              <div className="text-[10px] opacity-50">{bossName} has fallen!</div>
            </div>
          </motion.div>
        )}

        {/* Trophy */}
        <motion.div className="mb-3" initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
          <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #ff9100, #ff6d00)', border: '3px solid rgba(255,255,255,0.3)', boxShadow: '0 4px 20px rgba(255,145,0,0.3)' }}>
            <Trophy className="w-8 h-8 text-white drop-shadow" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h2 className="text-2xl font-black mb-1" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}44` }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {isBossLevel && bossDefeated ? '👹 Boss Dominated!' : '⚡ Level Dominated!'}
        </motion.h2>

        <motion.p className="text-sm font-bold mb-4 opacity-40" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 0.4 }}>
          {LEVELS.find(l => l.id === level)?.emoji} {LEVELS.find(l => l.id === level)?.name}
        </motion.p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-5 mb-5">
          {[1, 2, 3].map(s => (
            <motion.div key={s} initial={{ scale: 0, y: 20 }} animate={s <= showStars ? { scale: 1, y: 0 } : { scale: 0.6, y: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: s * 0.3 }}>
              <Star className={`w-14 h-14 transition-all duration-300 ${s <= Math.min(stars, showStars) ? 'text-amber-400 fill-amber-400 drop-shadow-[0_2px_8px_rgba(251,191,36,0.4)]' : 'text-gray-600/30'}`} />
            </motion.div>
          ))}
        </div>

        {/* Score */}
        <motion.div className="mb-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="text-3xl font-black" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}33` }}>{score.toLocaleString()}</div>
          <div className="text-xs opacity-30">Target: {targetScore.toLocaleString()}{isNewHighScore && <span className="ml-2 text-amber-400 font-bold flex items-center gap-1 justify-center mt-1"><Flame className="w-3 h-3" /> New Best!</span>}</div>
        </motion.div>

        {/* ─── UNIQUE: Power-up rewards ──────────────────────────── */}
        {stars >= 2 && (
          <motion.div className="mb-4 p-2.5 rounded-xl text-center" style={{ background: `${chapter.colors.accent}0a`, border: `1px solid ${chapter.colors.accent}18` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            <div className="text-[9px] font-black uppercase tracking-wider mb-1" style={{ color: `${chapter.colors.accent}66` }}>💎 Power-Ups Earned</div>
            <div className="flex items-center justify-center gap-3 text-xs">
              <span>🔨 ×{powerUps.hammer}</span>
              <span>🔀 ×{powerUps.shuffle}</span>
              <span>➕ ×{powerUps.extraMoves}</span>
            </div>
          </motion.div>
        )}

        {/* Story snippet for next chapter */}
        {isNewChapter && (
          <motion.div className="mb-5 p-3 rounded-xl text-left" style={{ background: `${nextChapter.colors.bg2}66`, border: `1px solid ${nextChapter.colors.accent}33` }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{nextChapter.emoji}</span>
              <span className="text-xs font-black" style={{ color: nextChapter.colors.accent }}>Next: Chapter {nextChapter.id} — {nextChapter.name}</span>
            </div>
            <p className="text-[11px] opacity-50 leading-relaxed">📖 {nextChapter.storyIntro}</p>
          </motion.div>
        )}

        {/* Action buttons */}
        <motion.div className="flex flex-col gap-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          {!isLastLevel && (
            <button onClick={nextLevel} className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg" style={{ background: `linear-gradient(135deg, ${chapter.colors.accent}, ${chapter.colors.particle})`, boxShadow: `0 4px 20px ${chapter.colors.accent}44` }}>
              Next Level <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button onClick={retryLevel} className="w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all" style={{ background: `${chapter.colors.bg2}88`, border: `2px solid ${chapter.colors.accent}33`, color: chapter.colors.accent }}>
            <RotateCcw className="w-4 h-4" />Play Again
          </button>
          <button onClick={goToMenu} className="w-full py-2.5 rounded-xl font-bold text-xs opacity-30 hover:opacity-60 flex items-center justify-center gap-2 transition-colors">
            <Home className="w-3.5 h-3.5" />Level Select
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
