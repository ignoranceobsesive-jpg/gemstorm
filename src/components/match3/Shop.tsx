'use client';

import React, { useState, useEffect } from 'react';
import { useGameStore } from '@/game/match3/store';
import { SHOP_ITEMS, COIN_PACKS, AQUARIUM_ITEMS, ShopItemDef, CoinPack } from '@/game/match3/types';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Coins, ShoppingBag, Play, Sparkles, Tv, Star, Zap, Timer } from 'lucide-react';
import WobbleMascot from './WobbleMascot';

// ─── Ad Simulation Overlay ─────────────────────────────────────────
function AdOverlay({ onComplete, onCancel }: { onComplete: () => void; onCancel: () => void }) {
  const [countdown, setCountdown] = useState(5);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (countdown <= 0) { onComplete(); return; }
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
      setProgress(prev => prev + 20);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.9)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="w-full max-w-sm p-6 text-center">
        {/* Fake ad content */}
        <div className="rounded-3xl p-8 mb-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1a0030, #0a001a)', border: '3px solid rgba(170,0,255,0.3)' }}>
          <motion.div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent, rgba(170,0,255,0.05), transparent)' }} animate={{ x: ['-100%', '200%'] }} transition={{ duration: 2, repeat: Infinity }} />
          <div className="text-6xl mb-4">📺</div>
          <h3 className="text-xl font-black text-purple-300 mb-2">Sponsored Ad</h3>
          <p className="text-xs text-purple-200/50 mb-4">This is where an ad would play. Thanks for supporting the game!</p>

          {/* Progress bar */}
          <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: 'rgba(170,0,255,0.1)' }}>
            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, #aa00ff, #e040fb)' }} animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
          </div>
          <div className="text-2xl font-black text-purple-300">{countdown}s</div>
        </div>

        {countdown <= 2 && (
          <motion.button onClick={onCancel} className="text-xs text-gray-500 underline" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            Skip
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Shop Item Card ────────────────────────────────────────────────
function ShopCard({ item, coins, onBuy, onWatchAd }: { item: ShopItemDef; coins: number; onBuy: () => void; onWatchAd: () => void }) {
  const canAfford = item.costType === 'ad' || coins >= item.cost;
  const rarityColors = { common: '#4fc3f7', rare: '#ab47bc', epic: '#ff9100', legendary: '#ffd600' };
  const rarityBorder = rarityColors[item.rarity];

  return (
    <motion.div
      className="rounded-2xl p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(10,10,30,0.9), rgba(20,20,50,0.9))',
        border: `2px solid ${canAfford ? `${rarityBorder}44` : 'rgba(80,80,80,0.3)'}`,
        boxShadow: canAfford ? `0 4px 15px ${rarityBorder}15` : 'none',
      }}
      whileHover={canAfford ? { scale: 1.02, y: -2 } : {}}
      whileTap={canAfford ? { scale: 0.97 } : {}}
    >
      {item.rarity === 'legendary' && (
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(90deg, transparent, ${rarityBorder}08, transparent)` }} animate={{ x: ['-100%', '200%'] }} transition={{ duration: 3, repeat: Infinity }} />
      )}
      <div className="flex items-center gap-3">
        <div className="text-3xl">{item.emoji}</div>
        <div className="flex-1">
          <div className="text-sm font-black" style={{ color: rarityBorder }}>{item.name}</div>
          <div className="text-[10px] opacity-40">{item.description}</div>
          <div className="text-[8px] font-black mt-1 uppercase tracking-wider" style={{ color: `${rarityBorder}88` }}>{item.rarity}</div>
        </div>
        <motion.button
          onClick={item.costType === 'ad' ? onWatchAd : onBuy}
          disabled={!canAfford && item.costType !== 'ad'}
          className="px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap"
          style={{
            background: item.costType === 'ad'
              ? 'linear-gradient(135deg, #e040fb, #aa00ff)'
              : canAfford
                ? `linear-gradient(135deg, ${rarityBorder}cc, ${rarityBorder}88)`
                : 'rgba(80,80,80,0.3)',
            color: canAfford || item.costType === 'ad' ? 'white' : 'rgba(150,150,150,0.5)',
            boxShadow: canAfford || item.costType === 'ad' ? `0 2px 10px ${item.costType === 'ad' ? '#aa00ff' : rarityBorder}33` : 'none',
          }}
          whileTap={{ scale: 0.95 }}
        >
          {item.costType === 'ad' ? (
            <><Tv className="w-3 h-3" />Watch</>
          ) : (
            <><Coins className="w-3 h-3" />{item.cost}</>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── Coin Pack Card ────────────────────────────────────────────────
function CoinPackCard({ pack, onBuy }: { pack: CoinPack; onBuy: () => void }) {
  return (
    <motion.div
      className="rounded-2xl p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(40,30,0,0.9), rgba(30,20,0,0.9))',
        border: `2px solid ${pack.bestValue ? '#ffd600' : pack.popular ? '#ff9100' : 'rgba(255,214,0,0.3)'}`,
        boxShadow: pack.bestValue ? '0 4px 20px rgba(255,214,0,0.2)' : pack.popular ? '0 4px 15px rgba(255,145,0,0.15)' : 'none',
      }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.97 }}
    >
      {pack.bestValue && (
        <div className="absolute top-0 right-0 px-2 py-0.5 rounded-bl-lg text-[8px] font-black" style={{ background: '#ffd600', color: '#1a1a2e' }}>BEST VALUE</div>
      )}
      {pack.popular && !pack.bestValue && (
        <div className="absolute top-0 right-0 px-2 py-0.5 rounded-bl-lg text-[8px] font-black" style={{ background: '#ff9100', color: 'white' }}>POPULAR</div>
      )}
      <div className="flex items-center gap-3">
        <div className="text-4xl">{pack.emoji}</div>
        <div className="flex-1">
          <div className="text-sm font-black text-yellow-400">{pack.name}</div>
          <div className="text-xs text-yellow-200/60">
            {pack.coins.toLocaleString()} coins
            {pack.bonus > 0 && <span className="text-green-400 font-bold"> +{pack.bonus} bonus!</span>}
          </div>
        </div>
        <motion.button
          onClick={onBuy}
          className="px-4 py-2 rounded-xl text-xs font-black text-black"
          style={{ background: 'linear-gradient(135deg, #ffd600, #ff9100)', boxShadow: '0 2px 10px rgba(255,214,0,0.3)' }}
          whileTap={{ scale: 0.95 }}
        >
          ${(pack.price / 100).toFixed(2)}
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── Main Shop Component ───────────────────────────────────────────
export default function Shop() {
  const coins = useGameStore(s => s.coins);
  const buyShopItem = useGameStore(s => s.buyShopItem);
  const watchAdForCoins = useGameStore(s => s.watchAdForCoins);
  const watchAdForPowerUp = useGameStore(s => s.watchAdForPowerUp);
  const addCoins = useGameStore(s => s.addCoins);
  const goToMenu = useGameStore(s => s.goToMenu);
  const goToAquarium = useGameStore(s => s.goToAquarium);

  const [activeTab, setActiveTab] = useState<'powerups' | 'aquarium' | 'coins'>('powerups');
  const [showAd, setShowAd] = useState(false);
  const [adReward, setAdReward] = useState<'coins' | 'powerup'>('coins');
  const [purchaseFlash, setPurchaseFlash] = useState(false);

  const tabs = [
    { id: 'powerups' as const, label: 'Power-Ups', emoji: '⚡' },
    { id: 'aquarium' as const, label: 'Aquarium', emoji: '🐠' },
    { id: 'coins' as const, label: 'Get Coins', emoji: '💰' },
  ];

  const handleWatchAd = (type: 'coins' | 'powerup') => {
    setAdReward(type);
    setShowAd(true);
  };

  const handleAdComplete = () => {
    setShowAd(false);
    if (adReward === 'coins') watchAdForCoins();
    else watchAdForPowerUp();
    setPurchaseFlash(true);
    setTimeout(() => setPurchaseFlash(false), 500);
  };

  const handleCoinPackBuy = (pack: CoinPack) => {
    // Simulated purchase - just give the coins
    addCoins(pack.coins + pack.bonus);
    setPurchaseFlash(true);
    setTimeout(() => setPurchaseFlash(false), 500);
  };

  const powerUpItems = SHOP_ITEMS.filter(i => i.category === 'powerUp' || i.category === 'special' || i.category === 'starter');
  const aquariumShopItems = AQUARIUM_ITEMS.filter(i => i.rarity !== 'common').slice(0, 8); // Show top items

  return (
    <div className="w-full min-h-screen flex flex-col relative" style={{ backgroundImage: 'url(/images/backgrounds/shop.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#050510' }}>
      {/* Dark overlay for readability */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,5,16,0.85) 0%, rgba(5,5,16,0.7) 50%, rgba(5,5,16,0.85) 100%)' }} />
      {/* Ad overlay */}
      <AnimatePresence>
        {showAd && <AdOverlay onComplete={handleAdComplete} onCancel={() => setShowAd(false)} />}
      </AnimatePresence>

      {/* Purchase flash */}
      <AnimatePresence>
        {purchaseFlash && (
          <motion.div className="fixed inset-0 z-50 pointer-events-none" style={{ background: 'rgba(255,214,0,0.05)' }} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex-shrink-0 p-3 flex items-center justify-between" style={{ background: 'linear-gradient(180deg, rgba(5,5,16,0.95), rgba(5,5,16,0.7))' }}>
        <button onClick={goToMenu} className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)', color: '#00e5ff' }}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-black bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent flex items-center gap-1">
            <ShoppingBag className="w-5 h-5 text-yellow-400" />Shop
          </h1>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: 'rgba(255,214,0,0.1)', border: '1px solid rgba(255,214,0,0.2)' }}>
          <img src="/images/ui/coin.png" alt="Coins" className="w-3.5 h-3.5 object-contain" />
          <span className="text-sm font-black text-yellow-400">{coins.toLocaleString()}</span>
        </div>
      </div>

      {/* Wobble mascot */}
      <div className="flex justify-center py-2">
        <WobbleMascot mood="excited" message="Buy shiny things! ✨" size="sm" showMessage={true} />
      </div>

      {/* Tab selector */}
      <div className="flex gap-2 px-3 mb-3">
        {tabs.map(tab => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1"
            style={{
              background: activeTab === tab.id ? 'rgba(255,214,0,0.12)' : 'rgba(255,214,0,0.03)',
              border: `1px solid ${activeTab === tab.id ? 'rgba(255,214,0,0.3)' : 'rgba(255,214,0,0.08)'}`,
              color: activeTab === tab.id ? '#ffd600' : 'rgba(255,214,0,0.4)',
            }}
            whileTap={{ scale: 0.97 }}
          >
            {tab.emoji} {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 px-3 pb-4 overflow-y-auto custom-scrollbar">
        {activeTab === 'powerups' && (
          <div className="flex flex-col gap-2">
            {/* Free ad rewards */}
            <div className="rounded-2xl p-3 mb-1" style={{ background: 'linear-gradient(135deg, rgba(170,0,255,0.08), rgba(224,64,251,0.05))', border: '1px solid rgba(170,0,255,0.2)' }}>
              <div className="text-[10px] font-black text-purple-300/70 mb-2 flex items-center gap-1"><Tv className="w-3 h-3" /> FREE REWARDS - Watch Ads!</div>
              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  onClick={() => handleWatchAd('coins')}
                  className="py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                  style={{ background: 'linear-gradient(135deg, #aa00ff, #e040fb)', boxShadow: '0 2px 10px rgba(170,0,255,0.3)' }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Tv className="w-3 h-3" />Watch = 50💰
                </motion.button>
                <motion.button
                  onClick={() => handleWatchAd('powerup')}
                  className="py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                  style={{ background: 'linear-gradient(135deg, #7c4dff, #b388ff)', boxShadow: '0 2px 10px rgba(124,77,255,0.3)' }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Tv className="w-3 h-3" />Watch = 🔨 Power-Up
                </motion.button>
              </div>
            </div>

            {powerUpItems.map(item => (
              <ShopCard key={item.id} item={item} coins={coins} onBuy={() => buyShopItem(item.id)} onWatchAd={() => {}} />
            ))}
          </div>
        )}

        {activeTab === 'aquarium' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between mb-1">
              <div className="text-[10px] font-black text-cyan-300/50">🫧 Featured Aquarium Items</div>
              <motion.button
                onClick={() => goToAquarium()}
                className="text-[9px] font-black px-2 py-1 rounded-lg"
                style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)', color: '#00e5ff' }}
                whileTap={{ scale: 0.95 }}
              >
                View All →
              </motion.button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {aquariumShopItems.map(item => {
                const canAfford = coins >= item.cost;
                const rarityColors = { common: '#4fc3f7', rare: '#ab47bc', epic: '#ff9100', legendary: '#ffd600' };
                return (
                  <motion.div
                    key={item.id}
                    className="rounded-2xl p-3 text-center"
                    style={{ background: 'linear-gradient(135deg, rgba(10,10,30,0.9), rgba(20,20,50,0.9))', border: `2px solid ${canAfford ? `${rarityColors[item.rarity]}44` : 'rgba(80,80,80,0.3)'}` }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <div className="text-2xl mb-1">{item.emoji}</div>
                    <div className="text-[10px] font-black" style={{ color: rarityColors[item.rarity] }}>{item.name}</div>
                    <div className="text-[8px] opacity-40">+{item.coinIncome}/min</div>
                    <motion.button
                      onClick={() => useGameStore.getState().buyAquariumItem(item.id)}
                      disabled={!canAfford}
                      className="mt-1.5 w-full py-1 rounded-lg text-[9px] font-black flex items-center justify-center gap-1"
                      style={{ background: canAfford ? `${rarityColors[item.rarity]}cc` : 'rgba(80,80,80,0.3)', color: canAfford ? 'white' : 'rgba(150,150,150,0.5)' }}
                    >
                      <Coins className="w-2.5 h-2.5" />{item.cost}
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'coins' && (
          <div className="flex flex-col gap-2">
            <div className="rounded-2xl p-3 mb-1 text-center" style={{ background: 'linear-gradient(135deg, rgba(255,214,0,0.05), rgba(255,145,0,0.05))', border: '1px solid rgba(255,214,0,0.15)' }}>
              <div className="text-[10px] font-black text-yellow-300/60 mb-1">💎 Get More Coins!</div>
              <div className="text-[9px] text-yellow-200/40">Coins are earned from playing levels, collecting aquarium income, or purchasing here.</div>
            </div>
            {COIN_PACKS.map(pack => (
              <CoinPackCard key={pack.id} pack={pack} onBuy={() => handleCoinPackBuy(pack)} />
            ))}

            {/* Free daily coins */}
            <motion.button
              onClick={() => handleWatchAd('coins')}
              className="w-full rounded-2xl p-3 text-center"
              style={{ background: 'linear-gradient(135deg, rgba(170,0,255,0.08), rgba(224,64,251,0.05))', border: '1px solid rgba(170,0,255,0.2)' }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="text-sm font-black text-purple-300 flex items-center justify-center gap-2">
                <Tv className="w-4 h-4" /> Watch Ad = 50 FREE Coins!
              </div>
              <div className="text-[9px] text-purple-300/40 mt-1">No purchase necessary</div>
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
