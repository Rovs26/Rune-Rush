import { PLAYER_CONFIG, PROJECTILE_CONFIG } from '../core/gameConfig'
import { createProjectile } from '../entities/projectile'
import type { EnemyState, PlayerState, ProjectileState, Vector2 } from '../types/game'

function getNearestEnemy(
  player: PlayerState,
  enemies: EnemyState[],
): EnemyState | null {
  let nearestEnemy: EnemyState | null = null
  let nearestDistanceSquared = Number.POSITIVE_INFINITY

  for (const enemy of enemies) {
    const dx = enemy.position.x - player.position.x
    const dy = enemy.position.y - player.position.y
    const distanceSquared = dx * dx + dy * dy

    if (distanceSquared < nearestDistanceSquared) {
      nearestDistanceSquared = distanceSquared
      nearestEnemy = enemy
    }
  }

  return nearestEnemy
}

function normalizeVector(vector: Vector2) {
  const magnitude = Math.hypot(vector.x, vector.y)

  if (magnitude === 0) {
    return { x: 0, y: -1 }
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
  }
}

export function fireProjectiles(
  player: PlayerState,
  enemies: EnemyState[],
  deltaTime: number,
  nextProjectileId: number,
) {
  player.autoFireCooldownRemaining = Math.max(
    0,
    player.autoFireCooldownRemaining - deltaTime,
  )

  if (player.autoFireCooldownRemaining > 0 || enemies.length === 0) {
    return {
      projectiles: [] as ProjectileState[],
      nextProjectileId,
    }
  }

  const targetEnemy = getNearestEnemy(player, enemies)

  if (!targetEnemy) {
    return {
      projectiles: [] as ProjectileState[],
      nextProjectileId,
    }
  }

  const direction = normalizeVector({
    x: targetEnemy.position.x - player.position.x,
    y: targetEnemy.position.y - player.position.y,
  })

  const spawnPosition = {
    x:
      player.position.x +
      direction.x * (PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset),
    y:
      player.position.y +
      direction.y * (PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset),
  }

  player.autoFireCooldownRemaining = player.autoFireCooldown

  return {
    projectiles: [
      createProjectile(
        nextProjectileId,
        spawnPosition,
        direction,
        player.projectileDamage,
      ),
    ] as ProjectileState[],
    nextProjectileId: nextProjectileId + 1,
  }
}
