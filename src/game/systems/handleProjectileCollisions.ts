import { FEEDBACK_CONFIG } from '../core/gameConfig'
import type { EnemyState, ProjectileState } from '../types/game'

function isProjectileTouchingEnemy(
  projectile: ProjectileState,
  enemy: EnemyState,
) {
  const dx = projectile.position.x - enemy.position.x
  const dy = projectile.position.y - enemy.position.y
  const hitDistance = projectile.radius + enemy.radius

  return dx * dx + dy * dy <= hitDistance * hitDistance
}

export function handleProjectileCollisions(
  projectiles: ProjectileState[],
  enemies: EnemyState[],
) {
  const now = performance.now()
  const survivingProjectiles: ProjectileState[] = []
  let hitCount = 0

  projectiles.forEach((projectile) => {
    if (projectile.owner !== 'player') {
      survivingProjectiles.push(projectile)
      return
    }

    const targetEnemy = enemies.find((enemy) =>
      isProjectileTouchingEnemy(projectile, enemy),
    )

    if (!targetEnemy) {
      survivingProjectiles.push(projectile)
      return
    }

    targetEnemy.health -= projectile.damage
    targetEnemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
    hitCount += 1
  })

  const survivingEnemies = enemies.filter((enemy) => enemy.health > 0)
  const defeatedEnemies = enemies.filter((enemy) => enemy.health <= 0)
  const scoreGained = defeatedEnemies.reduce(
    (score, enemy) => score + enemy.scoreValue,
    0,
  )

  return {
    projectiles: survivingProjectiles,
    enemies: survivingEnemies,
    defeatedEnemies,
    scoreGained,
    hitCount,
  }
}
