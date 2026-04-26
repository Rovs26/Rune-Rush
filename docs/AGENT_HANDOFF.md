# Agent Handoff

## Current Assignment State

Recovery pass completed after prior usage-limit interruption. Current state was verified with `git status` and a fresh successful `npm run build`. No code changes were made in this pass.

## Current Prototype State

- The game is playable from landing screen to game over
- Movement, enemy chasing, auto-fire, projectiles, enemy deaths, score, runes, upgrades, skins, dash/tumble, and feedback effects are all present
- React handles shell UI, upgrade selection UI, and skin selection
- Canvas handles arena rendering, runtime updates, HUD, and gameplay feedback
- Dash is on `Space`, uses current movement direction or last faced direction, respects arena bounds, has cooldown, and grants invulnerability during the active dash window
- HUD now shows dash readiness / cooldown state
- The selector in the side panel is still a skin selector only; class-based Adventurer/Mage stat differences are not implemented yet

## Known Operator Notes

- Manual browser testing is still not fully completed in the documented record
- `npm install` previously reported 2 moderate dependency vulnerabilities and no remediation has been recorded
- Generated player and slime images originally had visible non-transparent backgrounds; the current fix is canvas masking, not source asset cleanup
- Balance is still provisional across fire rate, enemy pressure, rune drop feel, and upgrade pacing
- `git status` currently shows uncommitted source, docs, and asset-file changes in the worktree; do not assume the tree is clean
- Additional untracked art files exist under `public/assets/`, but the live prototype still uses the current adventurer, mage, slime, and forest arena asset paths

## Recommended Next Tasks

1. Finish class-based Adventurer and Mage stat baselines on top of the current selector
2. Run a full manual playtest and tune feel/balance, including dash feel
3. Add sound effects
4. Replace masked sprite workaround with truly transparent cleaned assets
5. Prepare a deployment target and production smoke checklist
