'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MascotMood } from '@/game/match3/types';

interface WobbleMascotProps {
  mood?: MascotMood;
  message?: string | null;
  size?: 'sm' | 'md' | 'lg';
  showMessage?: boolean;
  onMessageDismiss?: () => void;
}

const MOOD_COLORS: Record<MascotMood, { body: string; eyes: string; cheeks: string; glow: string }> = {
  happy: { body: '#7c4dff', eyes: '#ffffff', cheeks: '#ff9eb5', glow: '#b388ff' },
  excited: { body: '#ff6d00', eyes: '#ffffff', cheeks: '#ff5252', glow: '#ffab40' },
  worried: { body: '#ffc107', eyes: '#ffffff', cheeks: '#ffe082', glow: '#ffd54f' },
  sad: { body: '#42a5f5', eyes: '#ffffff', cheeks: '#90caf9', glow: '#64b5f6' },
  celebrating: { body: '#e040fb', eyes: '#ffffff', cheeks: '#f48fb1', glow: '#ea80fc' },
  thinking: { body: '#26c6da', eyes: '#ffffff', cheeks: '#80deea', glow: '#4dd0e1' },
  silly: { body: '#66bb6a', eyes: '#ffffff', cheeks: '#a5d6a7', glow: '#81c784' },
};

const MOOD_EMOJI: Record<MascotMood, string> = {
  happy: '😊', excited: '🤩', worried: '😰', sad: '😢',
  celebrating: '🎉', thinking: '🤔', silly: '🤪',
};

export default function WobbleMascot({ mood = 'happy', message, size = 'md', showMessage = true, onMessageDismiss }: WobbleMascotProps) {
  const colors = MOOD_COLORS[mood];
  const sizeMap = { sm: 48, md: 72, lg: 96 };
  const s = sizeMap[size];

  useEffect(() => {
    if (message && showMessage && onMessageDismiss) {
      const timer = setTimeout(onMessageDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, showMessage, onMessageDismiss]);

  const isExcited = mood === 'excited' || mood === 'celebrating';
  const isSad = mood === 'sad' || mood === 'worried';

  return (
    <div className="flex flex-col items-center">
      {/* Message Bubble */}
      <AnimatePresence>
        {message && showMessage && (
          <motion.div
            className="mb-2 relative max-w-[200px]"
            initial={{ opacity: 0, scale: 0.5, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <div
              className="rounded-2xl px-3 py-2 shadow-lg"
              style={{
                background: `linear-gradient(135deg, rgba(10,10,30,0.95), rgba(20,20,50,0.95))`,
                border: `2px solid ${colors.glow}66`,
                boxShadow: `0 4px 20px ${colors.glow}33`,
              }}
            >
              <div
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 border-b-2 border-r-2 transform rotate-45"
                style={{ background: 'rgba(10,10,30,0.95)', borderColor: `${colors.glow}66` }}
              />
              <span className="text-xs font-black whitespace-nowrap" style={{ color: colors.glow, textShadow: `0 0 8px ${colors.glow}44` }}>
                {message}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wobble Body */}
      <motion.div
        className="relative"
        animate={{
          y: isExcited ? [0, -8, 0] : isSad ? [0, 2, 0] : [0, -3, 0],
          rotate: mood === 'silly' ? [0, 5, -5, 0] : [0],
          scale: isExcited ? [1, 1.05, 1] : [1],
        }}
        transition={{
          y: { duration: isExcited ? 0.4 : 1.5, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {/* Glow ring */}
        <motion.div
          className="absolute rounded-full"
          style={{
            inset: -6,
            border: `2px solid ${colors.glow}33`,
            boxShadow: `0 0 20px ${colors.glow}22`,
          }}
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ rotate: { duration: 6, repeat: Infinity, ease: 'linear' }, scale: { duration: 2, repeat: Infinity } }}
        />

        {/* Body */}
        <div
          className="rounded-full relative overflow-hidden shadow-xl"
          style={{
            width: s,
            height: s,
            background: `radial-gradient(circle at 35% 35%, ${colors.glow}, ${colors.body})`,
            boxShadow: `0 8px 25px ${colors.body}44, 0 0 40px ${colors.glow}22`,
            border: `3px solid ${colors.glow}55`,
          }}
        >
          {/* Highlight */}
          <div
            className="absolute rounded-full"
            style={{
              top: '8%',
              left: '15%',
              width: '35%',
              height: '25%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.05))',
              borderRadius: '50%',
            }}
          />

          {/* Face */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {/* Eyes */}
            <div className="flex gap-2 mb-1">
              <motion.div
                className="rounded-full"
                style={{
                  width: s * 0.16,
                  height: s * 0.18,
                  background: colors.eyes,
                  boxShadow: `0 0 8px rgba(255,255,255,0.3)`,
                }}
                animate={isSad ? { scaleY: [1, 0.5, 1] } : mood === 'thinking' ? { y: [0, -2, 0] } : { scaleY: [1, 1, 0.1, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}
              >
                <div
                  className="absolute rounded-full"
                  style={{
                    width: '50%',
                    height: '55%',
                    top: '25%',
                    left: '25%',
                    background: '#1a1a2e',
                  }}
                />
                <div
                  className="absolute rounded-full"
                  style={{
                    width: '25%',
                    height: '25%',
                    top: '20%',
                    right: '20%',
                    background: 'rgba(255,255,255,0.8)',
                  }}
                />
              </motion.div>
              <motion.div
                className="rounded-full"
                style={{
                  width: s * 0.16,
                  height: s * 0.18,
                  background: colors.eyes,
                  boxShadow: `0 0 8px rgba(255,255,255,0.3)`,
                }}
                animate={isSad ? { scaleY: [1, 0.5, 1] } : mood === 'thinking' ? { y: [0, -2, 0] } : { scaleY: [1, 1, 0.1, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}
              >
                <div
                  className="absolute rounded-full"
                  style={{ width: '50%', height: '55%', top: '25%', left: '25%', background: '#1a1a2e' }}
                />
                <div
                  className="absolute rounded-full"
                  style={{ width: '25%', height: '25%', top: '20%', right: '20%', background: 'rgba(255,255,255,0.8)' }}
                />
              </motion.div>
            </div>

            {/* Cheeks */}
            <div className="absolute flex justify-between" style={{ top: '55%', left: '10%', right: '10%' }}>
              <div className="rounded-full opacity-40" style={{ width: s * 0.12, height: s * 0.08, background: colors.cheeks }} />
              <div className="rounded-full opacity-40" style={{ width: s * 0.12, height: s * 0.08, background: colors.cheeks }} />
            </div>

            {/* Mouth */}
            <motion.div
              className="mt-0.5"
              animate={isExcited ? { scaleY: [1, 1.3, 1] } : isSad ? { borderRadius: ['50% 50% 0 0', '50% 50% 0 0'] } : {}}
              transition={{ duration: 0.5, repeat: isExcited ? Infinity : 0 }}
            >
              {isExcited ? (
                <div className="rounded-full" style={{ width: s * 0.2, height: s * 0.15, background: '#1a1a2e', borderRadius: '0 0 50% 50%' }} />
              ) : isSad ? (
                <div style={{ width: s * 0.15, height: s * 0.06, borderBottom: `2px solid #1a1a2e`, borderRadius: '50% 50% 0 0' }} />
              ) : mood === 'silly' ? (
                <div style={{ width: s * 0.18, height: s * 0.04, background: '#1a1a2e', borderRadius: '0 0 50% 50%' }} />
              ) : (
                <div style={{ width: s * 0.12, height: s * 0.06, borderBottom: `2px solid #1a1a2e`, borderRadius: '0 0 50% 50%' }} />
              )}
            </motion.div>
          </div>
        </div>

        {/* Sparkle effects for celebrating */}
        {isExcited && (
          <>
            {Array.from({ length: 4 }, (_, i) => (
              <motion.div
                key={i}
                className="absolute text-sm pointer-events-none"
                style={{ top: -10 + (i % 2) * 10, left: -10 + i * 10 }}
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5], rotate: [0, 180, 360] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.25 }}
              >
                ✨
              </motion.div>
            ))}
          </>
        )}
      </motion.div>
    </div>
  );
}
