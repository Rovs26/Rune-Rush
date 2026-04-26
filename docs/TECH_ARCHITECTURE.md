# Rune Rush Technical Architecture

## Stack

- Vite
- React
- TypeScript
- Tailwind CSS
- Canvas API

## Shell vs Runtime

- React owns screen flow, layout, upgrade overlay UI, and skin selection UI
- The canvas runtime owns input, update, render, combat, waves, and HUD drawing
- A small UI bridge publishes runtime snapshot data to React for upgrade choice rendering and side-panel stats

## Main Runtime Pieces

- `src/game/core/GameRuntime.ts`
  Runs the `requestAnimationFrame` loop, initializes game state, updates systems, and renders the frame
- `src/game/core/input.ts`
  Tracks keyboard input for movement, pause, and restart
- `src/game/core/gameConfig.ts`
  Stores arena, player, enemy, projectile, rune, wave, upgrade, and feedback tuning values
- `src/game/core/assets.ts`
  Provides a small image cache plus session-only selected skin state
- `src/game/core/gameUiBridge.ts`
  Shares upgrade-phase and stat-summary data with React

## Entity and System Layout

- Entities: player, enemy, projectile, rune pickup, upgrade
- Update systems: player, enemies, projectiles, rune pickups, wave control
- Gameplay systems: projectile firing, projectile collisions, enemy collisions, rune drops, rune collection, upgrades
- Render systems: arena, player, enemies, projectiles, rune pickups, HUD

## Current Rendering Model

- The arena is drawn with Canvas every frame
- Background, player, and enemy sprites are loaded from `public/assets`
- Shape fallbacks remain active if images fail to load
- Player and enemy sprites are clipped in circular masks to hide non-transparent image backgrounds
- Lightweight visual feedback uses short timestamp-based flashes and pulses instead of a separate particle framework
