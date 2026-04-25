# Known Issues

## Active Issues

- `npm install --no-package-lock` reported 2 moderate vulnerabilities in the dependency tree; not investigated in this scaffold pass
- Browser gameplay was not visually inspected in an interactive browser from this terminal session, so enemy behavior, damage pacing, wave progression, and game-over flow are verified by build/dev startup and source review rather than direct click-through evidence
- Tooling note: the provided session cwd did not match the real repo location; `/Users/rovs/Documents/New project` was symlinked to `/Users/rovs/Documents/rune-rush` so patch-based edits could target the project

## Watch Items

- Tailwind v4 and v3 setup differences can cause config mismatches if dependency versions drift
- Waves advance on a timer rather than actual enemy defeat because combat is not implemented yet
- Score currently increases on wave completion rather than enemy kills
- HUD layout is tuned primarily for desktop-sized canvases and only lightly clamped for narrower widths
