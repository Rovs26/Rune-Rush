# Testing Guide

## Build Verification

1. Install dependencies:

```bash
npm install
```

2. Start local dev:

```bash
npm run dev -- --host 127.0.0.1 --port 4173
```

3. Validate production build:

```bash
npm run build
```

4. Preview the production bundle if needed:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
```

## Manual Gameplay Checklist

1. Open the landing screen and confirm menu layout renders cleanly
2. Toggle SFX and music and confirm no crash
3. Start a run and confirm the canvas appears
4. Test at least two classes
5. Confirm movement works with WASD and arrow keys
6. Confirm dash works on `Space`
7. Confirm class specials trigger on `E`
8. Confirm game over, restart, and return to camp work
9. Confirm Best Run still uses `Stage` terminology

## Market Checklist

1. Reach a market stop
2. Confirm stage-clear screen appears first
3. Confirm market shows current runes and current weapon
4. Confirm three offers render cleanly
5. Confirm buy buttons disable when unaffordable
6. Confirm reroll works and cost updates
7. Confirm a bought weapon equips immediately
8. Confirm owned weapons can level up through later purchases
9. Confirm `1 / 2 / 3`, `Tab`, and `Shift` shortcuts still work

## Boss Checklist

1. Reach Stage 5, 10, and 15 if practical
2. Confirm boss rotation is Elder Treant, Moonfang Alpha, Crystal Wyrm
3. Confirm boss HUD shows health and attack status
4. Confirm boss stages do not auto-clear on timer
5. Confirm defeating the boss advances the run
6. Confirm boss unique attacks remain readable and do not continue after death

## Deployment Smoke Test

1. Deploy the current `dist/` output or push to Vercel
2. Open the deployed menu and confirm it loads without console errors
3. Start a run and confirm the canvas initializes
4. Confirm missing optional audio files do not crash the app
5. Confirm one upgrade or market overlay opens correctly
6. Confirm a hard refresh still serves the app correctly

## Current Verification Record

- `npm run build` is verified
- Dev-server startup is verified
- Full manual browser verification is still recommended before public release
