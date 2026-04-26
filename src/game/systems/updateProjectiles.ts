import type {
  ArenaBounds,
  PlayerState,
  ProjectileState,
} from '../types/game'

function isTouchingPlayer(projectile: ProjectileState, player: PlayerState) {
  const dx = projectile.position.x - player.position.x
  const dy = projectile.position.y - player.position.y
  const hitDistance = projectile.radius + player.radius

  return dx * dx + dy * dy <= hitDistance * hitDistance
}

function isInsideArena(projectile: ProjectileState, arenaBounds: ArenaBounds) {
  return (
    projectile.position.x >= arenaBounds.left - projectile.radius &&
    projectile.position.x <= arenaBounds.right + projectile.radius &&
    projectile.position.y >= arenaBounds.top - projectile.radius &&
    projectile.position.y <= arenaBounds.bottom + projectile.radius
  )
}

export function updateProjectiles(
  projectiles: ProjectileState[],
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  const survivingProjectiles: ProjectileState[] = []
  let playerDamage = 0

  projectiles.forEach((projectile) => {
    projectile.position.x += projectile.velocity.x * deltaTime
    projectile.position.y += projectile.velocity.y * deltaTime
    projectile.lifetimeRemaining -= deltaTime

    if (
      projectile.lifetimeRemaining <= 0 ||
      !isInsideArena(projectile, arenaBounds)
    ) {
      return
    }

    if (projectile.owner !== 'player' && isTouchingPlayer(projectile, player)) {
      if (player.dashDurationRemaining <= 0 && player.damageCooldownRemaining <= 0) {
        playerDamage = Math.max(playerDamage, projectile.damage)
      }
      return
    }

    survivingProjectiles.push(projectile)
  })

  return {
    projectiles: survivingProjectiles,
    playerDamage,
  }
}
