import { getGameImage, getSelectedPlayerImageKey } from '../core/assets'
import { PLAYER_VISUALS } from '../entities/player'
import type { PlayerState } from '../types/game'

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

export function renderPlayer(
  context: CanvasRenderingContext2D,
  player: PlayerState,
) {
  const speed = Math.hypot(player.velocity.x, player.velocity.y)
  const aimX = speed > 0 ? player.velocity.x / speed : 0
  const aimY = speed > 0 ? player.velocity.y / speed : -1
  const isDamaged = player.damageCooldownRemaining > 0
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
    context.strokeStyle = isDamaged ? '#fff0d1' : 'rgba(216, 229, 242, 0.82)'
    context.lineWidth = 2
    context.beginPath()
    context.arc(player.position.x, player.position.y, player.radius * 0.96, 0, Math.PI * 2)
    context.stroke()
    context.restore()

    drawClippedPlayerSprite(context, player, playerImage, isDamaged ? 0.86 : 1)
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
}
