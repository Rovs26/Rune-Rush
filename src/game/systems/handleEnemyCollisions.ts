import { PLAYER_CONFIG } from '../core/gameConfig'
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
  player.damageCooldownRemaining = Math.max(
    0,
    player.damageCooldownRemaining - deltaTime,
  )

  const touchingEnemies = enemies.filter((enemy) => isTouching(player, enemy))

  if (touchingEnemies.length === 0 || player.damageCooldownRemaining > 0) {
    return
  }

  const damage = Math.min(
    touchingEnemies[0].touchDamage + (touchingEnemies.length - 1) * 2,
    18,
  )

  player.health = Math.max(0, player.health - damage)
  player.damageCooldownRemaining = PLAYER_CONFIG.damageCooldown
}
