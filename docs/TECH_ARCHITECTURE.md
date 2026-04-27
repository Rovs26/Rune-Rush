# Rune Rush Technical Architecture

## Stack

- Vite
- React 18
- TypeScript
- Tailwind CSS
- Canvas API

## High-Level Split

- React owns menu flow, overlays, market UI, upgrade UI, stage clear UI, responsive shell layout, and local settings controls
- `GameRuntime` owns the authoritative run state, frame loop, input consumption, gameplay sequencing, and canvas rendering
- `gameUiBridge` publishes a reduced runtime snapshot for React and collects non-canvas UI actions back into the runtime

## Main Runtime Modules

- `src/game/core/GameRuntime.ts`
  Single authoritative runtime. Starts the run, drives `requestAnimationFrame`, sequences update order, handles phase transitions, and publishes UI state.
- `src/game/core/input.ts`
  Keyboard input collector for movement, pause, dash, restart, and special usage.
- `src/game/core/gameConfig.ts`
  Central tuning source for classes, weapons, market economy, enemies, bosses, feedback, audio, and stage pacing.
- `src/game/core/assets.ts`
  Image cache and asset path registry for sprites, backgrounds, VFX, and UI banners.
- `src/game/core/audio.ts`
  Optional audio manager for SFX and music with local preference persistence and silent failure on missing files.
- `src/game/core/gameUiBridge.ts`
  Runtime-to-React snapshot bridge plus staged input queue for upgrade, market, and stage-clear actions.

## Entities

- `player.ts`
  Class-based player stats, weapon state, cooldowns, dash, and special metadata.
- `enemy.ts`
  Shared normal-enemy and boss entity shape with boss attack state and per-enemy behavior parameters.
- `projectile.ts`
  Player, enemy, and boss projectile state including pierce and splash metadata.
- `runePickup.ts`
  Rune drop and attraction state.
- `upgrade.ts`
  Upgrade definitions and labels.

## Systems

### Update / Gameplay

- `updatePlayer.ts`
- `updateEnemies.ts`
- `updateProjectiles.ts`
- `updateRunePickups.ts`
- `updateWave.ts`
- `fireProjectiles.ts`
- `handleProjectileCollisions.ts`
- `handleEnemyCollisions.ts`
- `handleRuneCollection.ts`
- `dropRunes.ts`
- `generateUpgradeChoices.ts`
- `applyUpgrade.ts`
- `spawnEnemies.ts`

### Render

- `renderArena.ts`
- `renderPlayer.ts`
- `renderEnemies.ts`
- `renderProjectiles.ts`
- `renderRunePickups.ts`
- `renderHud.ts`

## Run Phases

The runtime uses explicit phases:

- `playing`
- `paused`
- `stageClear`
- `upgrading`
- `market`
- `gameOver`

React overlays are phase-driven and sit above the canvas without owning core gameplay state.

## Current Data / Progression Model

- Selected class is session-local through the asset/state layer
- Best run is stored locally in `localStorage`
- Audio preferences are stored locally in `localStorage`
- Weapon levels are run-scoped only and reset on restart
- Market economy is run-scoped only and resets on restart

## Rendering Model

- The arena, enemies, player, projectiles, rune pickups, and HUD are drawn on canvas every frame
- React renders the surrounding shell and overlays only
- Transparent PNG sprites are used when available, with shape fallbacks if assets are missing
- Lightweight feedback uses short-lived flashes, pulses, bursts, and shake rather than a heavy particle framework

## Deployment Model

- Static frontend only
- Current build target is Vercel-compatible `dist/`
- No backend or environment variables are required for the current prototype
