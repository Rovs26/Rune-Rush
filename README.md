# Rune Rush

Rune Rush is a browser-based 2D arena survival prototype built with Vite, React, TypeScript, Tailwind CSS, and the Canvas API. The current build is a playable single-run roguelite slice with class selection, stage-based waves, boss fights, a market, run-based weapon leveling, and local best-run tracking.

## Features

- Four playable classes: Adventurer, Mage, Ranger, Knight
- Real-time canvas combat with movement, dash, and class specials
- Stage-based enemy unlock pacing and rotating bosses
- Five weapon identities with run-based weapon leveling
- Between-stage flow with stage clear, upgrades, and market purchases
- Rune economy with pickups, rerolls, healing, upgrades, and weapon buys
- Local best-run save, SFX toggle, and music toggle
- Asset-backed rendering with fallback visuals when optional files are missing

## Controls

- `WASD` or arrow keys: move
- `Space`: dash
- `E`: class special
- `Esc`: pause
- `R`: restart run
- `1 / 2 / 3`: pick upgrade or buy market offer
- `Shift`: continue from Stage Clear or Market
- `Tab`: reroll market stock

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev -- --host 127.0.0.1 --port 4173
```

If `4173` is already in use, Vite will pick the next open port.

## Commands

- Dev:

```bash
npm run dev -- --host 127.0.0.1 --port 4173
```

- Build:

```bash
npm run build
```

- Preview production build:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
```

## Asset Folder Notes

Runtime assets live under `public/assets/`.

- `public/assets/player/`
- `public/assets/enemies/`
- `public/assets/bosses/`
- `public/assets/backgrounds/`
- `public/assets/weapons/`
- `public/assets/effects/`
- `public/assets/ui/`
- `public/assets/sfx/`
- `public/assets/music/`

The prototype is designed to fail safely when optional assets are missing. If a sprite, sound, or music file is absent, the game should keep running with fallback visuals or silent audio behavior.

## Vercel Deployment Notes

Rune Rush is a static Vite frontend. It does not need a backend, database, or environment variables for the current prototype.

- Recommended framework preset: `Vite`
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

Recommended post-deploy smoke test:

1. Open the landing screen
2. Toggle SFX and music
3. Start a run
4. Verify the canvas loads and the player can move
5. Confirm a missing audio file does not crash the app
6. Confirm the build reaches a stage clear, upgrade, or market overlay

If traffic grows, monitor Vercel Hobby limits and move to a paid tier if bandwidth or build usage becomes a constraint.
# Rune-Rush
