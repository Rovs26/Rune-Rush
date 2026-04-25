import {
  getWaveDuration,
  getWaveEnemyCount,
} from '../core/gameConfig'
import type { ArenaBounds, GameState, WaveState } from '../types/game'
import { spawnEnemies } from './spawnEnemies'

function createWaveState(waveNumber: number): WaveState {
  const duration = getWaveDuration(waveNumber)

  return {
    number: waveNumber,
    duration,
    timeRemaining: duration,
    enemyCount: getWaveEnemyCount(waveNumber),
  }
}

export function startWave(
  waveNumber: number,
  arenaBounds: ArenaBounds,
  nextEnemyId: number,
) {
  const wave = createWaveState(waveNumber)
  const enemies = spawnEnemies(
    nextEnemyId,
    wave.number,
    wave.enemyCount,
    arenaBounds,
  )

  return {
    wave,
    enemies,
    nextEnemyId: nextEnemyId + enemies.length,
  }
}

export function updateWave(
  state: GameState,
  deltaTime: number,
) {
  state.wave.timeRemaining = Math.max(0, state.wave.timeRemaining - deltaTime)
  const didClearWave = state.enemies.length === 0
  const didTimeOut = state.wave.timeRemaining <= 0

  if (!didClearWave && !didTimeOut) {
    return 'none' as const
  }

  return didClearWave ? ('cleared' as const) : ('timedOut' as const)
}
