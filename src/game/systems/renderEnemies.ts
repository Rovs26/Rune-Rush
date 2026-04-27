import {
  BOSS_ATTACK_CONFIG,
  FEEDBACK_CONFIG,
  SHADE_CONFIG,
  SPRITE_RENDER_CONFIG,
  SPITTER_CONFIG,
} from '../core/gameConfig'
import { getGameImage } from '../core/assets'
import {
  BAT_VISUALS,
  BOSS_VISUALS,
  BRUTE_VISUALS,
  ENEMY_VISUALS,
  SHADE_VISUALS,
  SPITTER_VISUALS,
} from '../entities/enemy'
import type { EnemyState, FeedbackEffectState } from '../types/game'

function getFeedbackStrength(
  now: number,
  untilMs: number | undefined,
  durationMs: number,
) {
  if (!untilMs) {
    return 0
  }

  return Math.max(0, Math.min(1, (untilMs - now) / durationMs))
}

function getEffectProgress(
  nowMs: number,
  startedAtMs: number,
  durationMs: number,
) {
  return Math.max(0, Math.min(1, (nowMs - startedAtMs) / Math.max(1, durationMs)))
}

function drawTelegraphLine(
  context: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  directionX: number,
  directionY: number,
  length: number,
  width: number,
  strokeStyle: string,
  fillStyle?: string,
) {
  const endX = originX + directionX * length
  const endY = originY + directionY * length

  if (fillStyle) {
    const perpendicularX = -directionY
    const perpendicularY = directionX

    context.save()
    context.fillStyle = fillStyle
    context.beginPath()
    context.moveTo(
      originX + perpendicularX * width,
      originY + perpendicularY * width,
    )
    context.lineTo(
      originX - perpendicularX * width,
      originY - perpendicularY * width,
    )
    context.lineTo(endX - perpendicularX * width, endY - perpendicularY * width)
    context.lineTo(endX + perpendicularX * width, endY + perpendicularY * width)
    context.closePath()
    context.fill()
    context.restore()
  }

  context.save()
  context.strokeStyle = strokeStyle
  context.lineWidth = width * 2
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(originX, originY)
  context.lineTo(endX, endY)
  context.stroke()
  context.restore()
}

function drawBossTelegraph(
  context: CanvasRenderingContext2D,
  enemy: EnemyState,
  now: number,
) {
  if (enemy.bossAttackState?.kind === 'root_slam') {
    const progress =
      1 -
      enemy.bossAttackState.windupRemaining /
        BOSS_ATTACK_CONFIG.rootSlam.warningDuration
    const pulse = 0.88 + progress * 0.18

    context.save()
    context.strokeStyle = `rgba(231, 199, 107, ${0.34 + progress * 0.34})`
    context.lineWidth = 4
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      BOSS_ATTACK_CONFIG.rootSlam.radius * pulse,
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()

    context.save()
    context.fillStyle = `rgba(231, 199, 107, ${0.04 + progress * 0.05})`
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      BOSS_ATTACK_CONFIG.rootSlam.radius * 0.98,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()
  }

  if (enemy.bossAttackState?.kind === 'thorn_shot') {
    const progress =
      1 -
      enemy.bossAttackState.windupRemaining /
        BOSS_ATTACK_CONFIG.thornShot.warningDuration

    context.save()
    context.strokeStyle = `rgba(177, 214, 123, ${0.28 + progress * 0.42})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      enemy.radius * (1.12 + progress * 0.12),
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()
  }

  if (enemy.bossAttackState?.kind === 'moonfang_lunge') {
    const progress =
      1 -
      enemy.bossAttackState.windupRemaining /
        BOSS_ATTACK_CONFIG.moonfangLunge.warningDuration
    const direction = enemy.bossAttackState.direction ?? { x: 0, y: 1 }

    drawTelegraphLine(
      context,
      enemy.position.x,
      enemy.position.y,
      direction.x,
      direction.y,
      BOSS_ATTACK_CONFIG.moonfangLunge.telegraphLength,
      4 + progress * 1.6,
      `rgba(238, 245, 255, ${0.28 + progress * 0.38})`,
      `rgba(167, 188, 236, ${0.06 + progress * 0.08})`,
    )

    context.save()
    context.strokeStyle = `rgba(167, 188, 236, ${0.28 + progress * 0.42})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      enemy.radius * (1.08 + progress * 0.14),
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()
  }

  if (enemy.bossAttackState?.kind === 'crystal_shard_burst') {
    const progress =
      1 -
      enemy.bossAttackState.windupRemaining /
        BOSS_ATTACK_CONFIG.crystalShardBurst.warningDuration
    const shardCount = BOSS_ATTACK_CONFIG.crystalShardBurst.projectileCount

    context.save()
    context.strokeStyle = `rgba(173, 233, 255, ${0.22 + progress * 0.44})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      enemy.radius * (1.06 + progress * 0.16),
      0,
      Math.PI * 2,
    )
    context.stroke()

    for (let index = 0; index < shardCount; index += 1) {
      const angle = (index / shardCount) * Math.PI * 2 + progress * 0.18
      context.beginPath()
      context.moveTo(enemy.position.x, enemy.position.y)
      context.lineTo(
        enemy.position.x + Math.cos(angle) * enemy.radius * 1.9,
        enemy.position.y + Math.sin(angle) * enemy.radius * 1.9,
      )
      context.stroke()
    }
    context.restore()
  }

  if (enemy.bossAttackState?.kind === 'crystal_line_blast') {
    const progress =
      1 -
      enemy.bossAttackState.windupRemaining /
        BOSS_ATTACK_CONFIG.crystalLineBlast.warningDuration
    const direction = enemy.bossAttackState.direction ?? enemy.crystalLineDirection

    drawTelegraphLine(
      context,
      enemy.position.x,
      enemy.position.y,
      direction.x,
      direction.y,
      BOSS_ATTACK_CONFIG.crystalLineBlast.range,
      BOSS_ATTACK_CONFIG.crystalLineBlast.width * (0.55 + progress * 0.18),
      `rgba(173, 233, 255, ${0.2 + progress * 0.36})`,
      `rgba(115, 214, 255, ${0.04 + progress * 0.08})`,
    )
  }

  const rootImpact = getFeedbackStrength(
    now,
    enemy.rootSlamImpactUntilMs,
    BOSS_ATTACK_CONFIG.rootSlam.impactFlashMs,
  )
  if (rootImpact > 0) {
    context.save()
    context.strokeStyle = `rgba(231, 199, 107, ${0.2 + rootImpact * 0.5})`
    context.lineWidth = 5
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      BOSS_ATTACK_CONFIG.rootSlam.radius * (1.02 + (1 - rootImpact) * 0.18),
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()
  }

  const thornCastFlash = getFeedbackStrength(
    now,
    enemy.thornShotCastUntilMs,
    BOSS_ATTACK_CONFIG.thornShot.castFlashMs,
  )
  if (thornCastFlash > 0) {
    context.save()
    context.strokeStyle = `rgba(177, 214, 123, ${0.24 + thornCastFlash * 0.44})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      enemy.radius * (1.08 + (1 - thornCastFlash) * 0.24),
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()
  }

  const moonfangLungeFlash = getFeedbackStrength(
    now,
    enemy.moonfangLungeFlashUntilMs,
    BOSS_ATTACK_CONFIG.moonfangLunge.castFlashMs,
  )
  if (moonfangLungeFlash > 0) {
    context.save()
    context.strokeStyle = `rgba(238, 245, 255, ${0.22 + moonfangLungeFlash * 0.48})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      enemy.radius * (1.04 + (1 - moonfangLungeFlash) * 0.3),
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()
  }

  const crystalShardFlash = getFeedbackStrength(
    now,
    enemy.crystalShardCastUntilMs,
    BOSS_ATTACK_CONFIG.crystalShardBurst.castFlashMs,
  )
  if (crystalShardFlash > 0) {
    context.save()
    context.strokeStyle = `rgba(173, 233, 255, ${0.18 + crystalShardFlash * 0.42})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(
      enemy.position.x,
      enemy.position.y,
      enemy.radius * (1.08 + (1 - crystalShardFlash) * 0.24),
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()
  }

  const crystalLineImpact = getFeedbackStrength(
    now,
    enemy.crystalLineImpactUntilMs,
    BOSS_ATTACK_CONFIG.crystalLineBlast.impactFlashMs,
  )
  if (crystalLineImpact > 0) {
    drawTelegraphLine(
      context,
      enemy.position.x,
      enemy.position.y,
      enemy.crystalLineDirection.x,
      enemy.crystalLineDirection.y,
      BOSS_ATTACK_CONFIG.crystalLineBlast.range,
      BOSS_ATTACK_CONFIG.crystalLineBlast.width * (0.72 + crystalLineImpact * 0.18),
      `rgba(216, 250, 255, ${0.18 + crystalLineImpact * 0.34})`,
      `rgba(173, 233, 255, ${0.04 + crystalLineImpact * 0.08})`,
    )
  }
}

function drawEnemySprite(
  context: CanvasRenderingContext2D,
  enemy: EnemyState,
  sprite: HTMLImageElement,
) {
  const maxSize =
    enemy.radius *
    (enemy.isBoss
      ? SPRITE_RENDER_CONFIG.boss.maxSizeMultiplier
      : SPRITE_RENDER_CONFIG.enemy.maxSizeMultiplier)
  const aspectRatio = sprite.naturalWidth / Math.max(1, sprite.naturalHeight)
  const drawWidth =
    aspectRatio >= 1 ? maxSize : maxSize * aspectRatio
  const drawHeight =
    aspectRatio >= 1 ? maxSize / aspectRatio : maxSize

  context.save()
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    sprite,
    enemy.position.x - drawWidth / 2,
    enemy.position.y - drawHeight / 2,
    drawWidth,
    drawHeight,
  )
  context.restore()
}

function getBossSprite(enemy: EnemyState) {
  if (enemy.enemyKind === 'moonfang_alpha') {
    return getGameImage('boss_moonfang_alpha')
  }

  if (enemy.enemyKind === 'crystal_wyrm') {
    return getGameImage('boss_crystal_wyrm')
  }

  return getGameImage('boss_elder_treant')
}

function getBossVisuals(enemy: EnemyState) {
  if (enemy.enemyKind === 'moonfang_alpha') {
    return BOSS_VISUALS.moonfang_alpha
  }

  if (enemy.enemyKind === 'crystal_wyrm') {
    return BOSS_VISUALS.crystal_wyrm
  }

  return BOSS_VISUALS.elder_treant
}

function getEnemySprite(enemy: EnemyState) {
  if (enemy.isBoss) {
    return getBossSprite(enemy)
  }

  if (enemy.enemyKind === 'bat') {
    return getGameImage('enemy_bat')
  }

  if (enemy.enemyKind === 'brute') {
    return getGameImage('enemy_brute')
  }

  if (enemy.enemyKind === 'spitter') {
    return getGameImage('enemy_spitter')
  }

  if (enemy.enemyKind === 'shade') {
    return getGameImage('enemy_shade')
  }

  return getGameImage('enemy_slime')
}

export function renderEnemies(
  context: CanvasRenderingContext2D,
  enemies: EnemyState[],
  worldEffects: FeedbackEffectState[],
) {
  const now = performance.now()

  enemies.forEach((enemy) => {
    const visuals = enemy.isBoss
      ? getBossVisuals(enemy)
      : enemy.enemyKind === 'bat'
        ? BAT_VISUALS
        : enemy.enemyKind === 'brute'
          ? BRUTE_VISUALS
          : enemy.enemyKind === 'spitter'
            ? SPITTER_VISUALS
            : enemy.enemyKind === 'shade'
              ? SHADE_VISUALS
        : ENEMY_VISUALS
    const enemyImage = getEnemySprite(enemy)
    const speed = Math.hypot(enemy.velocity.x, enemy.velocity.y)
    const aimX = speed > 0 ? enemy.velocity.x / speed : 0
    const aimY = speed > 0 ? enemy.velocity.y / speed : 1
    const hitFlash = getFeedbackStrength(
      now,
      enemy.hitFlashUntilMs,
      FEEDBACK_CONFIG.enemyHitFlashMs,
    )

    if (enemy.isBoss) {
      drawBossTelegraph(context, enemy, now)
    }

    const spitterWindupStrength =
      enemy.enemyKind === 'spitter' && enemy.spitterShootWindupRemaining > 0
        ? Math.max(
            0,
            Math.min(
              1,
              1 - enemy.spitterShootWindupRemaining / SPITTER_CONFIG.windupDuration,
            ),
          )
        : 0
    const spitterShotFlash =
      enemy.enemyKind === 'spitter'
        ? getFeedbackStrength(
            now,
            enemy.spitterShootFlashUntilMs,
            SPITTER_CONFIG.shootFlashMs,
          )
        : 0
    const shadeWarningStrength =
      enemy.enemyKind === 'shade' && enemy.shadePhase === 'warning'
        ? Math.max(
            0,
            Math.min(
              1,
              1 - enemy.shadePhaseTimeRemaining / SHADE_CONFIG.warningDuration,
            ),
          )
        : 0
    const shadeDashTrailStrength =
      enemy.enemyKind === 'shade' && enemy.shadePhase === 'dash'
        ? Math.max(
            0,
            Math.min(
              1,
              enemy.shadePhaseTimeRemaining / SHADE_CONFIG.dashDuration,
            ),
          )
        : 0
    const moonfangLungeTrailStrength =
      enemy.isBoss &&
      enemy.enemyKind === 'moonfang_alpha' &&
      enemy.moonfangLungeDurationRemaining > 0
        ? Math.max(
            0,
            Math.min(
              1,
              enemy.moonfangLungeDurationRemaining /
                BOSS_ATTACK_CONFIG.moonfangLunge.duration,
            ),
          )
        : 0

    if (spitterWindupStrength > 0) {
      context.save()
      context.strokeStyle = `rgba(182, 230, 146, ${0.22 + spitterWindupStrength * 0.48})`
      context.lineWidth = 3
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * (1.08 + spitterWindupStrength * 0.36),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()
    }

    if (shadeWarningStrength > 0) {
      context.save()
      context.strokeStyle = `rgba(173, 203, 255, ${0.24 + shadeWarningStrength * 0.52})`
      context.lineWidth = 3
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * (1.08 + shadeWarningStrength * 0.4),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()

      context.save()
      context.fillStyle = `rgba(173, 203, 255, ${0.06 + shadeWarningStrength * 0.1})`
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * (0.96 + shadeWarningStrength * 0.12),
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()
    }

    if (shadeDashTrailStrength > 0) {
      context.save()
      context.strokeStyle = `rgba(173, 203, 255, ${0.18 + shadeDashTrailStrength * 0.36})`
      context.lineWidth = 3
      context.lineCap = 'round'
      context.beginPath()
      context.moveTo(
        enemy.position.x - aimX * enemy.radius * 1.8,
        enemy.position.y - aimY * enemy.radius * 1.8,
      )
      context.lineTo(
        enemy.position.x - aimX * enemy.radius * 4.4,
        enemy.position.y - aimY * enemy.radius * 4.4,
      )
      context.stroke()
      context.restore()
    }

    if (moonfangLungeTrailStrength > 0) {
      context.save()
      context.strokeStyle = `rgba(238, 245, 255, ${0.2 + moonfangLungeTrailStrength * 0.34})`
      context.lineWidth = 4
      context.lineCap = 'round'
      context.beginPath()
      context.moveTo(
        enemy.position.x - enemy.moonfangLungeDirection.x * enemy.radius * 1.6,
        enemy.position.y - enemy.moonfangLungeDirection.y * enemy.radius * 1.6,
      )
      context.lineTo(
        enemy.position.x - enemy.moonfangLungeDirection.x * enemy.radius * 4.6,
        enemy.position.y - enemy.moonfangLungeDirection.y * enemy.radius * 4.6,
      )
      context.stroke()
      context.restore()
    }

    if (enemyImage) {
      context.save()
      context.fillStyle =
        hitFlash > 0
          ? `rgba(255, 240, 209, ${0.18 + hitFlash * 0.26})`
          : spitterWindupStrength > 0 || spitterShotFlash > 0
            ? `rgba(182, 230, 146, ${0.14 + spitterWindupStrength * 0.16 + spitterShotFlash * 0.18})`
            : shadeWarningStrength > 0 || shadeDashTrailStrength > 0
              ? `rgba(173, 203, 255, ${0.12 + shadeWarningStrength * 0.16 + shadeDashTrailStrength * 0.14})`
              : moonfangLungeTrailStrength > 0
                ? `rgba(238, 245, 255, ${0.12 + moonfangLungeTrailStrength * 0.16})`
          : visuals.glow
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius *
          (enemy.isBoss
            ? SPRITE_RENDER_CONFIG.boss.glowMultiplier
            : SPRITE_RENDER_CONFIG.enemy.glowMultiplier),
        0,
        Math.PI * 2,
      )
      context.shadowBlur = 16
      context.shadowColor = visuals.glow
      context.fill()
      context.restore()

      context.save()
      context.strokeStyle = enemy.isBoss
        ? 'rgba(231, 199, 107, 0.7)'
        : 'rgba(216, 229, 242, 0.55)'
      context.lineWidth = enemy.isBoss ? 2 : 1.5
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius *
          (enemy.isBoss
            ? SPRITE_RENDER_CONFIG.boss.outlineMultiplier
            : SPRITE_RENDER_CONFIG.enemy.outlineMultiplier),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()

      drawEnemySprite(context, enemy, enemyImage)
    } else {
      context.save()
      context.fillStyle =
        hitFlash > 0
          ? `rgba(255, 240, 209, ${0.2 + hitFlash * 0.28})`
          : spitterWindupStrength > 0 || spitterShotFlash > 0
            ? `rgba(182, 230, 146, ${0.14 + spitterWindupStrength * 0.2 + spitterShotFlash * 0.2})`
            : shadeWarningStrength > 0 || shadeDashTrailStrength > 0
              ? `rgba(173, 203, 255, ${0.14 + shadeWarningStrength * 0.18 + shadeDashTrailStrength * 0.14})`
              : moonfangLungeTrailStrength > 0
                ? `rgba(238, 245, 255, ${0.14 + moonfangLungeTrailStrength * 0.16})`
          : visuals.glow
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * (enemy.isBoss ? 2.05 : 1.9),
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()

      context.save()
      context.fillStyle =
        hitFlash > 0
          ? '#f5d79d'
          : spitterWindupStrength > 0 || spitterShotFlash > 0
            ? '#94ba70'
            : shadeWarningStrength > 0 || shadeDashTrailStrength > 0
              ? '#6d89b8'
              : moonfangLungeTrailStrength > 0
                ? '#a8b7d3'
            : visuals.fill
      context.strokeStyle = visuals.stroke
      context.lineWidth = enemy.isBoss ? 3 : 2
      context.beginPath()
      context.arc(enemy.position.x, enemy.position.y, enemy.radius, 0, Math.PI * 2)
      context.fill()
      context.stroke()
      context.restore()

      context.save()
      context.fillStyle = visuals.core
      context.beginPath()
      context.arc(
        enemy.position.x + aimX * enemy.radius * 0.2,
        enemy.position.y + aimY * enemy.radius * 0.2,
        enemy.radius * (enemy.isBoss ? 0.34 : 0.38),
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()
    }

    if (hitFlash > 0) {
      context.save()
      context.strokeStyle = `rgba(255, 240, 209, ${0.18 + hitFlash * 0.72})`
      context.lineWidth = enemy.isBoss ? 3.5 : 2
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius *
          (enemy.isBoss
            ? 1.16 + (1 - hitFlash) * 0.6
            : 1.02 + (1 - hitFlash) * 0.52),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()

      if (enemy.isBoss) {
        context.save()
        context.fillStyle = `rgba(255, 240, 209, ${0.08 + hitFlash * 0.16})`
        context.beginPath()
        context.arc(
          enemy.position.x,
          enemy.position.y,
          enemy.radius * (1.08 + (1 - hitFlash) * 0.2),
          0,
          Math.PI * 2,
        )
        context.fill()
        context.restore()
      }
    }

    if (!enemy.isBoss) {
      const healthRatio = Math.max(0, enemy.health) / enemy.maxHealth
      const barWidth = enemy.radius * 2.5
      const barHeight = 5
      const barLeft = enemy.position.x - barWidth / 2
      const barTop = enemy.position.y - enemy.radius - 14

      context.save()
      context.fillStyle = 'rgba(5, 8, 20, 0.82)'
      context.beginPath()
      context.roundRect(barLeft, barTop, barWidth, barHeight, 999)
      context.fill()
      context.fillStyle = '#6fe4cf'
      context.beginPath()
      context.roundRect(barLeft, barTop, barWidth * healthRatio, barHeight, 999)
      context.fill()
      context.restore()
    }
  })

  worldEffects
    .filter((effect) => effect.kind === 'enemy_death')
    .forEach((effect) => {
      const progress = getEffectProgress(
        now,
        effect.startedAtMs,
        effect.durationMs,
      )
      const alpha = 1 - progress
      const radius = effect.radius * (0.34 + progress * 0.96)

      context.save()
      context.fillStyle = effect.isBoss
        ? `rgba(231, 199, 107, ${0.06 + alpha * 0.14})`
        : `rgba(216, 229, 242, ${0.05 + alpha * 0.12})`
      context.beginPath()
      context.arc(effect.position.x, effect.position.y, radius * 0.68, 0, Math.PI * 2)
      context.fill()
      context.restore()

      context.save()
      context.strokeStyle = effect.isBoss
        ? `rgba(231, 199, 107, ${0.2 + alpha * 0.52})`
        : `rgba(216, 229, 242, ${0.12 + alpha * 0.42})`
      context.lineWidth = effect.isBoss ? 4 : 2.6
      context.beginPath()
      context.arc(effect.position.x, effect.position.y, radius, 0, Math.PI * 2)
      context.stroke()
      context.restore()

      context.save()
      context.strokeStyle = effect.isBoss
        ? `rgba(255, 240, 209, ${0.18 + alpha * 0.44})`
        : `rgba(255, 255, 255, ${0.1 + alpha * 0.28})`
      context.lineWidth = 2

      for (let index = 0; index < 5; index += 1) {
        const angle = (index / 5) * Math.PI * 2 + progress * 0.45
        const inner = radius * 0.46
        const outer = radius * (effect.isBoss ? 1.18 : 0.9)

        context.beginPath()
        context.moveTo(
          effect.position.x + Math.cos(angle) * inner,
          effect.position.y + Math.sin(angle) * inner,
        )
        context.lineTo(
          effect.position.x + Math.cos(angle) * outer,
          effect.position.y + Math.sin(angle) * outer,
        )
        context.stroke()
      }

      context.restore()
    })
}
