import { FEEDBACK_CONFIG } from '../core/gameConfig'
import { getGameImage } from '../core/assets'
import { ENEMY_VISUALS } from '../entities/enemy'
import type { EnemyState } from '../types/game'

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

function drawClippedEnemySprite(
  context: CanvasRenderingContext2D,
  enemy: EnemyState,
  sprite: HTMLImageElement,
) {
  const clipRadius = enemy.radius * 0.94
  const drawSize = enemy.radius * 2.22

  context.save()
  context.beginPath()
  context.arc(enemy.position.x, enemy.position.y, clipRadius, 0, Math.PI * 2)
  context.clip()
  context.drawImage(
    sprite,
    enemy.position.x - drawSize / 2,
    enemy.position.y - drawSize / 2,
    drawSize,
    drawSize,
  )
  context.restore()
}

export function renderEnemies(
  context: CanvasRenderingContext2D,
  enemies: EnemyState[],
) {
  const now = performance.now()
  const slimeImage = getGameImage('enemy_slime')

  enemies.forEach((enemy) => {
    const speed = Math.hypot(enemy.velocity.x, enemy.velocity.y)
    const aimX = speed > 0 ? enemy.velocity.x / speed : 0
    const aimY = speed > 0 ? enemy.velocity.y / speed : 1
    const hitFlash = getFeedbackStrength(
      now,
      enemy.hitFlashUntilMs,
      FEEDBACK_CONFIG.enemyHitFlashMs,
    )

    if (slimeImage) {
      context.save()
      context.fillStyle =
        hitFlash > 0
          ? `rgba(255, 240, 209, ${0.18 + hitFlash * 0.26})`
          : ENEMY_VISUALS.glow
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * 1.72,
        0,
        Math.PI * 2,
      )
      context.shadowBlur = 16
      context.shadowColor = ENEMY_VISUALS.glow
      context.fill()
      context.restore()

      context.save()
      context.strokeStyle = 'rgba(216, 229, 242, 0.55)'
      context.lineWidth = 1.5
      context.beginPath()
      context.arc(enemy.position.x, enemy.position.y, enemy.radius * 0.98, 0, Math.PI * 2)
      context.stroke()
      context.restore()

      drawClippedEnemySprite(context, enemy, slimeImage)

      if (hitFlash > 0) {
        context.save()
        context.beginPath()
        context.arc(enemy.position.x, enemy.position.y, enemy.radius * 0.94, 0, Math.PI * 2)
        context.clip()
        context.fillStyle = `rgba(255, 244, 219, ${0.12 + hitFlash * 0.26})`
        context.fillRect(
          enemy.position.x - enemy.radius * 1.3,
          enemy.position.y - enemy.radius * 1.3,
          enemy.radius * 2.6,
          enemy.radius * 2.6,
        )
        context.restore()
      }
    } else {
      context.save()
      context.fillStyle =
        hitFlash > 0
          ? `rgba(255, 240, 209, ${0.2 + hitFlash * 0.28})`
          : ENEMY_VISUALS.glow
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * 1.9,
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()

      context.save()
      context.fillStyle =
        hitFlash > 0 ? '#f5d79d' : ENEMY_VISUALS.fill
      context.strokeStyle = ENEMY_VISUALS.stroke
      context.lineWidth = 2
      context.beginPath()
      context.arc(enemy.position.x, enemy.position.y, enemy.radius, 0, Math.PI * 2)
      context.fill()
      context.stroke()
      context.restore()

      context.save()
      context.fillStyle = ENEMY_VISUALS.core
      context.beginPath()
      context.arc(
        enemy.position.x + aimX * enemy.radius * 0.2,
        enemy.position.y + aimY * enemy.radius * 0.2,
        enemy.radius * 0.38,
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()
    }

    if (hitFlash > 0) {
      context.save()
      context.strokeStyle = `rgba(255, 240, 209, ${0.18 + hitFlash * 0.72})`
      context.lineWidth = 2
      context.beginPath()
      context.arc(
        enemy.position.x,
        enemy.position.y,
        enemy.radius * (1.02 + (1 - hitFlash) * 0.52),
        0,
        Math.PI * 2,
      )
      context.stroke()
      context.restore()
    }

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
  })
}
