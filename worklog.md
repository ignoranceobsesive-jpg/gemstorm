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
- Candy Fairy character with contextual messages
- Story narrative between chapters
- Scrollable level map with clouds, stars, and parallax effects
