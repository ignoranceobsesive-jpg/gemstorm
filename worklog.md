---
Task ID: 1
Agent: main
Task: Build DEEP BREACH - social deduction game inspired by Among Us

Work Log:
- Cleaned up old game files from previous project (THE NOTE: APOCALYPSE)
- Found existing game data files (types.ts, station.ts, store.ts) with solid foundations
- Fixed bugs: "researchors" → "researchers" typo in store.ts, added "pipe" to RoomObject type
- Created MainMenu.tsx - atmospheric deep sea themed menu with bioluminescent plankton, bubbles, station silhouette
- Created GameSetup.tsx - character selection (10 operatives), role preference, difficulty, player count
- Created GameWorld.tsx - core canvas renderer with game loop, player movement (WASD), fog of war, room rendering, atmospheric effects, HUD overlay
- Created TribunalOverlay.tsx - meeting/discussion/voting/ejection screen with AI chat
- Created MiniGameOverlay.tsx - task minigames (wire connect, data download, calibration, code entry, generic)
- Updated page.tsx to route between screens
- Updated layout.tsx with game theme
- Updated globals.css with deep sea color scheme and custom styling
- Fixed lint errors (setState in effect, ref access during render)
- Verified compilation - HTTP 200, lint passes

Stage Summary:
- Complete game architecture built with 6 component files
- Game flow: Main Menu → Game Setup → Game World (with Tribunal + MiniGame overlays)
- Core mechanics: WASD movement, task completion, kill (Thrall), vent travel, emergency tribunal, sabotage, AI NPCs
- Atmospheric deep sea visuals with canvas rendering
- All lint checks pass, server compiles successfully

---
Task ID: 3
Agent: main
Task: Upgrade DEEP BREACH to EXTREME HD quality graphics in GameWorld.tsx

Work Log:
- Read and analyzed the full 1312-line GameWorld.tsx file
- Read game types.ts and station.ts for data structure context
- Implemented High-DPI Canvas Support: Detects `window.devicePixelRatio`, scales canvas to `innerWidth * dpr` x `innerHeight * dpr`, applies `ctx.scale(dpr, dpr)` in render loop
- Enhanced Player Rendering: Replaced simple circle with Among Us-style "bean" shape using bezier curves, includes body gradient, visor with reflection, backpack bump, shadow ellipse, local player glow, walking bob animation, directional facing with rotation
- Enhanced Room Rendering: Added floor tile grid pattern, 3D wall depth illusion (inner shadow gradient, outer highlight), ambient radial lighting per room with accent color, enhanced caustics with gradient-based pattern (12 sources vs 8), accent glow below bottom wall, room name with background, steam/fog particles in dark rooms
- Enhanced Object Rendering: Added gradient-based drop shadows (no filter for performance), monitor scan lines and screen reflections, terminal with keyboard and blinking cursor, machine with bolts/vents/warning labels/status light glow, bed with fold line, crate with corner bolts, locker with vents, valve with rotating wheel handle, pipe with 3D effect and valve wheels, interactive glow with aura
- Enhanced Atmospheric Effects: Doubled particles (50 bubbles, 30 debris), added 30 bioluminescent plankton particles with pulsing glow, 5 volumetric light rays from above, enhanced bubble rendering with refraction highlights (primary + secondary), 12 caustic sources (was 8)
- Enhanced Vignette: Multi-stop radial gradient, chromatic aberration effect at edges, depth fog overlay
- Enhanced Dead Body: Blood pool (radial gradient spreading circle), collapsed body outline (tilted ellipse with cracked visor), X eyes indicator, discovery glow with animated pulse
- Enhanced Minimap: Higher contrast (stronger fill/stroke colors), player directional arrow indicators, room labels on minimap, dead bodies with circle+X indicator, glowing border
- Enhanced HUD: Animated pulse-border CSS animation on role badge, task progress bar with glow effect (box-shadow), kill cooldown with glow, action buttons with gradient backgrounds and glow shadows, sabotage warning with outer glow
- Enhanced Emergency Button: 3D cylindrical look with base/pillar/top/cap, radial gradient on red cap, enhanced pulsing glow
- Fixed ctx.restore() imbalance (was 2 restores for 1 save)
- Replaced `ctx.filter = 'blur(3px)'` with gradient-based drop shadows for performance
- All lint checks pass, dev server compiles successfully

Stage Summary:
- Massive visual quality upgrade to EXTREME HD across all rendering systems
- High-DPI/Retina display support for crisp rendering on 4K displays
- Player characters now render as detailed bean-shaped sprites with visor, backpack, shadow, and walking animation
- All 8 upgrade categories implemented: HiDPI, Player, Room, Object, Atmosphere, Dead Body, Minimap, HUD
- Performance-conscious: replaced filter-based blur with gradient approach, no external package dependencies added
- All existing game mechanics preserved (keyboard input, WASD movement, fog of war, tasks, kills, vents, sabotage)
