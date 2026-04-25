# Decision Log

## 2026-04-25

### Decision

Use Vite + React + TypeScript + Tailwind CSS as the base scaffold.

### Reason

This matches the requested stack and keeps setup lightweight for a browser game prototype.

### Decision

Separate future game runtime code under `src/game` from React UI concerns.

### Reason

This reduces coupling and makes Canvas lifecycle management easier as the project grows.

### Decision

Use a single `GameRuntime` to own the `requestAnimationFrame` loop and window-scoped keyboard input.

### Reason

This keeps React responsible for screen transitions while the canvas runtime handles real-time input, updating, and rendering without component re-render coupling.

### Decision

Store the player in pixel space and clamp movement against computed arena bounds every frame.

### Reason

This keeps delta-time movement straightforward and guarantees the player remains inside the visible arena as the canvas resizes.

### Decision

Use timer-driven wave completion and cooldown-based touch damage until combat exists.

### Reason

This creates a playable survival loop now without inventing temporary attack systems that would be thrown away in the next phase.
