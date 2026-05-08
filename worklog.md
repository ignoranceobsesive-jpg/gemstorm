---
Task ID: 1
Agent: Main
Task: Fix game disappearing - remove framer-motion AnimatePresence opacity:0 issue

Work Log:
- Identified root cause: page.tsx used AnimatePresence mode="wait" with initial={{ opacity: 0 }} on all phase transitions
- When phase changes (e.g. menu→levelSelect), the exit animation fades content to opacity:0, then new content starts at opacity:0 and fades in
- If any state glitch or re-render happens during transition, content gets stuck at opacity:0 (disappears)
- Rewrote page.tsx to use simple conditional rendering without AnimatePresence mode="wait"
- Removed all motion.div wrappers with opacity:0 initial state from page.tsx
- Each component (TitleScreen, LevelSelect, etc.) still has its own internal framer-motion animations
- Lint passes clean, page compiles successfully (HTTP 200)

Stage Summary:
- Fixed the disappearing game by removing AnimatePresence mode="wait" from page.tsx
- Replaced with simple conditional rendering: {phase === 'menu' && <TitleScreen />}
- This ensures content is always visible when its phase is active, never stuck at opacity:0
