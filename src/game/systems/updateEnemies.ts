import { ENEMY_CONFIG } from '../core/gameConfig'
import type { ArenaBounds, EnemyState, PlayerState, Vector2 } from '../types/game'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function normalizeVector(vector: Vector2) {
  const magnitude = Math.hypot(vector.x, vector.y)

  if (magnitude === 0) {
    return { x: 0, y: 0 }
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
  }
}

function getSeparationVector(enemy: EnemyState, enemies: EnemyState[]) {
  return enemies.reduce<Vector2>(
    (separation, otherEnemy) => {
      if (enemy.id === otherEnemy.id) {
        return separation
      }

      const dx = enemy.position.x - otherEnemy.position.x
      const dy = enemy.position.y - otherEnemy.position.y
      const distance = Math.hypot(dx, dy)

      if (distance === 0 || distance >= ENEMY_CONFIG.separationDistance) {
        return separation
      }

      const strength =
        (ENEMY_CONFIG.separationDistance - distance) /
        ENEMY_CONFIG.separationDistance

      return {
        x: separation.x + (dx / distance) * strength,
        y: separation.y + (dy / distance) * strength,
      }
    },
    { x: 0, y: 0 },
  )
}

export function updateEnemies(
  enemies: EnemyState[],
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  enemies.forEach((enemy) => {
    const chaseVector = normalizeVector({
      x: player.position.x - enemy.position.x,
      y: player.position.y - enemy.position.y,
    })
    const separationVector = getSeparationVector(enemy, enemies)
    const movementVector = normalizeVector({
      x: chaseVector.x + separationVector.x * ENEMY_CONFIG.separationForce,
      y: chaseVector.y + separationVector.y * ENEMY_CONFIG.separationForce,
    })

    enemy.velocity.x = movementVector.x * enemy.speed
    enemy.velocity.y = movementVector.y * enemy.speed

    enemy.position.x = clamp(
      enemy.position.x + enemy.velocity.x * deltaTime,
      arenaBounds.left + enemy.radius,
      arenaBounds.right - enemy.radius,
    )
    enemy.position.y = clamp(
      enemy.position.y + enemy.velocity.y * deltaTime,
      arenaBounds.top + enemy.radius,
      arenaBounds.bottom - enemy.radius,
    )
  })
}
