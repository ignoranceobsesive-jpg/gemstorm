'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { GEM_COLORS, BOARD_SIZE, SpecialType } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';

const BASE_CELL_SIZE = 48;
const GAP = 4;
const BASE_GRID_SIZE = BASE_CELL_SIZE * BOARD_SIZE + GAP * (BOARD_SIZE - 1);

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

  const gem = GEM_COLORS[type];

  return (
    <motion.button
      layout
      onClick={onClick}
      className="relative w-full h-full rounded-xl cursor-pointer focus:outline-none"
      initial={isDropping ? { y: -dropDistance * (cellSize + GAP), opacity: 0.5 } : false}
      animate={{
        scale: isMatched ? 0 : isSelected ? 1.1 : 1,
        opacity: isMatched ? 0 : 1,
        y: 0,
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
        layout: { duration: 0.2 },
      }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      style={{
        background: `radial-gradient(circle at 35% 35%, ${gem.color}dd, ${gem.glow}aa, ${gem.glow}66)`,
        boxShadow: isSelected
          ? `0 0 20px ${gem.color}88, 0 0 40px ${gem.color}44, inset 0 0 15px rgba(255,255,255,0.3)`
          : isHint
            ? `0 0 12px ${gem.color}66, 0 0 24px ${gem.color}33`
            : `0 2px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)`,
        border: isSelected
          ? `2px solid ${gem.color}`
          : isHint
            ? `2px solid ${gem.color}88`
            : `1px solid rgba(255,255,255,0.15)`,
      }}
    >
      {/* Inner shine */}
      <div
        className="absolute inset-0.5 sm:inset-1 rounded-lg opacity-40"
        style={{
          background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.6), transparent 60%)`,
        }}
      />

      {/* Special indicator */}
      {special !== 'none' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <SpecialIcon special={special} color={gem.color} />
        </div>
      )}

      {/* Selected pulse ring */}
      {isSelected && (
        <motion.div
          className="absolute -inset-0.5 sm:-inset-1 rounded-xl"
          style={{ border: `2px solid ${gem.color}` }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      {/* Hint pulse */}
      {isHint && !isSelected && (
        <motion.div
          className="absolute -inset-0.5 sm:-inset-1 rounded-xl"
          style={{ border: `2px solid ${gem.color}66` }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}

// ─── Special Gem Icon ─────────────────────────────────────────────
function SpecialIcon({ special, color }: { special: SpecialType; color: string }) {
  switch (special) {
    case 'bomb':
      return (
        <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center"
          style={{ background: `radial-gradient(circle, #fff, ${color})` }}>
          <span className="text-[8px] sm:text-[10px] font-black text-black">💣</span>
        </div>
      );
    case 'lightning':
      return (
        <motion.div
          className="text-sm sm:text-lg"
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          ⚡
        </motion.div>
      );
    case 'rainbow':
      return (
        <motion.div
          className="w-4 h-4 sm:w-6 sm:h-6 rounded-full"
          style={{
            background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
            boxShadow: '0 0 12px rgba(255,255,255,0.5)',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      );
    case 'cross':
      return (
        <div className="text-sm sm:text-lg font-black text-white drop-shadow-lg">✦</div>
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
      animate={{ opacity: 0, y: -60, scale: 1.2 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
      style={{
        left: popup.x * (cellSize + GAP) + cellSize / 2,
        top: popup.y * (cellSize + GAP) + cellSize / 2,
      }}
    >
      <div className={`font-black text-base sm:text-lg whitespace-nowrap ${
        popup.combo >= 3 ? 'text-amber-300' : popup.combo >= 2 ? 'text-orange-300' : 'text-white'
      }`}
        style={{ textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>
        +{popup.value}
      </div>
      {popup.combo >= 2 && (
        <div className="text-[10px] sm:text-xs font-bold text-amber-400"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
          x{popup.combo} COMBO!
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
      const availW = parent.clientWidth - 32; // padding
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
        animate={screenShake ? {
          x: [0, -4, 4, -2, 2, 0],
        } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          width: gridSize,
          height: gridSize,
        }}
      >
        {/* Background grid */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(15,10,40,0.9), rgba(5,5,20,0.95))',
            border: '1px solid rgba(124,58,237,0.15)',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.5), 0 0 30px rgba(124,58,237,0.1)',
          }}
        >
          {/* Grid cells background */}
          {Array.from({ length: BOARD_SIZE }, (_, r) =>
            Array.from({ length: BOARD_SIZE }, (_, c) => (
              <div
                key={`bg-${r}-${c}`}
                className="absolute rounded-lg"
                style={{
                  left: c * (cellSize + GAP),
                  top: r * (cellSize + GAP),
                  width: cellSize,
                  height: cellSize,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.03)',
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
              className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none"
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
            >
              <div className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-full font-black text-xs sm:text-sm tracking-wider ${
                combo >= 4 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                combo >= 3 ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' :
                'bg-purple-500/20 text-purple-300 border border-purple-500/40'
              }`}>
                {combo >= 5 ? '🔥 MEGA COMBO' : combo >= 4 ? '⚡ SUPER COMBO' : combo >= 3 ? '✨ GREAT COMBO' : '💫 COMBO'} x{combo}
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
                className="px-6 py-3 rounded-2xl bg-purple-950/80 border border-purple-500/40 backdrop-blur-md"
                initial={{ scale: 0.5, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.5, y: -10 }}
              >
                <p className="text-purple-200 font-black text-lg tracking-wider">🔀 No Moves — Shuffling!</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
