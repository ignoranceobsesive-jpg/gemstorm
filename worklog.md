---
Task ID: 1
Agent: Main Agent
Task: Implement massive GemStorm game upgrade with coins, aquarium, shop, mascot, revive, and monetization

Work Log:
- Explored entire existing codebase: types.ts, store.ts, all components, sound system
- Designed comprehensive architecture for all new systems
- Updated types.ts with 30+ new types: coins, aquarium items, shop items, revive options, mascot messages, coin packs
- Added 35+ aquarium items across 7 categories (fish, skulls, candy, plants, treasure, companions)
- Added 10 shop items with power-ups, special abilities, ad rewards, starter packs
- Added 4 coin packs for monetization with bonus coins
- Added 7 mood states for Wobble mascot with contextual reactions
- Updated store.ts with all new state (coins, aquarium, mascot, revive, ads) and 15+ new actions
- Coin rewards from levels: score/100 + stars*20 + boss bonus
- Aquarium income system: each item generates coins per minute, collect button
- Built WobbleMascot.tsx: animated blob creature with eyes, cheeks, mouth, mood-based animations
- Built Aquarium.tsx: swimming fish, bubbles, theme selection, item shop grid, income collection
- Built Shop.tsx: power-up tab, aquarium tab, coin packs tab, ad simulation overlay
- Built GameFinishedScreen.tsx: grand celebration with confetti, stats, aquarium/shop buttons
- Updated GameOverScreen.tsx: 3 revive options (watch ad, coins, free last chance), max 2 revives
- Updated LevelCompleteScreen.tsx: coin reward animation, aquarium/shop quick nav
- Updated TitleScreen.tsx: coin display, aquarium/shop navigation buttons
- Updated LevelSelect.tsx: coin display, aquarium/shop quick buttons in header
- Updated ScorePanel.tsx: coin display, aquarium/shop nav buttons
- Updated GameBoard.tsx: WobbleMascot in CharacterBubble instead of text-only
- Updated page.tsx: new phases for aquarium, shop, gameFinished
- Lint passes, dev server running without errors

Stage Summary:
- All 6 major features implemented: coins, aquarium, shop, Wobble mascot, revive system, monetization
- Game no longer shows blank page after finishing all 100 levels - shows GameFinishedScreen
- Revive system with 3 options (watch ad = 5 moves, coins = 8 moves, free = 3 moves)
- Aquarium with 35+ items, swimming animations, bubble effects, 5 themes, passive income
- Shop with power-ups, aquarium items, coin packs, and ad simulation
- Wobble mascot appears in-game with contextual mood-based messages
- Coin system connects all features: earn from gameplay → spend in shop/aquarium → earn passive income
---
Task ID: 1
Agent: main
Task: Fix framer-motion SSR hydration issue causing game to appear then disappear

Work Log:
- Identified root cause: framer-motion's `initial={{ opacity: 0 }}` on many components caused content to flash visible (SSR) then disappear (client hydration sets opacity:0)
- Fixed page.tsx: Added `useSyncExternalStore`-based `useIsClient()` hook that returns false on server, true on client. Before client mount, shows a simple LoadingScreen with no framer-motion
- Fixed TitleScreen.tsx: Removed all `initial={{ opacity: 0 }}` states, replaced with safe animations (scale, bounce, pulse) that don't hide content
- Fixed LevelSelect.tsx: Removed all `initial={{ opacity: 0 }}` states from primary content, kept only AnimatePresence-based exit animations for conditional elements
- Fixed ScorePanel.tsx: Removed `initial={{ opacity: 0, scale: 0.8 }}` and `initial={{ opacity: 0, y: -10 }}` from conditional overlays
- Build succeeds, lint passes, dev server returns HTTP 200 with 21KB of content

Stage Summary:
- Key fix: useSyncExternalStore-based hydration guard in page.tsx prevents SSR/client mismatch
- LoadingScreen (no framer-motion) shown during SSR, game components render fresh client-side
- All components updated to not use opacity:0 as initial state for primary content
- Game should now be visible in the Preview Panel without the flash-then-disappear bug
