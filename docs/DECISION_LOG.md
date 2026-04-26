# Decision Log

## 2026-04-25

### Decision

Use Vite + React + TypeScript + Tailwind CSS as the project base.

### Reason

This matches the requested stack and keeps browser iteration fast.

### Decision

Keep the real-time game loop under `src/game` and keep React responsible for shell UI only.

### Reason

This keeps canvas-driven gameplay isolated from React render churn.

### Decision

Use a single `GameRuntime` to own `requestAnimationFrame`, input polling, update order, and render order.

### Reason

The runtime needs one authoritative place to sequence movement, combat, waves, and HUD rendering.

### Decision

Use kill-based wave clearing with a timer fallback.

### Reason

This supports the intended combat loop while preventing stuck waves if something goes wrong.

### Decision

Render between-wave upgrade choices in React instead of handling selection inside the canvas.

### Reason

This keeps the upgrade draft easy to read and avoids unnecessary canvas click handling complexity.

### Decision

Store selected skin in a lightweight session-only asset module state.

### Reason

The project needed quick skin switching without introducing persistence or runtime refactors.

### Decision

Mask generated player and slime images with circular canvas clipping.

### Reason

The generated sprites shipped with visible non-transparent rectangular backgrounds and needed a fast in-engine cleanup path.

### Decision

Use timestamp-based hit flashes and pickup pulses for lightweight feedback.

### Reason

This adds game feel without introducing a separate particle or effect state subsystem.
