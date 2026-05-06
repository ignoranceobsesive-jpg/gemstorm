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
