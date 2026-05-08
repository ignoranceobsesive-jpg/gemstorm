'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, CHAPTERS, getChapterForLevel, getDailyChallenge } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Lock, Play, ArrowLeft, ChevronDown, Zap, Flame } from 'lucide-react';

function StormCloud({ delay, left, top, scale = 1 }: { delay: number; left: string; top: string; scale?: number }) {
  return (
    <motion.div className="absolute pointer-events-none select-none" style={{ left, top }} initial={{ opacity: 0, x: -100 }} animate={{ opacity: 0.12, x: [0, 40, 0] }} transition={{ opacity: { duration: 1, delay }, x: { duration: 20 + delay * 3, repeat: Infinity, ease: 'easeInOut' } }}>
      <svg width={120 * scale} height={60 * scale} viewBox="0 0 120 60" fill="none">
        <ellipse cx="60" cy="40" rx="50" ry="18" fill="#1a1a3e" />
        <ellipse cx="35" cy="32" rx="30" ry="20" fill="#1a1a3e" />
        <ellipse cx="75" cy="28" rx="35" ry="22" fill="#1a1a3e" />
        <ellipse cx="55" cy="25" rx="28" ry="18" fill="#1a1a3e" />
      </svg>
    </motion.div>
  );
}

function EnergyParticle({ delay, left, top, color }: { delay: number; left: string; top: string; color: string }) {
  return (
    <motion.div className="absolute w-1.5 h-1.5 rounded-full pointer-events-none" style={{ left, top, background: color, boxShadow: `0 0 6px ${color}` }} animate={{ opacity: [0, 1, 0], scale: [0, 2, 0] }} transition={{ duration: 2, repeat: Infinity, delay }} />
  );
}

function ChapterNode({ chapter, isUnlocked }: { chapter: typeof CHAPTERS[0]; isUnlocked: boolean }) {
  return (
    <motion.div className="relative py-6 px-4 text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
      <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl shadow-lg" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}f0, ${chapter.colors.bg2}f0)`, border: `2px solid ${chapter.colors.accent}44`, boxShadow: `0 4px 25px ${chapter.colors.accent}22, inset 0 0 15px ${chapter.colors.accent}08` }}>
        <span className="text-3xl">{chapter.emoji}</span>
        <div className="text-left">
          <div className="text-[9px] font-black uppercase tracking-[0.2em]" style={{ color: `${chapter.colors.accent}88` }}>Chapter {chapter.id}</div>
          <div className="font-black text-lg" style={{ color: chapter.colors.accent, textShadow: `0 0 10px ${chapter.colors.accent}33` }}>{chapter.name}</div>
        </div>
      </div>
      {isUnlocked && (
        <motion.p className="mt-3 text-xs max-w-xs mx-auto leading-relaxed px-4 py-2 rounded-xl" style={{ color: `${chapter.colors.accent}88`, background: `${chapter.colors.bg2}66`, border: `1px solid ${chapter.colors.accent}15` }} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 0.8, y: 0 }} transition={{ delay: 0.3 }}>📖 {chapter.storyIntro}</motion.p>
      )}
    </motion.div>
  );
}

function LevelNode({ level, isUnlocked, stars, highScore, onPlay, index }: { level: typeof LEVELS[0]; isUnlocked: boolean; stars: number; highScore: number; onPlay: () => void; index: number }) {
  const chapter = getChapterForLevel(level.id);
  const isEven = index % 2 === 0;
  const offsetX = isEven ? '10%' : '60%';

  return (
    <motion.div className="relative flex items-center justify-center py-3" style={{ paddingLeft: offsetX }} initial={{ opacity: 0, x: isEven ? -30 : 30, y: 10 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: index * 0.02, duration: 0.3 }}>
      <div className="absolute left-1/2 top-0 bottom-0 w-0.5 opacity-15" style={{ background: chapter.colors.accent, boxShadow: `0 0 4px ${chapter.colors.accent}33` }} />

      <motion.button onClick={isUnlocked ? onPlay : undefined} disabled={!isUnlocked} className={`relative z-10 rounded-2xl p-3 min-w-[140px] text-left transition-all ${isUnlocked ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-not-allowed opacity-40'}`} style={{ background: `linear-gradient(145deg, ${chapter.colors.bg1}ee, ${chapter.colors.bg2}cc)`, border: `2px solid ${isUnlocked ? `${chapter.colors.accent}33` : 'rgba(80,80,80,0.2)'}`, boxShadow: isUnlocked ? `0 4px 20px ${chapter.colors.accent}15, inset 0 0 10px ${chapter.colors.accent}06` : 'none' }} whileHover={isUnlocked ? { y: -2, boxShadow: `0 6px 30px ${chapter.colors.accent}22` } : {}} whileTap={isUnlocked ? { scale: 0.97 } : {}}>
        {!isUnlocked && <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 z-10"><Lock className="w-5 h-5 text-gray-500" /></div>}
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-black uppercase tracking-[0.2em]" style={{ color: `${chapter.colors.accent}88` }}>LVL {level.id}</span>
          <span className="text-lg">{level.emoji}</span>
        </div>
        <div className="text-xs font-black mb-1" style={{ color: chapter.colors.accent }}>{level.name}</div>
        <div className="text-[9px] opacity-30 mb-2">{level.description}</div>

        {/* ─── UNIQUE: Boss level indicator ──────────────────── */}
        {level.isBossLevel && isUnlocked && (
          <div className="flex items-center gap-1 mb-1 px-2 py-1 rounded-lg" style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.2)' }}>
            <span className="text-xs">👹</span>
            <span className="text-[8px] font-black" style={{ color: '#ff1744' }}>BOSS: {level.bossName}</span>
          </div>
        )}

        {/* Corruption indicator */}
        {level.hasCorruption && isUnlocked && (
          <div className="flex items-center gap-1 mb-1 px-2 py-1 rounded-lg" style={{ background: 'rgba(150,0,255,0.1)', border: '1px solid rgba(150,0,255,0.15)' }}>
            <span className="text-xs">🌑</span>
            <span className="text-[8px] font-black" style={{ color: '#9c27b0' }}>VOID ZONE</span>
          </div>
        )}

        <div className="flex items-center gap-0.5 mb-1">
          {[1, 2, 3].map(s => (
            <Star key={s} className={`w-3.5 h-3.5 ${s <= stars ? 'text-amber-400 fill-amber-400' : 'text-gray-600/30'}`} />
          ))}
        </div>
        <div className="flex items-center justify-between text-[8px] opacity-25">
          <span>🎯 {level.targetScore.toLocaleString()}</span>
          {highScore > 0 && <span>⭐ {highScore.toLocaleString()}</span>}
        </div>
        {isUnlocked && (
          <div className="absolute top-2 right-2">
            <div className="w-5 h-5 rounded-full flex items-center justify-center shadow-sm" style={{ background: `linear-gradient(135deg, ${chapter.colors.accent}, ${chapter.colors.particle})`, boxShadow: `0 0 8px ${chapter.colors.accent}44` }}>
              <Play className="w-2.5 h-2.5 fill-white text-white" />
            </div>
          </div>
        )}
      </motion.button>
    </motion.div>
  );
}

// ─── UNIQUE: Daily Challenge Card ──────────────────────────────────
function DailyChallengeCard({ onPlay }: { onPlay: () => void }) {
  const daily = getDailyChallenge();
  const dailyCompleted = useGameStore(s => s.dailyCompleted);

  return (
    <motion.div className="mx-2 sm:mx-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
      <div className="relative rounded-2xl p-4 overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.08), rgba(170,0,255,0.08), rgba(255,214,0,0.08))', border: '2px solid rgba(0,229,255,0.25)', boxShadow: '0 4px 30px rgba(0,229,255,0.1)' }}>
        {/* Shimmer effect */}
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,229,255,0.05), transparent)' }} animate={{ x: ['-100%', '200%'] }} transition={{ duration: 3, repeat: Infinity }} />

        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(170,0,255,0.15))', border: '2px solid rgba(0,229,255,0.3)' }}>
              <span className="text-2xl">{daily.emoji}</span>
            </div>
            <div>
              <div className="text-[8px] font-black uppercase tracking-[0.2em] text-cyan-400/60">📅 Daily Challenge</div>
              <div className="font-black text-sm bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">{daily.name}</div>
            </div>
          </div>

          <div className="text-[10px] text-cyan-300/50 mb-3">
            <span className="font-bold" style={{ color: 'rgba(0,229,255,0.8)' }}>⚡ {daily.modifierDesc}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-[9px] opacity-50">
              <span>🎯 {daily.targetScore.toLocaleString()}</span>
              <span>🔄 {daily.moves} moves</span>
              <span>💎 +{daily.reward} power-ups</span>
            </div>
            <motion.button onClick={onPlay} className="px-4 py-2 rounded-xl font-black text-xs text-white flex items-center gap-1.5" style={{ background: dailyCompleted ? 'rgba(0,230,118,0.2)' : 'linear-gradient(135deg, #00e5ff, #aa00ff)', border: dailyCompleted ? '1px solid rgba(0,230,118,0.3)' : 'none' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} disabled={dailyCompleted}>
              {dailyCompleted ? '✓ Done' : <><Play className="w-3 h-3 fill-white" />Play</>}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── UNIQUE: Power-Up Inventory Display ────────────────────────────
function PowerUpInventory() {
  const powerUps = useGameStore(s => s.powerUps);
  const total = (powerUps.hammer || 0) + (powerUps.shuffle || 0) + (powerUps.extraMoves || 0);

  return (
    <motion.div className="mx-2 sm:mx-4 mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
      <div className="rounded-xl p-2.5 flex items-center justify-center gap-4" style={{ background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.1)' }}>
        <span className="text-[8px] font-black uppercase tracking-wider text-cyan-400/50">💎 Inventory:</span>
        <span className="text-xs">🔨 ×{powerUps.hammer || 0}</span>
        <span className="text-xs">🔀 ×{powerUps.shuffle || 0}</span>
        <span className="text-xs">➕ ×{powerUps.extraMoves || 0}</span>
      </div>
    </motion.div>
  );
}

export default function LevelSelect() {
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const totalStars = useGameStore(s => s.totalStars);
  const coins = useGameStore(s => s.coins);
  const startLevel = useGameStore(s => s.startLevel);
  const goToTitle = useGameStore(s => s.goToTitle);
  const goToAquarium = useGameStore(s => s.goToAquarium);
  const goToShop = useGameStore(s => s.goToShop);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (scrollRef.current) {
        const targetLevel = Math.max(1, maxLevelUnlocked - 3);
        const chapterIdx = Math.floor((targetLevel - 1) / 10);
        const nodes = scrollRef.current.querySelectorAll('[data-chapter]');
        if (nodes[chapterIdx]) nodes[chapterIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [maxLevelUnlocked]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => setShowScrollHint(false);
    el.addEventListener('scroll', handleScroll, { once: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const chaptersWithLevels = CHAPTERS.map(chapter => ({
    chapter,
    levels: LEVELS.filter(l => l.chapterId === chapter.id),
  }));

  const handleDailyPlay = () => {
    // Use a seed-based level for daily challenge
    const dailyLevel = 1 + (new Date().getDate() % 10);
    startLevel(dailyLevel);
  };

  return (
    <div className="w-full h-screen flex flex-col relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #050510 0%, #0a0a25 15%, #0d0d35 30%, #150020 50%, #0d0d35 70%, #0a0a25 85%, #050510 100%)' }}>
      <StormCloud delay={0} left="5%" top="5%" scale={1.2} />
      <StormCloud delay={2} left="40%" top="8%" scale={0.8} />
      <StormCloud delay={4} left="70%" top="3%" scale={1} />
      <StormCloud delay={1} left="20%" top="20%" scale={0.6} />
      <StormCloud delay={3} left="60%" top="18%" scale={0.9} />
      <StormCloud delay={5} left="85%" top="12%" scale={0.7} />

      {Array.from({ length: 20 }, (_, i) => {
        const colors = ['#00e5ff', '#e040fb', '#ffd600', '#ff3d7f', '#00e676', '#aa00ff'];
        return <EnergyParticle key={i} delay={i * 0.4} left={`${5 + (i * 7) % 90}%`} top={`${2 + (i * 13) % 35}%`} color={colors[i % colors.length]} />;
      })}

      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.4) 100%)' }} />

      {/* Fixed header */}
      <div className="flex-shrink-0 relative z-10 pt-4 px-4">
        <motion.button onClick={goToTitle} className="absolute top-4 left-4 w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 z-10" style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)', color: '#00e5ff' }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <ArrowLeft className="w-5 h-5" />
        </motion.button>

        <motion.div className="text-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400 bg-clip-text text-transparent mb-1">⚡ Storm Path</h1>
          <div className="flex items-center justify-center gap-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-sm font-bold text-amber-300">{totalStars}</span>
              <span className="text-xs text-cyan-300/40">/ {LEVELS.length * 3}</span>
            </div>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,214,0,0.08)', border: '1px solid rgba(255,214,0,0.15)' }}>
              <span className="text-yellow-400 text-xs">💰</span>
              <span className="text-xs font-bold text-yellow-300">{coins}</span>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mt-1">
            <button onClick={goToAquarium} className="text-[9px] font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.12)', color: '#00e5ff' }}>🐠 Aquarium</button>
            <button onClick={goToShop} className="text-[9px] font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(255,214,0,0.06)', border: '1px solid rgba(255,214,0,0.12)', color: '#ffd600' }}>🛒 Shop</button>
          </div>
        </motion.div>
      </div>

      {/* Scrollable level map */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-2 sm:px-4 pb-20 scroll-smooth custom-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="max-w-md mx-auto relative">
          {/* ─── UNIQUE: Daily Challenge ────────────────────── */}
          <DailyChallengeCard onPlay={handleDailyPlay} />
          <PowerUpInventory />

          {/* Center path line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full opacity-8 mt-4" style={{ background: 'linear-gradient(180deg, #00e5ff, #e040fb, #ffd600, #ff3d7f, #00e676, #aa00ff)' }} />

          {chaptersWithLevels.map(({ chapter, levels }) => {
            const chapterUnlocked = levels.some(l => l.id <= maxLevelUnlocked);
            return (
              <div key={chapter.id} data-chapter={chapter.id}>
                <ChapterNode chapter={chapter} isUnlocked={chapterUnlocked} />
                <div className="relative">
                  {levels.map((level, index) => {
                    const isUnlocked = level.id <= maxLevelUnlocked;
                    const stars = levelStars[level.id] || 0;
                    const highScore = highScores[level.id] || 0;
                    return <LevelNode key={level.id} level={level} isUnlocked={isUnlocked} stars={stars} highScore={highScore} onPlay={() => startLevel(level.id)} index={(chapter.id - 1) * 10 + index} />;
                  })}
                </div>
                <div className="flex justify-center py-4">
                  <motion.div className="w-1 h-12 rounded-full opacity-20" style={{ background: chapter.colors.accent, boxShadow: `0 0 8px ${chapter.colors.accent}33` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 }} />
                </div>
              </div>
            );
          })}

          <motion.div className="text-center py-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-sm font-black bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent">Dominate all 100 levels to become the Gemstorm Overlord!</div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {showScrollHint && (
          <motion.div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: [0, 8, 0] }} exit={{ opacity: 0, y: 10 }} transition={{ y: { duration: 1.5, repeat: Infinity }, opacity: { duration: 0.3 } }}>
            <div className="flex flex-col items-center gap-1 rounded-full px-4 py-2 shadow-lg" style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)' }}>
              <span className="text-[10px] font-bold text-cyan-400">Scroll to explore</span>
              <ChevronDown className="w-4 h-4 text-cyan-400" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
