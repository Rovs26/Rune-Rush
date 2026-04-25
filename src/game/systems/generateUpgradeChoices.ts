import { UPGRADE_CONFIG } from '../core/gameConfig'
import { UPGRADE_POOL } from '../entities/upgrade'
import type { PlayerState, UpgradeChoice } from '../types/game'

function shuffleChoices(choices: UpgradeChoice[]) {
  const copy = [...choices]

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swapIndex]
    copy[swapIndex] = current
  }

  return copy
}

export function generateUpgradeChoices(player: PlayerState) {
  const availableChoices = UPGRADE_POOL.filter((choice) => {
    if (choice.id !== 'heal') {
      return true
    }

    return player.health < player.maxHealth
  })

  return shuffleChoices(availableChoices).slice(0, UPGRADE_CONFIG.choicesPerWave)
}
