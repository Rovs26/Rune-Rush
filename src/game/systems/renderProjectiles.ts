import { getGameImage } from '../core/assets'
import { VFX_RENDER_CONFIG } from '../core/gameConfig'
import { PROJECTILE_VISUALS } from '../entities/projectile'
import type { FeedbackEffectState, ProjectileState } from '../types/game'

function getEffectProgress(
  nowMs: number,
  startedAtMs: number,
  durationMs: number,
) {
  return Math.max(0, Math.min(1, (nowMs - startedAtMs) / Math.max(1, durationMs)))
}

export function renderProjectiles(
  context: CanvasRenderingContext2D,
  projectiles: ProjectileState[],
  worldEffects: FeedbackEffectState[],
) {
  const nowMs = performance.now()
  const now = nowMs / 1000

  projectiles.forEach((projectile) => {
    const speed = Math.hypot(projectile.velocity.x, projectile.velocity.y)
    const aimX = speed > 0 ? projectile.velocity.x / speed : 0
    const aimY = speed > 0 ? projectile.velocity.y / speed : -1
    const shimmer = (Math.sin(now * 18 + projectile.id * 0.7) + 1) / 2
    const glowRadius = projectile.radius * (2.55 + shimmer * 0.35)
    const coreRadius = projectile.radius * (0.96 + shimmer * 0.18)
    const isFireOrb =
      projectile.projectileKind === 'standard' &&
      projectile.weaponId === 'fire_orb'
    const isSpiritBow =
      projectile.projectileKind === 'standard' &&
      projectile.weaponId === 'spirit_bow'
    const isTwinDaggers =
      projectile.projectileKind === 'standard' &&
      projectile.weaponId === 'twin_daggers'
    const isArcaneWand =
      projectile.projectileKind === 'standard' &&
      projectile.weaponId === 'arcane_wand'
    const isArcaneNova = projectile.projectileKind === 'arcane_nova'
    const isArrowVolley = projectile.projectileKind === 'arrow_volley'
    const isBossThorn = projectile.projectileKind === 'boss_thorn'
    const isCrystalShard = projectile.projectileKind === 'crystal_shard'
    const isSpitterSpore = projectile.projectileKind === 'spitter_spore'
    const glowColor = isFireOrb
      ? 'rgba(255, 153, 76, 0.4)'
      : isSpiritBow
      ? 'rgba(183, 242, 255, 0.26)'
      : isTwinDaggers
      ? 'rgba(255, 212, 146, 0.3)'
      : isArcaneWand
      ? 'rgba(157, 198, 255, 0.42)'
      : isArcaneNova
      ? 'rgba(192, 214, 255, 0.42)'
      : isArrowVolley
        ? 'rgba(231, 199, 107, 0.34)'
      : isBossThorn
        ? 'rgba(177, 214, 123, 0.34)'
        : isCrystalShard
          ? 'rgba(115, 214, 255, 0.34)'
        : isSpitterSpore
          ? 'rgba(157, 212, 122, 0.34)'
      : PROJECTILE_VISUALS.glow
    const fillColor = isFireOrb
      ? '#f08c4f'
      : isSpiritBow
      ? '#9de6ef'
      : isTwinDaggers
      ? '#d7dfea'
      : isArcaneWand
      ? '#8fbaf7'
      : isArcaneNova
      ? '#bed6ff'
      : isArrowVolley
        ? '#e7c76b'
      : isBossThorn
        ? '#87a34e'
        : isCrystalShard
          ? '#73d6ff'
        : isSpitterSpore
          ? '#7cab5e'
        : PROJECTILE_VISUALS.fill
    const coreColor = isFireOrb
      ? '#fff0d8'
      : isSpiritBow
      ? '#f4ffff'
      : isTwinDaggers
      ? '#fff6df'
      : isArcaneWand
      ? '#f5faff'
      : isArcaneNova
      ? '#f5fbff'
      : isArrowVolley
        ? '#fff4ca'
      : isBossThorn
        ? '#eef7cf'
        : isCrystalShard
          ? '#f3fcff'
        : isSpitterSpore
          ? '#eef8db'
        : PROJECTILE_VISUALS.core
    const strokeColor = isFireOrb
      ? '#6e2d11'
      : isSpiritBow
      ? '#29505a'
      : isTwinDaggers
      ? '#4f3816'
      : isArcaneWand
      ? '#243654'
      : isArcaneNova
      ? '#d8e5ff'
      : isArrowVolley
        ? '#5e4615'
      : isBossThorn
        ? '#31411c'
        : isCrystalShard
          ? '#1d4258'
        : isSpitterSpore
          ? '#21351b'
        : '#fff6cf'
    const trailColor = isFireOrb
      ? `rgba(255, 191, 127, ${0.56 + shimmer * 0.2})`
      : isSpiritBow
      ? `rgba(207, 249, 255, ${0.48 + shimmer * 0.18})`
      : isTwinDaggers
      ? `rgba(255, 224, 178, ${0.52 + shimmer * 0.2})`
      : isArcaneWand
      ? `rgba(205, 226, 255, ${0.56 + shimmer * 0.22})`
      : isArcaneNova
        ? `rgba(216, 229, 255, ${0.58 + shimmer * 0.26})`
      : isArrowVolley
        ? `rgba(255, 237, 187, ${0.52 + shimmer * 0.22})`
      : isBossThorn
        ? `rgba(177, 214, 123, ${0.52 + shimmer * 0.2})`
        : isCrystalShard
          ? `rgba(192, 245, 255, ${0.5 + shimmer * 0.2})`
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
        isBossThorn
        ? 2.6
        : isCrystalShard
          ? 2.2
        : isSpitterSpore
          ? 2.3
          : isArrowVolley
            ? 2.2
            : isFireOrb
              ? 2.7
            : isSpiritBow
              ? 1.4
            : isTwinDaggers
              ? 1.85
            : isArcaneWand
              ? 2.5
              : 2
    ) + shimmer * 0.25
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(
      projectile.position.x -
        aimX *
          projectile.radius *
          (isSpitterSpore
            ? 2.1
            : isCrystalShard
              ? 4.1
            : isArrowVolley
              ? 3.4
              : isFireOrb
                ? 2.45
              : isSpiritBow
                ? 5.6
              : isTwinDaggers
                ? 3.95
              : isArcaneWand
                ? 3.1
                : 2.8),
      projectile.position.y -
        aimY *
          projectile.radius *
          (isSpitterSpore
            ? 2.1
            : isCrystalShard
              ? 4.1
            : isArrowVolley
              ? 3.4
              : isFireOrb
                ? 2.45
              : isSpiritBow
                ? 5.6
              : isTwinDaggers
                ? 3.95
              : isArcaneWand
                ? 3.1
                : 2.8),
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
        (isBossThorn
          ? 1.42
          : isCrystalShard
            ? 1.28
          : isSpitterSpore
            ? 1.5
          : isArrowVolley
            ? 1.12
          : isFireOrb
            ? 1.62
          : isSpiritBow
            ? 0.88
              : isTwinDaggers
                ? 1.02
              : isArcaneWand
                ? 1.38
                : 1.32),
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

    if (isCrystalShard) {
      context.save()
      context.strokeStyle = 'rgba(29, 66, 88, 0.82)'
      context.lineWidth = 1.2
      context.beginPath()
      context.moveTo(
        projectile.position.x - aimX * projectile.radius * 1.95,
        projectile.position.y - aimY * projectile.radius * 1.95,
      )
      context.lineTo(
        projectile.position.x + aimX * projectile.radius * 1.45,
        projectile.position.y + aimY * projectile.radius * 1.45,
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

    if (isFireOrb) {
      context.save()
      context.strokeStyle = `rgba(255, 232, 188, ${0.54 + shimmer * 0.16})`
      context.lineWidth = 1.35
      context.beginPath()
      context.arc(
        projectile.position.x,
        projectile.position.y,
        projectile.radius * (1.98 + shimmer * 0.12),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()
    }

    if (isSpiritBow) {
      context.save()
      context.strokeStyle = `rgba(244, 255, 255, ${0.82 - shimmer * 0.14})`
      context.lineWidth = 1.15
      context.beginPath()
      context.moveTo(
        projectile.position.x - aimX * projectile.radius * 4.4,
        projectile.position.y - aimY * projectile.radius * 4.4,
      )
      context.lineTo(
        projectile.position.x + aimX * projectile.radius * 1.65,
        projectile.position.y + aimY * projectile.radius * 1.65,
      )
      context.stroke()
      context.restore()
    }

    if (isTwinDaggers) {
      context.save()
      context.strokeStyle = 'rgba(255, 247, 228, 0.76)'
      context.lineWidth = 1
      context.beginPath()
      context.moveTo(
        projectile.position.x - aimX * projectile.radius * 2.55,
        projectile.position.y - aimY * projectile.radius * 2.55,
      )
      context.lineTo(
        projectile.position.x + aimX * projectile.radius * 1.05,
        projectile.position.y + aimY * projectile.radius * 1.05,
      )
      context.stroke()
      context.restore()
    }

    if (isArcaneWand) {
      context.save()
      context.strokeStyle = `rgba(243, 249, 255, ${0.48 + shimmer * 0.22})`
      context.lineWidth = 1.2
      context.beginPath()
      context.arc(
        projectile.position.x,
        projectile.position.y,
        projectile.radius * (1.86 + shimmer * 0.14),
        0,
        Math.PI * 2,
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

  worldEffects
    .filter((effect) => effect.kind === 'fire_orb_pulse')
    .forEach((effect) => {
      const progress = getEffectProgress(
        nowMs,
        effect.startedAtMs,
        effect.durationMs,
      )
      const alpha = 1 - progress
      const pulseRadius = effect.radius * (0.28 + progress)
      const fireOrbExplosion = getGameImage('effect_fire_orb_explosion')

      if (fireOrbExplosion) {
        const drawSize =
          effect.radius *
          VFX_RENDER_CONFIG.fireOrbExplosion.scale *
          (0.7 + progress * 0.62)

        context.save()
        context.globalAlpha =
          VFX_RENDER_CONFIG.fireOrbExplosion.alpha * (0.46 + alpha * 0.86)
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.translate(effect.position.x, effect.position.y)
        context.rotate(progress * 0.55)
        context.drawImage(
          fireOrbExplosion,
          -drawSize / 2,
          -drawSize / 2,
          drawSize,
          drawSize,
        )
        context.restore()
      }

      context.save()
      context.fillStyle = `rgba(255, 153, 76, ${0.08 + alpha * 0.14})`
      context.beginPath()
      context.arc(
        effect.position.x,
        effect.position.y,
        pulseRadius * 0.76,
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()

      context.save()
      context.strokeStyle = `rgba(255, 223, 171, ${0.18 + alpha * 0.56})`
      context.lineWidth = 4 - progress * 1.8
      context.beginPath()
      context.arc(
        effect.position.x,
        effect.position.y,
        pulseRadius,
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()
    })
}
