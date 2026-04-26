# Rune Rush Project Brief

## Overview

Rune Rush is a browser-based 2D top-down roguelite arena survival prototype built with Vite, React, TypeScript, Tailwind CSS, and the Canvas API.

## Current Product State

The project is no longer scaffold-only. It is now a playable prototype with:

- React landing and game shell
- Canvas-based real-time runtime
- Player movement
- Enemy waves
- Auto attack and projectiles
- Enemy health, deaths, and score
- Rune drops, collection, and magnet pull
- Between-wave upgrade choices
- Session-only skin selection
- Generated asset integration with shape fallbacks
- Lightweight hit and pickup feedback effects

## Core Loop

1. Start a run from the landing screen.
2. Move inside the arena and survive incoming enemy waves.
3. Auto-fire at the nearest enemy.
4. Collect rune drops for score and tracking.
5. Choose 1 upgrade after each cleared wave.
6. Repeat until health reaches zero.

## Current Constraints

- The prototype is feature-complete only for the current combat loop, not for full production
- Manual browser playtesting is still incomplete in the current record
- Balance values are provisional
- Sprite assets are currently masked in canvas rather than fully cleaned up at the source image level
