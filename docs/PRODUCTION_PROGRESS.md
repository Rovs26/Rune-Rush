# Production Progress

## Status

- Phase: Playable combat prototype with dash mobility
- State: Completed for the current slice

## Completed

- Vite + React + TypeScript scaffold
- Tailwind CSS app shell
- Landing screen and game screen flow
- Canvas runtime with `requestAnimationFrame`
- Keyboard movement with WASD and arrow keys
- Arena bounds clamping
- Enemy spawning and wave progression
- Auto attack targeting and projectile firing
- Enemy health, deaths, and kill-based score
- Rune drops, rune collection, and magnet effect
- Between-wave upgrade choices with 3 unique options
- Session-only skin selector
- Generated background, player, and slime asset integration
- Shape fallback rendering when images are unavailable
- Canvas masking for sprites with non-transparent image backgrounds
- Lightweight hit flash and pickup feedback effects
- Dash / tumble movement on `Space`
- Dash cooldown, active duration, last-faced fallback direction, arena clamping, and dash invulnerability
- Dash readiness / cooldown readout in the HUD
- Game shell copy now reflects dash controls

## Verified

- `npm run build` passes
- Earlier smoke verification recorded successful `npm run dev -- --host 127.0.0.1 --port 4173`
- Recovery pass on 2026-04-26 reran `git status` and `npm run build` successfully

## Not Yet Verified

- Full manual browser playtest checklist is still incomplete in the recorded docs
- Dash behavior has not been documented as manually browser-tested in the current record

## Next

- Class-based Adventurer / Mage stat baselines
- Manual playtest and tuning pass
- Sound effects
- True transparent asset cleanup
- Deployment
