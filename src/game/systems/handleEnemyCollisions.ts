import { FEEDBACK_CONFIG, PLAYER_CONFIG } from '../core/gameConfig'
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
  deltaTime: number,
) {
  const now = performance.now()

  player.damageCooldownRemaining = Math.max(
    0,
    player.damageCooldownRemaining - deltaTime,
  )

  if (player.dashDurationRemaining > 0) {
    return 0
  }

  const touchingEnemies = enemies.filter((enemy) => isTouching(player, enemy))

  if (touchingEnemies.length === 0 || player.damageCooldownRemaining > 0) {
    return 0
  }

  const damage = Math.min(
    touchingEnemies[0].touchDamage + (touchingEnemies.length - 1) * 2,
    18,
  )

  player.health = Math.max(0, player.health - damage)
  player.damageCooldownRemaining = PLAYER_CONFIG.damageCooldown
  player.damageFlashUntilMs = now + FEEDBACK_CONFIG.playerDamageFlashMs

  return damage
}
