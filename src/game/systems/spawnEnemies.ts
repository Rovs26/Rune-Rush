import { ENEMY_CONFIG } from '../core/gameConfig'
import { createEnemy } from '../entities/enemy'
import type { ArenaBounds, EnemyState } from '../types/game'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function getPerimeterSpawnPoint(
  arenaBounds: ArenaBounds,
  radius: number,
  progress: number,
) {
  const inset = radius + ENEMY_CONFIG.spawnInset
  const width = Math.max(1, arenaBounds.width - inset * 2)
  const height = Math.max(1, arenaBounds.height - inset * 2)
  const perimeter = width * 2 + height * 2
  const distance = progress * perimeter

  if (distance < width) {
    return {
      x: arenaBounds.left + inset + distance,
      y: arenaBounds.top + inset,
    }
  }

  if (distance < width + height) {
    return {
      x: arenaBounds.right - inset,
      y: arenaBounds.top + inset + (distance - width),
    }
  }

  if (distance < width * 2 + height) {
    return {
      x: arenaBounds.right - inset - (distance - width - height),
      y: arenaBounds.bottom - inset,
    }
  }

  return {
    x: arenaBounds.left + inset,
    y: arenaBounds.bottom - inset - (distance - width * 2 - height),
  }
}

export function spawnEnemies(
  startId: number,
  waveNumber: number,
  enemyCount: number,
  arenaBounds: ArenaBounds,
): EnemyState[] {
  return Array.from({ length: enemyCount }, (_, index) => {
    const baseProgress = (index + 0.5) / enemyCount
    const jitter = ((Math.random() * 2 - 1) * ENEMY_CONFIG.spawnJitter) /
      (arenaBounds.width + arenaBounds.height)
    const progress = (baseProgress + jitter + 1) % 1
    const enemy = createEnemy(
      startId + index,
      getPerimeterSpawnPoint(arenaBounds, ENEMY_CONFIG.radius, progress),
      waveNumber,
    )

    enemy.position.x = clamp(
      enemy.position.x,
      arenaBounds.left + enemy.radius,
      arenaBounds.right - enemy.radius,
    )
    enemy.position.y = clamp(
      enemy.position.y,
      arenaBounds.top + enemy.radius,
      arenaBounds.bottom - enemy.radius,
    )

    return enemy
  })
}
