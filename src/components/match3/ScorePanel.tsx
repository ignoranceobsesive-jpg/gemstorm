'use client';

import React from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, getChapterForLevel, POWER_UPS, PowerUpType } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Target, Trophy, Zap, Volume2, VolumeX, Music, Music2, Flame, Skull, Hammer, Shuffle, Plus, Coins, Fish, ShoppingBag } from 'lucide-react';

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

  // Unique features
  const frenzyMode = useGameStore(s => s.frenzyMode);
  const frenzyTimer = useGameStore(s => s.frenzyTimer);
  const isBossLevel = useGameStore(s => s.isBossLevel);
  const bossHp = useGameStore(s => s.bossHp);
  const bossMaxHp = useGameStore(s => s.bossMaxHp);
  const bossName = useGameStore(s => s.bossName);
  const bossEmoji = useGameStore(s => s.bossEmoji);
  const bossDefeated = useGameStore(s => s.bossDefeated);
  const powerUps = useGameStore(s => s.powerUps);
  const hammerTarget = useGameStore(s => s.hammerTarget);
  const doPowerUp = useGameStore(s => s.usePowerUp);
  const setHammerTarget = useGameStore(s => s.setHammerTarget);
  const coins = useGameStore(s => s.coins);
  const goToAquarium = useGameStore(s => s.goToAquarium);
  const goToShop = useGameStore(s => s.goToShop);

  const levelDef = LEVELS.find(l => l.id === level);
  const chapter = getChapterForLevel(level);
  const progress = Math.min(score / targetScore, 1);
  const isLowMoves = movesLeft <= 5;
  const pulseKey = score;

  const bossProgress = bossMaxHp > 0 ? Math.max(0, bossHp / bossMaxHp) : 0;

  return (
    <div className="flex flex-col gap-3 p-3 h-full relative overflow-hidden" style={{ backgroundImage: 'url(/images/ui/panel_dark.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: `${chapter.colors.bg1}` }}>
      {/* Ambient glow effects */}
      <div className="absolute top-0 left-0 w-full h-32 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 0%, ${frenzyMode ? 'rgba(255,145,0,0.15)' : `${chapter.colors.accent}15`}, transparent 70%)` }} />
      <div className="absolute bottom-0 left-0 w-full h-20 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 100%, ${chapter.colors.accent}10, transparent 70%)` }} />

      {/* ─── UNIQUE: Frenzy Mode Banner ──────────────────────── */}
      <AnimatePresence>
        {frenzyMode && (
          <motion.div className="relative rounded-2xl p-3 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(255,145,0,0.2), rgba(255,23,68,0.15))', border: '2px solid rgba(255,145,0,0.4)', boxShadow: '0 0 30px rgba(255,145,0,0.2)' }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
            <motion.div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,145,0,0.1), transparent)' }} animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.5, repeat: Infinity }} />
            <div className="relative">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="text-lg">🔥</span>
                <span className="font-black text-sm tracking-wider" style={{ color: '#ff9100', textShadow: '0 0 10px rgba(255,145,0,0.5)' }}>FRENZY MODE</span>
                <span className="text-lg">🔥</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <span className="font-black text-2xl text-white">{frenzyTimer}s</span>
                <span className="text-xs font-bold text-amber-300">×3 SCORE!</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div className="relative flex items-center justify-between">
        <button onClick={goToMenu} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95" style={{ background: `${chapter.colors.accent}15`, border: `1px solid ${chapter.colors.accent}33`, color: chapter.colors.accent, boxShadow: `0 0 12px ${chapter.colors.accent}11` }}>
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="text-[8px] font-black uppercase tracking-[0.2em] opacity-40" style={{ color: chapter.colors.accent }}>LVL {level}</div>
          <div className="text-xs font-black" style={{ color: chapter.colors.accent }}>{levelDef?.emoji} {levelDef?.name}</div>
        </div>
        <button onClick={retryLevel} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95" style={{ background: `${chapter.colors.accent}15`, border: `1px solid ${chapter.colors.accent}33`, color: chapter.colors.accent, boxShadow: `0 0 12px ${chapter.colors.accent}11` }}>
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* ─── UNIQUE: Boss HP Bar ──────────────────────────────── */}
      {isBossLevel && !bossDefeated && (
        <motion.div className="relative rounded-2xl p-3 overflow-hidden" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg2}cc, ${chapter.colors.bg1}cc)`, border: '2px solid rgba(255,23,68,0.4)', boxShadow: '0 0 20px rgba(255,23,68,0.15), inset 0 0 15px rgba(255,23,68,0.06)' }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{bossEmoji}</span>
              <div>
                <div className="text-[8px] font-black uppercase tracking-widest" style={{ color: 'rgba(255,23,68,0.7)' }}>BOSS</div>
                <div className="text-xs font-black" style={{ color: '#ff1744', textShadow: '0 0 8px rgba(255,23,68,0.3)' }}>{bossName}</div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-black" style={{ color: '#ff1744' }}>{bossHp.toLocaleString()}</span>
              <span className="text-[9px] opacity-30" style={{ color: '#ff1744' }}> / {bossMaxHp.toLocaleString()}</span>
            </div>
          </div>
          <div className="relative h-4 rounded-lg overflow-hidden" style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.2)', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)' }}>
            <motion.div className="absolute inset-y-0 left-0 rounded-lg" style={{ background: `linear-gradient(90deg, #ff1744, #ff5252, ${bossProgress < 0.3 ? '#ff9100' : '#ff1744'})`, boxShadow: '0 0 15px rgba(255,23,68,0.3)' }} animate={{ width: `${bossProgress * 100}%` }} transition={{ type: 'spring', stiffness: 60, damping: 12 }}>
              <div className="absolute inset-x-0 top-0 h-[45%] rounded-t-lg" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.25), transparent)' }} />
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[8px] font-black text-white/70">{Math.floor((1 - bossProgress) * 100)}% DMG</span>
            </div>
          </div>
          <div className="text-[8px] text-center mt-1 opacity-30 font-bold" style={{ color: '#ff1744' }}>Match near 👹 tiles to deal damage!</div>
        </motion.div>
      )}

      {/* Boss defeated celebration */}
      {isBossLevel && bossDefeated && (
        <motion.div className="relative rounded-2xl p-3 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(0,230,118,0.15), rgba(255,214,0,0.1))', border: '2px solid rgba(0,230,118,0.4)', boxShadow: '0 0 25px rgba(0,230,118,0.15)' }} initial={{ scale: 0.8 }} animate={{ scale: [1, 1.02, 1] }} transition={{ duration: 0.5, repeat: 3 }}>
          <span className="text-2xl">💀</span>
          <div className="font-black text-sm" style={{ color: '#00e676', textShadow: '0 0 10px rgba(0,230,118,0.4)' }}>BOSS DEFEATED!</div>
        </motion.div>
      )}

      {/* PROGRESS BAR - Hero element */}
      <div className="relative rounded-2xl p-4 overflow-hidden" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg2}cc, ${chapter.colors.bg1}cc)`, border: `2px solid ${chapter.colors.accent}33`, boxShadow: `0 0 20px ${chapter.colors.accent}15, inset 0 0 30px ${chapter.colors.accent}08` }}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          <motion.div className="absolute w-full h-1 opacity-20" style={{ background: `linear-gradient(90deg, transparent, ${chapter.colors.accent}, transparent)` }} animate={{ top: ['-10%', '110%'] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} />
        </div>

        <div className="relative flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4" style={{ color: chapter.colors.accent }} />
            <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: `${chapter.colors.accent}88` }}>Mission</span>
          </div>
          <div className="text-right">
            <span className="text-sm font-black" style={{ color: chapter.colors.accent }}>{score.toLocaleString()}</span>
            <span className="text-[10px] opacity-30" style={{ color: chapter.colors.accent }}> / {targetScore.toLocaleString()}</span>
          </div>
        </div>

        {/* Progress bar with image assets */}
        <div className="relative h-5 rounded-xl overflow-hidden" style={{ backgroundImage: 'url(/images/ui/progress_bar_bg.png)', backgroundSize: '100% 100%', border: `1px solid ${chapter.colors.accent}22`, boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.3)' }}>
          <motion.div className="absolute inset-y-0 left-0 rounded-xl" style={{
            backgroundImage: 'url(/images/ui/progress_bar_fill.png)',
            backgroundSize: '100% 100%',
            boxShadow: progress >= 1 ? '0 0 20px rgba(0,230,118,0.4), 0 0 40px rgba(0,230,118,0.15)' : frenzyMode ? '0 0 20px rgba(255,145,0,0.4)' : `0 0 16px ${chapter.colors.accent}55, 0 0 30px ${chapter.colors.accent}22`,
          }} initial={{ width: 0 }} animate={{ width: `${Math.max(progress * 100, 2)}%` }} key={pulseKey} transition={{ type: 'spring', stiffness: 60, damping: 12 }}>
            <div className="absolute inset-x-0 top-0 h-[45%] rounded-t-xl" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.35), transparent)' }} />
            <motion.div className="absolute inset-y-0 w-20" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)' }} animate={{ x: ['-100px', '500px'] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[9px] font-black text-white/80 drop-shadow-md">{Math.floor(progress * 100)}%</span>
            </div>
          </motion.div>
          <div className="absolute inset-0 flex items-center">
            {[0.25, 0.5, 0.75].map(tick => (
              <div key={tick} className="absolute top-0 bottom-0 w-px opacity-20" style={{ left: `${tick * 100}%`, background: chapter.colors.accent }} />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex gap-1">
            {[1, 2, 3].map(s => {
              const threshold = s === 1 ? 1 : s === 2 ? 1.5 : 2;
              const filled = score >= targetScore * threshold;
              return (
                <motion.div key={s} className="w-4 h-4 flex items-center justify-center" animate={filled ? { scale: [1, 1.2, 1] } : {}} transition={{ duration: 0.4, repeat: filled ? 1 : 0 }}>
                  <img src={filled ? '/images/ui/star_filled.png' : '/images/ui/star_empty.png'} alt="" className="w-full h-full object-contain" style={{ filter: filled ? `drop-shadow(0 0 4px ${chapter.colors.accent})` : 'none' }} />
                </motion.div>
              );
            })}
          </div>
          <span className="text-[8px] font-bold uppercase tracking-wider opacity-30" style={{ color: chapter.colors.accent }}>{progress >= 1 ? '✓ COMPLETE' : 'IN PROGRESS'}</span>
        </div>
      </div>

      {/* STATS ROW */}
      <div className="grid grid-cols-2 gap-2">
        {/* Moves card */}
        <motion.div className="relative rounded-2xl p-3 text-center overflow-hidden" style={{ backgroundImage: 'url(/images/ui/moves_counter.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: `${chapter.colors.bg2}cc`, border: isLowMoves ? '2px solid #ff174488' : `2px solid ${chapter.colors.accent}22`, boxShadow: isLowMoves ? '0 0 20px rgba(255,23,68,0.2)' : `0 0 12px ${chapter.colors.accent}08` }} animate={isLowMoves ? { scale: [1, 1.02, 1] } : {}} transition={{ duration: 0.5, repeat: isLowMoves ? Infinity : 0 }}>
          {isLowMoves && <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,23,68,0.1), transparent 70%)' }} />}
          <div className="relative">
            <div className="text-[8px] font-black uppercase tracking-[0.2em] mb-1" style={{ color: isLowMoves ? '#ff1744' : `${chapter.colors.accent}66` }}>{isLowMoves ? <Skull className="w-3 h-3 inline mr-1" /> : <Zap className="w-3 h-3 inline mr-1" />}Moves</div>
            <div className="text-4xl font-black leading-none" style={{ color: isLowMoves ? '#ff1744' : chapter.colors.accent, textShadow: isLowMoves ? '0 0 20px rgba(255,23,68,0.4)' : `0 0 15px ${chapter.colors.accent}33` }}>{movesLeft}</div>
            {isLowMoves && <motion.div className="text-[8px] font-black text-red-400 mt-1" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 0.8, repeat: Infinity }}>⚠️ DANGER!</motion.div>}
          </div>
        </motion.div>

        {/* Combo card */}
        <div className="relative rounded-2xl p-3 text-center overflow-hidden" style={{ background: `linear-gradient(145deg, ${chapter.colors.bg2}cc, ${chapter.colors.bg1}cc)`, border: combo >= 2 ? '2px solid #ff910088' : `2px solid ${chapter.colors.accent}22`, boxShadow: combo >= 2 ? '0 0 20px rgba(255,145,0,0.2)' : `0 0 12px ${chapter.colors.accent}08` }}>
          {combo >= 2 && <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,145,0,0.08), transparent 70%)' }} />}
          <div className="relative">
            <div className="text-[8px] font-black uppercase tracking-[0.2em] mb-1" style={{ color: combo >= 2 ? '#ff9100' : `${chapter.colors.accent}66` }}><Flame className="w-3 h-3 inline mr-1" />Combo</div>
            <div className="text-4xl font-black leading-none" style={{ color: combo >= 3 ? '#ff9100' : combo >= 2 ? '#ffab00' : `${chapter.colors.accent}33`, textShadow: combo >= 2 ? '0 0 20px rgba(255,145,0,0.4)' : 'none' }}>{combo > 0 ? `×${combo}` : '—'}</div>
            {combo >= 2 && <motion.div className="text-[8px] font-black mt-1" style={{ color: '#ff9100' }} animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 0.6, repeat: Infinity }}>🔥 {combo >= 5 ? 'FRENZY!' : combo >= 4 ? 'MEGA!' : combo >= 3 ? 'SUPER!' : 'NICE!'}</motion.div>}
          </div>
        </div>
      </div>

      {/* SCORE DISPLAY */}
      <div className="relative rounded-2xl p-4 text-center overflow-hidden" style={{ backgroundImage: 'url(/images/ui/score_display.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: `${chapter.colors.bg2}ee`, border: `2px solid ${chapter.colors.accent}33`, boxShadow: `0 0 25px ${chapter.colors.accent}15, inset 0 0 20px ${chapter.colors.accent}08` }}>
        <motion.div className="absolute inset-0 rounded-2xl pointer-events-none" style={{ boxShadow: `inset 0 0 15px ${chapter.colors.accent}10` }} animate={{ boxShadow: [`inset 0 0 15px ${chapter.colors.accent}10`, `inset 0 0 25px ${chapter.colors.accent}20`, `inset 0 0 15px ${chapter.colors.accent}10`] }} transition={{ duration: 2, repeat: Infinity }} />
        <div className="relative">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Trophy className="w-4 h-4" style={{ color: '#ffd600' }} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]" style={{ color: `${chapter.colors.accent}66` }}>Score</span>
          </div>
          <motion.div className="text-4xl font-black" style={{ color: chapter.colors.accent, textShadow: `0 0 20px ${chapter.colors.accent}44, 0 0 40px ${chapter.colors.accent}22` }} key={score} initial={{ scale: 1.3, textShadow: `0 0 30px ${chapter.colors.accent}66` }} animate={{ scale: 1, textShadow: `0 0 20px ${chapter.colors.accent}44, 0 0 40px ${chapter.colors.accent}22` }} transition={{ duration: 0.4, type: 'spring' }}>{score.toLocaleString()}</motion.div>
        </div>
      </div>

      {/* ─── UNIQUE: Power-Ups ────────────────────────────────── */}
      <div className="relative rounded-2xl p-3 overflow-hidden" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg2}cc, ${chapter.colors.bg1}cc)`, border: `2px solid ${chapter.colors.accent}22`, boxShadow: `0 0 15px ${chapter.colors.accent}08` }}>
        <div className="text-[8px] font-black uppercase tracking-[0.2em] mb-2 text-center" style={{ color: `${chapter.colors.accent}66` }}>💎 Power-Ups</div>
        <div className="flex gap-2">
          {/* Hammer */}
          <motion.button onClick={() => hammerTarget ? setHammerTarget(false) : doPowerUp('hammer')} className="flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all hover:scale-105 active:scale-95" style={{
            background: hammerTarget ? 'rgba(255,145,0,0.2)' : `${chapter.colors.accent}0a`,
            border: hammerTarget ? '2px solid rgba(255,145,0,0.6)' : `1px solid ${chapter.colors.accent}18`,
            boxShadow: hammerTarget ? '0 0 12px rgba(255,145,0,0.3)' : 'none',
          }} whileTap={{ scale: 0.9 }}>
            <span className="text-lg">🔨</span>
            <span className="text-[8px] font-black" style={{ color: (powerUps.hammer || 0) > 0 ? chapter.colors.accent : `${chapter.colors.accent}33` }}>×{powerUps.hammer || 0}</span>
          </motion.button>

          {/* Shuffle */}
          <motion.button onClick={() => doPowerUp('shuffle')} className="flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all hover:scale-105 active:scale-95" style={{
            background: `${chapter.colors.accent}0a`,
            border: `1px solid ${chapter.colors.accent}18`,
          }} whileTap={{ scale: 0.9 }} disabled={(powerUps.shuffle || 0) <= 0}>
            <span className="text-lg">🔀</span>
            <span className="text-[8px] font-black" style={{ color: (powerUps.shuffle || 0) > 0 ? chapter.colors.accent : `${chapter.colors.accent}33` }}>×{powerUps.shuffle || 0}</span>
          </motion.button>

          {/* Extra Moves */}
          <motion.button onClick={() => doPowerUp('extraMoves')} className="flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all hover:scale-105 active:scale-95" style={{
            background: `${chapter.colors.accent}0a`,
            border: `1px solid ${chapter.colors.accent}18`,
          }} whileTap={{ scale: 0.9 }} disabled={(powerUps.extraMoves || 0) <= 0}>
            <span className="text-lg">➕</span>
            <span className="text-[8px] font-black" style={{ color: (powerUps.extraMoves || 0) > 0 ? chapter.colors.accent : `${chapter.colors.accent}33` }}>×{powerUps.extraMoves || 0}</span>
          </motion.button>
        </div>
      </div>

      {/* SEASON INDICATOR */}
      <div className="rounded-xl p-2.5 text-center" style={{ background: `${chapter.colors.accent}0a`, border: `1px solid ${chapter.colors.accent}18` }}>
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm">{chapter.emoji}</span>
          <span className="text-[9px] font-black uppercase tracking-wider" style={{ color: `${chapter.colors.accent}66` }}>{chapter.name}</span>
        </div>
      </div>

      {/* COIN DISPLAY & NAV */}
      <div className="flex gap-2">
        <div className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl" style={{ background: 'rgba(255,214,0,0.06)', border: '1px solid rgba(255,214,0,0.12)' }}>
          <img src="/images/ui/coin.png" alt="Coins" className="w-3.5 h-3.5 object-contain" />
          <span className="text-xs font-black text-yellow-400">{coins}</span>
        </div>
        <button onClick={goToAquarium} className="flex-1 py-2 rounded-xl text-[9px] font-bold flex items-center justify-center gap-1" style={{ background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.12)', color: '#00e5ff' }}>
          <Fish className="w-3 h-3" />Aquarium
        </button>
        <button onClick={goToShop} className="flex-1 py-2 rounded-xl text-[9px] font-bold flex items-center justify-center gap-1" style={{ background: 'rgba(255,214,0,0.06)', border: '1px solid rgba(255,214,0,0.12)', color: '#ffd600' }}>
          <ShoppingBag className="w-3 h-3" />Shop
        </button>
      </div>

      {/* CONTROLS */}
      <div className="flex gap-2">
        <button onClick={toggleMusic} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98]" style={{ background: musicEnabled ? `${chapter.colors.accent}18` : `${chapter.colors.bg2}88`, border: `1px solid ${musicEnabled ? `${chapter.colors.accent}33` : 'transparent'}`, color: musicEnabled ? chapter.colors.accent : `${chapter.colors.accent}33`, boxShadow: musicEnabled ? `0 0 10px ${chapter.colors.accent}11` : 'none' }}>
          {musicEnabled ? <Music2 className="w-3 h-3" /> : <Music className="w-3 h-3" />}{musicEnabled ? '♪ ON' : '♪ OFF'}
        </button>
        <button onClick={toggleSfx} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98]" style={{ background: sfxEnabled ? `${chapter.colors.accent}18` : `${chapter.colors.bg2}88`, border: `1px solid ${sfxEnabled ? `${chapter.colors.accent}33` : 'transparent'}`, color: sfxEnabled ? chapter.colors.accent : `${chapter.colors.accent}33`, boxShadow: sfxEnabled ? `0 0 10px ${chapter.colors.accent}11` : 'none' }}>
          {sfxEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}SFX
        </button>
      </div>

      {/* Help text - Updated with unique features */}
      <div className="rounded-xl p-2.5 text-center" style={{ background: `${chapter.colors.accent}06`, border: `1px solid ${chapter.colors.accent}11` }}>
        <p className="text-[9px] font-bold leading-relaxed uppercase tracking-wide" style={{ color: `${chapter.colors.accent}55` }}>
          ⚡ Swipe to swap · 4→💣 · 5→🌈 · Cross→✦ · Forge: Swap 2 specials!
        </p>
      </div>
    </div>
  );
}
