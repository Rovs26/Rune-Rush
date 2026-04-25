import { RUNE_PICKUP_VISUALS } from '../entities/runePickup'
import type { RunePickupState } from '../types/game'

export function renderRunePickups(
  context: CanvasRenderingContext2D,
  runePickups: RunePickupState[],
) {
  runePickups.forEach((runePickup) => {
    const glowRadius = runePickup.radius * 2.5
    const ringRadius = runePickup.radius * 1.45
    const glyphRadius = runePickup.radius * 0.9

    context.save()
    context.fillStyle = RUNE_PICKUP_VISUALS.glow
    context.shadowBlur = 18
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
