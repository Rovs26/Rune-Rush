# Testing Guide

## Commands

1. `npm install`
2. `npm run dev -- --host 127.0.0.1 --port 4173`
3. `npm run build`

## Manual Browser Checklist

1. Open the app and confirm the landing screen renders
2. Start a run and confirm the canvas appears
3. Confirm movement works with WASD and arrow keys
4. Confirm enemies spawn and chase the player
5. Confirm auto-fire and projectile hits work
6. Confirm enemies die and score increases
7. Confirm some enemies drop runes
8. Confirm runes magnet toward the player and collect correctly
9. Confirm upgrade choices appear after a cleared wave
10. Confirm skin switching updates player rendering
11. Confirm restart and game over still work

## Current Verification Record

- `npm run build` is verified
- Successful dev-server startup has been recorded in earlier passes
- Full manual browser verification is still not recorded as complete
