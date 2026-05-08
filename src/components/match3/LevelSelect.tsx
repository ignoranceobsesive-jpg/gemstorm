'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, CHAPTERS, getChapterForLevel } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Lock, Play, ArrowLeft, ChevronDown, Zap } from 'lucide-react';

// ─── Floating Cloud - DARK STORM ──────────────────────────────────
function StormCloud({ delay, left, top, scale = 1 }: { delay: number; left: string; top: string; scale?: number }) {
  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={{ left, top }}
      initial={{ opacity: 0, x: -100 }}
      animate={{ opacity: 0.12, x: [0, 40, 0] }}
      transition={{
        opacity: { duration: 1, delay },
        x: { duration: 20 + delay * 3, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      <svg width={120 * scale} height={60 * scale} viewBox="0 0 120 60" fill="none">
        <ellipse cx="60" cy="40" rx="50" ry="18" fill="#1a1a3e" />
        <ellipse cx="35" cy="32" rx="30" ry="20" fill="#1a1a3e" />
        <ellipse cx="75" cy="28" rx="35" ry="22" fill="#1a1a3e" />
        <ellipse cx="55" cy="25" rx="28" ry="18" fill="#1a1a3e" />
      </svg>
    </motion.div>
  );
}

// ─── Energy Particle ──────────────────────────────────────────────
function EnergyParticle({ delay, left, top, color }: { delay: number; left: string; top: string; color: string }) {
  return (
    <motion.div
      className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
      style={{ left, top, background: color, boxShadow: `0 0 6px ${color}` }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0, 2, 0],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        delay,
      }}
    />
  );
}

// ─── Chapter Header on the Map ────────────────────────────────────
function ChapterNode({ chapter, isUnlocked }: { chapter: typeof CHAPTERS[0]; isUnlocked: boolean }) {
  return (
    <motion.div
      className="relative py-6 px-4 text-center"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Chapter title */}
      <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${chapter.colors.bg1}f0, ${chapter.colors.bg2}f0)`,
          border: `2px solid ${chapter.colors.accent}44`,
          boxShadow: `0 4px 25px ${chapter.colors.accent}22, inset 0 0 15px ${chapter.colors.accent}08`,
        }}
      >
        <span className="text-3xl">{chapter.emoji}</span>
        <div className="text-left">
          <div className="text-[9px] font-black uppercase tracking-[0.2em]" style={{ color: `${chapter.colors.accent}88` }}>
            Chapter {chapter.id}
          </div>
          <div className="font-black text-lg" style={{ color: chapter.colors.accent, textShadow: `0 0 10px ${chapter.colors.accent}33` }}>
            {chapter.name}
          </div>
        </div>
      </div>

      {/* Story snippet */}
      {isUnlocked && (
        <motion.p
          className="mt-3 text-xs max-w-xs mx-auto leading-relaxed px-4 py-2 rounded-xl"
          style={{
            color: `${chapter.colors.accent}88`,
            background: `${chapter.colors.bg2}66`,
            border: `1px solid ${chapter.colors.accent}15`,
          }}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 0.8, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          📖 {chapter.storyIntro}
        </motion.p>
      )}
    </motion.div>
  );
}

// ─── Level Node on the Path ───────────────────────────────────────
function LevelNode({
  level,
  isUnlocked,
  stars,
  highScore,
  onPlay,
  index,
}: {
  level: typeof LEVELS[0];
  isUnlocked: boolean;
  stars: number;
  highScore: number;
  onPlay: () => void;
  index: number;
}) {
  const chapter = getChapterForLevel(level.id);
  const isEven = index % 2 === 0;
  const offsetX = isEven ? '10%' : '60%';

  return (
    <motion.div
      className="relative flex items-center justify-center py-3"
      style={{ paddingLeft: offsetX }}
      initial={{ opacity: 0, x: isEven ? -30 : 30, y: 10 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay: index * 0.02, duration: 0.3 }}
    >
      {/* Path connector line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-0.5 opacity-15"
        style={{ background: chapter.colors.accent, boxShadow: `0 0 4px ${chapter.colors.accent}33` }} />

      {/* Level bubble */}
      <motion.button
        onClick={isUnlocked ? onPlay : undefined}
        disabled={!isUnlocked}
        className={`relative z-10 rounded-2xl p-3 min-w-[140px] text-left transition-all ${
          isUnlocked
            ? 'cursor-pointer hover:scale-105 active:scale-95'
            : 'cursor-not-allowed opacity-40'
        }`}
        style={{
          background: `linear-gradient(145deg, ${chapter.colors.bg1}ee, ${chapter.colors.bg2}cc)`,
          border: `2px solid ${isUnlocked ? `${chapter.colors.accent}33` : 'rgba(80,80,80,0.2)'}`,
          boxShadow: isUnlocked ? `0 4px 20px ${chapter.colors.accent}15, inset 0 0 10px ${chapter.colors.accent}06` : 'none',
        }}
        whileHover={isUnlocked ? { y: -2, boxShadow: `0 6px 30px ${chapter.colors.accent}22` } : {}}
        whileTap={isUnlocked ? { scale: 0.97 } : {}}
      >
        {/* Lock overlay */}
        {!isUnlocked && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 z-10">
            <Lock className="w-5 h-5 text-gray-500" />
          </div>
        )}

        {/* Level number + emoji */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-black uppercase tracking-[0.2em]" style={{ color: `${chapter.colors.accent}88` }}>
            LVL {level.id}
          </span>
          <span className="text-lg">{level.emoji}</span>
        </div>

        {/* Level name */}
        <div className="text-xs font-black mb-1" style={{ color: chapter.colors.accent }}>{level.name}</div>
        <div className="text-[9px] opacity-30 mb-2">{level.description}</div>

        {/* Stars */}
        <div className="flex items-center gap-0.5 mb-1">
          {[1, 2, 3].map(s => (
            <Star
              key={s}
              className={`w-3.5 h-3.5 ${
                s <= stars
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-gray-600/30'
              }`}
            />
          ))}
        </div>

        {/* Target & High Score */}
        <div className="flex items-center justify-between text-[8px] opacity-25">
          <span>🎯 {level.targetScore.toLocaleString()}</span>
          {highScore > 0 && <span>⭐ {highScore.toLocaleString()}</span>}
        </div>

        {/* Play indicator */}
        {isUnlocked && (
          <div className="absolute top-2 right-2">
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${chapter.colors.accent}, ${chapter.colors.particle})`,
                boxShadow: `0 0 8px ${chapter.colors.accent}44`,
              }}
            >
              <Play className="w-2.5 h-2.5 fill-white text-white" />
            </div>
          </div>
        )}
      </motion.button>
    </motion.div>
  );
}

// ─── Main Level Select ────────────────────────────────────────────
export default function LevelSelect() {
  const maxLevelUnlocked = useGameStore(s => s.maxLevelUnlocked);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const totalStars = useGameStore(s => s.totalStars);
  const startLevel = useGameStore(s => s.startLevel);
  const goToTitle = useGameStore(s => s.goToTitle);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(true);

  // Scroll to the highest unlocked level on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (scrollRef.current) {
        const targetLevel = Math.max(1, maxLevelUnlocked - 3);
        const chapterIdx = Math.floor((targetLevel - 1) / 10);
        const nodes = scrollRef.current.querySelectorAll('[data-chapter]');
        if (nodes[chapterIdx]) {
          nodes[chapterIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [maxLevelUnlocked]);

  // Hide scroll hint after scrolling
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => setShowScrollHint(false);
    el.addEventListener('scroll', handleScroll, { once: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  // Group levels by chapter
  const chaptersWithLevels = CHAPTERS.map(chapter => ({
    chapter,
    levels: LEVELS.filter(l => l.chapterId === chapter.id),
  }));

  return (
    <div className="w-full h-screen flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #050510 0%, #0a0a25 15%, #0d0d35 30%, #150020 50%, #0d0d35 70%, #0a0a25 85%, #050510 100%)',
      }}
    >
      {/* Storm clouds */}
      <StormCloud delay={0} left="5%" top="5%" scale={1.2} />
      <StormCloud delay={2} left="40%" top="8%" scale={0.8} />
      <StormCloud delay={4} left="70%" top="3%" scale={1} />
      <StormCloud delay={1} left="20%" top="20%" scale={0.6} />
      <StormCloud delay={3} left="60%" top="18%" scale={0.9} />
      <StormCloud delay={5} left="85%" top="12%" scale={0.7} />

      {/* Energy particles */}
      {Array.from({ length: 20 }, (_, i) => {
        const colors = ['#00e5ff', '#e040fb', '#ffd600', '#ff3d7f', '#00e676', '#aa00ff'];
        return (
          <EnergyParticle
            key={i}
            delay={i * 0.4}
            left={`${5 + (i * 7) % 90}%`}
            top={`${2 + (i * 13) % 35}%`}
            color={colors[i % colors.length]}
          />
        );
      })}

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.4) 100%)' }} />

      {/* Fixed header */}
      <div className="flex-shrink-0 relative z-10 pt-4 px-4">
        {/* Back button */}
        <motion.button
          onClick={goToTitle}
          className="absolute top-4 left-4 w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 z-10"
          style={{
            background: 'rgba(0,229,255,0.08)',
            border: '1px solid rgba(0,229,255,0.2)',
            color: '#00e5ff',
          }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>

        {/* Title */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400 bg-clip-text text-transparent mb-1">
            ⚡ Storm Path
          </h1>
          <div className="flex items-center justify-center gap-1.5">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-sm font-bold text-amber-300">{totalStars}</span>
            <span className="text-xs text-cyan-300/40">/ {LEVELS.length * 3} ⭐</span>
          </div>
        </motion.div>
      </div>

      {/* Scrollable level map */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-2 sm:px-4 pb-20 scroll-smooth custom-scrollbar"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="max-w-md mx-auto relative">
          {/* Center path line */}
          <div
            className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full opacity-8"
            style={{ background: 'linear-gradient(180deg, #00e5ff, #e040fb, #ffd600, #ff3d7f, #00e676, #aa00ff)' }}
          />

          {chaptersWithLevels.map(({ chapter, levels }) => {
            const chapterUnlocked = levels.some(l => l.id <= maxLevelUnlocked);

            return (
              <div key={chapter.id} data-chapter={chapter.id}>
                {/* Chapter header */}
                <ChapterNode chapter={chapter} isUnlocked={chapterUnlocked} />

                {/* Level nodes */}
                <div className="relative">
                  {levels.map((level, index) => {
                    const isUnlocked = level.id <= maxLevelUnlocked;
                    const stars = levelStars[level.id] || 0;
                    const highScore = highScores[level.id] || 0;

                    return (
                      <LevelNode
                        key={level.id}
                        level={level}
                        isUnlocked={isUnlocked}
                        stars={stars}
                        highScore={highScore}
                        onPlay={() => startLevel(level.id)}
                        index={(chapter.id - 1) * 10 + index}
                      />
                    );
                  })}
                </div>

                {/* Connector between chapters */}
                <div className="flex justify-center py-4">
                  <motion.div
                    className="w-1 h-12 rounded-full opacity-20"
                    style={{ background: chapter.colors.accent, boxShadow: `0 0 8px ${chapter.colors.accent}33` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.2 }}
                  />
                </div>
              </div>
            );
          })}

          {/* Final message */}
          <motion.div
            className="text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-sm font-black bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent">
              Dominate all 100 levels to become the Gemstorm Overlord!
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <AnimatePresence>
        {showScrollHint && (
          <motion.div
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: [0, 8, 0] }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ y: { duration: 1.5, repeat: Infinity }, opacity: { duration: 0.3 } }}
          >
            <div className="flex flex-col items-center gap-1 rounded-full px-4 py-2 shadow-lg"
              style={{
                background: 'rgba(0,229,255,0.08)',
                border: '1px solid rgba(0,229,255,0.2)',
              }}
            >
              <span className="text-[10px] font-bold text-cyan-400">Scroll to explore</span>
              <ChevronDown className="w-4 h-4 text-cyan-400" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
