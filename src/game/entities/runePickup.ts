import { RUNE_PICKUP_CONFIG } from '../core/gameConfig'
import type { RunePickupState, Vector2 } from '../types/game'

export const RUNE_PICKUP_VISUALS = {
  fill: '#6fe4cf',
  core: '#ecfff8',
  glow: 'rgba(111, 228, 207, 0.30)',
  ring: 'rgba(231, 199, 107, 0.82)',
} as const

export function createRunePickup(
  id: number,
  position: Vector2,
): RunePickupState {
  return {
    id,
    position: { ...position },
    velocity: { x: 0, y: 0 },
    radius: RUNE_PICKUP_CONFIG.radius,
    scoreValue: RUNE_PICKUP_CONFIG.scoreBonus,
  }
}
