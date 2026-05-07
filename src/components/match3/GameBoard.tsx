'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, BOARD_SIZE, SpecialType } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';

const BASE_CELL_SIZE = 52;
const GAP = 5;

// ─── Premium Candy Component ──────────────────────────────────────
function Gem({
  type,
  special,
  isSelected,
  isMatched,
  isHint,
  isDropping,
  dropDistance,
  onClick,
  cellSize,
}: {
  type: number | null;
  special: SpecialType;
  isSelected: boolean;
  isMatched: boolean;
  isHint: boolean;
  isDropping: boolean;
  dropDistance: number;
  onClick: () => void;
  cellSize: number;
}) {
  if (type === null) return <div className="w-full h-full" />;

  const candy = GEM_COLORS[type];
  const innerPad = Math.max(3, cellSize * 0.08);

  return (
    <motion.button
      layout
      onClick={onClick}
      className="relative w-full h-full cursor-pointer focus:outline-none"
      initial={isDropping ? { y: -dropDistance * (cellSize + GAP), opacity: 0.3 } : false}
      animate={{
        scale: isMatched ? [1, 1.2, 0] : isSelected ? [1, 1.12, 1.08] : 1,
        opacity: isMatched ? 0 : 1,
        y: 0,
        rotate: isMatched ? [0, 15, -15, 0] : 0,
      }}
      exit={{ scale: 0, opacity: 0, rotate: 180 }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 22,
        layout: { duration: 0.15 },
      }}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.92 }}
    >
      {/* Outer container with rounded corners */}
      <div
        className="absolute inset-0 rounded-2xl overflow-hidden"
        style={{
          background: isSelected
            ? `linear-gradient(145deg, ${candy.color}, ${candy.glow})`
            : `linear-gradient(145deg, ${candy.color}ee, ${candy.glow}dd)`,
          boxShadow: isSelected
            ? `0 0 0 3px white, 0 0 18px ${candy.color}88, 0 4px 16px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.4)`
            : isHint
              ? `0 0 0 2px ${candy.color}99, 0 0 14px ${candy.color}55, 0 3px 8px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.3)`
              : `0 3px 6px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.35)`,
        }}
      >
        {/* Top highlight - glossy shine */}
        <div
          className="absolute inset-x-0 top-0 h-[45%] rounded-t-2xl"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.15) 50%, transparent 100%)`,
          }}
        />

        {/* Bottom shadow for depth */}
        <div
          className="absolute inset-x-0 bottom-0 h-[30%] rounded-b-2xl"
          style={{
            background: `linear-gradient(0deg, rgba(0,0,0,0.15) 0%, transparent 100%)`,
          }}
        />

        {/* Inner candy shape with padding */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ padding: innerPad }}>
          <CandyInner type={type} color={candy.color} glow={candy.glow} />
        </div>

        {/* Special overlay */}
        {special !== 'none' && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <SpecialBadge special={special} />
          </div>
        )}

        {/* Sparkle dot top-left */}
        <div
          className="absolute rounded-full bg-white"
          style={{
            width: cellSize * 0.12,
            height: cellSize * 0.12,
            top: cellSize * 0.12,
            left: cellSize * 0.15,
            opacity: 0.7,
            boxShadow: '0 0 4px rgba(255,255,255,0.8)',
          }}
        />
        <div
          className="absolute rounded-full bg-white"
          style={{
            width: cellSize * 0.06,
            height: cellSize * 0.06,
            top: cellSize * 0.25,
            left: cellSize * 0.28,
            opacity: 0.5,
          }}
        />
      </div>

      {/* Selected ring animation */}
      {isSelected && (
        <motion.div
          className="absolute -inset-1.5 rounded-2xl pointer-events-none"
          style={{ border: `3px solid ${candy.color}`, boxShadow: `0 0 20px ${candy.color}66` }}
          animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.04, 1] }}
          transition={{ duration: 0.7, repeat: Infinity }}
        />
      )}

      {/* Hint glow */}
      {isHint && !isSelected && (
        <motion.div
          className="absolute -inset-1 rounded-2xl pointer-events-none"
          style={{ border: `2px solid ${candy.color}88`, boxShadow: `0 0 12px ${candy.color}44` }}
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}

// ─── Inner Candy Design (the shape inside each candy) ─────────────
function CandyInner({ type, color, glow }: { type: number; color: string; glow: string }) {
  const size = '65%';

  switch (type) {
    case 0: // Lollipop - swirly circle
      return (
        <div className="relative" style={{ width: size, height: size }}>
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle at 40% 35%, white, rgba(255,255,255,0.6) 40%, rgba(255,255,255,0.1) 70%)`,
              boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.1)`,
            }}
          />
          {/* Swirl lines */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 40 40">
            <path d="M20 8 C28 8, 32 16, 28 22 C24 28, 16 28, 14 22" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M20 14 C24 14, 26 18, 24 21 C22 24, 18 24, 17 21" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 1: // Gummy bear - rounded diamond
      return (
        <div className="relative" style={{ width: size, height: size }}>
          <div
            className="absolute inset-[8%] rotate-45 rounded-2xl"
            style={{
              background: `linear-gradient(135deg, rgba(255,255,255,0.85), rgba(255,255,255,0.5))`,
              boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)`,
            }}
          />
          <div
            className="absolute top-[5%] left-[20%] w-[20%] h-[20%] rounded-full"
            style={{ background: 'rgba(255,255,255,0.6)' }}
          />
        </div>
      );
    case 2: // Chocolate - chunk with grid lines
      return (
        <div className="relative" style={{ width: size, height: size }}>
          <div
            className="absolute inset-0 rounded-xl"
            style={{
              background: `linear-gradient(145deg, rgba(255,255,255,0.8), rgba(255,255,255,0.4))`,
              boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.1)`,
            }}
          />
          {/* Grid lines like a chocolate bar */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 36 36">
            <line x1="12" y1="2" x2="12" y2="34" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />
            <line x1="24" y1="2" x2="24" y2="34" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />
            <line x1="2" y1="12" x2="34" y2="12" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />
            <line x1="2" y1="24" x2="34" y2="24" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />
          </svg>
        </div>
      );
    case 3: // Cupcake - triangle with frosting top
      return (
        <div className="relative" style={{ width: size, height: size }}>
          {/* Frosting top (rounded) */}
          <div
            className="absolute top-0 left-[5%] right-[5%] h-[55%] rounded-t-full"
            style={{
              background: `radial-gradient(ellipse at 50% 30%, white, rgba(255,255,255,0.6))`,
              boxShadow: `0 2px 4px rgba(0,0,0,0.05)`,
            }}
          />
          {/* Cup base (triangle-ish) */}
          <div
            className="absolute bottom-0 left-[15%] right-[15%] h-[55%]"
            style={{
              background: `linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.25))`,
              clipPath: 'polygon(0% 0%, 100% 0%, 75% 100%, 25% 100%)',
            }}
          />
        </div>
      );
    case 4: // Candy - wrapped candy with twist ends
      return (
        <div className="relative" style={{ width: size, height: size }}>
          {/* Center oval */}
          <div
            className="absolute inset-[10%] rounded-full"
            style={{
              background: `radial-gradient(circle at 40% 35%, white, rgba(255,255,255,0.55))`,
              boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.08)`,
            }}
          />
          {/* Left twist */}
          <div
            className="absolute top-[25%] left-0 w-[25%] h-[50%]"
            style={{
              background: 'rgba(255,255,255,0.4)',
              clipPath: 'polygon(100% 20%, 0% 50%, 100% 80%)',
            }}
          />
          {/* Right twist */}
          <div
            className="absolute top-[25%] right-0 w-[25%] h-[50%]"
            style={{
              background: 'rgba(255,255,255,0.4)',
              clipPath: 'polygon(0% 20%, 100% 50%, 0% 80%)',
            }}
          />
        </div>
      );
    case 5: // Donut - ring shape
      return (
        <div className="relative" style={{ width: size, height: size }}>
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle at 40% 35%, white, rgba(255,255,255,0.6))`,
              boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.08)`,
            }}
          />
          {/* Hole in center */}
          <div
            className="absolute rounded-full"
            style={{
              width: '35%',
              height: '35%',
              top: '32.5%',
              left: '32.5%',
              background: `radial-gradient(circle, ${glow}66, ${glow}33)`,
              boxShadow: `inset 0 2px 4px rgba(0,0,0,0.15)`,
            }}
          />
        </div>
      );
    default:
      return null;
  }
}

// ─── Special Badge ────────────────────────────────────────────────
function SpecialBadge({ special }: { special: SpecialType }) {
  switch (special) {
    case 'bomb':
      return (
        <motion.div
          className="relative w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-lg"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          style={{ border: '2px solid #f97316' }}
        >
          <span className="text-sm">💣</span>
        </motion.div>
      );
    case 'lightning':
      return (
        <motion.div
          className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-lg"
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.35, repeat: Infinity }}
          style={{ border: '2px solid #eab308' }}
        >
          <span className="text-base">⚡</span>
        </motion.div>
      );
    case 'rainbow':
      return (
        <motion.div
          className="w-8 h-8 rounded-full shadow-lg"
          style={{
            background: 'conic-gradient(#ff6b9d, #ffd43b, #51cf66, #339af0, #cc5de8, #ff6b9d)',
            border: '2px solid white',
            boxShadow: '0 0 16px rgba(255,200,255,0.6)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      );
    case 'cross':
      return (
        <motion.div
          className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-lg text-base font-black"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.4, repeat: Infinity }}
          style={{ border: '2px solid #a855f7', color: '#a855f7' }}
        >
          ✦
        </motion.div>
      );
    default:
      return null;
  }
}

// ─── Score Popup ──────────────────────────────────────────────────
function ScorePopup({ popup, cellSize }: { popup: { value: number; combo: number; x: number; y: number }; cellSize: number }) {
  return (
    <motion.div
      className="absolute pointer-events-none z-20 text-center"
      initial={{ opacity: 1, y: 0, scale: 0.5 }}
      animate={{ opacity: 0, y: -80, scale: 1.4 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.3, ease: 'easeOut' }}
      style={{
        left: popup.x * (cellSize + GAP) + cellSize / 2,
        top: popup.y * (cellSize + GAP) + cellSize / 2,
      }}
    >
      <div
        className={`font-black text-xl sm:text-2xl whitespace-nowrap px-3 py-1 rounded-xl ${
          popup.combo >= 3 ? 'bg-amber-400 text-amber-900' :
          popup.combo >= 2 ? 'bg-orange-400 text-orange-900' :
          'bg-white/90 text-gray-700'
        }`}
        style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
      >
        +{popup.value}
      </div>
      {popup.combo >= 2 && (
        <div className="text-sm font-black text-amber-500 mt-1"
          style={{ textShadow: '0 1px 6px rgba(255,200,0,0.5)' }}>
          🍬 x{popup.combo}
        </div>
      )}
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
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.x * (cellSize + GAP) + cellSize / 2,
            top: p.y * (cellSize + GAP) + cellSize / 2,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.life,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
    </div>
  );
}

// ─── Main GameBoard ───────────────────────────────────────────────
export default function GameBoard() {
  const board = useGameStore(s => s.board);
  const selectedCell = useGameStore(s => s.selectedCell);
  const hintCells = useGameStore(s => s.hintCells);
  const scorePopups = useGameStore(s => s.scorePopups);
  const screenShake = useGameStore(s => s.screenShake);
  const combo = useGameStore(s => s.combo);
  const selectCell = useGameStore(s => s.selectCell);
  const clearPopups = useGameStore(s => s.clearPopups);
  const shuffleNotification = useGameStore(s => s.shuffleNotification);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(BASE_CELL_SIZE);

  // Responsive sizing
  useEffect(() => {
    function updateSize() {
      if (!containerRef.current) return;
      const parent = containerRef.current.parentElement;
      if (!parent) return;
      const availW = parent.clientWidth - 32;
      const availH = parent.clientHeight - 32;
      const maxGrid = Math.min(availW, availH);
      const newCellSize = Math.floor((maxGrid - GAP * (BOARD_SIZE - 1)) / BOARD_SIZE);
      setCellSize(Math.max(32, Math.min(newCellSize, BASE_CELL_SIZE)));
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

  if (board.length === 0) return null;

  return (
    <div ref={containerRef} className="flex items-center justify-center w-full h-full p-2 sm:p-4">
      <motion.div
        className="relative"
        animate={screenShake ? { x: [0, -4, 4, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{ width: gridSize, height: gridSize }}
      >
        {/* Board background */}
        <div
          className="absolute rounded-3xl overflow-hidden"
          style={{
            inset: -4,
            background: 'linear-gradient(145deg, rgba(255,240,245,0.95), rgba(245,235,255,0.95), rgba(235,245,255,0.95))',
            border: '3px solid rgba(236,72,153,0.2)',
            boxShadow: '0 8px 40px rgba(236,72,153,0.12), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
          }}
        >
          {/* Grid cell backgrounds */}
          {Array.from({ length: BOARD_SIZE }, (_, r) =>
            Array.from({ length: BOARD_SIZE }, (_, c) => (
              <div
                key={`bg-${r}-${c}`}
                className="absolute rounded-xl"
                style={{
                  left: c * (cellSize + GAP),
                  top: r * (cellSize + GAP),
                  width: cellSize,
                  height: cellSize,
                  background: (r + c) % 2 === 0
                    ? 'rgba(236,72,153,0.06)'
                    : 'rgba(168,85,247,0.05)',
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.03)',
                }}
              />
            ))
          )}
        </div>

        {/* Gems */}
        <AnimatePresence>
          {board.map((cell, index) => (
            <div
              key={cell.id}
              className="absolute"
              style={{
                left: cell.col * (cellSize + GAP),
                top: cell.row * (cellSize + GAP),
                width: cellSize,
                height: cellSize,
              }}
            >
              <Gem
                type={cell.type}
                special={cell.special}
                isSelected={selectedCell === index}
                isMatched={cell.isMatched}
                isHint={hintCells?.includes(index) ?? false}
                isDropping={cell.isDropping}
                dropDistance={cell.dropDistance}
                onClick={() => handleCellClick(index)}
                cellSize={cellSize}
              />
            </div>
          ))}
        </AnimatePresence>

        {/* Score Popups */}
        <AnimatePresence>
          {scorePopups.map(popup => (
            <ScorePopup key={popup.id} popup={popup} cellSize={cellSize} />
          ))}
        </AnimatePresence>

        {/* Particles */}
        <ParticleLayer cellSize={cellSize} />

        {/* Combo banner */}
        <AnimatePresence>
          {combo >= 2 && (
            <motion.div
              className="absolute -top-12 left-1/2 -translate-x-1/2 pointer-events-none z-20"
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
            >
              <div className={`px-5 py-2 rounded-full font-black text-sm tracking-wide shadow-xl ${
                combo >= 4 ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white' :
                combo >= 3 ? 'bg-gradient-to-r from-orange-400 to-pink-500 text-white' :
                'bg-gradient-to-r from-pink-400 to-purple-500 text-white'
              }`}
                style={{ boxShadow: '0 4px 20px rgba(236,72,153,0.3)' }}
              >
                {combo >= 5 ? '🔥 MEGA COMBO' : combo >= 4 ? '⚡ SUPER' : combo >= 3 ? '✨ GREAT' : '🍬 SWEET'} x{combo}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shuffle notification */}
        <AnimatePresence>
          {shuffleNotification && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="px-8 py-4 rounded-3xl bg-white/95 shadow-2xl border-2 border-pink-300"
                initial={{ scale: 0.5, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.5, y: -10 }}
              >
                <p className="text-pink-600 font-black text-xl">🔀 Shuffling!</p>
                <p className="text-pink-400 text-xs mt-1">No moves available</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
