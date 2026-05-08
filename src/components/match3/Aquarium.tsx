'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useGameStore } from '@/game/match3/store';
import { AQUARIUM_ITEMS, AQUARIUM_THEMES, AquariumItemDef, OwnedAquariumItem } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Coins, ShoppingBag, Timer, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import WobbleMascot from './WobbleMascot';

// ─── Swimming Fish Component ───────────────────────────────────────
function SwimmingCreature({ item, definition }: { item: OwnedAquariumItem; definition: AquariumItemDef }) {
  const [pos, setPos] = useState({ x: item.x, y: item.y });
  const [facingRight, setFacingRight] = useState(item.facingRight);
  const [targetX, setTargetX] = useState(item.x + (Math.random() - 0.5) * 40);
  const [targetY, setTargetY] = useState(item.y + (Math.random() - 0.5) * 20);

  useEffect(() => {
    const interval = setInterval(() => {
      setTargetX(10 + Math.random() * 80);
      setTargetY(25 + Math.random() * 55);
    }, 3000 + Math.random() * 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const frame = setInterval(() => {
      setPos(prev => {
        const dx = targetX - prev.x;
        const dy = targetY - prev.y;
        const speed = item.speed * 0.3;
        const newX = prev.x + dx * speed * 0.05;
        const newY = prev.y + dy * speed * 0.05;
        if (dx > 0.5) setFacingRight(true);
        else if (dx < -0.5) setFacingRight(false);
        return { x: newX, y: newY };
      });
    }, 50);
    return () => clearInterval(frame);
  }, [targetX, targetY, item.speed]);

  const isFish = definition.type === 'fish' || definition.type === 'companion';
  const isStatic = definition.type === 'decoration' || definition.type === 'treasure' || definition.type === 'candy';
  const fontSize = definition.size === 'large' ? 32 : definition.size === 'medium' ? 24 : 18;

  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={{
        left: `${isStatic ? item.x : pos.x}%`,
        top: `${isStatic ? item.y : pos.y}%`,
        transform: `${!facingRight ? 'scaleX(-1)' : ''}`,
        fontSize,
        filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))',
        zIndex: isFish ? 10 : 5,
      }}
      animate={isFish ? { y: [0, -3, 0] } : {}}
      transition={isFish ? { duration: 2 + Math.random(), repeat: Infinity, ease: 'easeInOut' } : {}}
    >
      {definition.emoji}
    </motion.div>
  );
}

// ─── Bubble Background ─────────────────────────────────────────────
function Bubbles() {
  const [bubbles, setBubbles] = useState(Array.from({ length: 15 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: 100 + Math.random() * 20,
    size: 4 + Math.random() * 12, speed: 0.3 + Math.random() * 0.8, opacity: 0.2 + Math.random() * 0.4,
  })));

  useEffect(() => {
    const interval = setInterval(() => {
      setBubbles(prev => prev.map(b => {
        let newY = b.y - b.speed;
        if (newY < -5) newY = 105;
        return { ...b, y: newY };
      }));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {bubbles.map(b => (
        <div
          key={b.id}
          className="absolute rounded-full"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.size,
            height: b.size,
            background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3), rgba(100,200,255,0.1))',
            border: '1px solid rgba(255,255,255,0.15)',
            opacity: b.opacity,
          }}
        />
      ))}
    </div>
  );
}

// ─── Aquarium Item Shop Card ───────────────────────────────────────
function AquariumShopCard({ item, coins, onBuy }: { item: AquariumItemDef; coins: number; onBuy: () => void }) {
  const canAfford = coins >= item.cost;
  const rarityColors = { common: '#4fc3f7', rare: '#ab47bc', epic: '#ff9100', legendary: '#ffd600' };
  const rarityBorder = rarityColors[item.rarity];

  return (
    <motion.div
      className="rounded-2xl p-3 text-center relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(10,10,30,0.9), rgba(20,20,50,0.9))',
        border: `2px solid ${canAfford ? `${rarityBorder}55` : 'rgba(80,80,80,0.3)'}`,
        boxShadow: canAfford ? `0 4px 15px ${rarityBorder}22` : 'none',
      }}
      whileHover={canAfford ? { scale: 1.03, y: -2 } : {}}
      whileTap={canAfford ? { scale: 0.97 } : {}}
    >
      {item.rarity === 'legendary' && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `linear-gradient(90deg, transparent, ${rarityBorder}11, transparent)` }}
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
      <div className="text-3xl mb-1">{item.emoji}</div>
      <div className="text-xs font-black mb-0.5" style={{ color: rarityBorder }}>{item.name}</div>
      <div className="text-[9px] opacity-40 mb-1">{item.description}</div>
      <div className="flex items-center justify-center gap-1 text-[8px] mb-2" style={{ color: rarityBorder }}>
        <span className="uppercase font-black tracking-wider">{item.rarity}</span>
        <span className="opacity-50">·</span>
        <span className="opacity-60">+{item.coinIncome}/min</span>
      </div>
      <motion.button
        onClick={onBuy}
        disabled={!canAfford}
        className="w-full py-1.5 rounded-xl text-[10px] font-black flex items-center justify-center gap-1"
        style={{
          background: canAfford ? `linear-gradient(135deg, ${rarityBorder}cc, ${rarityBorder}88)` : 'rgba(80,80,80,0.3)',
          color: canAfford ? 'white' : 'rgba(150,150,150,0.5)',
          boxShadow: canAfford ? `0 2px 10px ${rarityBorder}33` : 'none',
        }}
      >
        <Coins className="w-3 h-3" />{item.cost}
      </motion.button>
    </motion.div>
  );
}

// ─── Main Aquarium Component ───────────────────────────────────────
export default function Aquarium() {
  const coins = useGameStore(s => s.coins);
  const aquariumItems = useGameStore(s => s.aquariumItems);
  const aquariumTheme = useGameStore(s => s.aquariumTheme);
  const collectAquariumIncome = useGameStore(s => s.collectAquariumIncome);
  const buyAquariumItem = useGameStore(s => s.buyAquariumItem);
  const setAquariumTheme = useGameStore(s => s.setAquariumTheme);
  const getAquariumIncomePerMinute = useGameStore(s => s.getAquariumIncomePerMinute);
  const goToMenu = useGameStore(s => s.goToMenu);
  const goToShop = useGameStore(s => s.goToShop);

  const [showShop, setShowShop] = useState(false);
  const [collectedAmount, setCollectedAmount] = useState(0);
  const [filterType, setFilterType] = useState<string>('all');
  const [showCollectAnimation, setShowCollectAnimation] = useState(false);

  const theme = AQUARIUM_THEMES.find(t => t.id === aquariumTheme) || AQUARIUM_THEMES[0];
  const incomePerMin = getAquariumIncomePerMinute();

  const handleCollect = useCallback(() => {
    const earned = collectAquariumIncome();
    if (earned > 0) {
      setCollectedAmount(earned);
      setShowCollectAnimation(true);
      setTimeout(() => setShowCollectAnimation(false), 2000);
    }
  }, [collectAquariumIncome]);

  const filteredItems = filterType === 'all'
    ? AQUARIUM_ITEMS
    : AQUARIUM_ITEMS.filter(i => i.type === filterType);

  const filterOptions = [
    { id: 'all', label: 'All', emoji: '🌊' },
    { id: 'fish', label: 'Fish', emoji: '🐟' },
    { id: 'skull', label: 'Skulls', emoji: '💀' },
    { id: 'candy', label: 'Candy', emoji: '🍬' },
    { id: 'plant', label: 'Plants', emoji: '🌿' },
    { id: 'treasure', label: 'Treasure', emoji: '💎' },
    { id: 'companion', label: 'Buddies', emoji: '🦀' },
  ];

  return (
    <div className="w-full min-h-screen flex flex-col relative" style={{ backgroundImage: 'url(/images/backgrounds/aquarium.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#050510' }}>
      {/* Dark overlay for readability */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,5,16,0.75) 0%, rgba(5,5,16,0.5) 50%, rgba(5,5,16,0.75) 100%)' }} />
      {/* Header */}
      <div className="flex-shrink-0 p-3 flex items-center justify-between relative z-20" style={{ background: 'linear-gradient(180deg, rgba(5,5,16,0.95), rgba(5,5,16,0.7))' }}>
        <button onClick={goToMenu} className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)', color: '#00e5ff' }}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">🫧 Aquarium</h1>
          <div className="text-[9px] text-cyan-300/50 font-bold">+{incomePerMin.toFixed(1)} coins/min</div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: 'rgba(255,214,0,0.1)', border: '1px solid rgba(255,214,0,0.2)' }}>
          <img src="/images/ui/coin.png" alt="Coins" className="w-3.5 h-3.5 object-contain" />
          <span className="text-sm font-black text-yellow-400">{coins.toLocaleString()}</span>
        </div>
      </div>

      {/* Aquarium Tank */}
      <div className="relative mx-2 sm:mx-4 rounded-3xl overflow-hidden" style={{ height: '40vh', minHeight: 250, background: theme.bg, border: '3px solid rgba(0,229,255,0.2)', boxShadow: '0 8px 40px rgba(0,0,0,0.4), inset 0 0 30px rgba(0,0,0,0.3)' }}>
        <Bubbles />

        {/* Sand bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-16" style={{ background: 'linear-gradient(0deg, rgba(194,154,108,0.3), rgba(194,154,108,0.05))', borderRadius: '0 0 24px 24px' }}>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="absolute rounded-full" style={{ left: `${10 + i * 12}%`, bottom: `${2 + Math.random() * 8}%`, width: 3 + Math.random() * 6, height: 3 + Math.random() * 4, background: 'rgba(194,154,108,0.4)' }} />
          ))}
        </div>

        {/* Creatures */}
        {aquariumItems.map(item => {
          const def = AQUARIUM_ITEMS.find(i => i.id === item.itemId);
          if (!def) return null;
          return <SwimmingCreature key={item.uid} item={item} definition={def} />;
        })}

        {/* Collect button overlay */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
          <AnimatePresence>
            {showCollectAnimation && (
              <motion.div className="absolute -top-12 left-1/2 -translate-x-1/2 font-black text-yellow-400 whitespace-nowrap" initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -30 }} exit={{ opacity: 0 }}>
                +{collectedAmount} 💰
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            onClick={handleCollect}
            className="px-5 py-2 rounded-full font-bold text-xs text-white flex items-center gap-2 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #ffd600, #ff9100)', boxShadow: '0 4px 20px rgba(255,214,0,0.3)' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Timer className="w-3.5 h-3.5" />Collect Income
          </motion.button>
        </div>

        {/* Wobble mascot */}
        <div className="absolute top-2 right-2 z-20">
          <WobbleMascot mood="silly" size="sm" showMessage={false} />
        </div>

        {/* Empty state */}
        {aquariumItems.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="text-4xl mb-2">🐠</div>
              <p className="text-sm text-cyan-300/50 font-bold">Your aquarium is empty!</p>
              <p className="text-xs text-cyan-300/30">Buy some fish below 🐟</p>
            </div>
          </div>
        )}
      </div>

      {/* Theme selector */}
      <div className="flex gap-2 px-3 py-2 overflow-x-auto custom-scrollbar">
        {AQUARIUM_THEMES.map(t => (
          <motion.button
            key={t.id}
            onClick={() => t.id === aquariumTheme ? null : setAquariumTheme(t.id)}
            className="flex-shrink-0 px-3 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1"
            style={{
              background: aquariumTheme === t.id ? 'rgba(0,229,255,0.15)' : 'rgba(0,229,255,0.05)',
              border: `1px solid ${aquariumTheme === t.id ? 'rgba(0,229,255,0.4)' : 'rgba(0,229,255,0.1)'}`,
              color: aquariumTheme === t.id ? '#00e5ff' : 'rgba(0,229,255,0.4)',
            }}
            whileTap={{ scale: 0.95 }}
          >
            {t.emoji} {t.name} {t.cost > 0 && <span className="opacity-50">({t.cost}💰)</span>}
          </motion.button>
        ))}
      </div>

      {/* Shop / Buy section */}
      <div className="flex-1 px-2 sm:px-4 pb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-black text-cyan-300/70 flex items-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5" /> Buy Creatures & Decor
          </h2>
          <motion.button
            onClick={() => goToShop()}
            className="px-3 py-1 rounded-lg text-[9px] font-black"
            style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)', color: '#00e5ff' }}
            whileTap={{ scale: 0.95 }}
          >
            🛒 Full Shop
          </motion.button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
          {filterOptions.map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className="flex-shrink-0 px-2 py-1 rounded-lg text-[9px] font-black flex items-center gap-1"
              style={{
                background: filterType === f.id ? 'rgba(0,229,255,0.12)' : 'rgba(0,229,255,0.03)',
                border: `1px solid ${filterType === f.id ? 'rgba(0,229,255,0.3)' : 'rgba(0,229,255,0.08)'}`,
                color: filterType === f.id ? '#00e5ff' : 'rgba(0,229,255,0.3)',
              }}
            >
              {f.emoji} {f.label}
            </button>
          ))}
        </div>

        {/* Items grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[35vh] overflow-y-auto custom-scrollbar pr-1">
          {filteredItems.map(item => (
            <AquariumShopCard key={item.id} item={item} coins={coins} onBuy={() => buyAquariumItem(item.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
