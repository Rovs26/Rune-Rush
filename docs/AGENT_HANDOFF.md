# Agent Handoff

## Current State

Rune Rush is currently a playable deployment-prep browser prototype. The run loop now includes:

- Main menu with class cards, best run, and local audio toggles
- In-run canvas combat with movement, dash, and class specials
- Stage clear, upgrade, market, and game-over flow
- Weapon purchases and run-based weapon leveling
- Stage-based enemy unlock pacing and rotating bosses
- Optional image, VFX, SFX, and music assets with safe fallbacks

## Runtime / UI Split

- React owns menu flow, overlays, shell layout, market UI, upgrade UI, and stage-clear UI
- `GameRuntime` owns gameplay state, frame loop, input consumption, combat sequencing, and canvas rendering
- `gameUiBridge` is the snapshot / input bridge between them

## Deployment Readiness Notes

- `npm run build` is passing
- `package.json` already contains `dev`, `build`, and `preview`
- `vite.config.ts` is minimal and already suitable for static Vite deployment
- No backend or environment variables are required for the current build

## Known Operator Notes

- Full manual browser playtesting is still recommended before public release
- Balance still needs more hands-on tuning
- Audio files may still be missing in some environments; runtime should fail silently
- `npm install` previously reported 2 moderate dependency vulnerabilities
- App Store / mobile packaging is not in scope for the current prototype
- Monitor Vercel Hobby limits if traffic or build usage grows after deployment

## Recommended Next Work

1. Run the full manual gameplay checklist from menu to boss to game over
2. Deploy to Vercel and execute the deployment smoke test
3. Tune balance from live play, especially early economy and boss pacing
4. Decide whether the next major feature is permanent progression, more content, or mobile adaptation
