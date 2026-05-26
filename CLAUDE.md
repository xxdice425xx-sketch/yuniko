# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A modern Puyo Puyo puzzle game built with React + TypeScript + Vite, featuring advanced UI/UX with smooth animations and responsive design.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
```

## Architecture

### Game Engine (`src/game/`)
- `engine.ts` — Core game loop, gravity, collision detection
- `board.ts` — Board state (12 rows × 6 columns), cell manipulation
- `puyo.ts` — Puyo types, colors, pair rotation logic
- `chain.ts` — Chain detection, pop scoring (group ≥ 4 same color)
- `scoring.ts` — Scoring formula: chain multipliers, color bonuses, group bonuses

### State Management (`src/store/`)
- Zustand store (`gameStore.ts`) — single source of truth for board, active pair, score, level, phase (idle / playing / chain-resolving / game-over)

### React UI (`src/components/`)
- `GameBoard` — renders the 12×6 grid, delegates input to the store
- `ActivePair` — the falling pair controlled by the player
- `NextQueue` — shows the next 2 upcoming pairs
- `ScorePanel` — score, level, chain counter
- `ChainAnimation` — overlay for chain pop animations

### Rendering
- CSS Grid for the board; each cell is a `<div>` with a color class
- Framer Motion for drop, pop, and chain-label animations
- `requestAnimationFrame` game loop in `engine.ts`; React re-renders are triggered via Zustand subscriptions

### Input
- Keyboard: arrow keys (move/rotate), `Z`/`X` (rotate CW/CCW), down arrow (soft drop)
- Touch: swipe gestures handled in `GameBoard`

## Key Design Decisions

- Board coordinates: row 0 = top, row 11 = bottom; col 0 = left
- Active pair stored as `{ pivot: {r,c}, satellite: {r,c}, colors: [Color, Color] }`; rotation mutates satellite position relative to pivot
- Chain resolution is async (Zustand action yields per chain step) to allow animation frames between pops
- Level increases every 20 chains cleared; gravity interval decreases by 50 ms per level (floor 50 ms)
