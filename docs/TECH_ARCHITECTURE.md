# Rune Rush Technical Architecture

## Stack

- Vite for dev server and build
- React for UI shell and screen transitions
- TypeScript for type safety
- Tailwind CSS for app styling
- Canvas API for game rendering

## High-Level Structure

- `src/`
- `src/components/` for UI components
- `src/game/` for gameplay runtime code
- `src/game/core/` for loop, config, and shared primitives
- `src/game/entities/` for player, enemies, and future world actors
- `src/game/systems/` for update/render systems
- `src/game/types/` for shared game types

## UI and Runtime Separation

- React owns application state for shell-level screens
- Canvas component owns rendering surface lifecycle
- Game runtime remains framework-light and isolated from React internals

## Initial Scaffold Decision

- Keep the first implementation intentionally thin
- Provide placeholder modules with clear names for future expansion
- Avoid premature gameplay logic until the scaffold is verified

## Build Expectations

- Development should run with `npm run dev`
- Production build should run with `npm run build`
