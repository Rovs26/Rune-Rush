# Implementation Playbook

## Scope For This Pass

- Set up the project foundation only
- Deliver a polished landing screen
- Show a placeholder game canvas after pressing Start Game
- Create minimal runtime structure under `src/game`

## Non-Goals

- No movement
- No enemy logic
- No combat
- No progression systems

## Implementation Principles

- Keep React shell simple
- Keep Canvas code isolated and replaceable
- Prefer small typed modules over a single large file
- Make the next gameplay task obvious from file structure
