import { PROJECTILE_VISUALS } from '../entities/projectile'
import type { ProjectileState } from '../types/game'

export function renderProjectiles(
  context: CanvasRenderingContext2D,
  projectiles: ProjectileState[],
) {
  projectiles.forEach((projectile) => {
    const speed = Math.hypot(projectile.velocity.x, projectile.velocity.y)
    const aimX = speed > 0 ? projectile.velocity.x / speed : 0
    const aimY = speed > 0 ? projectile.velocity.y / speed : -1
    const glowRadius = projectile.radius * 2.7
    const coreRadius = projectile.radius * 1.05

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
    context.strokeStyle = 'rgba(216, 229, 242, 0.75)'
    context.lineWidth = 2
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
