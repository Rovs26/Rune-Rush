# Rune Rush Project Brief

## Overview

Rune Rush is a browser-based 2D top-down roguelite arena survival prototype built with Vite, React, TypeScript, Tailwind CSS, and the Canvas API. The current target is a polished playable prototype suitable for static hosting, not a live-service product.

## Current Game State

Rune Rush is now a full playable run loop, not a scaffold:

- Landing screen with class selection and local best-run display
- Real-time canvas runtime with movement, dash, pause, restart, and game over
- Four classes: Adventurer, Mage, Ranger, Knight
- Five weapons: Rune Bolt, Arcane Wand, Twin Daggers, Spirit Bow, Fire Orb
- Run-based weapon leveling through market purchases
- Stage flow with stage clear, upgrade draft, and market stops
- Enemy roster: slime, bat, brute, spitter, shade
- Boss rotation: Elder Treant, Moonfang Alpha, Crystal Wyrm
- Boss-specific attacks and boss HUD readouts
- Rune drops, rune collection, rune spending, rerolls, healing, and stat upgrades
- Optional sprite, VFX, SFX, and music assets with safe fallbacks

## Core Loop

1. Pick a class from the landing screen.
2. Survive stage-based enemy waves inside the arena.
3. Auto-fire, dash, and use the class special to stay alive.
4. Collect rune drops and spend them between stages.
5. Clear a stage, view the reward summary, then enter upgrade or market flow.
6. Defeat bosses every fifth stage to continue deeper into the run.
7. Finish the run on death and save a new local best run if the score is higher.

## Current Scope Boundaries

- No backend, accounts, or permanent progression
- No mobile controls or app-store packaging
- No online saves or multiplayer
- No boss intro phase yet, even though the banner asset is preloaded

## Current Constraints

- Full manual browser playtesting is still recommended before public release
- Balance is improved but still provisional
- Audio files are optional and may not all be present in every checkout
- Deployment is static-only for now
