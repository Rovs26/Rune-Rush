import { UPGRADE_CONFIG } from '../core/gameConfig'
import type { GameState, UpgradeId } from '../types/game'

export function applyUpgrade(state: GameState, upgradeId: UpgradeId) {
  state.upgradeState.levels[upgradeId] += 1

  switch (upgradeId) {
    case 'move_speed':
      state.player.speed += UPGRADE_CONFIG.moveSpeedIncrease
      break
    case 'fire_rate':
      state.player.autoFireCooldown = Math.max(
        UPGRADE_CONFIG.minFireCooldown,
        state.player.autoFireCooldown - UPGRADE_CONFIG.fireCooldownReduction,
      )
      break
    case 'projectile_damage':
      state.player.projectileDamage += UPGRADE_CONFIG.projectileDamageIncrease
      break
    case 'max_health':
      state.player.maxHealth += UPGRADE_CONFIG.maxHealthIncrease
      break
    case 'heal':
      state.player.health = Math.min(
        state.player.maxHealth,
        state.player.health + UPGRADE_CONFIG.healAmount,
      )
      break
    case 'rune_magnet_radius':
      state.player.runeMagnetRadius += UPGRADE_CONFIG.runeMagnetRadiusIncrease
      break
  }
}
