import {
  ENEMY_CONFIG,
  getEnemyMaxHealth,
  getEnemyScoreValue,
} from '../core/gameConfig'
import type { EnemyState, Vector2 } from '../types/game'

export const ENEMY_VISUALS = {
  fill: '#f06b6b',
  core: '#ffd3d3',
  glow: 'rgba(240, 107, 107, 0.24)',
  stroke: '#3c1014',
} as const

export function createEnemy(
  id: number,
  position: Vector2,
  waveNumber: number,
): EnemyState {
  const maxHealth = getEnemyMaxHealth(waveNumber)

  return {
    id,
    position: { ...position },
    velocity: { x: 0, y: 0 },
    radius: ENEMY_CONFIG.radius,
    speed: ENEMY_CONFIG.baseSpeed + (waveNumber - 1) * ENEMY_CONFIG.speedPerWave,
    touchDamage: ENEMY_CONFIG.touchDamage,
    health: maxHealth,
    maxHealth,
    scoreValue: getEnemyScoreValue(waveNumber),
  }
}
