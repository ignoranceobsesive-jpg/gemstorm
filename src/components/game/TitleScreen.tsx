'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/game/store';

// ---- Star particle types ----
interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface ShootingStar {
  id: number;
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  life: number;
  maxLife: number;
}

interface NebulaBlob {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
  opacity: number;
  rotate: number;
}

// ---- Faction data ----
const FACTION_DISPLAY = [
  { emoji: '🔥', name: 'Ember Dominion', color: '#F97316', desc: 'Scorch the earth' },
  { emoji: '❄️', name: 'Frost Covenant', color: '#06B6D4', desc: 'Freeze the battlefield' },
  { emoji: '🌿', name: 'Verdant Wilds', color: '#22C55E', desc: 'Spread the forest' },
  { emoji: '👁️', name: 'Void Walkers', color: '#A855F7', desc: 'Phase through dimensions' },
];

// ---- Animation variants ----
const titleVariants = {
  hidden: { opacity: 0, scale: 0.8, y: -40 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] as const },
  },
};

const subtitleVariants = {
  hidden: { opacity: 0, y: 20, letterSpacing: '0.8em' },
  visible: {
    opacity: 1,
    y: 0,
    letterSpacing: '0.5em',
    transition: { duration: 1, delay: 0.6, ease: 'easeOut' as const },
  },
};

const descVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: 1.0 },
  },
};

const buttonContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 1.2 },
  },
};

const buttonVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  },
};

const factionVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, delay: 1.6 + i * 0.1 },
  }),
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 40 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.2 } },
};

// ======================================================
// TitleScreen Component
// ======================================================
export default function TitleScreen() {
  const [showRules, setShowRules] = useState(false);
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null);
  // Generate static stars once via lazy initializer
  const [stars] = useState<Star[]>(() =>
    Array.from({ length: 200 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      twinkleSpeed: Math.random() * 2 + 1,
      twinkleOffset: Math.random() * Math.PI * 2,
    }))
  );
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);
  const [nebulaTime, setNebulaTime] = useState(0);

  // Shooting stars animation
  useEffect(() => {
    if (showRules) return;
    const interval = setInterval(() => {
      setShootingStars(prev => {
        const next = prev
          .map(s => ({ ...s, life: s.life + 1, x: s.x + Math.cos(s.angle) * s.speed, y: s.y + Math.sin(s.angle) * s.speed, opacity: Math.max(0, s.opacity - 0.02) }))
          .filter(s => s.life < s.maxLife && s.opacity > 0);
        if (Math.random() < 0.03) {
          next.push({
            id: Date.now() + Math.random(),
            x: Math.random() * 80,
            y: Math.random() * 40,
            length: 60 + Math.random() * 80,
            speed: 4 + Math.random() * 6,
            angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
            opacity: 0.8 + Math.random() * 0.2,
            life: 0,
            maxLife: 40 + Math.floor(Math.random() * 30),
          });
        }
        return next;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [showRules]);

  // Nebula time animation
  useEffect(() => {
    let raf: number;
    const tick = () => {
      setNebulaTime(t => t + 0.003);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Nebula blobs - memoized
  const nebulaBlobs = useMemo<NebulaBlob[]>(
    () => [
      { cx: 25, cy: 30, rx: 280, ry: 200, color: '#7C3AED', opacity: 0.08, rotate: 20 },
      { cx: 75, cy: 60, rx: 350, ry: 220, color: '#F97316', opacity: 0.06, rotate: -15 },
      { cx: 50, cy: 80, rx: 300, ry: 180, color: '#14B8A6', opacity: 0.07, rotate: 45 },
      { cx: 15, cy: 70, rx: 220, ry: 260, color: '#A855F7', opacity: 0.05, rotate: -30 },
      { cx: 85, cy: 25, rx: 240, ry: 200, color: '#22C55E', opacity: 0.04, rotate: 10 },
    ],
    []
  );

  const handleNewGame = useCallback(() => {
    useGameStore.getState().goToSetup();
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden select-none bg-[#06060f]">
      {/* ======== BACKGROUND LAYER ======== */}
      <div className="absolute inset-0" aria-hidden="true">
        {/* Deep space gradient base */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 30% 20%, rgba(124,58,237,0.12) 0%, transparent 50%), radial-gradient(ellipse at 70% 70%, rgba(249,115,22,0.08) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(20,184,166,0.06) 0%, transparent 60%), linear-gradient(180deg, #06060f 0%, #0a0a1a 40%, #0d0815 70%, #06060f 100%)',
          }}
        />

        {/* Nebula SVG layer */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <filter id="nebula-blur">
              <feGaussianBlur stdDeviation="40" />
            </filter>
            <radialGradient id="nebGrad1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nebGrad2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nebGrad3" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
            </radialGradient>
          </defs>
          {nebulaBlobs.map((blob, i) => (
            <ellipse
              key={i}
              cx={`${blob.cx}%`}
              cy={`${blob.cy + Math.sin(nebulaTime + i) * 2}%`}
              rx={blob.rx + Math.sin(nebulaTime * 0.7 + i * 1.5) * 30}
              ry={blob.ry + Math.cos(nebulaTime * 0.5 + i * 2) * 20}
              fill={`url(#nebGrad${(i % 3) + 1})`}
              opacity={blob.opacity + Math.sin(nebulaTime * 0.3 + i) * 0.02}
              filter="url(#nebula-blur)"
              transform={`rotate(${blob.rotate + Math.sin(nebulaTime * 0.2 + i) * 3})`}
            />
          ))}
        </svg>

        {/* Static stars layer */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" aria-hidden="true">
          {stars.map(star => {
            const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(nebulaTime * star.twinkleSpeed + star.twinkleOffset));
            return (
              <circle
                key={star.id}
                cx={`${star.x}%`}
                cy={`${star.y}%`}
                r={star.size}
                fill="#ffffff"
                opacity={star.opacity * twinkle}
              />
            );
          })}
        </svg>

        {/* Shooting stars */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="shootGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="30%" stopColor="#F97316" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </linearGradient>
          </defs>
          {shootingStars.map(s => (
            <line
              key={s.id}
              x1={`${s.x}%`}
              y1={`${s.y}%`}
              x2={`${s.x - Math.cos(s.angle) * (s.length / 20)}%`}
              y2={`${s.y - Math.sin(s.angle) * (s.length / 20)}%`}
              stroke="url(#shootGrad)"
              strokeWidth={1.5}
              opacity={s.opacity}
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* Grid lines (subtle) */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#14B8A6" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Vignette overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 30%, rgba(6,6,15,0.5) 65%, rgba(6,6,15,0.95) 100%)',
          }}
        />
      </div>

      {/* ======== MAIN CONTENT ======== */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 sm:px-6">
        {/* Faction emblems ring */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[650px] sm:h-[650px] md:w-[750px] md:h-[750px] pointer-events-none"
          initial={{ opacity: 0, rotate: 0 }}
          animate={{ opacity: 0.35, rotate: 360 }}
          transition={{ opacity: { duration: 2, delay: 0.5 }, rotate: { duration: 120, repeat: Infinity, ease: 'linear' } }}
        >
          {FACTION_DISPLAY.map((f, i) => {
            const angle = (i * Math.PI * 2) / 4 - Math.PI / 2;
            const radius = 42;
            return (
              <div
                key={f.name}
                className="absolute text-3xl sm:text-4xl md:text-5xl"
                style={{
                  left: `${50 + Math.cos(angle) * radius}%`,
                  top: `${50 + Math.sin(angle) * radius}%`,
                  transform: 'translate(-50%, -50%)',
                  filter: `drop-shadow(0 0 12px ${f.color}80)`,
                }}
              >
                {f.emoji}
              </div>
            );
          })}
        </motion.div>

        {/* Title */}
        <motion.h1
          className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-[0.15em] sm:tracking-[0.2em] text-center leading-none select-none"
          variants={titleVariants}
          initial="hidden"
          animate="visible"
          style={{
            backgroundImage: 'linear-gradient(135deg, #F97316 0%, #FBBF24 25%, #A855F7 50%, #14B8A6 75%, #22C55E 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 30px rgba(168,85,247,0.4)) drop-shadow(0 0 60px rgba(249,115,22,0.2))',
          }}
        >
          NEXUS RIFT
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg tracking-[0.5em] uppercase font-mono text-orange-400/70 text-center"
          variants={subtitleVariants}
          initial="hidden"
          animate="visible"
        >
          The Shifting Battlefield
        </motion.p>

        {/* Decorative divider */}
        <motion.div
          className="mt-4 sm:mt-5 mb-5 sm:mb-6 h-px w-48 sm:w-64"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          style={{
            background: 'linear-gradient(90deg, transparent, #A855F7, #F97316, #14B8A6, transparent)',
          }}
        />

        {/* Game description */}
        <motion.p
          className="max-w-md sm:max-w-lg text-center text-xs sm:text-sm md:text-base text-gray-400/80 leading-relaxed px-4 mb-8 sm:mb-10"
          variants={descVariants}
          initial="hidden"
          animate="visible"
        >
          Command one of four rival factions across an ever-shifting hexagonal battlefield.
          Claim territory, harness Nexus energy, and outmaneuver your rivals as the very ground
          transforms beneath your feet. The Rift waits for no one.
        </motion.p>

        {/* Faction icons row */}
        <motion.div
          className="flex gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-10"
          initial="hidden"
          animate="visible"
        >
          {FACTION_DISPLAY.map((f, i) => (
            <motion.div
              key={f.name}
              custom={i}
              variants={factionVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col items-center gap-1 group cursor-default"
            >
              <motion.span
                className="text-2xl sm:text-3xl md:text-4xl block"
                whileHover={{ scale: 1.3, y: -4 }}
                transition={{ type: 'spring', stiffness: 400 }}
                style={{ filter: `drop-shadow(0 0 8px ${f.color}60)` }}
              >
                {f.emoji}
              </motion.span>
              <span
                className="text-[10px] sm:text-xs font-medium opacity-60 group-hover:opacity-100 transition-opacity hidden sm:block"
                style={{ color: f.color }}
              >
                {f.name}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full max-w-sm sm:max-w-md"
          variants={buttonContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* NEW GAME button */}
          <motion.button
            variants={buttonVariants}
            onClick={handleNewGame}
            onMouseEnter={() => setHoveredBtn('new')}
            onMouseLeave={() => setHoveredBtn(null)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="relative flex-1 py-4 sm:py-5 px-6 sm:px-8 rounded-xl font-bold text-base sm:text-lg uppercase tracking-wider overflow-hidden cursor-pointer transition-all duration-300"
            style={{
              background:
                hoveredBtn === 'new'
                  ? 'linear-gradient(135deg, #9333EA, #C026D3, #F97316)'
                  : 'linear-gradient(135deg, #581C87, #7C3AED, #9333EA)',
              color: '#F5F3FF',
              border: hoveredBtn === 'new' ? '1px solid rgba(192,38,211,0.7)' : '1px solid rgba(124,58,237,0.5)',
              boxShadow:
                hoveredBtn === 'new'
                  ? '0 0 40px rgba(147,51,234,0.5), 0 0 80px rgba(249,115,22,0.2), inset 0 1px 0 rgba(255,255,255,0.1)'
                  : '0 0 20px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              NEW GAME
            </span>
            {/* Shimmer effect */}
            <div
              className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
                animation: hoveredBtn === 'new' ? 'none' : 'shimmer 3s infinite',
              }}
            />
          </motion.button>

          {/* HOW TO PLAY button */}
          <motion.button
            variants={buttonVariants}
            onClick={() => setShowRules(true)}
            onMouseEnter={() => setHoveredBtn('howto')}
            onMouseLeave={() => setHoveredBtn(null)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="relative flex-1 py-4 sm:py-5 px-6 sm:px-8 rounded-xl font-semibold text-base sm:text-lg uppercase tracking-wider overflow-hidden cursor-pointer transition-all duration-300"
            style={{
              background:
                hoveredBtn === 'howto'
                  ? 'rgba(20,184,166,0.2)'
                  : 'rgba(20,184,166,0.08)',
              color: hoveredBtn === 'howto' ? '#5EEAD4' : '#14B8A6',
              border: hoveredBtn === 'howto' ? '1px solid rgba(20,184,166,0.5)' : '1px solid rgba(20,184,166,0.25)',
              boxShadow:
                hoveredBtn === 'howto'
                  ? '0 0 30px rgba(20,184,166,0.2), inset 0 1px 0 rgba(255,255,255,0.05)'
                  : '0 0 10px rgba(20,184,166,0.1)',
            }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              HOW TO PLAY
            </span>
          </motion.button>
        </motion.div>

        {/* Version / Credits */}
        <motion.div
          className="absolute bottom-4 sm:bottom-6 text-gray-600/40 text-[10px] sm:text-xs font-mono tracking-wider"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
        >
          v1.0.0 — The Rift Awaits
        </motion.div>
      </div>

      {/* ======== HOW TO PLAY MODAL ======== */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setShowRules(false)}
            style={{ background: 'rgba(6,6,15,0.85)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl p-5 sm:p-7"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={e => e.stopPropagation()}
              style={{
                background: 'linear-gradient(165deg, rgba(15,10,30,0.97), rgba(10,10,25,0.98))',
                border: '1px solid rgba(124,58,237,0.3)',
                boxShadow: '0 0 60px rgba(124,58,237,0.15), 0 0 120px rgba(249,115,22,0.05)',
              }}
            >
              {/* Close button */}
              <button
                onClick={() => setShowRules(false)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              {/* Modal header */}
              <h2
                className="text-xl sm:text-2xl font-black uppercase tracking-wider mb-5"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #F97316, #A855F7, #14B8A6)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                How to Play
              </h2>

              <div className="space-y-5 text-sm sm:text-base text-gray-300/90 leading-relaxed">
                {/* Objective */}
                <section>
                  <h3 className="text-orange-400 font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <span className="text-lg">⚡</span> Objective
                  </h3>
                  <p>
                    Control the battlefield by claiming territory, capturing Nexus Points, and earning Victory Points.
                    The first faction to reach <strong className="text-orange-300">12 Victory Points</strong> or control
                    all Nexus Points simultaneously wins. A player with no tiles is eliminated!
                  </p>
                </section>

                {/* Factions */}
                <section>
                  <h3 className="text-purple-400 font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <span className="text-lg">🎭</span> The Four Factions
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FACTION_DISPLAY.map(f => (
                      <div
                        key={f.name}
                        className="flex items-start gap-2 p-2.5 rounded-lg"
                        style={{ background: `${f.color}10`, border: `1px solid ${f.color}25` }}
                      >
                        <span className="text-xl mt-0.5">{f.emoji}</span>
                        <div>
                          <p className="font-semibold text-sm" style={{ color: f.color }}>{f.name}</p>
                          <p className="text-xs text-gray-400">{f.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Turn Structure */}
                <section>
                  <h3 className="text-teal-400 font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <span className="text-lg">🔄</span> Turn Structure
                  </h3>
                  <ul className="space-y-1.5 list-none">
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 font-mono text-xs mt-0.5">01</span>
                      <span><strong className="text-orange-300">Energy Phase</strong> — Gain energy based on controlled tiles, forests, and Nexus Points.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 font-mono text-xs mt-0.5">02</span>
                      <span><strong className="text-orange-300">Action Phase</strong> — Spend energy to Move, Claim, use your Faction Ability, or Fortify (3 actions per turn).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-400 font-mono text-xs mt-0.5">03</span>
                      <span><strong className="text-orange-300">Shift Phase</strong> — Every 3 turns, the Rift shifts! Tiles sink, rise, or get scorched by storms.</span>
                    </li>
                  </ul>
                </section>

                {/* Actions */}
                <section>
                  <h3 className="text-green-400 font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <span className="text-lg">⚔️</span> Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                    <div className="p-2 rounded bg-white/[0.03] border border-white/[0.06]">
                      <p className="font-bold text-orange-300">Move <span className="text-gray-500">(1⚡)</span></p>
                      <p className="text-gray-400">Expand to an adjacent tile</p>
                    </div>
                    <div className="p-2 rounded bg-white/[0.03] border border-white/[0.06]">
                      <p className="font-bold text-orange-300">Claim <span className="text-gray-500">(2-3⚡)</span></p>
                      <p className="text-gray-400">Conquer tile (3 vs players)</p>
                    </div>
                    <div className="p-2 rounded bg-white/[0.03] border border-white/[0.06]">
                      <p className="font-bold text-purple-300">Ability <span className="text-gray-500">(2-3⚡)</span></p>
                      <p className="text-gray-400">Use your faction power</p>
                    </div>
                    <div className="p-2 rounded bg-white/[0.03] border border-white/[0.06]">
                      <p className="font-bold text-teal-300">Fortify <span className="text-gray-500">(2⚡)</span></p>
                      <p className="text-gray-400">Protect a tile from capture</p>
                    </div>
                  </div>
                </section>

                {/* The Rift */}
                <section>
                  <h3 className="text-orange-400 font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <span className="text-lg">🌀</span> The Rift
                  </h3>
                  <p>
                    Every 3 turns, the battlefield shifts unpredictably. Tiles may <strong className="text-red-400">sink into chasms</strong>,
                    new terrain may <strong className="text-green-400">rise from below</strong>, or storms may
                    <strong className="text-orange-400"> scorch</strong> the landscape. Adapt or perish!
                  </p>
                </section>

                {/* Victory */}
                <section>
                  <h3 className="text-teal-400 font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <span className="text-lg">🏆</span> Victory
                  </h3>
                  <p>
                    Win by reaching <strong className="text-orange-300">12 Victory Points</strong> (earned by controlling
                    Nexus Points and territory) or by controlling <strong className="text-purple-300">all Nexus Points</strong> at once.
                    Players with no tiles are <strong className="text-red-400">eliminated</strong> — last one standing also wins!
                  </p>
                </section>
              </div>

              {/* Close button at bottom */}
              <button
                onClick={() => setShowRules(false)}
                className="mt-6 w-full py-3 rounded-xl font-semibold uppercase tracking-wider text-sm transition-all duration-300 cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(249,115,22,0.2))',
                  color: '#C4B5FD',
                  border: '1px solid rgba(124,58,237,0.4)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.5), rgba(249,115,22,0.35))';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(124,58,237,0.2)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(249,115,22,0.2))';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                Understood
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
