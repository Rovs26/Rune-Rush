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
    const isArcaneNova = projectile.projectileKind === 'arcane_nova'
    const isArrowVolley = projectile.projectileKind === 'arrow_volley'
    const isBossThorn = projectile.projectileKind === 'boss_thorn'
    const isSpitterSpore = projectile.projectileKind === 'spitter_spore'
    const glowColor = isArcaneNova
      ? 'rgba(192, 214, 255, 0.42)'
      : isArrowVolley
        ? 'rgba(231, 199, 107, 0.34)'
      : isBossThorn
        ? 'rgba(177, 214, 123, 0.34)'
        : isSpitterSpore
          ? 'rgba(157, 212, 122, 0.34)'
      : PROJECTILE_VISUALS.glow
    const fillColor = isArcaneNova
      ? '#bed6ff'
      : isArrowVolley
        ? '#e7c76b'
      : isBossThorn
        ? '#87a34e'
        : isSpitterSpore
          ? '#7cab5e'
        : PROJECTILE_VISUALS.fill
    const coreColor = isArcaneNova
      ? '#f5fbff'
      : isArrowVolley
        ? '#fff4ca'
      : isBossThorn
        ? '#eef7cf'
        : isSpitterSpore
          ? '#eef8db'
        : PROJECTILE_VISUALS.core
    const strokeColor = isArcaneNova
      ? '#d8e5ff'
      : isArrowVolley
        ? '#5e4615'
      : isBossThorn
        ? '#31411c'
        : isSpitterSpore
          ? '#21351b'
        : '#fff6cf'
    const trailColor = isArcaneNova
      ? `rgba(216, 229, 255, ${0.58 + shimmer * 0.26})`
      : isArrowVolley
        ? `rgba(255, 237, 187, ${0.52 + shimmer * 0.22})`
      : isBossThorn
        ? `rgba(177, 214, 123, ${0.52 + shimmer * 0.2})`
        : isSpitterSpore
          ? `rgba(178, 226, 146, ${0.46 + shimmer * 0.2})`
      : `rgba(216, 229, 242, ${0.56 + shimmer * 0.24})`

    context.save()
    context.fillStyle = glowColor
    context.shadowBlur = 16
    context.shadowColor = glowColor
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
    context.strokeStyle = trailColor
    context.lineWidth = (
      isBossThorn ? 2.6 : isSpitterSpore ? 2.3 : isArrowVolley ? 2.2 : 2
    ) + shimmer * 0.25
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(
      projectile.position.x -
        aimX * projectile.radius * (isSpitterSpore ? 2.1 : isArrowVolley ? 3.4 : 2.8),
      projectile.position.y -
        aimY * projectile.radius * (isSpitterSpore ? 2.1 : isArrowVolley ? 3.4 : 2.8),
    )
    context.lineTo(projectile.position.x, projectile.position.y)
    context.stroke()
    context.restore()

    context.save()
    context.fillStyle = fillColor
    context.strokeStyle = strokeColor
    context.lineWidth = isBossThorn ? 1.8 : 1.5
    context.beginPath()
    context.arc(
      projectile.position.x,
      projectile.position.y,
      projectile.radius *
        (isBossThorn ? 1.42 : isSpitterSpore ? 1.5 : isArrowVolley ? 1.12 : 1.32),
      0,
      Math.PI * 2,
    )
    context.fill()
    context.stroke()
    context.restore()

    if (isBossThorn) {
      context.save()
      context.strokeStyle = 'rgba(49, 65, 28, 0.72)'
      context.lineWidth = 1.3
      context.beginPath()
      context.moveTo(
        projectile.position.x - aimX * projectile.radius * 1.6,
        projectile.position.y - aimY * projectile.radius * 1.6,
      )
      context.lineTo(
        projectile.position.x + aimX * projectile.radius * 1.5,
        projectile.position.y + aimY * projectile.radius * 1.5,
      )
      context.stroke()
      context.restore()
    }

    if (isArrowVolley) {
      context.save()
      context.strokeStyle = 'rgba(94, 70, 21, 0.82)'
      context.lineWidth = 1.2
      context.beginPath()
      context.moveTo(
        projectile.position.x - aimX * projectile.radius * 2.1,
        projectile.position.y - aimY * projectile.radius * 2.1,
      )
      context.lineTo(
        projectile.position.x + aimX * projectile.radius * 1.7,
        projectile.position.y + aimY * projectile.radius * 1.7,
      )
      context.stroke()
      context.restore()
    }

    if (isSpitterSpore) {
      context.save()
      context.strokeStyle = `rgba(238, 248, 219, ${0.4 + shimmer * 0.18})`
      context.lineWidth = 1.1
      context.beginPath()
      context.arc(
        projectile.position.x,
        projectile.position.y,
        projectile.radius * (1.7 + shimmer * 0.15),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()
    }

    context.save()
    context.fillStyle = coreColor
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
