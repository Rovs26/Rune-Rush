import { RUNE_PICKUP_VISUALS } from '../entities/runePickup'
import type { FeedbackEffectState, RunePickupState } from '../types/game'

function getEffectProgress(
  nowMs: number,
  startedAtMs: number,
  durationMs: number,
) {
  return Math.max(0, Math.min(1, (nowMs - startedAtMs) / Math.max(1, durationMs)))
}

export function renderRunePickups(
  context: CanvasRenderingContext2D,
  runePickups: RunePickupState[],
  worldEffects: FeedbackEffectState[],
) {
  const nowMs = performance.now()
  const now = nowMs / 1000

  runePickups.forEach((runePickup) => {
    const pulse = (Math.sin(now * 5 + runePickup.id * 0.8) + 1) / 2
    const glowRadius = runePickup.radius * (2.25 + pulse * 0.45)
    const ringRadius = runePickup.radius * (1.28 + pulse * 0.22)
    const glyphRadius = runePickup.radius * (0.82 + pulse * 0.14)

    context.save()
    context.fillStyle = RUNE_PICKUP_VISUALS.glow
    context.shadowBlur = 14 + pulse * 8
    context.shadowColor = RUNE_PICKUP_VISUALS.glow
    context.beginPath()
    context.arc(
      runePickup.position.x,
      runePickup.position.y,
      glowRadius,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()

    context.save()
    context.strokeStyle = RUNE_PICKUP_VISUALS.ring
    context.lineWidth = 2
    context.beginPath()
    context.arc(
      runePickup.position.x,
      runePickup.position.y,
      ringRadius,
      0,
      Math.PI * 2,
    )
    context.stroke()
    context.restore()

    context.save()
    context.fillStyle = RUNE_PICKUP_VISUALS.fill
    context.beginPath()
    context.arc(
      runePickup.position.x,
      runePickup.position.y,
      runePickup.radius * 1.08,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()

    context.save()
    context.fillStyle = '#fff7dc'
    context.beginPath()
    context.moveTo(runePickup.position.x, runePickup.position.y - glyphRadius)
    context.lineTo(runePickup.position.x + glyphRadius * 0.62, runePickup.position.y)
    context.lineTo(runePickup.position.x, runePickup.position.y + glyphRadius)
    context.lineTo(runePickup.position.x - glyphRadius * 0.62, runePickup.position.y)
    context.closePath()
    context.fill()
    context.restore()

    context.save()
    context.fillStyle = RUNE_PICKUP_VISUALS.core
    context.beginPath()
    context.arc(
      runePickup.position.x,
      runePickup.position.y,
      runePickup.radius * 0.24,
      0,
      Math.PI * 2,
    )
    context.fill()
    context.restore()
  })

  worldEffects
    .filter((effect) => effect.kind === 'rune_sparkle')
    .forEach((effect) => {
      const progress = getEffectProgress(
        nowMs,
        effect.startedAtMs,
        effect.durationMs,
      )
      const alpha = 1 - progress
      const sparkleRadius = effect.radius * (0.2 + progress)

      context.save()
      context.strokeStyle = `rgba(255, 247, 220, ${0.12 + alpha * 0.56})`
      context.lineWidth = 2

      for (let index = 0; index < 4; index += 1) {
        const angle = (index / 4) * Math.PI * 2 + progress * 0.6
        const inner = sparkleRadius * 0.45
        const outer = sparkleRadius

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

      context.save()
      context.fillStyle = `rgba(111, 228, 207, ${0.08 + alpha * 0.18})`
      context.beginPath()
      context.arc(
        effect.position.x,
        effect.position.y,
        sparkleRadius * 0.55,
        0,
        Math.PI * 2,
      )
      context.fill()
      context.restore()
    })
}
