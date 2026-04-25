import { RUNE_PICKUP_CONFIG } from '../core/gameConfig'
import { createRunePickup } from '../entities/runePickup'
import type { EnemyState, RunePickupState } from '../types/game'

export function dropRunes(
  defeatedEnemies: EnemyState[],
  nextRunePickupId: number,
) {
  const runePickups: RunePickupState[] = []
  let currentId = nextRunePickupId

  defeatedEnemies.forEach((enemy) => {
    if (Math.random() > RUNE_PICKUP_CONFIG.dropChance) {
      return
    }

    runePickups.push(
      createRunePickup(currentId, {
        x: enemy.position.x,
        y: enemy.position.y,
      }),
    )
    currentId += 1
  })

  return {
    runePickups,
    nextRunePickupId: currentId,
  }
}
