import { ARENA_CONFIG, GAME_TITLE, RUNE_NODES, getArenaBounds } from '../core/gameConfig'
import { getStageBackgroundImage } from '../core/assets'
import type { GameState, Viewport } from '../types/game'

function drawGrid(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  gridSize: number,
) {
  context.save()
  context.strokeStyle = ARENA_CONFIG.gridLine
  context.lineWidth = 1

  for (let x = 0; x <= viewport.width; x += gridSize) {
    context.beginPath()
    context.moveTo(x, 0)
    context.lineTo(x, viewport.height)
    context.stroke()
  }

  for (let y = 0; y <= viewport.height; y += gridSize) {
    context.beginPath()
    context.moveTo(0, y)
    context.lineTo(viewport.width, y)
    context.stroke()
  }

  context.restore()
}

function drawRunes(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  elapsed: number,
) {
  RUNE_NODES.forEach((node, index) => {
    const wobble = Math.sin(elapsed * 1.8 + node.phase) * 9
    const x = node.x * viewport.width
    const y = node.y * viewport.height + wobble
    const pulse = (Math.sin(elapsed * 3 + index) + 1) / 2

    context.save()
    context.shadowBlur = 18 + pulse * 20
    context.shadowColor = 'rgba(111, 228, 207, 0.85)'
    context.fillStyle = `rgba(111, 228, 207, ${0.72 + pulse * 0.28})`
    context.beginPath()
    context.arc(x, y, node.radius + pulse * 2, 0, Math.PI * 2)
    context.fill()
    context.restore()
  })
}

export function renderArena(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  state: GameState,
) {
  const background = context.createLinearGradient(0, 0, 0, viewport.height)
  background.addColorStop(0, ARENA_CONFIG.floorTop)
  background.addColorStop(1, ARENA_CONFIG.floorBottom)

  const bounds = getArenaBounds(viewport)
  const backgroundImage = getStageBackgroundImage(state.stage)

  context.clearRect(0, 0, viewport.width, viewport.height)

  if (backgroundImage) {
    context.drawImage(backgroundImage, 0, 0, viewport.width, viewport.height)

    context.save()
    context.fillStyle = ARENA_CONFIG.imageOverlay
    context.fillRect(0, 0, viewport.width, viewport.height)
    context.restore()
  } else {
    context.fillStyle = background
    context.fillRect(0, 0, viewport.width, viewport.height)
  }

  drawGrid(context, viewport, ARENA_CONFIG.gridSize)
  drawRunes(context, viewport, state.elapsed)

  context.save()
  context.strokeStyle = ARENA_CONFIG.arenaRing
  context.lineWidth = 2
  context.shadowColor = ARENA_CONFIG.arenaGlow
  context.shadowBlur = 42
  context.strokeRect(bounds.left, bounds.top, bounds.width, bounds.height)
  context.restore()

  context.save()
  context.fillStyle = ARENA_CONFIG.text
  context.font = "600 14px 'Trebuchet MS', sans-serif"
  context.fillText(`${GAME_TITLE} // Survival Run`, 28, 36)
  context.fillText('Move: WASD or Arrows', 28, viewport.height - 34)
  context.fillText('Auto-fire online', 28, 56)
  context.fillText('Esc: Pause   R: Restart', viewport.width - 196, viewport.height - 34)
  context.restore()
}
