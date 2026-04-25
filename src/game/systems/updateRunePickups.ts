import { RUNE_PICKUP_CONFIG } from '../core/gameConfig'
import type { ArenaBounds, PlayerState, RunePickupState } from '../types/game'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function updateRunePickups(
  runePickups: RunePickupState[],
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  runePickups.forEach((runePickup) => {
    const dx = player.position.x - runePickup.position.x
    const dy = player.position.y - runePickup.position.y
    const distance = Math.hypot(dx, dy)

    if (distance > 0 && distance <= player.runeMagnetRadius) {
      const attractionStrength =
        0.35 +
        (1 - distance / player.runeMagnetRadius) * 0.65
      const speed = RUNE_PICKUP_CONFIG.magnetSpeed * attractionStrength

      runePickup.velocity.x = (dx / distance) * speed
      runePickup.velocity.y = (dy / distance) * speed
    } else {
      runePickup.velocity.x = 0
      runePickup.velocity.y = 0
    }

    runePickup.position.x = clamp(
      runePickup.position.x + runePickup.velocity.x * deltaTime,
      arenaBounds.left + runePickup.radius,
      arenaBounds.right - runePickup.radius,
    )
    runePickup.position.y = clamp(
      runePickup.position.y + runePickup.velocity.y * deltaTime,
      arenaBounds.top + runePickup.radius,
      arenaBounds.bottom - runePickup.radius,
    )
  })
}
