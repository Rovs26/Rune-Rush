# Implementation Playbook

## Current Baseline

Treat the current project as a playable vertical slice, not a scaffold.

## Stable Areas

- React shell for landing, side panel, buttons, and upgrade overlay
- Canvas runtime split into core, entities, systems, and shared types
- Asset cache with session-only skin selection

## Current Gameplay Systems

- Movement and bounds clamping
- Enemy spawning, chase movement, and contact damage
- Auto-fire and projectile collisions
- Enemy defeat and score gain
- Rune drops, magnet motion, and collection
- Between-wave upgrade choice flow
- Game over and restart

## Recommended Next Work Order

1. Manual playtest and tuning
2. Sound effects
3. Transparent asset cleanup
4. Deployment preparation

## Guardrails

- Keep React and runtime responsibilities separate
- Prefer small system modules over large mixed files
- Avoid changing balance values and UX together in the same pass when tuning begins
