import type { ArenaBounds, ProjectileState } from '../types/game'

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
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  return projectiles.filter((projectile) => {
    projectile.position.x += projectile.velocity.x * deltaTime
    projectile.position.y += projectile.velocity.y * deltaTime
    projectile.lifetimeRemaining -= deltaTime

    return (
      projectile.lifetimeRemaining > 0 &&
      isInsideArena(projectile, arenaBounds)
    )
  })
}
