import { RUNE_PICKUP_VISUALS } from '../entities/runePickup'
import type { RunePickupState } from '../types/game'

export function renderRunePickups(
  context: CanvasRenderingContext2D,
  runePickups: RunePickupState[],
) {
  const now = performance.now() / 1000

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
}
