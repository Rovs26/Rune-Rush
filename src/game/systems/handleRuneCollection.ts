import { FEEDBACK_CONFIG, RUNE_PICKUP_CONFIG } from '../core/gameConfig'
import type { PlayerState, RunePickupState } from '../types/game'

function isCollected(player: PlayerState, runePickup: RunePickupState) {
  const dx = player.position.x - runePickup.position.x
  const dy = player.position.y - runePickup.position.y
  const collectionDistance =
    player.radius + runePickup.radius + RUNE_PICKUP_CONFIG.collectionRadius

  return dx * dx + dy * dy <= collectionDistance * collectionDistance
}

export function handleRuneCollection(
  player: PlayerState,
  runePickups: RunePickupState[],
) {
  const now = performance.now()
  const survivingRunePickups: RunePickupState[] = []
  let runesCollected = 0
  let scoreGained = 0
  const collectedPositions: RunePickupState['position'][] = []

  runePickups.forEach((runePickup) => {
    if (!isCollected(player, runePickup)) {
      survivingRunePickups.push(runePickup)
      return
    }

    runesCollected += 1
    scoreGained += runePickup.scoreValue
    player.runePulseUntilMs = now + FEEDBACK_CONFIG.runeCollectionPulseMs
    collectedPositions.push({ ...runePickup.position })
  })

  return {
    runePickups: survivingRunePickups,
    runesCollected,
    scoreGained,
    collectedPositions,
  }
}
