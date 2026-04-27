# Production Progress

## Status

- Phase: Deployment-prep prototype
- State: Feature-complete for the current single-run roguelite slice

## Completed Phases

### Foundation

- Vite + React + TypeScript + Tailwind scaffold
- Canvas runtime with `requestAnimationFrame`
- Landing screen and in-run shell

### Core Combat

- Movement, dash, and pause/restart flow
- Auto-fire and projectile combat
- Enemy damage, deaths, score, and game over
- Rune drops, collection, and magnet effect

### Stage Flow

- Stage-based wave pacing
- Stage clear reward screen
- Upgrade selection
- Between-stage market
- Local best-run tracking

### Class / Weapon Layer

- Adventurer, Mage, Ranger, Knight
- Class specials
- Five weapons with distinct fire behavior
- Run-based weapon leveling through market purchases

### Enemy / Boss Layer

- Normal enemy unlock pacing: slime, bat, brute, spitter, shade
- Rotating bosses: Elder Treant, Moonfang Alpha, Crystal Wyrm
- Distinct boss attack identities and boss HUD

### Presentation / UX

- Responsive menu and in-run shell
- Asset-backed sprites, backgrounds, VFX, and UI banners with fallbacks
- Lightweight hit feedback, shake, pulses, and rune sparkle
- Keyboard shortcuts for stage clear, upgrade, and market flow
- Optional SFX and music support with local settings

## Verified

- `npm run build` passes
- Dev server startup is verified
- Static Vite output is ready for Vercel-style deployment

## Still Recommended Before Public Release

- Full manual browser playtest across the complete run loop
- Hands-on balance tuning across early stages, first market, and bosses
- Final check with actual audio files present
- Vercel smoke test after the first deploy

## Next Recommended Work

1. Run a full manual playtest pass and tune balance from stages 1 to 15
2. Add any missing final audio files and test fallback vs. live playback
3. Deploy to Vercel and run the smoke checklist
4. Decide whether to pursue permanent progression or mobile packaging later
