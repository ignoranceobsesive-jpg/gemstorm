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

const MOOD_IMAGES: Record<MascotMood, string> = {
  happy: '/images/characters/mascot_happy.png',
  excited: '/images/characters/mascot_excited.png',
  worried: '/images/characters/mascot_sad.png',
  sad: '/images/characters/mascot_sad.png',
  celebrating: '/images/characters/mascot_excited.png',
  thinking: '/images/characters/mascot_wink.png',
  silly: '/images/characters/mascot_wink.png',
};

const MOOD_IDLE_IMAGES: Record<MascotMood, string[]> = {
  happy: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
  excited: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
  worried: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
  sad: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
  celebrating: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
  thinking: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
  silly: ['/images/characters/mascot_idle_0.png', '/images/characters/mascot_idle_1.png', '/images/characters/mascot_idle_2.png', '/images/characters/mascot_idle_3.png'],
};

const MOOD_COLORS: Record<MascotMood, { glow: string }> = {
  happy: { glow: '#b388ff' },
  excited: { glow: '#ffab40' },
  worried: { glow: '#ffd54f' },
  sad: { glow: '#64b5f6' },
  celebrating: { glow: '#ea80fc' },
  thinking: { glow: '#4dd0e1' },
  silly: { glow: '#81c784' },
};

const MOOD_EMOJI: Record<MascotMood, string> = {
  happy: '😊', excited: '🤩', worried: '😰', sad: '😢',
  celebrating: '🎉', thinking: '🤔', silly: '🤪',
};

export default function WobbleMascot({ mood = 'happy', message, size = 'md', showMessage = true, onMessageDismiss }: WobbleMascotProps) {
  const colors = MOOD_COLORS[mood];
  const sizeMap = { sm: 48, md: 72, lg: 96 };
  const s = sizeMap[size];
  const [idleFrame, setIdleFrame] = useState(0);

  useEffect(() => {
    if (message && showMessage && onMessageDismiss) {
      const timer = setTimeout(onMessageDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, showMessage, onMessageDismiss]);

  // Animate idle frames
  useEffect(() => {
    const interval = setInterval(() => {
      setIdleFrame(prev => (prev + 1) % 4);
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const isExcited = mood === 'excited' || mood === 'celebrating';
  const isSad = mood === 'sad' || mood === 'worried';

  // Pick the appropriate mascot image
  const mascotImg = isExcited || isSad ? MOOD_IMAGES[mood] : MOOD_IDLE_IMAGES[mood][idleFrame];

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

      {/* Wobble Body - now using mascot images */}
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

        {/* Mascot image */}
        <div
          className="rounded-full relative overflow-hidden shadow-xl"
          style={{
            width: s,
            height: s,
            boxShadow: `0 8px 25px ${colors.glow}44, 0 0 40px ${colors.glow}22`,
            border: `3px solid ${colors.glow}55`,
          }}
        >
          <img
            src={mascotImg}
            alt={`Mascot ${mood}`}
            className="w-full h-full object-contain"
            draggable={false}
          />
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
