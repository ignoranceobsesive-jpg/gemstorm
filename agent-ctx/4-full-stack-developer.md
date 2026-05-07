---
Task ID: 4
Agent: full-stack-developer
Task: Build GameWorld canvas component for DEEP BREACH game

Work Log:
- Read game types (types.ts), station data (station.ts), and Zustand store (store.ts) for full context
- Built comprehensive GameWorld.tsx with ~1300 lines of canvas-based game world rendering
- Implemented player movement via WASD keys with direct position control
- Built camera system with smooth lerp interpolation following the local player
- Created fog of war system that shows current room + connected rooms, hiding unseen rooms
- Implemented atmospheric deep-sea visual effects: caustic light patterns, bubble particles, debris particles, vignette
- Rendered all 11 station rooms with walls, floors, accent strips, objects (desks, monitors, tanks, machines, etc.)
- Added task indicators with glowing diamond markers at task positions
- Built vent shaft indicators with grate pattern and proximity-based arrows for Thrall players
- Added emergency button rendering with pulsing glow at central_hub and command_center
- Rendered players as colored circles with direction triangles and name labels
- Dead bodies rendered with silhouette, X mark, and discovery glow
- Built full HUD overlay with: role badge, task progress bar, task list with scrollbar, kill cooldown (Thrall), sabotage warning, context-sensitive action buttons (E/R/Q/Space/V), controls hint, SVG mini-map
- Added game over/victory overlay screen
- Fixed MainMenu.tsx lint error (useCallback self-reference → useEffect with local function)
- Created CharacterSelect.tsx as a passthrough to GameSetup
- Updated page.tsx to handle both 'setup' and 'characterSelect' screens
- Replaced styled-jsx with dangerouslySetInnerHTML for custom scrollbar CSS

Stage Summary:
- Created GameWorld.tsx with full canvas rendering engine
- Key features: WASD movement, room rendering with 13 object types, fog of war, atmospheric effects (caustics, bubbles, debris, vignette), HUD overlay with 6 panels, mini-map
- Fixed pre-existing lint errors in MainMenu.tsx
- App compiles and loads successfully (HTTP 200)
