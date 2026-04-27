import {
  FEEDBACK_CONFIG,
  PLAYER_CONFIG,
  SPECIAL_POWER_CONFIG,
  SPRITE_RENDER_CONFIG,
  VFX_RENDER_CONFIG,
} from '../core/gameConfig'
import {
  getGameImage,
  getPlayerImageKey,
  getSpecialEffectImageKey,
} from '../core/assets'
import { PLAYER_VISUALS } from '../entities/player'
import type { PlayerState, Vector2 } from '../types/game'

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

function drawPlayerSprite(
  context: CanvasRenderingContext2D,
  position: Vector2,
  radius: number,
  sprite: HTMLImageElement,
  alpha: number,
) {
  const maxSize = radius * SPRITE_RENDER_CONFIG.player.maxSizeMultiplier
  const aspectRatio = sprite.naturalWidth / Math.max(1, sprite.naturalHeight)
  const drawWidth =
    aspectRatio >= 1 ? maxSize : maxSize * aspectRatio
  const drawHeight =
    aspectRatio >= 1 ? maxSize / aspectRatio : maxSize

  context.save()
  context.globalAlpha = alpha
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    sprite,
    position.x - drawWidth / 2,
    position.y - drawHeight / 2,
    drawWidth,
    drawHeight,
  )
  context.restore()
}

function drawEffectSprite(
  context: CanvasRenderingContext2D,
  sprite: HTMLImageElement,
  position: Vector2,
  width: number,
  height: number,
  alpha: number,
  rotationRadians = 0,
) {
  context.save()
  context.translate(position.x, position.y)
  context.rotate(rotationRadians)
  context.globalAlpha = alpha
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(sprite, -width / 2, -height / 2, width, height)
  context.restore()
}

function drawPlayerDamageFlash(
  context: CanvasRenderingContext2D,
  player: PlayerState,
  strength: number,
) {
  const pulseRadius = player.radius * (1.04 + (1 - strength) * 0.24)

  context.save()
  context.strokeStyle = `rgba(247, 173, 89, ${0.22 + strength * 0.62})`
  context.lineWidth = 3
  context.beginPath()
  context.arc(player.position.x, player.position.y, pulseRadius, 0, Math.PI * 2)
  context.stroke()
  context.restore()
}

function drawRuneCollectionPulse(
  context: CanvasRenderingContext2D,
  player: PlayerState,
  strength: number,
) {
  const progress = 1 - strength
  const radius = player.radius * (1.15 + progress * 0.9)
  const sparkleOffset = radius + 4

  context.save()
  context.strokeStyle = `rgba(111, 228, 207, ${0.18 + strength * 0.45})`
  context.lineWidth = 2
  context.beginPath()
  context.arc(player.position.x, player.position.y, radius, 0, Math.PI * 2)
  context.stroke()
  context.restore()

  const sparkles = [
    { x: 0, y: -sparkleOffset },
    { x: sparkleOffset * 0.88, y: 0 },
    { x: 0, y: sparkleOffset },
    { x: -sparkleOffset * 0.88, y: 0 },
  ]

  context.save()
  context.strokeStyle = `rgba(255, 247, 220, ${0.12 + strength * 0.58})`
  context.lineWidth = 2
  sparkles.forEach((sparkle) => {
    context.beginPath()
    context.moveTo(
      player.position.x + sparkle.x * 0.76,
      player.position.y + sparkle.y * 0.76,
    )
    context.lineTo(player.position.x + sparkle.x, player.position.y + sparkle.y)
    context.stroke()
  })
  context.restore()
}

function drawDashEffect(
  context: CanvasRenderingContext2D,
  player: PlayerState,
  direction: Vector2,
  strength: number,
) {
  const trailDistance = player.radius * (1.25 + strength * 1.2)
  const trailPosition = {
    x: player.position.x - direction.x * trailDistance,
    y: player.position.y - direction.y * trailDistance,
  }
  const afterimage = getGameImage('effect_dash_afterimage')

  if (afterimage) {
    const rotation = Math.atan2(direction.y, direction.x)
    const size = player.radius * VFX_RENDER_CONFIG.dashAfterimage.scale
    drawEffectSprite(
      context,
      afterimage,
      trailPosition,
      size,
      size,
      VFX_RENDER_CONFIG.dashAfterimage.alpha * (0.45 + strength * 0.65),
      rotation,
    )
  }

  context.save()
  context.fillStyle = `rgba(111, 228, 207, ${0.08 + strength * 0.2})`
  context.beginPath()
  context.arc(
    trailPosition.x,
    trailPosition.y,
    player.radius * (0.76 + strength * 0.2),
    0,
    Math.PI * 2,
  )
  context.fill()
  context.restore()

  context.save()
  context.strokeStyle = `rgba(111, 228, 207, ${0.24 + strength * 0.4})`
  context.lineWidth = 3
  context.beginPath()
  context.arc(
    player.position.x,
    player.position.y,
    player.radius * (1.08 + (1 - strength) * 0.44),
    0,
    Math.PI * 2,
  )
  context.stroke()
  context.restore()
}

function drawSpecialPowerEffect(
  context: CanvasRenderingContext2D,
  player: PlayerState,
  strength: number,
) {
  if (!player.specialPowerId) {
    return
  }

  if (player.specialPowerId === 'arrow_volley') {
    return
  }

  const specialConfig = SPECIAL_POWER_CONFIG[player.specialPowerId]
  const effectSprite = getGameImage(getSpecialEffectImageKey(player.playerClass))
  const facingMagnitude = Math.hypot(
    player.facingDirection.x,
    player.facingDirection.y,
  )
  const facingDirection =
    facingMagnitude > 0
      ? {
          x: player.facingDirection.x / facingMagnitude,
          y: player.facingDirection.y / facingMagnitude,
        }
      : { x: 0, y: -1 }
  const effectRotation =
    Math.atan2(facingDirection.y, facingDirection.x) +
    VFX_RENDER_CONFIG.special.rotationOffset

  if (effectSprite) {
    const baseSize =
      player.specialPowerId === 'rune_burst'
        ? (specialConfig.radius ?? player.radius * 4.2) * 2
        : player.radius * VFX_RENDER_CONFIG.special.scale
    const drawSize = baseSize * (0.72 + (1 - strength) * 0.34)
    const alpha =
      VFX_RENDER_CONFIG.special.alpha * (0.48 + strength * 0.72)

    drawEffectSprite(
      context,
      effectSprite,
      player.position,
      drawSize,
      drawSize,
      alpha,
      effectRotation,
    )
  }

  if (player.specialPowerId === 'rune_burst') {
    const radius = (specialConfig.radius ?? player.radius * 4) * (0.22 + (1 - strength) * 0.78)

    context.save()
    context.strokeStyle = specialConfig.accentColor.replace('0.88', `${0.16 + strength * 0.48}`)
    context.lineWidth = 4
    context.beginPath()
    context.arc(player.position.x, player.position.y, radius, 0, Math.PI * 2)
    context.stroke()
    context.restore()

    return
  }

  if (player.specialPowerId === 'guardian_stand') {
    const radius = player.radius * (1.55 + (1 - strength) * 0.18)
    const innerRadius = player.radius * (1.18 + (1 - strength) * 0.08)

    context.save()
    context.strokeStyle = specialConfig.accentColor.replace(
      '0.9',
      `${0.22 + strength * 0.5}`,
    )
    context.lineWidth = 4
    context.beginPath()
    context.arc(player.position.x, player.position.y, radius, 0, Math.PI * 2)
    context.stroke()
    context.restore()

    context.save()
    context.fillStyle = `rgba(216, 229, 242, ${0.06 + strength * 0.14})`
    context.beginPath()
    context.arc(player.position.x, player.position.y, innerRadius, 0, Math.PI * 2)
    context.fill()
    context.restore()

    context.save()
    context.strokeStyle = `rgba(255, 255, 255, ${0.12 + strength * 0.28})`
    context.lineWidth = 2
    for (let index = 0; index < 3; index += 1) {
      const startAngle = -Math.PI / 2 + index * ((Math.PI * 2) / 3)
      context.beginPath()
      context.arc(
        player.position.x,
        player.position.y,
        radius + 4,
        startAngle,
        startAngle + Math.PI / 3,
      )
      context.stroke()
    }
    context.restore()
    return
  }

  const rayLength = player.radius * (1.8 + (1 - strength) * 2.1)
  const rayCount = 8

  context.save()
  context.strokeStyle = specialConfig.accentColor.replace('0.9', `${0.18 + strength * 0.48}`)
  context.lineWidth = 3

  for (let index = 0; index < rayCount; index += 1) {
    const angle = (index / rayCount) * Math.PI * 2
    const inner = player.radius * 0.9
    const outer = inner + rayLength
    context.beginPath()
    context.moveTo(
      player.position.x + Math.cos(angle) * inner,
      player.position.y + Math.sin(angle) * inner,
    )
    context.lineTo(
      player.position.x + Math.cos(angle) * outer,
      player.position.y + Math.sin(angle) * outer,
    )
    context.stroke()
  }

  context.restore()
}

export function renderPlayer(
  context: CanvasRenderingContext2D,
  player: PlayerState,
) {
  const now = performance.now()
  const speed = Math.hypot(player.velocity.x, player.velocity.y)
  const facingMagnitude = Math.hypot(
    player.facingDirection.x,
    player.facingDirection.y,
  )
  const aimX =
    speed > 0
      ? player.velocity.x / speed
      : facingMagnitude > 0
        ? player.facingDirection.x / facingMagnitude
        : 0
  const aimY =
    speed > 0
      ? player.velocity.y / speed
      : facingMagnitude > 0
        ? player.facingDirection.y / facingMagnitude
        : -1
  const dashStrength =
    player.dashDurationRemaining > 0
      ? player.dashDurationRemaining / PLAYER_CONFIG.dashDuration
      : 0
  const damageFlash = getFeedbackStrength(
    now,
    player.damageFlashUntilMs,
    FEEDBACK_CONFIG.playerDamageFlashMs,
  )
  const runePulse = getFeedbackStrength(
    now,
    player.runePulseUntilMs,
    FEEDBACK_CONFIG.runeCollectionPulseMs,
  )
  const specialPulse = player.specialPowerId
    ? getFeedbackStrength(
        now,
        player.specialEffectUntilMs,
        SPECIAL_POWER_CONFIG[player.specialPowerId].effectDurationMs,
      )
    : 0
  const isDamaged = damageFlash > 0
  const fill = isDamaged ? '#f7ad59' : PLAYER_VISUALS.fill
  const core = isDamaged ? '#fff0d1' : PLAYER_VISUALS.core
  const playerImage = getGameImage(getPlayerImageKey(player.playerClass))

  if (dashStrength > 0) {
    drawDashEffect(context, player, { x: aimX, y: aimY }, dashStrength)
  }

  if (specialPulse > 0) {
    drawSpecialPowerEffect(context, player, specialPulse)
  }

  if (playerImage) {
    context.save()
    context.fillStyle = PLAYER_VISUALS.glow
    context.beginPath()
    context.arc(
      player.position.x,
      player.position.y,
      player.radius * SPRITE_RENDER_CONFIG.player.glowMultiplier,
      0,
      Math.PI * 2,
    )
    context.shadowBlur = 18
    context.shadowColor = PLAYER_VISUALS.glow
    context.fill()
    context.restore()

    context.save()
    context.strokeStyle =
      damageFlash > 0
        ? `rgba(255, 240, 209, ${0.4 + damageFlash * 0.5})`
        : 'rgba(216, 229, 242, 0.82)'
    context.lineWidth = 2
    context.beginPath()
    context.arc(
      player.position.x,
      player.position.y,
      player.radius * SPRITE_RENDER_CONFIG.player.outlineMultiplier,
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()

    drawPlayerSprite(
      context,
      player.position,
      player.radius,
      playerImage,
      dashStrength > 0
        ? 0.72 + dashStrength * 0.18
        : damageFlash > 0
          ? 0.84 + damageFlash * 0.12
          : 1,
    )

    if (damageFlash > 0) {
      drawPlayerDamageFlash(context, player, damageFlash)
    }

    if (runePulse > 0) {
      drawRuneCollectionPulse(context, player, runePulse)
    }

    return
  }

  context.save()
  context.fillStyle = PLAYER_VISUALS.glow
  context.beginPath()
  context.arc(
    player.position.x,
    player.position.y,
    player.radius * 2.2,
    0,
    Math.PI * 2,
  )
  context.fill()
  context.restore()

  context.save()
  context.fillStyle = fill
  context.beginPath()
  context.arc(player.position.x, player.position.y, player.radius, 0, Math.PI * 2)
  context.fill()
  context.restore()

  context.save()
  context.fillStyle = core
  context.beginPath()
  context.arc(
    player.position.x - aimX * 2,
    player.position.y - aimY * 2,
    player.radius * 0.42,
    0,
    Math.PI * 2,
  )
  context.fill()
  context.restore()

  context.save()
  context.strokeStyle = PLAYER_VISUALS.facing
  context.lineWidth = 3
  context.beginPath()
  context.moveTo(player.position.x, player.position.y)
  context.lineTo(
    player.position.x + aimX * player.radius * 0.9,
    player.position.y + aimY * player.radius * 0.9,
  )
  context.stroke()
  context.restore()

  if (damageFlash > 0) {
    drawPlayerDamageFlash(context, player, damageFlash)
  }

  if (runePulse > 0) {
    drawRuneCollectionPulse(context, player, runePulse)
  }
}
