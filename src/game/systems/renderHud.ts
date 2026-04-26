import {
  ARENA_CONFIG,
  PLAYER_CLASS_CONFIG,
  SPECIAL_POWER_CONFIG,
} from '../core/gameConfig'
import type { GameState, Viewport } from '../types/game'

function getDashStatus(state: GameState) {
  if (state.player.dashDurationRemaining > 0) {
    return 'Dash Active'
  }

  if (state.player.dashCooldownRemaining > 0) {
    return `Dash ${state.player.dashCooldownRemaining.toFixed(1)}s`
  }

  return 'Dash Ready'
}

function getSpecialStatus(state: GameState) {
  const specialName = SPECIAL_POWER_CONFIG[state.player.specialPowerId].name

  if (state.player.specialCooldownRemaining > 0) {
    return `${specialName} ${state.player.specialCooldownRemaining.toFixed(1)}s`
  }

  return `${specialName} Ready`
}

function drawStatCard(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  value: string,
) {
  context.save()
  context.fillStyle = ARENA_CONFIG.panel
  context.strokeStyle = ARENA_CONFIG.panelBorder
  context.lineWidth = 1
  context.beginPath()
  context.roundRect(x, y, width, height, 18)
  context.fill()
  context.stroke()

  context.fillStyle = 'rgba(216, 229, 242, 0.76)'
  context.font = "700 11px 'Trebuchet MS', sans-serif"
  context.fillText(label.toUpperCase(), x + 14, y + 22)

  context.fillStyle = ARENA_CONFIG.text
  context.font = "700 24px 'Trebuchet MS', sans-serif"
  context.fillText(value, x + 14, y + 50)
  context.restore()
}

function drawHealthCard(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  state: GameState,
) {
  const healthRatio = Math.max(0, state.player.health) / state.player.maxHealth
  const barLeft = x + 14
  const barTop = y + height - 18
  const barWidth = width - 28

  drawStatCard(
    context,
    x,
    y,
    width,
    height,
    'Health',
    `${Math.ceil(state.player.health)} / ${state.player.maxHealth}`,
  )

  context.save()
  context.fillStyle = 'rgba(255, 255, 255, 0.08)'
  context.beginPath()
  context.roundRect(barLeft, barTop, barWidth, 8, 999)
  context.fill()

  context.fillStyle = healthRatio > 0.35 ? '#6fe4cf' : '#f7ad59'
  context.beginPath()
  context.roundRect(barLeft, barTop, barWidth * healthRatio, 8, 999)
  context.fill()
  context.restore()
}

function drawInfoStrip(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  state: GameState,
) {
  const topEntries = [
    `Class ${PLAYER_CLASS_CONFIG[state.player.playerClass].label}`,
    `Enemies ${state.enemies.length}`,
    `Timer ${state.wave.timeRemaining.toFixed(1)}s`,
  ]
  const bottomEntries = [getDashStatus(state), getSpecialStatus(state)]

  context.save()
  context.fillStyle = 'rgba(4, 8, 18, 0.76)'
  context.strokeStyle = 'rgba(216, 229, 242, 0.14)'
  context.lineWidth = 1
  context.beginPath()
  context.roundRect(x, y, width, 54, 16)
  context.fill()
  context.stroke()

  context.fillStyle = 'rgba(238, 245, 255, 0.82)'
  context.font = "600 13px 'Trebuchet MS', sans-serif"
  context.fillText(topEntries.join('   •   '), x + 14, y + 20)
  context.fillText(bottomEntries.join('   •   '), x + 14, y + 40)
  context.restore()
}

export function renderHud(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  state: GameState,
) {
  const top = 20
  const cardHeight = 74
  const healthWidth = 168
  const statWidth = 118
  const gap = 12
  const stripGap = 10
  const totalWidth = healthWidth + statWidth * 3 + gap * 3
  const left = Math.max(20, viewport.width - totalWidth - 20)

  drawHealthCard(context, left, top, healthWidth, cardHeight, state)
  drawStatCard(
    context,
    left + healthWidth + gap,
    top,
    statWidth,
    cardHeight,
    'Score',
    `${state.score}`,
  )
  drawStatCard(
    context,
    left + healthWidth + gap * 2 + statWidth,
    top,
    statWidth,
    cardHeight,
    'Wave',
    `${state.wave.number}`,
  )
  drawStatCard(
    context,
    left + healthWidth + gap * 3 + statWidth * 2,
    top,
    statWidth,
    cardHeight,
    'Runes',
    `${state.totalRunesCollected}`,
  )
  drawInfoStrip(context, left, top + cardHeight + stripGap, totalWidth, state)

  if (state.phase === 'gameOver') {
    context.save()
    context.fillStyle = 'rgba(5, 8, 20, 0.78)'
    context.fillRect(0, 0, viewport.width, viewport.height)

    context.fillStyle = ARENA_CONFIG.text
    context.textAlign = 'center'
    context.font = "700 38px 'Palatino Linotype', serif"
    context.fillText('Game Over', viewport.width / 2, viewport.height / 2 - 36)
    context.font = "600 18px 'Trebuchet MS', sans-serif"
    context.fillText(
      `Final Score: ${state.score}`,
      viewport.width / 2,
      viewport.height / 2 + 2,
    )
    context.fillText(
      `Reached Wave ${state.wave.number}`,
      viewport.width / 2,
      viewport.height / 2 + 32,
    )
    context.font = "600 15px 'Trebuchet MS', sans-serif"
    context.fillText(
      'Press R or Enter to restart',
      viewport.width / 2,
      viewport.height / 2 + 72,
    )
    context.restore()

    return
  }

  if (state.phase !== 'paused') {
    return
  }

  context.save()
  context.fillStyle = ARENA_CONFIG.pauseOverlay
  context.fillRect(0, 0, viewport.width, viewport.height)

  context.fillStyle = ARENA_CONFIG.text
  context.textAlign = 'center'
  context.font = "700 34px 'Palatino Linotype', serif"
  context.fillText('Paused', viewport.width / 2, viewport.height / 2 - 6)
  context.font = "600 15px 'Trebuchet MS', sans-serif"
  context.fillText(
    'Press Escape to resume',
    viewport.width / 2,
    viewport.height / 2 + 28,
  )
  context.restore()
}
