'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, BOARD_SIZE, SpecialType, Season, CHAPTERS, getChapterForLevel, getSeasonParticleType, WeatherParticle, getCharacterMessage, MascotMood, getMascotMoodForEvent } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import WobbleMascot from './WobbleMascot';

const BASE_CELL_SIZE = 56;
const GAP = 4;

const GEM_NAMES = ['ruby', 'sapphire', 'emerald', 'amethyst', 'topaz', 'diamond'] as const;

const SEASON_BG: Record<string, string> = {
  spring: '/images/backgrounds/game_board_forest.png',
  summer: '/images/backgrounds/game_board_desert.png',
  rainy: '/images/backgrounds/game_board_ocean.png',
  autumn: '/images/backgrounds/game_board_fire.png',
  winter: '/images/backgrounds/game_board_ice.png',
  neon: '/images/backgrounds/game_board_night.png',
  candy: '/images/backgrounds/game_board.png',
  crystal: '/images/backgrounds/game_board_ocean.png',
  mystic: '/images/backgrounds/game_board_space.png',
  cosmic: '/images/backgrounds/game_board_space.png',
};

const COMBO_IMAGES: Record<string, string> = {
  sweet: '/images/effects/combo_text_sweet.png',
  great: '/images/effects/combo_text_great.png',
  super: '/images/effects/combo_text_amazing.png',
  mega: '/images/effects/combo_text_legendary.png',
  legendary: '/images/effects/combo_text_legendary.png',
};

function getGemSprite(type: number, size: number): string {
  const sizeSuffix = size >= 96 ? '256' : size >= 48 ? '128' : size >= 32 ? '64' : '32';
  return `/images/gems/${GEM_NAMES[type]}_${sizeSuffix}.png`;
}

function getSpecialSprite(special: string, size: number): string | null {
  if (special === 'none') return null;
  const sizeSuffix = size >= 96 ? '256' : size >= 48 ? '128' : size >= 32 ? '64' : '32';
  return `/images/gems/${special}_${sizeSuffix}.png`;
}

// ─── Season Background Component - DRAMATIC ─────────────────────
function SeasonBackground({ season }: { season: string }) {
  const chapter = CHAPTERS.find(c => c.season === season) || CHAPTERS[0];
  const [particles, setParticles] = useState<WeatherParticle[]>(() => {
    const count = season === 'rainy' ? 80 : season === 'winter' ? 50 : season === 'neon' ? 35 : 30;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      speed: season === 'rainy' ? 1.5 + Math.random() * 3 : 0.3 + Math.random() * 1.5,
      size: season === 'rainy' ? 1 + Math.random() * 2 : 2 + Math.random() * 6,
      opacity: 0.2 + Math.random() * 0.6,
      drift: season === 'rainy' ? 0.5 + Math.random() : (Math.random() - 0.5) * 0.5,
      rotation: Math.random() * 360,
      type: getSeasonParticleType(season as Season),
    }));
  });

  const [lightning, setLightning] = useState(false);

  useEffect(() => {
    if (season !== 'rainy') return;
    const interval = setInterval(() => {
      if (Math.random() < 0.08) {
        setLightning(true);
        setTimeout(() => setLightning(false), 100);
        setTimeout(() => {
          if (Math.random() < 0.5) {
            setLightning(true);
            setTimeout(() => setLightning(false), 60);
          }
        }, 150);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [season]);

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => prev.map(p => {
        let newY = p.y + p.speed;
        let newX = p.x + p.drift;
        let newRotation = p.rotation + (p.type === 'leaf' ? 3 : p.type === 'petal' ? 2 : 0);

        if (newY > 105) { newY = -5; newX = Math.random() * 100; }
        if (newX > 105) newX = -5;
        if (newX < -5) newX = 105;

        return { ...p, x: newX, y: newY, rotation: newRotation };
      }));
    }, 40);
    return () => clearInterval(interval);
  }, []);

  const getParticleStyle = (p: WeatherParticle): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'absolute',
      left: `${p.x}%`,
      top: `${p.y}%`,
      opacity: p.opacity,
      pointerEvents: 'none',
      zIndex: 1,
    };

    switch (p.type) {
      case 'rain':
        return { ...base, width: 2, height: p.size * 8, background: `linear-gradient(180deg, transparent, ${chapter.colors.particle}aa)`, borderRadius: 2, transform: `rotate(8deg)`, boxShadow: `0 0 4px ${chapter.colors.particle}44` };
      case 'snow':
        return { ...base, width: p.size, height: p.size, background: 'white', borderRadius: '50%', boxShadow: `0 0 ${p.size * 2}px rgba(255,255,255,0.6)`, transform: `rotate(${p.rotation}deg)` };
      case 'leaf':
        return { ...base, fontSize: p.size * 2, transform: `rotate(${p.rotation}deg)`, color: chapter.colors.particle };
      case 'petal':
        return { ...base, width: p.size, height: p.size * 0.6, background: chapter.colors.particle, borderRadius: '50% 0 50% 50%', transform: `rotate(${p.rotation}deg)`, opacity: p.opacity * 0.7 };
      case 'spark':
        return { ...base, width: p.size * 0.6, height: p.size * 0.6, background: chapter.colors.particle, borderRadius: '50%', boxShadow: `0 0 ${p.size * 3}px ${chapter.colors.particle}, 0 0 ${p.size * 6}px ${chapter.colors.particle}66` };
      case 'star':
        return { ...base, fontSize: p.size * 1.5, transform: `rotate(${p.rotation}deg)`, color: chapter.colors.particle };
      case 'neon':
        return { ...base, width: p.size, height: p.size, background: chapter.colors.particle, borderRadius: '50%', boxShadow: `0 0 ${p.size * 4}px ${chapter.colors.particle}, 0 0 ${p.size * 8}px ${chapter.colors.particle}44` };
      case 'crystal':
        return { ...base, width: p.size, height: p.size * 1.5, background: `${chapter.colors.particle}88`, borderRadius: 2, boxShadow: `0 0 ${p.size * 2}px ${chapter.colors.particle}88`, transform: `rotate(${p.rotation}deg)` };
      case 'magic':
        return { ...base, width: p.size * 0.5, height: p.size * 0.5, background: chapter.colors.particle, borderRadius: '50%', boxShadow: `0 0 ${p.size * 3}px ${chapter.colors.particle}, 0 0 ${p.size * 6}px ${chapter.colors.particle}44` };
      case 'cosmic':
        return { ...base, width: p.size * 0.6, height: p.size * 0.6, background: chapter.colors.particle, borderRadius: '50%', boxShadow: `0 0 ${p.size * 4}px ${chapter.colors.particle}, 0 0 ${p.size * 7}px rgba(255,214,0,0.4)` };
      default:
        return base;
    }
  };

  const getParticleContent = (p: WeatherParticle): string | null => {
    if (p.type === 'leaf') return ['🍂', '🍁', '🍃'][Math.floor(p.id / 10) % 3];
    if (p.type === 'star') return ['⭐', '✨', '💫'][Math.floor(p.id / 10) % 3];
    return null;
  };

  const getBackgroundStyle = (): React.CSSProperties => {
    switch (season) {
      case 'spring': return { background: 'linear-gradient(135deg, #0d1b0e 0%, #0a2010 20%, #153015 40%, #0d250d 60%, #1a3a1a 80%, #0d1b0e 100%)' };
      case 'summer': return { background: 'linear-gradient(135deg, #1a0a00 0%, #2d1200 20%, #3d1500 40%, #1a0d00 60%, #2d1200 80%, #1a0a00 100%)' };
      case 'rainy': return { background: 'linear-gradient(135deg, #050a12 0%, #0a1020 20%, #0d1b2a 40%, #0a1422 60%, #0d1b2a 80%, #050a12 100%)' };
      case 'autumn': return { background: 'linear-gradient(135deg, #1a0d00 0%, #2d1600 20%, #3d1e00 40%, #1a1000 60%, #2d1600 80%, #1a0d00 100%)' };
      case 'winter': return { background: 'linear-gradient(135deg, #050810 0%, #0a1020 20%, #101828 40%, #0a1222 60%, #101828 80%, #050810 100%)' };
      case 'neon': return { background: 'linear-gradient(135deg, #0a001a 0%, #0d0025 20%, #150030 40%, #0d0025 60%, #0a001a 80%, #05000d 100%)' };
      case 'candy': return { background: 'linear-gradient(135deg, #1a000d 0%, #2d001a 20%, #3d0025 40%, #2d001a 60%, #1a000d 80%, #0f0008 100%)' };
      case 'crystal': return { background: 'linear-gradient(135deg, #001a1a 0%, #002525 20%, #003030 40%, #002525 60%, #001a1a 80%, #000d0d 100%)' };
      case 'mystic': return { background: 'linear-gradient(135deg, #0d001a 0%, #150025 20%, #1a0030 40%, #150025 60%, #0d001a 80%, #08000f 100%)' };
      case 'cosmic': return { background: 'linear-gradient(135deg, #020205 0%, #050510 20%, #0a0a20 40%, #050510 60%, #020205 80%, #010108 100%)' };
      default: return { background: 'linear-gradient(135deg, #0a0a1a, #0d0d25, #0a0a1a)' };
    }
  };

  const bgImage = SEASON_BG[season] || '/images/backgrounds/game_board.png';

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ ...getBackgroundStyle(), backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      {lightning && <div className="absolute inset-0 bg-white/15 z-10 pointer-events-none transition-opacity" />}
      <div className="absolute top-[5%] left-[10%] w-60 h-60 rounded-full blur-3xl opacity-15" style={{ background: chapter.colors.accent }} />
      <div className="absolute bottom-[10%] right-[5%] w-72 h-72 rounded-full blur-3xl opacity-10" style={{ background: chapter.colors.particle }} />
      <div className="absolute top-[50%] left-[60%] w-40 h-40 rounded-full blur-2xl opacity-8" style={{ background: chapter.colors.accent }} />
      <motion.div className="absolute left-0 w-full h-px opacity-10 pointer-events-none" style={{ background: `linear-gradient(90deg, transparent, ${chapter.colors.accent}, transparent)` }} animate={{ top: ['0%', '100%'] }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} />
      {particles.map(p => {
        const content = getParticleContent(p);
        return content ? <div key={p.id} style={getParticleStyle(p)}>{content}</div> : <div key={p.id} style={getParticleStyle(p)} />;
      })}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)' }} />
    </div>
  );
}

// ─── Premium Candy Gem ────────────────────────────────────────────
function Gem({
  type, special, isSelected, isMatched, isHint, isDropping, dropDistance, onClick, cellSize, isBossTile, isCorrupted,
}: {
  type: number | null; special: SpecialType; isSelected: boolean; isMatched: boolean; isHint: boolean;
  isDropping: boolean; dropDistance: number; onClick: () => void; cellSize: number;
  isBossTile: boolean; isCorrupted: boolean;
}) {
  if (type === null) return null;
  const candy = GEM_COLORS[type];
  const candyEmoji = candy.emoji;

  return (
    <motion.button
      layout
      onClick={onClick}
      className="absolute inset-0 cursor-pointer focus:outline-none"
      initial={isDropping ? { y: -dropDistance * (cellSize + GAP), opacity: 0 } : false}
      animate={{
        scale: isMatched ? [1, 1.3, 0] : isSelected ? 1.12 : 1,
        opacity: isMatched ? 0 : 1,
        y: 0,
        rotate: isMatched ? [0, 20, -20, 0] : 0,
      }}
      exit={{ scale: 0, opacity: 0, rotate: 180 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22, layout: { duration: 0.15 } }}
      whileHover={{ scale: 1.08, y: -1 }}
      whileTap={{ scale: 0.88 }}
    >
      {isSelected && (
        <motion.div className="absolute -inset-1.5 rounded-2xl" style={{ background: `${candy.color}33`, boxShadow: `0 0 20px ${candy.color}66, 0 0 40px ${candy.color}33` }} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 0.8, repeat: Infinity }} />
      )}
      {isHint && !isSelected && (
        <motion.div className="absolute -inset-1 rounded-2xl" style={{ background: `${candy.color}22`, boxShadow: `0 0 12px ${candy.color}44` }} animate={{ opacity: [0, 0.8, 0] }} transition={{ duration: 1, repeat: Infinity }} />
      )}

      {/* ─── UNIQUE: Boss Tile overlay ──────────────────────── */}
      {isBossTile && !isMatched && (
        <motion.div className="absolute -inset-1 rounded-2xl z-20" style={{ border: '2px solid #ff1744', boxShadow: '0 0 12px rgba(255,23,68,0.5), inset 0 0 8px rgba(255,23,68,0.2)' }} animate={{ borderColor: ['rgba(255,23,68,0.8)', 'rgba(255,23,68,0.3)', 'rgba(255,23,68,0.8)'] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-600 flex items-center justify-center text-[8px] shadow-lg">👹</div>
        </motion.div>
      )}

      {/* ─── UNIQUE: Corruption overlay ─────────────────────── */}
      {isCorrupted && !isMatched && (
        <motion.div className="absolute inset-0 rounded-2xl z-20 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(100,0,200,0.3), rgba(50,0,100,0.5))', border: '1px solid rgba(150,0,255,0.4)' }} animate={{ opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>
          <div className="absolute inset-0 flex items-center justify-center text-[10px]">🌑</div>
        </motion.div>
      )}

      {/* Gem sprite image */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden" style={{
        boxShadow: isSelected ? `0 0 0 3px white, 0 0 25px ${candy.color}55, 0 6px 20px rgba(0,0,0,0.3)` : `0 4px 12px ${candy.color}44, 0 2px 4px rgba(0,0,0,0.2)`,
        border: isSelected ? '3px solid white' : '2px solid rgba(255,255,255,0.4)',
      }}>
        <img
          src={special !== 'none' ? (getSpecialSprite(special, cellSize) || getGemSprite(type, cellSize)) : getGemSprite(type, cellSize)}
          alt={candy.label}
          className="w-full h-full object-contain"
          draggable={false}
        />
        {special !== 'none' && <div className="absolute inset-0 flex items-center justify-center z-10"><SpecialBadge special={special} cellSize={cellSize} /></div>}
      </div>
    </motion.button>
  );
}

// ─── Special Badge ────────────────────────────────────────────────
function SpecialBadge({ special, cellSize }: { special: SpecialType; cellSize: number }) {
  const size = cellSize * 0.35;
  switch (special) {
    case 'bomb': return <motion.div className="rounded-full bg-black/80 flex items-center justify-center shadow-lg" style={{ width: size, height: size, border: '2px solid #ff6b00' }} animate={{ scale: [1, 1.2, 1], boxShadow: ['0 0 8px #ff6b00', '0 0 20px #ff6b00', '0 0 8px #ff6b00'] }} transition={{ duration: 0.5, repeat: Infinity }}><span style={{ fontSize: size * 0.6 }}>💣</span></motion.div>;
    case 'lightning': return <motion.div className="rounded-full bg-black/80 flex items-center justify-center shadow-lg" style={{ width: size, height: size, border: '2px solid #ffd600' }} animate={{ rotate: [0, -12, 12, 0] }} transition={{ duration: 0.35, repeat: Infinity }}><span style={{ fontSize: size * 0.55 }}>⚡</span></motion.div>;
    case 'rainbow': return <motion.div className="rounded-full shadow-lg" style={{ width: size, height: size, background: 'conic-gradient(#ff3d7f, #ffd600, #00e676, #00b0ff, #aa00ff, #ff3d7f)', border: '2px solid white', boxShadow: '0 0 20px rgba(255,200,255,0.6)' }} animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} />;
    case 'cross': return <motion.div className="rounded-full bg-black/80 flex items-center justify-center shadow-lg font-black" style={{ width: size, height: size, border: '2px solid #aa00ff', fontSize: size * 0.5 }} animate={{ scale: [1, 1.25, 1], boxShadow: ['0 0 8px #aa00ff', '0 0 20px #aa00ff', '0 0 8px #aa00ff'] }} transition={{ duration: 0.4, repeat: Infinity }}><span style={{ color: '#d500f9' }}>✦</span></motion.div>;
    default: return null;
  }
}

// ─── Score Popup ──────────────────────────────────────────────────
function ScorePopup({ popup, cellSize }: { popup: { value: number; combo: number; x: number; y: number }; cellSize: number }) {
  const chapter = getChapterForLevel(useGameStore.getState().level);
  return (
    <motion.div className="absolute pointer-events-none z-20 text-center" initial={{ opacity: 1, y: 0, scale: 0.3 }} animate={{ opacity: 0, y: -90, scale: 1.5 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: 'easeOut' }} style={{ left: popup.x * (cellSize + GAP) + cellSize / 2, top: popup.y * (cellSize + GAP) }}>
      <div className="inline-block font-black text-xl whitespace-nowrap px-4 py-1.5 rounded-2xl shadow-xl text-white" style={{
        background: popup.combo >= 5 ? 'linear-gradient(135deg, #ffd600, #ff6d00)' : popup.combo >= 3 ? 'linear-gradient(135deg, #ff9100, #ff6d00)' : popup.combo >= 2 ? 'linear-gradient(135deg, #ff3d7f, #ff0844)' : `${chapter.colors.accent}dd`,
        boxShadow: `0 4px 15px ${chapter.colors.accent}44`,
      }}>
        +{popup.value}{popup.combo >= 2 && <span className="ml-1">×{popup.combo}</span>}
      </div>
    </motion.div>
  );
}

// ─── Particle Layer ───────────────────────────────────────────────
function ParticleLayer({ cellSize }: { cellSize: number }) {
  const particles = useGameStore(s => s.particles);
  const updateParticles = useGameStore(s => s.updateParticles);
  useEffect(() => {
    const interval = setInterval(updateParticles, 30);
    return () => clearInterval(interval);
  }, [updateParticles]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      {particles.map(p => (
        <div key={p.id} className="absolute rounded-full" style={{ left: p.x * (cellSize + GAP) + cellSize / 2, top: p.y * (cellSize + GAP) + cellSize / 2, width: p.size, height: p.size, backgroundColor: p.color, opacity: p.life, boxShadow: `0 0 ${p.size * 3}px ${p.color}`, transform: 'translate(-50%, -50%)' }} />
      ))}
    </div>
  );
}

// ─── Character Message Bubble - WOBBLE MASCOT ──────────────────────
function CharacterBubble() {
  const characterMessage = useGameStore(s => s.characterMessage);
  const mascotMood = useGameStore(s => s.mascotMood);
  const setCharacterMessage = useGameStore(s => s.setCharacterMessage);
  const clearMascotMessage = useGameStore(s => s.clearMascotMessage);
  const level = useGameStore(s => s.level);
  const chapter = getChapterForLevel(level);

  useEffect(() => {
    if (characterMessage) {
      const timer = setTimeout(clearMascotMessage, 2500);
      return () => clearTimeout(timer);
    }
  }, [characterMessage, clearMascotMessage]);

  return (
    <AnimatePresence>
      {characterMessage && (
        <motion.div className="absolute -top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none" initial={{ opacity: 0, y: 10, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.8 }}>
          <WobbleMascot mood={mascotMood} message={characterMessage} size="sm" showMessage={true} onMessageDismiss={clearMascotMessage} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── UNIQUE: Frenzy Mode Overlay ──────────────────────────────────
function FrenzyOverlay({ cellSize, gridSize }: { cellSize: number; gridSize: number }) {
  const frenzyMode = useGameStore(s => s.frenzyMode);
  const frenzyTimer = useGameStore(s => s.frenzyTimer);
  const level = useGameStore(s => s.level);
  const chapter = getChapterForLevel(level);

  return (
    <AnimatePresence>
      {frenzyMode && (
        <motion.div className="absolute inset-0 pointer-events-none z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {/* Border glow */}
          <div className="absolute inset-0 rounded-3xl" style={{ boxShadow: `inset 0 0 30px rgba(255,145,0,0.4), inset 0 0 60px rgba(255,23,68,0.2)` }} />
          {/* Pulsing edge */}
          <motion.div className="absolute inset-0 rounded-3xl border-2" style={{ borderColor: 'rgba(255,145,0,0.6)' }} animate={{ borderColor: ['rgba(255,145,0,0.6)', 'rgba(255,23,68,0.6)', 'rgba(255,145,0,0.6)'] }} transition={{ duration: 0.5, repeat: Infinity }} />
          {/* Frenzy timer */}
          <motion.div className="absolute -top-14 left-1/2 -translate-x-1/2 z-40" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}>
            <div className="flex items-center gap-2 px-5 py-2 rounded-full shadow-xl" style={{ background: 'linear-gradient(135deg, rgba(255,145,0,0.9), rgba(255,23,68,0.9))', border: '2px solid rgba(255,255,255,0.3)', boxShadow: '0 0 30px rgba(255,145,0,0.5)' }}>
              <span className="text-lg">🔥</span>
              <span className="font-black text-white text-sm tracking-wider">FRENZY ×3</span>
              <span className="font-black text-white text-lg">{frenzyTimer}s</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── UNIQUE: Forge Combo Display ──────────────────────────────────
function ForgeComboDisplay() {
  const forgeComboDisplay = useGameStore(s => s.forgeComboDisplay);
  const level = useGameStore(s => s.level);
  const chapter = getChapterForLevel(level);

  return (
    <AnimatePresence>
      {forgeComboDisplay && (
        <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="px-8 py-5 rounded-3xl shadow-2xl" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}f5, ${chapter.colors.bg2}f5)`, border: `3px solid ${chapter.colors.accent}88`, boxShadow: `0 0 60px ${chapter.colors.accent}44` }} initial={{ scale: 0.3, rotate: -10 }} animate={{ scale: [0.3, 1.2, 1], rotate: [0, 5, 0] }} transition={{ duration: 0.5 }}>
            <div className="text-center">
              <div className="text-3xl mb-1">⚡</div>
              <div className="font-black text-lg tracking-wider" style={{ color: chapter.colors.accent, textShadow: `0 0 20px ${chapter.colors.accent}66` }}>GEM FORGE!</div>
              <div className="font-black text-xl text-white mt-1">{forgeComboDisplay}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main GameBoard with Swipe ────────────────────────────────────
export default function GameBoard() {
  const board = useGameStore(s => s.board);
  const selectedCell = useGameStore(s => s.selectedCell);
  const hintCells = useGameStore(s => s.hintCells);
  const scorePopups = useGameStore(s => s.scorePopups);
  const screenShake = useGameStore(s => s.screenShake);
  const combo = useGameStore(s => s.combo);
  const currentSeason = useGameStore(s => s.currentSeason);
  const level = useGameStore(s => s.level);
  const selectCell = useGameStore(s => s.selectCell);
  const swapCells = useGameStore(s => s.swapCells);
  const clearPopups = useGameStore(s => s.clearPopups);
  const shuffleNotification = useGameStore(s => s.shuffleNotification);
  const hammerTarget = useGameStore(s => s.hammerTarget);
  const frenzyMode = useGameStore(s => s.frenzyMode);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(BASE_CELL_SIZE);

  const touchStartRef = useRef<{ x: number; y: number; index: number } | null>(null);

  useEffect(() => {
    function updateSize() {
      if (!containerRef.current) return;
      const parent = containerRef.current.parentElement;
      if (!parent) return;
      const availW = parent.clientWidth - 24;
      const availH = parent.clientHeight - 24;
      const maxGrid = Math.min(availW, availH);
      const newCellSize = Math.floor((maxGrid - GAP * (BOARD_SIZE - 1)) / BOARD_SIZE);
      setCellSize(Math.max(34, Math.min(newCellSize, BASE_CELL_SIZE)));
    }
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const gridSize = cellSize * BOARD_SIZE + GAP * (BOARD_SIZE - 1);

  useEffect(() => {
    if (scorePopups.length > 0) {
      const timer = setTimeout(clearPopups, 1400);
      return () => clearTimeout(timer);
    }
  }, [scorePopups, clearPopups]);

  const handleCellClick = useCallback((index: number) => {
    selectCell(index);
  }, [selectCell]);

  const getCellIndexFromPos = useCallback((clientX: number, clientY: number): number | null => {
    if (!containerRef.current) return null;
    const gridEl = containerRef.current.querySelector('[data-grid]') as HTMLElement;
    if (!gridEl) return null;
    const gridRect = gridEl.getBoundingClientRect();
    const x = clientX - gridRect.left;
    const y = clientY - gridRect.top;
    const col = Math.floor(x / (cellSize + GAP));
    const row = Math.floor(y / (cellSize + GAP));
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return null;
    return row * BOARD_SIZE + col;
  }, [cellSize]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const index = getCellIndexFromPos(e.clientX, e.clientY);
    if (index === null) return;
    touchStartRef.current = { x: e.clientX, y: e.clientY, index };
  }, [getCellIndexFromPos]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!touchStartRef.current) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const threshold = cellSize * 0.3;

    if (dist < threshold) {
      selectCell(start.index);
      return;
    }

    const [fromRow, fromCol] = [Math.floor(start.index / BOARD_SIZE), start.index % BOARD_SIZE];
    let toIndex: number;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && fromCol < BOARD_SIZE - 1) toIndex = fromRow * BOARD_SIZE + (fromCol + 1);
      else if (dx < 0 && fromCol > 0) toIndex = fromRow * BOARD_SIZE + (fromCol - 1);
      else return;
    } else {
      if (dy > 0 && fromRow < BOARD_SIZE - 1) toIndex = (fromRow + 1) * BOARD_SIZE + fromCol;
      else if (dy < 0 && fromRow > 0) toIndex = (fromRow - 1) * BOARD_SIZE + fromCol;
      else return;
    }

    swapCells(start.index, toIndex);
  }, [cellSize, selectCell, swapCells]);

  const chapter = getChapterForLevel(level);

  if (board.length === 0) return null;

  return (
    <div ref={containerRef} className={`flex items-center justify-center w-full h-full p-2 sm:p-3 relative ${hammerTarget ? 'cursor-crosshair' : ''}`}>
      <SeasonBackground season={currentSeason} />

      {/* ─── UNIQUE: Frenzy mode background pulse ──────────── */}
      {frenzyMode && (
        <motion.div className="absolute inset-0 pointer-events-none z-0" animate={{ background: ['rgba(255,145,0,0.05)', 'rgba(255,23,68,0.08)', 'rgba(255,145,0,0.05)'] }} transition={{ duration: 0.5, repeat: Infinity }} />
      )}

      <motion.div className="relative z-10" animate={screenShake ? { x: [0, -6, 6, -3, 3, 0] } : { x: 0 }} transition={{ duration: 0.3 }} style={{ width: gridSize, height: gridSize }} data-grid="true" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <CharacterBubble />

        {/* Board frame - DARK GLASS */}
        <div className="absolute rounded-3xl" style={{
          inset: -8,
          background: `linear-gradient(145deg, ${chapter.colors.bg1}dd, ${chapter.colors.bg2}dd, ${chapter.colors.bg1}dd)`,
          border: `3px solid ${frenzyMode ? 'rgba(255,145,0,0.5)' : `${chapter.colors.accent}33`}`,
          boxShadow: `0 0 40px ${frenzyMode ? 'rgba(255,145,0,0.2)' : `${chapter.colors.accent}15`}, 0 0 80px ${chapter.colors.accent}08, inset 0 0 30px ${chapter.colors.accent}08`,
        }}>
          {Array.from({ length: BOARD_SIZE }, (_, r) =>
            Array.from({ length: BOARD_SIZE }, (_, c) => (
              <div key={`bg-${r}-${c}`} className="absolute rounded-xl" style={{
                left: c * (cellSize + GAP) + 2, top: r * (cellSize + GAP) + 2,
                width: cellSize - 4, height: cellSize - 4,
                background: (r + c) % 2 === 0 ? `${chapter.colors.accent}0a` : `${chapter.colors.accent}06`,
                boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.15)',
              }} />
            ))
          )}
          <div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ boxShadow: `inset 0 0 20px ${chapter.colors.accent}08` }} />
        </div>

        {/* Candy grid */}
        <AnimatePresence>
          {board.map((cell, index) => (
            <div key={cell.id} className="absolute" style={{ left: cell.col * (cellSize + GAP), top: cell.row * (cellSize + GAP), width: cellSize, height: cellSize }}>
              <Gem
                type={cell.type} special={cell.special}
                isSelected={selectedCell === index} isMatched={cell.isMatched}
                isHint={hintCells?.includes(index) ?? false}
                isDropping={cell.isDropping} dropDistance={cell.dropDistance}
                onClick={() => handleCellClick(index)} cellSize={cellSize}
                isBossTile={cell.isBossTile} isCorrupted={cell.isCorrupted}
              />
            </div>
          ))}
        </AnimatePresence>

        {/* Score Popups */}
        <AnimatePresence>
          {scorePopups.map(popup => <ScorePopup key={popup.id} popup={popup} cellSize={cellSize} />)}
        </AnimatePresence>

        <ParticleLayer cellSize={cellSize} />

        {/* Combo banner - EDGY */}
        <AnimatePresence>
          {combo >= 2 && !frenzyMode && (
            <motion.div className="absolute -top-12 left-1/2 -translate-x-1/2 pointer-events-none z-20" initial={{ opacity: 0, scale: 0.3, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.3 }}>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full shadow-xl" style={{
                background: combo >= 5 ? 'linear-gradient(135deg, #ffd600, #ff6d00)' : combo >= 4 ? 'linear-gradient(135deg, #ff9100, #ff6d00)' : combo >= 3 ? 'linear-gradient(135deg, #ff3d7f, #ff0844)' : 'linear-gradient(135deg, #aa00ff, #7c0dff)',
                boxShadow: `0 4px 25px ${chapter.colors.accent}55`,
              }}>
                <img
                  src={combo >= 5 ? COMBO_IMAGES.mega : combo >= 4 ? COMBO_IMAGES.super : combo >= 3 ? COMBO_IMAGES.great : COMBO_IMAGES.sweet}
                  alt={combo >= 5 ? 'MEGA' : combo >= 4 ? 'SUPER' : combo >= 3 ? 'GREAT' : 'SWEET'}
                  className="h-6 object-contain"
                />
                <span className="font-black text-sm text-white" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>×{combo}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── UNIQUE: Frenzy Mode overlay ──────────────────── */}
        <FrenzyOverlay cellSize={cellSize} gridSize={gridSize} />

        {/* ─── UNIQUE: Gem Forge combo display ──────────────── */}
        <ForgeComboDisplay />

        {/* ─── UNIQUE: Hammer targeting cursor overlay ──────── */}
        {hammerTarget && (
          <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="px-4 py-2 rounded-xl shadow-lg" style={{ background: 'rgba(255,145,0,0.9)', border: '2px solid white' }}>
              <span className="text-white font-black text-xs">🔨 TAP A GEM TO SMASH!</span>
            </div>
          </motion.div>
        )}

        {/* Shuffle notification */}
        <AnimatePresence>
          {shuffleNotification && (
            <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div className="px-8 py-4 rounded-3xl shadow-2xl" style={{ background: `linear-gradient(135deg, ${chapter.colors.bg1}ee, ${chapter.colors.bg2}ee)`, border: `2px solid ${chapter.colors.accent}55`, boxShadow: `0 4px 30px ${chapter.colors.accent}33` }} initial={{ scale: 0.5, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.5, y: -10 }}>
                <p className="font-black text-xl" style={{ color: chapter.colors.accent, textShadow: `0 0 15px ${chapter.colors.accent}44` }}>🔀 Shuffling!</p>
                <p className="text-xs mt-1 opacity-40">No moves available</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
