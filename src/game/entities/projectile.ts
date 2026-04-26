import { PROJECTILE_CONFIG } from '../core/gameConfig'
import type {
  ProjectileKind,
  ProjectileOwner,
  ProjectileState,
  Vector2,
  WeaponId,
} from '../types/game'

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
    owner?: ProjectileOwner
    weaponId?: WeaponId
    pierceCount?: number
    splashDamage?: number
    explosionRadius?: number
    speedMultiplier?: number
    lifetimeMultiplier?: number
    projectileKind?: ProjectileKind
    radiusMultiplier?: number
  },
): ProjectileState {
  const owner = options?.owner ?? 'player'
  const weaponId = options?.weaponId
  const remainingPierceCount = options?.pierceCount
  const splashDamage = options?.splashDamage
  const explosionRadius = options?.explosionRadius
  const speedMultiplier = options?.speedMultiplier ?? 1
  const lifetimeMultiplier = options?.lifetimeMultiplier ?? 1
  const projectileKind = options?.projectileKind ?? 'standard'
  const radiusMultiplier = options?.radiusMultiplier ?? 1

  return {
    id,
    owner,
    weaponId,
    remainingPierceCount,
    splashDamage,
    explosionRadius,
    hitEnemyIds: [],
    position: { ...position },
    velocity: {
      x: direction.x * PROJECTILE_CONFIG.speed * speedMultiplier,
      y: direction.y * PROJECTILE_CONFIG.speed * speedMultiplier,
    },
    radius: PROJECTILE_CONFIG.radius * radiusMultiplier,
    damage,
    lifetimeRemaining: PROJECTILE_CONFIG.lifetime * lifetimeMultiplier,
    projectileKind,
  }
}
