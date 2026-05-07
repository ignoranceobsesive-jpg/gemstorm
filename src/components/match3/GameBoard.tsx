'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, BOARD_SIZE, SpecialType } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';

const BASE_CELL_SIZE = 56;
const GAP = 4;

// ─── Premium Candy Gem ────────────────────────────────────────────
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
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 22,
        layout: { duration: 0.15 },
      }}
      whileHover={{ scale: 1.08, y: -1 }}
      whileTap={{ scale: 0.88 }}
    >
      {/* Outer glow for selected/hint */}
      {isSelected && (
        <motion.div
          className="absolute -inset-1.5 rounded-2xl"
          style={{
            background: `${candy.color}33`,
            boxShadow: `0 0 20px ${candy.color}66, 0 0 40px ${candy.color}33`,
          }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}
      {isHint && !isSelected && (
        <motion.div
          className="absolute -inset-1 rounded-2xl"
          style={{
            background: `${candy.color}22`,
            boxShadow: `0 0 12px ${candy.color}44`,
          }}
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      {/* Main candy body */}
      <div
        className="absolute inset-0 rounded-2xl overflow-hidden"
        style={{
          background: `linear-gradient(145deg, ${candy.color}, ${candy.glow})`,
          boxShadow: isSelected
            ? `0 0 0 3px white, 0 0 20px ${candy.color}55, 0 6px 20px rgba(0,0,0,0.2)`
            : `0 4px 12px ${candy.color}44, 0 2px 4px rgba(0,0,0,0.1), inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.1)`,
          border: isSelected
            ? '3px solid white'
            : `2px solid rgba(255,255,255,0.5)`,
        }}
      >
        {/* Top glass reflection */}
        <div
          className="absolute inset-x-[8%] top-[6%] h-[38%] rounded-full"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.65), rgba(255,255,255,0.1))',
          }}
        />

        {/* Bottom depth shadow */}
        <div
          className="absolute inset-x-0 bottom-0 h-[25%]"
          style={{
            background: 'linear-gradient(0deg, rgba(0,0,0,0.12), transparent)',
          }}
        />

        {/* Big emoji center */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            fontSize: cellSize * 0.52,
            filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))',
            lineHeight: 1,
          }}
        >
          {candyEmoji}
        </div>

        {/* Sparkle highlight dots */}
        <div
          className="absolute bg-white rounded-full"
          style={{
            width: cellSize * 0.1,
            height: cellSize * 0.1,
            top: cellSize * 0.1,
            left: cellSize * 0.13,
            opacity: 0.8,
            boxShadow: '0 0 4px rgba(255,255,255,0.9)',
          }}
        />
        <div
          className="absolute bg-white rounded-full"
          style={{
            width: cellSize * 0.06,
            height: cellSize * 0.06,
            top: cellSize * 0.2,
            left: cellSize * 0.26,
            opacity: 0.6,
          }}
        />

        {/* Special badge */}
        {special !== 'none' && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <SpecialBadge special={special} cellSize={cellSize} />
          </div>
        )}
      </div>
    </motion.button>
  );
}

// ─── Special Badge ────────────────────────────────────────────────
function SpecialBadge({ special, cellSize }: { special: SpecialType; cellSize: number }) {
  const size = cellSize * 0.35;
  switch (special) {
    case 'bomb':
      return (
        <motion.div
          className="rounded-full bg-white flex items-center justify-center shadow-lg"
          style={{ width: size, height: size, border: '2px solid #f97316' }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <span style={{ fontSize: size * 0.6 }}>💣</span>
        </motion.div>
      );
    case 'lightning':
      return (
        <motion.div
          className="rounded-full bg-white/90 flex items-center justify-center shadow-lg"
          style={{ width: size, height: size, border: '2px solid #eab308' }}
          animate={{ rotate: [0, -12, 12, 0] }}
          transition={{ duration: 0.35, repeat: Infinity }}
        >
          <span style={{ fontSize: size * 0.55 }}>⚡</span>
        </motion.div>
      );
    case 'rainbow':
      return (
        <motion.div
          className="rounded-full shadow-lg"
          style={{
            width: size,
            height: size,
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
          className="rounded-full bg-white/90 flex items-center justify-center shadow-lg font-black text-purple-500"
          style={{ width: size, height: size, border: '2px solid #a855f7', fontSize: size * 0.5 }}
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ duration: 0.4, repeat: Infinity }}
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
      initial={{ opacity: 1, y: 0, scale: 0.3 }}
      animate={{ opacity: 0, y: -90, scale: 1.5 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
      style={{
        left: popup.x * (cellSize + GAP) + cellSize / 2,
        top: popup.y * (cellSize + GAP),
      }}
    >
      <div
        className={`inline-block font-black text-xl whitespace-nowrap px-4 py-1.5 rounded-2xl shadow-xl ${
          popup.combo >= 3 ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white' :
          popup.combo >= 2 ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white' :
          'bg-white text-gray-700 shadow-lg'
        }`}
      >
        +{popup.value}
        {popup.combo >= 2 && <span className="ml-1">×{popup.combo}</span>}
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

  if (board.length === 0) return null;

  return (
    <div ref={containerRef} className="flex items-center justify-center w-full h-full p-2 sm:p-3">
      <motion.div
        className="relative"
        animate={screenShake ? { x: [0, -4, 4, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{ width: gridSize, height: gridSize }}
      >
        {/* Board frame */}
        <div
          className="absolute rounded-3xl"
          style={{
            inset: -6,
            background: 'linear-gradient(145deg, #fce4ec, #f3e5f5, #e8eaf6)',
            border: '4px solid rgba(236,72,153,0.25)',
            boxShadow: '0 8px 40px rgba(236,72,153,0.12), 0 2px 8px rgba(0,0,0,0.04), inset 0 2px 0 rgba(255,255,255,0.6)',
          }}
        >
          {/* Grid cell slots */}
          {Array.from({ length: BOARD_SIZE }, (_, r) =>
            Array.from({ length: BOARD_SIZE }, (_, c) => (
              <div
                key={`bg-${r}-${c}`}
                className="absolute rounded-xl"
                style={{
                  left: c * (cellSize + GAP) + 2,
                  top: r * (cellSize + GAP) + 2,
                  width: cellSize - 4,
                  height: cellSize - 4,
                  background: (r + c) % 2 === 0
                    ? 'rgba(236,72,153,0.07)'
                    : 'rgba(168,85,247,0.05)',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.04)',
                }}
              />
            ))
          )}
        </div>

        {/* Candy grid */}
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
              className="absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none z-20"
              initial={{ opacity: 0, scale: 0.3, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.3 }}
            >
              <div
                className={`px-5 py-2 rounded-full font-black text-sm tracking-wide shadow-xl text-white ${
                  combo >= 4 ? 'bg-gradient-to-r from-amber-400 to-orange-500' :
                  combo >= 3 ? 'bg-gradient-to-r from-orange-400 to-pink-500' :
                  'bg-gradient-to-r from-pink-400 to-purple-500'
                }`}
                style={{ boxShadow: '0 4px 20px rgba(236,72,153,0.35)' }}
              >
                {combo >= 5 ? '🔥 MEGA' : combo >= 4 ? '⚡ SUPER' : combo >= 3 ? '✨ GREAT' : '🍬 SWEET'} ×{combo}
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
