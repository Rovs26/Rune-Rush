import {
  ARENA_CONFIG,
  PLAYER_CLASS_CONFIG,
  SPECIAL_POWER_CONFIG,
  WEAPON_CONFIG,
} from '../core/gameConfig'
import type { GameState, Viewport } from '../types/game'

function getDashStatus(state: GameState) {
  if (state.player.dashDurationRemaining > 0) {
    return 'Dash: Active'
  }

  if (state.player.dashCooldownRemaining > 0) {
    return `Dash: ${state.player.dashCooldownRemaining.toFixed(1)}s`
  }

  return 'Dash: Ready'
}

function getSpecialStatus(state: GameState) {
  if (!state.player.specialPowerId) {
    return 'Special: Pending'
  }

  const specialName = SPECIAL_POWER_CONFIG[state.player.specialPowerId].name

  if (state.player.specialCooldownRemaining > 0) {
    return `${specialName}: ${state.player.specialCooldownRemaining.toFixed(1)}s`
  }

  return `${specialName}: Ready`
}

function getActiveBoss(state: GameState) {
  return state.enemies.find((enemy) => enemy.isBoss) ?? null
}

function getBossAttackStatus(state: GameState) {
  const boss = getActiveBoss(state)

  if (!boss) {
    return null
  }

  if (boss.bossAttackState?.kind === 'root_slam') {
    return `Root Slam ${boss.bossAttackState.windupRemaining.toFixed(1)}s`
  }

  if (boss.bossAttackState?.kind === 'thorn_shot') {
    return `Thorn Shot ${boss.bossAttackState.windupRemaining.toFixed(1)}s`
  }

  if (boss.bossAttackState?.kind === 'moonfang_lunge') {
    return `Lunge ${boss.bossAttackState.windupRemaining.toFixed(1)}s`
  }

  if (boss.bossAttackState?.kind === 'crystal_shard_burst') {
    return `Shard Burst ${boss.bossAttackState.windupRemaining.toFixed(1)}s`
  }

  if (boss.bossAttackState?.kind === 'crystal_line_blast') {
    return `Crystal Beam ${boss.bossAttackState.windupRemaining.toFixed(1)}s`
  }

  if (boss.enemyKind === 'moonfang_alpha') {
    if (boss.moonfangLungeDurationRemaining > 0) {
      return `Lunge Active ${boss.moonfangLungeDurationRemaining.toFixed(1)}s`
    }

    return `Lunge ${boss.moonfangLungeCooldownRemaining.toFixed(1)}s`
  }

  if (boss.enemyKind === 'crystal_wyrm') {
    return `Shards ${boss.crystalShardCooldownRemaining.toFixed(1)}s • Beam ${boss.crystalLineCooldownRemaining.toFixed(1)}s`
  }

  return `Slam ${boss.rootSlamCooldownRemaining.toFixed(1)}s • Thorns ${boss.thornShotCooldownRemaining.toFixed(1)}s`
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
  const activeBoss = getActiveBoss(state)
  const primaryStatus =
    state.phase === 'market'
      ? `Market open • Stage ${state.marketState.pendingWaveNumber ?? state.wave.number + 1} next`
      : activeBoss
        ? `${activeBoss.name} active`
        : `Stage timer ${state.wave.timeRemaining.toFixed(1)}s`
  const remainingLabel = state.wave.isBossStage
    ? `Enemies left ${state.enemies.length}`
    : `Enemies left ${state.enemies.length}/${state.wave.enemyCount}`
  const topEntries = [
    `Class ${PLAYER_CLASS_CONFIG[state.player.playerClass].label}`,
    `Weapon ${WEAPON_CONFIG[state.player.currentWeaponId].name} Lv ${Math.max(1, state.player.weaponLevels[state.player.currentWeaponId] ?? 0)} (${WEAPON_CONFIG[state.player.currentWeaponId].traitTags[0]})`,
    remainingLabel,
    primaryStatus,
  ]
  const bottomEntries =
    state.phase === 'market'
      ? [`Runes ${state.currentRunes}`, 'Market paused']
      : [getDashStatus(state), getSpecialStatus(state)]
  const bossStatus = getBossAttackStatus(state)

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
  context.fillText(
    bossStatus ? bossStatus : bottomEntries.join('   •   '),
    x + 14,
    y + 40,
  )
  context.restore()
}

function drawBossHealthBar(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  state: GameState,
  boss: NonNullable<ReturnType<typeof getActiveBoss>>,
) {
  const width = Math.min(380, viewport.width - 40)
  const height = 48
  const x = (viewport.width - width) / 2
  const y = 20
  const healthRatio = Math.max(0, boss.health) / boss.maxHealth

  context.save()
  context.fillStyle = 'rgba(6, 10, 20, 0.9)'
  context.strokeStyle = 'rgba(231, 199, 107, 0.34)'
  context.lineWidth = 1.5
  context.beginPath()
  context.roundRect(x, y, width, height, 18)
  context.fill()
  context.stroke()

  context.fillStyle = 'rgba(231, 199, 107, 0.84)'
  context.font = "700 12px 'Trebuchet MS', sans-serif"
  context.textAlign = 'left'
  context.fillText(`${boss.name.toUpperCase()}  •  STAGE ${state.stage}`, x + 16, y + 18)

  context.fillStyle = 'rgba(255, 255, 255, 0.08)'
  context.beginPath()
  context.roundRect(x + 16, y + 26, width - 32, 10, 999)
  context.fill()

  context.fillStyle = '#b6d97f'
  context.beginPath()
  context.roundRect(x + 16, y + 26, (width - 32) * healthRatio, 10, 999)
  context.fill()

  context.fillStyle = ARENA_CONFIG.text
  context.font = "600 13px 'Trebuchet MS', sans-serif"
  context.textAlign = 'right'
  context.fillText(
    `${Math.ceil(boss.health)} / ${boss.maxHealth}`,
    x + width - 16,
    y + 19,
  )
  context.textAlign = 'left'
  context.fillStyle = 'rgba(238, 245, 255, 0.72)'
  context.font = "600 11px 'Trebuchet MS', sans-serif"
  context.fillText(
    getBossAttackStatus(state) ?? 'Boss active',
    x + 16,
    y + 42,
  )
  context.restore()
}

export function renderHud(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  state: GameState,
) {
  const activeBoss = getActiveBoss(state)
  const top = activeBoss ? 78 : 20
  const cardHeight = 74
  const healthWidth = 168
  const statWidth = 118
  const gap = 12
  const stripGap = 10
  const totalWidth = healthWidth + statWidth * 3 + gap * 3
  const left = Math.max(20, viewport.width - totalWidth - 20)

  if (activeBoss) {
    drawBossHealthBar(context, viewport, state, activeBoss)
  }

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
    'Stage',
    `${state.stage}`,
  )
  drawStatCard(
    context,
    left + healthWidth + gap * 3 + statWidth * 2,
    top,
    statWidth,
    cardHeight,
    'Runes',
    `${state.currentRunes}`,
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
      `Reached Stage ${state.stage}`,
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
