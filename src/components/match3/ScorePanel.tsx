'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, getChapterForLevel, getCharacterMessage } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Target, Trophy, Sparkles, Volume2, VolumeX, Music, Music2 } from 'lucide-react';

export default function ScorePanel() {
  const score = useGameStore(s => s.score);
  const targetScore = useGameStore(s => s.targetScore);
  const movesLeft = useGameStore(s => s.movesLeft);
  const combo = useGameStore(s => s.combo);
  const level = useGameStore(s => s.level);
  const currentSeason = useGameStore(s => s.currentSeason);
  const musicEnabled = useGameStore(s => s.musicEnabled);
  const sfxEnabled = useGameStore(s => s.sfxEnabled);
  const toggleMusic = useGameStore(s => s.toggleMusic);
  const toggleSfx = useGameStore(s => s.toggleSfx);
  const goToMenu = useGameStore(s => s.goToMenu);
  const retryLevel = useGameStore(s => s.retryLevel);
  const setCharacterMessage = useGameStore(s => s.setCharacterMessage);

  const levelDef = LEVELS.find(l => l.id === level);
  const chapter = getChapterForLevel(level);
  const progress = Math.min(score / targetScore, 1);
  const isLowMoves = movesLeft <= 5;

  return (
    <div className="flex flex-col gap-3 p-3">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={goToMenu}
          className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm hover:bg-white/30 border flex items-center justify-center transition-all shadow-sm"
          style={{ borderColor: `${chapter.colors.accent}33` }}
        >
          <ArrowLeft className="w-4 h-4" style={{ color: chapter.colors.accent }} />
        </button>
        <div className="text-center">
          <div className="text-[9px] font-bold uppercase tracking-widest opacity-50" style={{ color: chapter.colors.accent }}>
            Level {level}
          </div>
          <div className="text-xs font-black" style={{ color: chapter.colors.accent }}>
            {levelDef?.emoji} {levelDef?.name}
          </div>
        </div>
        <button
          onClick={retryLevel}
          className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm hover:bg-white/30 border flex items-center justify-center transition-all shadow-sm"
          style={{ borderColor: `${chapter.colors.accent}33` }}
        >
          <RotateCcw className="w-4 h-4" style={{ color: chapter.colors.accent }} />
        </button>
      </div>

      {/* Progress section */}
      <div className="rounded-2xl p-3 backdrop-blur-sm" style={{ background: `${chapter.colors.bg1}88`, border: `1px solid ${chapter.colors.accent}22` }}>
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1">
            <Target className="w-3.5 h-3.5" style={{ color: chapter.colors.accent }} />
            <span className="text-[9px] font-bold uppercase tracking-wide opacity-50">Progress</span>
          </div>
          <span className="text-[10px] font-black opacity-70">
            {score.toLocaleString()} / {targetScore.toLocaleString()}
          </span>
        </div>
        <div className="h-4 rounded-full overflow-hidden" style={{ background: `${chapter.colors.accent}15`, border: `1px solid ${chapter.colors.accent}11` }}>
          <motion.div
            className="h-full rounded-full relative overflow-hidden"
            style={{
              background: progress >= 1
                ? 'linear-gradient(90deg, #34d399, #10b981)'
                : `linear-gradient(90deg, ${chapter.colors.accent}, ${chapter.colors.bg2})`,
              boxShadow: progress >= 1 ? '0 0 12px rgba(16,185,129,0.3)' : `0 0 12px ${chapter.colors.accent}33`,
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 80, damping: 12 }}
          >
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                animation: 'shimmer 2s infinite',
              }}
            />
          </motion.div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-2">
        {/* Moves */}
        <motion.div
          className={`rounded-2xl p-3 text-center backdrop-blur-sm ${
            isLowMoves ? 'bg-red-500/15' : ''
          }`}
          style={{
            background: isLowMoves ? undefined : `${chapter.colors.bg1}88`,
            border: isLowMoves ? '2px solid rgba(239,68,68,0.4)' : `1px solid ${chapter.colors.accent}22`,
          }}
          animate={isLowMoves ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.6, repeat: isLowMoves ? Infinity : 0 }}
        >
          <div className="text-[9px] font-bold uppercase tracking-widest opacity-40 mb-0.5">Moves</div>
          <div className={`text-3xl font-black leading-none ${isLowMoves ? 'text-red-500' : ''}`} style={!isLowMoves ? { color: chapter.colors.accent } : undefined}>
            {movesLeft}
          </div>
          {isLowMoves && <div className="text-[9px] text-red-400 font-bold mt-0.5">😰 Running out!</div>}
        </motion.div>

        {/* Combo */}
        <div
          className={`rounded-2xl p-3 text-center backdrop-blur-sm ${combo >= 2 ? 'bg-amber-500/10' : ''}`}
          style={{
            background: combo < 2 ? `${chapter.colors.bg1}88` : undefined,
            border: combo >= 2 ? '2px solid rgba(251,191,36,0.4)' : `1px solid ${chapter.colors.accent}22`,
          }}
        >
          <div className="text-[9px] font-bold uppercase tracking-widest opacity-40 mb-0.5">Combo</div>
          <div className={`text-3xl font-black leading-none ${combo >= 3 ? 'text-amber-500' : combo >= 2 ? 'text-orange-500' : 'opacity-30'}`} style={combo < 2 ? { color: chapter.colors.accent } : undefined}>
            {combo > 0 ? `×${combo}` : '—'}
          </div>
          {combo >= 2 && (
            <div className="text-[9px] text-amber-500 font-bold mt-0.5 flex items-center justify-center gap-0.5">
              <Sparkles className="w-3 h-3" /> Sweet!
            </div>
          )}
        </div>
      </div>

      {/* Score */}
      <div className="rounded-2xl p-4 text-center backdrop-blur-sm" style={{ background: `${chapter.colors.bg1}aa`, border: `2px solid ${chapter.colors.accent}33` }}>
        <div className="flex items-center justify-center gap-1 mb-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">Score</span>
        </div>
        <motion.div
          className="text-4xl font-black"
          style={{ color: chapter.colors.accent }}
          key={score}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.4, type: 'spring' }}
        >
          {score.toLocaleString()}
        </motion.div>
      </div>

      {/* Music & SFX toggles */}
      <div className="flex gap-2">
        <button
          onClick={toggleMusic}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold transition-all backdrop-blur-sm"
          style={{
            background: musicEnabled ? `${chapter.colors.accent}22` : `${chapter.colors.bg1}44`,
            border: `1px solid ${musicEnabled ? chapter.colors.accent : 'transparent'}44`,
            color: musicEnabled ? chapter.colors.accent : 'rgba(150,150,150,0.5)',
          }}
        >
          {musicEnabled ? <Music2 className="w-3 h-3" /> : <Music className="w-3 h-3" />}
          {musicEnabled ? '♪ ON' : '♪ OFF'}
        </button>
        <button
          onClick={toggleSfx}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold transition-all backdrop-blur-sm"
          style={{
            background: sfxEnabled ? `${chapter.colors.accent}22` : `${chapter.colors.bg1}44`,
            border: `1px solid ${sfxEnabled ? chapter.colors.accent : 'transparent'}44`,
            color: sfxEnabled ? chapter.colors.accent : 'rgba(150,150,150,0.5)',
          }}
        >
          {sfxEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
          {sfxEnabled ? 'SFX ON' : 'SFX OFF'}
        </button>
      </div>

      {/* Help text */}
      <div className="rounded-xl p-2.5" style={{ background: `${chapter.colors.accent}0a`, border: `1px solid ${chapter.colors.accent}11` }}>
        <p className="text-[10px] text-center leading-relaxed font-medium opacity-50" style={{ color: chapter.colors.accent }}>
          🍭 Swipe or tap to swap! &nbsp;·&nbsp; 4→💣 &nbsp;·&nbsp; 5→🌈
        </p>
      </div>
    </div>
  );
}
