import { PROJECTILE_CONFIG } from '../core/gameConfig'
import type { ProjectileKind, ProjectileState, Vector2 } from '../types/game'

export const PROJECTILE_VISUALS = {
  fill: '#6fe4cf',
  core: '#dcfff8',
  glow: 'rgba(111, 228, 207, 0.34)',
} as const

export function createProjectile(
  id: number,
  position: Vector2,
  direction: Vector2,
  damage: number,
  options?: {
    speedMultiplier?: number
    lifetimeMultiplier?: number
    projectileKind?: ProjectileKind
  },
): ProjectileState {
  const speedMultiplier = options?.speedMultiplier ?? 1
  const lifetimeMultiplier = options?.lifetimeMultiplier ?? 1
  const projectileKind = options?.projectileKind ?? 'standard'

  return {
    id,
    position: { ...position },
    velocity: {
      x: direction.x * PROJECTILE_CONFIG.speed * speedMultiplier,
      y: direction.y * PROJECTILE_CONFIG.speed * speedMultiplier,
    },
    radius: PROJECTILE_CONFIG.radius,
    damage,
    lifetimeRemaining: PROJECTILE_CONFIG.lifetime * lifetimeMultiplier,
    projectileKind,
  }
}
