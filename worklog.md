---
Task ID: 1
Agent: Main Agent
Task: Fix preview screen not visible - GEMSTORM match-3 game

Work Log:
- Identified that dev server was crashing due to process management issues with `npx` and `bun run`
- Fixed `overflow: hidden` on body element in globals.css (was hiding all content)
- Changed to `overflow-x: hidden; overflow-y: auto` to allow vertical scrolling
- Removed `useIsClient()` pattern from page.tsx that caused hydration mismatches
- Simplified page.tsx to render game components directly based on Zustand phase
- Increased Node memory limit from 512MB to 1024MB in package.json
- Updated dev script to use direct `node node_modules/.bin/next` instead of `npx`
- Removed `tee` pipe from dev script that was killing the server process
- Server now running stably with direct `node` invocation, serving 51KB pages

Stage Summary:
- Server running on port 3000, returning HTTP 200 consistently
- Page content verified: GEMSTORM title screen with PLAY button renders correctly
- Key fixes: overflow CSS, removed useIsClient, memory increase, process management
