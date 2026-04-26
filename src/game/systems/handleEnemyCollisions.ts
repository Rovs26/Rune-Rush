import {
  FEEDBACK_CONFIG,
  PLAYER_CONFIG,
  SPECIAL_POWER_CONFIG,
} from '../core/gameConfig'
import type { EnemyState, PlayerState } from '../types/game'

function isTouching(player: PlayerState, enemy: EnemyState) {
  const dx = player.position.x - enemy.position.x
  const dy = player.position.y - enemy.position.y
  const contactDistance = player.radius + enemy.radius

  return dx * dx + dy * dy <= contactDistance * contactDistance
}

export function handleEnemyCollisions(
  player: PlayerState,
  enemies: EnemyState[],
  _deltaTime: number,
) {
  const now = performance.now()
  const touchingEnemies = enemies.filter((enemy) => isTouching(player, enemy))

  if (touchingEnemies.length === 0) {
    return {
      damageTaken: 0,
      retaliationHitCount: 0,
    }
  }

  const guardianStandConfig =
    player.specialPowerId === 'guardian_stand'
      ? SPECIAL_POWER_CONFIG.guardian_stand
      : null
  const guardianStandActive =
    guardianStandConfig !== null &&
    player.specialEffectUntilMs !== undefined &&
    player.specialEffectUntilMs > now

  let retaliationHitCount = 0

  if (guardianStandActive) {
    touchingEnemies.forEach((enemy) => {
      if ((enemy.guardianRetaliationUntilMs ?? 0) > now) {
        return
      }

      enemy.health = Math.max(
        0,
        enemy.health - (guardianStandConfig.retaliationDamage ?? 0),
      )
      enemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
      enemy.guardianRetaliationUntilMs =
        now + (guardianStandConfig.retaliationCooldownMs ?? 0)
      retaliationHitCount += 1
    })
  }

  if (player.dashDurationRemaining > 0 || player.damageCooldownRemaining > 0) {
    return {
      damageTaken: 0,
      retaliationHitCount,
    }
  }

  const baseDamage = Math.min(
    touchingEnemies[0].touchDamage + (touchingEnemies.length - 1) * 2,
    18,
  )
  const totalDamageMultiplier =
    player.contactDamageTakenMultiplier *
    (guardianStandActive
      ? guardianStandConfig?.contactDamageTakenMultiplierWhileActive ?? 1
      : 1)
  const damage = Math.max(
    1,
    Math.round(baseDamage * totalDamageMultiplier),
  )

  player.health = Math.max(0, player.health - damage)
  player.damageCooldownRemaining = PLAYER_CONFIG.damageCooldown
  player.damageFlashUntilMs = now + FEEDBACK_CONFIG.playerDamageFlashMs

  return {
    damageTaken: damage,
    retaliationHitCount,
  }
}
