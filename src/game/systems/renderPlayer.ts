import { FEEDBACK_CONFIG } from '../core/gameConfig'
import { getGameImage, getSelectedPlayerImageKey } from '../core/assets'
import { PLAYER_VISUALS } from '../entities/player'
import type { PlayerState } from '../types/game'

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

function drawClippedPlayerSprite(
  context: CanvasRenderingContext2D,
  player: PlayerState,
  sprite: HTMLImageElement,
  alpha: number,
) {
  const clipRadius = player.radius * 0.92
  const drawSize = player.radius * 2.18

  context.save()
  context.globalAlpha = alpha
  context.beginPath()
  context.arc(player.position.x, player.position.y, clipRadius, 0, Math.PI * 2)
  context.clip()
  context.drawImage(
    sprite,
    player.position.x - drawSize / 2,
    player.position.y - drawSize / 2,
    drawSize,
    drawSize,
  )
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

export function renderPlayer(
  context: CanvasRenderingContext2D,
  player: PlayerState,
) {
  const now = performance.now()
  const speed = Math.hypot(player.velocity.x, player.velocity.y)
  const aimX = speed > 0 ? player.velocity.x / speed : 0
  const aimY = speed > 0 ? player.velocity.y / speed : -1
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
  const isDamaged = damageFlash > 0
  const fill = isDamaged ? '#f7ad59' : PLAYER_VISUALS.fill
  const core = isDamaged ? '#fff0d1' : PLAYER_VISUALS.core
  const playerImage = getGameImage(getSelectedPlayerImageKey())

  if (playerImage) {
    context.save()
    context.fillStyle = PLAYER_VISUALS.glow
    context.beginPath()
    context.arc(
      player.position.x,
      player.position.y,
      player.radius * 1.95,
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
    context.arc(player.position.x, player.position.y, player.radius * 0.96, 0, Math.PI * 2)
    context.stroke()
    context.restore()

    drawClippedPlayerSprite(
      context,
      player,
      playerImage,
      damageFlash > 0 ? 0.84 + damageFlash * 0.12 : 1,
    )

    if (damageFlash > 0) {
      context.save()
      context.beginPath()
      context.arc(player.position.x, player.position.y, player.radius * 0.92, 0, Math.PI * 2)
      context.clip()
      context.fillStyle = `rgba(255, 240, 209, ${0.08 + damageFlash * 0.18})`
      context.fillRect(
        player.position.x - player.radius * 1.2,
        player.position.y - player.radius * 1.2,
        player.radius * 2.4,
        player.radius * 2.4,
      )
      context.restore()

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
