# Quiz Runner — Development Guide

## Quick start

```sh
npm install
npm run dev        # Vite dev server on localhost:5173
npm test           # Run tests (vitest)
npm run build      # Type-check then production build
```

## Tech stack

- **Vite** + **React 19** + **TypeScript**
- **React Three Fiber** (R3F) + **drei** — 3D rendering
- **zustand** — game state management
- **vitest** + **jsdom** — unit tests
- **Cloudflare Pages** — hosting, deployed via wrangler

## Architecture

### Game state (`src/store.ts`)

All game logic lives in a single zustand store. Components read state reactively via selectors (`useGameStore(s => s.score)`) for UI that needs re-rendering, and imperatively via `useGameStore.getState()` inside `useFrame` callbacks to avoid per-frame re-renders.

Key state: `phase` (start/playing/gameover), `playerZ` (advances in -Z each frame), `lane` (0-3), `score`, `streak`, `wrongCount`, power-up flags.

### 3D scene (`src/objects/`)

- **Player.tsx** — capsule mesh with running bob animation, drives the camera
- **Track.tsx** — recycling ground segments that teleport from behind to ahead
- **GateSet.tsx** — manages gate spawning/cleanup via `useFrame` + `forceRender` pattern; each `GateSet` handles its own collision detection
- **Gate.tsx** — single gate arch with answer text (drei `<Text>`), flash effect on pass
- **PowerUp.tsx** — spinning collectibles with collection detection
- **Environment.tsx** — lighting, fog, sky colour, zone-themed decorations (trees/cacti/rocks)

### The "endless" illusion

The player moves in -Z. Track segments and gates use a spawn-ahead/cleanup-behind pattern:
- Spawn new objects when they'd be within 4 gate-spacings ahead of the player
- Remove objects that fall more than 1 gate-spacing behind
- A monotonic `nextQuestionIndex` counter ensures gates always map to the correct question, even as old gates are removed from the array

### Question system (`src/questions.ts`, `src/data/french-vocab.ts`)

Vocab entries are grouped into levels, each with a word pool and direction (fr→en or en→fr). `prepareQuestions()` generates all questions upfront in level order. The HUD and gates both index into this array via `currentQuestionIndex`.

To add a new quiz pack, create a new data file exporting `vocab` and `levels` arrays, and update the import in `questions.ts`.

### Input (`src/hooks/useSwipe.ts`)

Handles touch swipe, tap (left/right screen half), and keyboard (arrow keys, A/D). Touch events use a threshold to distinguish swipes from taps.

### UI overlays (`src/components/`)

HTML overlays (not 3D) for HUD, start screen, and game-over screen. The Canvas stays mounted across all phases to avoid WebGL context loss on replay.

## Key constants (`src/constants.ts`)

`LANE_WIDTH`, `GATE_SPACING`, `INITIAL_SPEED`, `MAX_SPEED`, `WRONG_LIMIT`, `ZONE_THRESHOLDS` — tune gameplay here.

## Common patterns

- **useFrame + getState()**: for per-frame logic that shouldn't trigger re-renders
- **ref + forceRender**: GateManager/PowerUpManager use refs for mutable data and `useState` counter to trigger re-renders only when the list actually changes
- **Collision detection**: simple Z-threshold checks in `useFrame`, no physics engine

## Deployment

Cloudflare Pages via GitHub Actions. Push to `main` triggers production deploy. PRs get preview deploys.

```sh
npm run deploy           # Manual production deploy
npm run deploy:preview   # Manual preview deploy
```
