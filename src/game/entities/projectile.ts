import { PROJECTILE_CONFIG } from '../core/gameConfig'
import type { ProjectileState, Vector2 } from '../types/game'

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
): ProjectileState {
  return {
    id,
    position: { ...position },
    velocity: {
      x: direction.x * PROJECTILE_CONFIG.speed,
      y: direction.y * PROJECTILE_CONFIG.speed,
    },
    radius: PROJECTILE_CONFIG.radius,
    damage,
    lifetimeRemaining: PROJECTILE_CONFIG.lifetime,
  }
}
