import { PLAYER_CONFIG } from '../core/gameConfig'
import type { PlayerState, Vector2 } from '../types/game'

export const PLAYER_VISUALS = {
  fill: '#e7c76b',
  core: '#fff4ca',
  glow: 'rgba(231, 199, 107, 0.32)',
  facing: '#08101d',
} as const

export function createPlayer(position: Vector2): PlayerState {
  return {
    position: { ...position },
    velocity: { x: 0, y: 0 },
    radius: PLAYER_CONFIG.radius,
    speed: PLAYER_CONFIG.speed,
    health: PLAYER_CONFIG.maxHealth,
    maxHealth: PLAYER_CONFIG.maxHealth,
    damageCooldownRemaining: 0,
    autoFireCooldownRemaining: 0,
    autoFireCooldown: PLAYER_CONFIG.autoFireCooldown,
    projectileDamage: PLAYER_CONFIG.projectileDamage,
    runeMagnetRadius: PLAYER_CONFIG.baseRuneMagnetRadius,
  }
}
