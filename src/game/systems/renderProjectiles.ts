import { PROJECTILE_VISUALS } from '../entities/projectile'
import type { ProjectileState } from '../types/game'

export function renderProjectiles(
  context: CanvasRenderingContext2D,
  projectiles: ProjectileState[],
) {
  const now = performance.now() / 1000

  projectiles.forEach((projectile) => {
    const speed = Math.hypot(projectile.velocity.x, projectile.velocity.y)
    const aimX = speed > 0 ? projectile.velocity.x / speed : 0
    const aimY = speed > 0 ? projectile.velocity.y / speed : -1
    const shimmer = (Math.sin(now * 18 + projectile.id * 0.7) + 1) / 2
    const glowRadius = projectile.radius * (2.55 + shimmer * 0.35)
    const coreRadius = projectile.radius * (0.96 + shimmer * 0.18)

    context.save()
    context.fillStyle = PROJECTILE_VISUALS.glow
    context.shadowBlur = 16
    context.shadowColor = PROJECTILE_VISUALS.glow
    context.beginPath()
    context.arc(
      projectile.position.x,
      projectile.position.y,
      glowRadius,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()

    context.save()
    context.strokeStyle = `rgba(216, 229, 242, ${0.56 + shimmer * 0.24})`
    context.lineWidth = 2 + shimmer * 0.25
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(
      projectile.position.x - aimX * projectile.radius * 2.8,
      projectile.position.y - aimY * projectile.radius * 2.8,
    )
    context.lineTo(projectile.position.x, projectile.position.y)
    context.stroke()
    context.restore()

    context.save()
    context.fillStyle = PROJECTILE_VISUALS.fill
    context.strokeStyle = '#fff6cf'
    context.lineWidth = 1.5
    context.beginPath()
    context.arc(
      projectile.position.x,
      projectile.position.y,
      projectile.radius * 1.32,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.stroke()
    context.restore()

    context.save()
    context.fillStyle = PROJECTILE_VISUALS.core
    context.beginPath()
    context.arc(
      projectile.position.x,
      projectile.position.y,
      coreRadius,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()
  })
}
