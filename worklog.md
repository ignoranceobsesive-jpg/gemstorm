---
Task ID: 1-8
Agent: Main
Task: Massive GEMSTORM upgrade - seasonal backgrounds, rain/weather, music, swipe, 100 levels, character, story

Work Log:
- Expanded types.ts to 100 levels across 10 seasonal chapters (Spring, Summer, Rainy, Autumn, Winter, Neon, Candy, Crystal, Mystic, Cosmic)
- Added Chapter type with season-specific colors, story intro/outro, emoji
- Added WeatherParticle type for rain, snow, leaves, petals, sparks, stars, neon, crystals, magic, cosmic particles
- Added character message system with categories: levelStart, combo, lowMoves, levelComplete, gameOver, shuffle, hint
- Created sound.ts with Web Audio API: 12+ synthesized SFX + procedural background music system with season-specific scales
- Updated store.ts: added swapCells action for swipe, musicEnabled/sfxEnabled toggles, season tracking, character messages
- Rebuilt GameBoard.tsx: swipe/drag mechanics via pointer events, SeasonBackground with animated weather particles (rain, snow, leaves, etc.), vibrant multi-color gradient backgrounds per season, character bubble messages
- Rebuilt LevelSelect.tsx: scrollable vertical map with 10 chapters, floating SVG clouds, star particles, chapter headers with story snippets, alternating zigzag level nodes, scroll hint
- Upgraded TitleScreen.tsx: vibrant cosmic gradient background, animated star field, floating particles (petals/sparks/stars/magic/cosmic), music toggle, 10 season preview cards
- Upgraded LevelCompleteScreen.tsx: Candy Fairy character with speech bubble, confetti, chapter-specific colors, story snippet for next chapter transition, jumping animation
- Upgraded GameOverScreen.tsx: Candy Fairy character with encouragement, chapter-themed colors
- Upgraded ScorePanel.tsx: chapter-themed colors throughout, music/SFX toggle buttons, vibrant gradients
- Updated page.tsx: removed hardcoded pastel background, game screen uses season background from GameBoard
- Updated globals.css: colorful scrollbar, rain/snow/leaf/neon/crystal/cosmic CSS animations, touch-action for swipe grid

Stage Summary:
- 100 levels across 10 unique seasonal chapters with distinct visual themes
- Swipe/drag mechanics for mobile-friendly candy swapping
- Synthesized background music with season-specific scales and chord progressions
- Weather/season particle systems (rain, snow, leaves, petals, neon sparks, crystals, magic, cosmic)
- NEVER blank/single-color backgrounds - all screens use vibrant multi-gradient themes
- Candy Fairy character with contextual messages → Replaced with Storm Dragon (🐉) mascot
- Story narrative between chapters
- Scrollable level map with clouds, stars, and parallax effects

---
Task ID: 9
Agent: Main
Task: Make GEMSTORM less feminine, improve backgrounds and ScorePanel, edgier/more intense visual theme

Work Log:
- Completely overhauled types.ts: changed all chapter colors from pastel/soft to dark/neon (dark backgrounds with bright neon accents), renamed chapters (Thunder Grove, Inferno Beach, Storm Ridge, Ember Woods, Frost Peak, etc.), replaced fairy emoji with ⚡🔥⛈️💎💀, made gem colors more vivid/intense, replaced character messages with edgier action-oriented text ("DOMINATED!", "BRUTAL!", "CRUSH IT!", etc.)
- Completely redesigned ScorePanel.tsx: dark glass-morphism panel with neon accent colors, animated scan line effect, dramatic progress bar with moving light streak + percentage + tick marks + star indicators below, danger-themed moves card with Skull icon when low, combo card with Flame icon and glow effects, score display with pulsing border glow animation, season indicator, neon-styled control buttons
- Completely redesigned GameBoard.tsx backgrounds: ALL seasons now use deep dark gradients (never white/pink), added lightning flash effect for rainy season (random white overlay flashes), added dramatic ambient glow orbs, animated scan line, vignette overlay, heavier rain particles (80 for rainy), character bubble now uses dark glass with neon border instead of white/pink
- Completely redesigned TitleScreen.tsx: deep dark cosmic background, replaced floating candy emojis with ⚡💣🔥💎🚀💀, replaced pink/purple orbs with cyan/purple/amber energy particles, title now uses cyan→purple→amber gradient instead of pink→purple, subtitle changed to "⚡ Match · Chain · Dominate 🔥", Play button uses cyan→purple→red gradient with Zap icon
- Completely redesigned LevelCompleteScreen.tsx: replaced Candy Fairy with Storm Dragon mascot (🐉), dark glass speech bubble with cyan neon border, dark trophy with orange gradient, title changed to "⚡ Level Dominated!", confetti uses neon colors with glow effects, all cards use dark backgrounds with neon borders
- Completely redesigned GameOverScreen.tsx: Storm Dragon mascot with red danger border, "Out of Moves!" title with Skull icon, red danger-themed progress bar, "Rise Again!" retry button with Flame icon
- Completely redesigned LevelSelect.tsx: deep dark cosmic background (#050510), storm clouds instead of white clouds, energy particles instead of gold stars, "⚡ Storm Path" title instead of "Sweet Journey", all level nodes use dark backgrounds with neon borders, vignette overlay
- Updated page.tsx: dark background (#050510) for all screens
- Updated globals.css: darker theme variables, neon scrollbar colors, body background set to #050510

Stage Summary:
- Complete visual overhaul from soft/feminine/candy to dark/intense/neon/cyberpunk
- No more pink, pastel, or white backgrounds anywhere
- Storm Dragon (🐉) replaces Candy Fairy (🧚) as mascot
- All chapter themes now dark with bright neon accents
- ScorePanel is dramatically more visually rich with scan lines, light streaks, tick marks, danger states
- Lightning flash effect during rainy season gameplay
- All text/labels use uppercase tracking for aggressive/military feel
- Game feels more like an action game than a casual candy game
