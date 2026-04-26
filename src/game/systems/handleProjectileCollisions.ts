import { FEEDBACK_CONFIG } from '../core/gameConfig'
import type { EnemyState, ProjectileState, Vector2 } from '../types/game'

function isProjectileTouchingEnemy(
  projectile: ProjectileState,
  enemy: EnemyState,
) {
  const dx = projectile.position.x - enemy.position.x
  const dy = projectile.position.y - enemy.position.y
  const hitDistance = projectile.radius + enemy.radius

  return dx * dx + dy * dy <= hitDistance * hitDistance
}

function isEnemyInsideExplosion(
  enemy: EnemyState,
  center: ProjectileState['position'],
  radius: number,
) {
  const dx = enemy.position.x - center.x
  const dy = enemy.position.y - center.y
  const hitDistance = enemy.radius + radius

  return dx * dx + dy * dy <= hitDistance * hitDistance
}

export function handleProjectileCollisions(
  projectiles: ProjectileState[],
  enemies: EnemyState[],
) {
  const now = performance.now()
  const survivingProjectiles: ProjectileState[] = []
  let hitCount = 0
  let bossHitCount = 0
  const fireOrbExplosions: { position: Vector2; radius: number }[] = []

  projectiles.forEach((projectile) => {
    if (projectile.owner !== 'player') {
      survivingProjectiles.push(projectile)
      return
    }

    const touchedEnemies = enemies.filter(
      (enemy) =>
        !projectile.hitEnemyIds?.includes(enemy.id) &&
        isProjectileTouchingEnemy(projectile, enemy),
    )

    if (touchedEnemies.length === 0) {
      survivingProjectiles.push(projectile)
      return
    }

    if (projectile.weaponId === 'spirit_bow') {
      const hitsAvailable = Math.max(0, projectile.remainingPierceCount ?? 0)

      if (hitsAvailable === 0) {
        return
      }

      const enemiesToHit = touchedEnemies.slice(0, hitsAvailable)

      enemiesToHit.forEach((enemy) => {
        enemy.health -= projectile.damage
        enemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
        projectile.hitEnemyIds?.push(enemy.id)
        hitCount += 1
        if (enemy.isBoss) {
          bossHitCount += 1
        }
      })

      const remainingPierceCount =
        (projectile.remainingPierceCount ?? 0) - enemiesToHit.length

      if (remainingPierceCount > 0) {
        survivingProjectiles.push({
          ...projectile,
          remainingPierceCount,
          hitEnemyIds: [...(projectile.hitEnemyIds ?? [])],
        })
      }

      return
    }

    if (projectile.weaponId === 'fire_orb') {
      const targetEnemy = touchedEnemies[0]
      targetEnemy.health -= projectile.damage
      targetEnemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
      hitCount += 1
      if (targetEnemy.isBoss) {
        bossHitCount += 1
      }

      const explosionRadius = projectile.explosionRadius ?? 0
      const splashDamage = projectile.splashDamage ?? 0
      fireOrbExplosions.push({
        position: { ...projectile.position },
        radius: Math.max(explosionRadius, projectile.radius * 3.6),
      })

      if (explosionRadius > 0 && splashDamage > 0) {
        enemies.forEach((enemy) => {
          if (enemy.id === targetEnemy.id) {
            return
          }

          if (!isEnemyInsideExplosion(enemy, projectile.position, explosionRadius)) {
            return
          }

          enemy.health -= splashDamage
          enemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
          hitCount += 1
          if (enemy.isBoss) {
            bossHitCount += 1
          }
        })
      }

      return
    }

    const targetEnemy = touchedEnemies[0]
    targetEnemy.health -= projectile.damage
    targetEnemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
    hitCount += 1
    if (targetEnemy.isBoss) {
      bossHitCount += 1
    }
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
    bossHitCount,
    fireOrbExplosions,
  }
}
