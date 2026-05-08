'use client';

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/game/match3/store';
import { LEVELS, getChapterForLevel } from '@/game/match3/types';
import { motion } from 'framer-motion';
import { Trophy, Star, Coins, Fish, ShoppingBag, RotateCcw, Sparkles, Crown } from 'lucide-react';
import WobbleMascot from './WobbleMascot';

export default function GameFinishedScreen() {
  const totalStars = useGameStore(s => s.totalStars);
  const levelStars = useGameStore(s => s.levelStars);
  const highScores = useGameStore(s => s.highScores);
  const coins = useGameStore(s => s.coins);
  const totalCoinsEarned = useGameStore(s => s.totalCoinsEarned);
  const goToAquarium = useGameStore(s => s.goToAquarium);
  const goToShop = useGameStore(s => s.goToShop);
  const goToMenu = useGameStore(s => s.goToMenu);

  const totalPossibleStars = LEVELS.length * 3;
  const completedLevels = Object.keys(levelStars).length;
  const totalScore = Object.values(highScores).reduce((a, b) => a + b, 0);
  const threeStarLevels = Object.values(levelStars).filter(s => s === 3).length;

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #050510, #0a0a25, #150020, #0a0a25, #050510)' }}>
      {/* Epic particle effects */}
      {Array.from({ length: 80 }, (_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-5%',
            width: 4 + Math.random() * 6,
            height: 4 + Math.random() * 6,
            backgroundColor: ['#ffd600', '#ff3d7f', '#00e5ff', '#aa00ff', '#00e676', '#ff9100'][i % 6],
            boxShadow: `0 0 8px ${['#ffd600', '#ff3d7f', '#00e5ff', '#aa00ff', '#00e676', '#ff9100'][i % 6]}66`,
          }}
          animate={{
            y: ['0vh', '110vh'],
            x: [(Math.random() - 0.5) * 100, (Math.random() - 0.5) * 200],
            rotate: [0, 720],
            opacity: [1, 0.5, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 3,
            ease: 'easeIn',
          }}
        />
      ))}

      {/* Ambient glow */}
      <div className="absolute top-[10%] left-[10%] w-72 h-72 rounded-full bg-yellow-500/10 blur-3xl" />
      <div className="absolute bottom-[15%] right-[5%] w-80 h-80 rounded-full bg-purple-500/10 blur-3xl" />
      <div className="absolute top-[40%] right-[20%] w-60 h-60 rounded-full bg-cyan-500/8 blur-3xl" />

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.5) 100%)' }} />

      <div className="relative z-10 w-full max-w-md text-center">
        {/* Wobble Mascot */}
        <motion.div className="mb-4" initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.3 }}>
          <WobbleMascot mood="celebrating" message="YOU DID EVERYTHING!! 🏆🎉" size="lg" showMessage={true} />
        </motion.div>

        {/* Crown & Title */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <motion.div className="mb-2" animate={{ rotate: [0, -5, 5, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <Crown className="w-16 h-16 mx-auto text-yellow-400 drop-shadow-[0_0_20px_rgba(255,214,0,0.5)]" />
          </motion.div>

          <h1 className="text-4xl sm:text-5xl font-black mb-2" style={{ filter: 'drop-shadow(0 0 30px rgba(255,214,0,0.5))' }}>
            <span className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              GEMSTORM
            </span>
          </h1>
          <h2 className="text-2xl font-black mb-1 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            OVERLORD!
          </h2>
          <p className="text-sm text-yellow-300/50 font-bold mb-6">You conquered all 100 levels! 🎉</p>
        </motion.div>

        {/* Stats */}
        <motion.div className="grid grid-cols-2 gap-3 mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <div className="rounded-2xl p-3 text-center" style={{ background: 'rgba(255,214,0,0.05)', border: '1px solid rgba(255,214,0,0.15)' }}>
            <Star className="w-5 h-5 mx-auto text-amber-400 fill-amber-400 mb-1" />
            <div className="text-xl font-black text-amber-400">{totalStars}</div>
            <div className="text-[9px] text-amber-300/40 font-bold">/ {totalPossibleStars} Stars</div>
          </div>
          <div className="rounded-2xl p-3 text-center" style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.15)' }}>
            <Trophy className="w-5 h-5 mx-auto text-cyan-400 mb-1" />
            <div className="text-xl font-black text-cyan-400">{totalScore.toLocaleString()}</div>
            <div className="text-[9px] text-cyan-300/40 font-bold">Total Score</div>
          </div>
          <div className="rounded-2xl p-3 text-center" style={{ background: 'rgba(255,214,0,0.05)', border: '1px solid rgba(255,214,0,0.15)' }}>
            <Coins className="w-5 h-5 mx-auto text-yellow-400 mb-1" />
            <div className="text-xl font-black text-yellow-400">{totalCoinsEarned.toLocaleString()}</div>
            <div className="text-[9px] text-yellow-300/40 font-bold">Total Coins Earned</div>
          </div>
          <div className="rounded-2xl p-3 text-center" style={{ background: 'rgba(170,0,255,0.05)', border: '1px solid rgba(170,0,255,0.15)' }}>
            <Sparkles className="w-5 h-5 mx-auto text-purple-400 mb-1" />
            <div className="text-xl font-black text-purple-400">{threeStarLevels}</div>
            <div className="text-[9px] text-purple-300/40 font-bold">Perfect Levels (⭐⭐⭐)</div>
          </div>
        </motion.div>

        {/* Current coins */}
        <motion.div className="mb-6 rounded-2xl p-3" style={{ background: 'linear-gradient(135deg, rgba(255,214,0,0.08), rgba(255,145,0,0.05))', border: '1px solid rgba(255,214,0,0.2)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
          <div className="flex items-center justify-center gap-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            <span className="text-lg font-black text-yellow-400">{coins.toLocaleString()}</span>
            <span className="text-xs text-yellow-300/40">coins available</span>
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div className="flex flex-col gap-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
          <motion.button
            onClick={goToAquarium}
            className="w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #00e5ff, #0097a7)', boxShadow: '0 4px 20px rgba(0,229,255,0.3)' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Fish className="w-4 h-4" />Visit Aquarium 🐠
          </motion.button>

          <motion.button
            onClick={goToShop}
            className="w-full py-3 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #ffd600, #ff9100)', boxShadow: '0 4px 20px rgba(255,214,0,0.2)' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ShoppingBag className="w-4 h-4" />Visit Shop 🛒
          </motion.button>

          <motion.button
            onClick={goToMenu}
            className="w-full py-2.5 rounded-xl font-bold text-xs opacity-40 hover:opacity-60 flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />Replay Levels
          </motion.button>
        </motion.div>

        {/* Encouragement */}
        <motion.p className="text-[10px] text-cyan-300/30 font-bold mt-4" initial={{ opacity: 0 }} animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 3, repeat: Infinity }}>
          ✨ Keep playing to earn more coins for your aquarium! ✨
        </motion.p>
      </div>
    </div>
  );
}
