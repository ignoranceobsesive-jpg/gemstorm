'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, BOARD_SIZE, SpecialType } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';

const BASE_CELL_SIZE = 48;
const GAP = 4;
const BASE_GRID_SIZE = BASE_CELL_SIZE * BOARD_SIZE + GAP * (BOARD_SIZE - 1);

// ─── Candy Shape SVGs ─────────────────────────────────────────────
function CandyShape({ type, cellSize }: { type: number; cellSize: number }) {
  const size = cellSize * 0.55;
  const center = cellSize / 2;

  switch (type) {
    case 0: // Lollipop - circle
      return (
        <circle cx={center} cy={center} r={size * 0.42} fill="white" opacity="0.9" />
      );
    case 1: // Gummy - diamond
      return (
        <rect
          x={center - size * 0.3}
          y={center - size * 0.3}
          width={size * 0.6}
          height={size * 0.6}
          fill="white"
          opacity="0.9"
          rx={4}
          transform={`rotate(45, ${center}, ${center})`}
        />
      );
    case 2: // Chocolate - rounded square
      return (
        <rect
          x={center - size * 0.32}
          y={center - size * 0.32}
          width={size * 0.64}
          height={size * 0.64}
          fill="white"
          opacity="0.85"
          rx={6}
        />
      );
    case 3: // Cupcake - triangle
      return (
        <polygon
          points={`${center},${center - size * 0.38} ${center - size * 0.35},${center + size * 0.3} ${center + size * 0.35},${center + size * 0.3}`}
          fill="white"
          opacity="0.9"
        />
      );
    case 4: // Candy - hexagon
      return (
        <polygon
          points={`${center},${center - size * 0.38} ${center + size * 0.33},${center - size * 0.19} ${center + size * 0.33},${center + size * 0.19} ${center},${center + size * 0.38} ${center - size * 0.33},${center + size * 0.19} ${center - size * 0.33},${center - size * 0.19}`}
          fill="white"
          opacity="0.9"
        />
      );
    case 5: // Donut - star
      return (
        <g>
          <circle cx={center} cy={center} r={size * 0.35} fill="white" opacity="0.85" />
          <circle cx={center} cy={center} r={size * 0.15} fill="currentColor" opacity="0.3" />
        </g>
      );
    default:
      return null;
  }
}

// ─── Gem Component ────────────────────────────────────────────────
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

  return (
    <motion.button
      layout
      onClick={onClick}
      className="relative w-full h-full rounded-2xl cursor-pointer focus:outline-none"
      initial={isDropping ? { y: -dropDistance * (cellSize + GAP), opacity: 0.5 } : false}
      animate={{
        scale: isMatched ? 0 : isSelected ? 1.15 : 1,
        opacity: isMatched ? 0 : 1,
        y: 0,
        rotate: isMatched ? 180 : 0,
      }}
      exit={{ scale: 0, opacity: 0, rotate: 180 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
        layout: { duration: 0.2 },
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      style={{
        background: `linear-gradient(135deg, ${candy.color}f0, ${candy.glow}dd)`,
        boxShadow: isSelected
          ? `0 0 16px ${candy.color}99, 0 0 32px ${candy.color}55, 0 4px 12px rgba(0,0,0,0.15)`
          : isHint
            ? `0 0 10px ${candy.color}77, 0 0 20px ${candy.color}44`
            : `0 3px 8px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)`,
        border: isSelected
          ? `3px solid white`
          : isHint
            ? `3px solid ${candy.color}aa`
            : `2px solid rgba(255,255,255,0.5)`,
      }}
    >
      {/* Inner candy shape */}
      <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 ${cellSize} ${cellSize}`}>
        <CandyShape type={type} cellSize={cellSize} />
      </svg>

      {/* Glossy shine */}
      <div
        className="absolute inset-x-1 top-1 h-[40%] rounded-t-xl opacity-50"
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0))`,
        }}
      />

      {/* Special indicator */}
      {special !== 'none' && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <SpecialIcon special={special} color={candy.color} />
        </div>
      )}

      {/* Selected pulse ring */}
      {isSelected && (
        <motion.div
          className="absolute -inset-1 rounded-2xl"
          style={{ border: `3px solid ${candy.color}`, boxShadow: `0 0 15px ${candy.color}88` }}
          animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.05, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}

      {/* Hint pulse */}
      {isHint && !isSelected && (
        <motion.div
          className="absolute -inset-1 rounded-2xl"
          style={{ border: `2px solid ${candy.color}88` }}
          animate={{ opacity: [0, 0.7, 0], scale: [1, 1.04, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}

// ─── Special Candy Icon ───────────────────────────────────────────
function SpecialIcon({ special, color }: { special: SpecialType; color: string }) {
  switch (special) {
    case 'bomb':
      return (
        <motion.div
          className="w-6 h-6 rounded-full flex items-center justify-center bg-white shadow-lg"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        >
          <span className="text-xs">💣</span>
        </motion.div>
      );
    case 'lightning':
      return (
        <motion.div
          className="text-lg"
          animate={{ rotate: [0, -15, 15, 0] }}
          transition={{ duration: 0.4, repeat: Infinity }}
        >
          ⚡
        </motion.div>
      );
    case 'rainbow':
      return (
        <motion.div
          className="w-7 h-7 rounded-full shadow-lg"
          style={{
            background: 'conic-gradient(#ff6b9d, #ffd43b, #51cf66, #339af0, #cc5de8, #ff6b9d)',
            boxShadow: '0 0 15px rgba(255,255,255,0.6)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      );
    case 'cross':
      return (
        <motion.div
          className="text-lg font-black text-white drop-shadow-lg"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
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
      animate={{ opacity: 0, y: -70, scale: 1.3 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
      style={{
        left: popup.x * (cellSize + GAP) + cellSize / 2,
        top: popup.y * (cellSize + GAP) + cellSize / 2,
      }}
    >
      <div className={`font-black text-lg sm:text-xl whitespace-nowrap ${
        popup.combo >= 3 ? 'text-amber-500' : popup.combo >= 2 ? 'text-orange-500' : 'text-white'
      }`}
        style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 20px rgba(255,200,0,0.3)' }}>
        +{popup.value}
      </div>
      {popup.combo >= 2 && (
        <div className="text-xs font-black text-amber-400"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>
          🍬 x{popup.combo} COMBO!
        </div>
      )}
    </motion.div>
  );
}

// ─── Particle Effect ──────────────────────────────────────────────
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
      setCellSize(Math.max(28, Math.min(newCellSize, BASE_CELL_SIZE)));
    }
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const gridSize = cellSize * BOARD_SIZE + GAP * (BOARD_SIZE - 1);

  // Clear popups after animation
  useEffect(() => {
    if (scorePopups.length > 0) {
      const timer = setTimeout(clearPopups, 1300);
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
        animate={screenShake ? { x: [0, -3, 3, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{ width: gridSize, height: gridSize }}
      >
        {/* Board background - warm candy cream */}
        <div
          className="absolute inset-0 rounded-3xl overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #fff5f0, #fff0f5, #f0f0ff)',
            border: '3px solid rgba(255,180,200,0.5)',
            boxShadow: '0 8px 32px rgba(255,150,180,0.2), 0 2px 8px rgba(0,0,0,0.06), inset 0 0 60px rgba(255,200,220,0.15)',
          }}
        >
          {/* Grid cells - subtle candy pattern */}
          {Array.from({ length: BOARD_SIZE }, (_, r) =>
            Array.from({ length: BOARD_SIZE }, (_, c) => (
              <div
                key={`bg-${r}-${c}`}
                className="absolute rounded-xl"
                style={{
                  left: c * (cellSize + GAP) + 1,
                  top: r * (cellSize + GAP) + 1,
                  width: cellSize - 2,
                  height: cellSize - 2,
                  background: (r + c) % 2 === 0
                    ? 'rgba(255,200,220,0.15)'
                    : 'rgba(200,200,255,0.12)',
                  border: '1px solid rgba(255,180,200,0.1)',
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

        {/* Combo indicator */}
        <AnimatePresence>
          {combo >= 2 && (
            <motion.div
              className="absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none"
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
            >
              <div className={`px-4 py-2 rounded-full font-black text-sm tracking-wider shadow-lg ${
                combo >= 4 ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-white' :
                combo >= 3 ? 'bg-gradient-to-r from-orange-400 to-pink-400 text-white' :
                'bg-gradient-to-r from-pink-400 to-purple-400 text-white'
              }`}>
                {combo >= 5 ? '🔥 MEGA COMBO' : combo >= 4 ? '⚡ SUPER COMBO' : combo >= 3 ? '✨ GREAT COMBO' : '🍬 SWEET COMBO'} x{combo}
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
                className="px-6 py-3 rounded-2xl bg-white/90 border-2 border-pink-300 shadow-xl backdrop-blur-sm"
                initial={{ scale: 0.5, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.5, y: -10 }}
              >
                <p className="text-pink-500 font-black text-lg tracking-wider">🔀 No Moves — Shuffling!</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
