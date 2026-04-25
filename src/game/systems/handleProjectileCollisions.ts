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
  const survivingProjectiles: ProjectileState[] = []

  projectiles.forEach((projectile) => {
    const targetEnemy = enemies.find((enemy) =>
      isProjectileTouchingEnemy(projectile, enemy),
    )

    if (!targetEnemy) {
      survivingProjectiles.push(projectile)
      return
    }

    targetEnemy.health -= projectile.damage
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
  }
}
