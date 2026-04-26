import {
  BAT_CONFIG,
  BRUTE_CONFIG,
  ENEMY_CONFIG,
  SHADE_CONFIG,
  SPITTER_CONFIG,
  getNormalEnemySpawnWeights,
  isBossStage,
} from '../core/gameConfig'
import { createBossEnemy, createEnemy } from '../entities/enemy'
import type { ArenaBounds, EnemyState, NormalEnemyKind } from '../types/game'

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

function pickEnemyKind(stageNumber: number): NormalEnemyKind {
  const weights = getNormalEnemySpawnWeights(stageNumber)
  const roll = Math.random()
  let cumulativeWeight = 0

  for (const { kind, weight } of weights) {
    cumulativeWeight += weight

    if (roll <= cumulativeWeight) {
      return kind
    }
  }

  return weights[weights.length - 1].kind
}

export function spawnEnemies(
  startId: number,
  waveNumber: number,
  enemyCount: number,
  arenaBounds: ArenaBounds,
): EnemyState[] {
  if (isBossStage(waveNumber)) {
    const provisionalBoss = createBossEnemy(startId, { x: 0, y: 0 }, waveNumber)
    const boss = createBossEnemy(
      startId,
      getPerimeterSpawnPoint(
        arenaBounds,
        provisionalBoss.radius,
        0.18,
      ),
      waveNumber,
    )

    boss.position.x = clamp(
      boss.position.x,
      arenaBounds.left + boss.radius,
      arenaBounds.right - boss.radius,
    )
    boss.position.y = clamp(
      boss.position.y,
      arenaBounds.top + boss.radius,
      arenaBounds.bottom - boss.radius,
    )

    return [boss]
  }

  return Array.from({ length: enemyCount }, (_, index) => {
    const baseProgress = (index + 0.5) / enemyCount
    const jitter = ((Math.random() * 2 - 1) * ENEMY_CONFIG.spawnJitter) /
      (arenaBounds.width + arenaBounds.height)
    const progress = (baseProgress + jitter + 1) % 1
    const enemyKind = pickEnemyKind(waveNumber)
    const radius =
      enemyKind === 'bat'
        ? ENEMY_CONFIG.radius * BAT_CONFIG.radiusMultiplier
        : enemyKind === 'brute'
          ? ENEMY_CONFIG.radius * BRUTE_CONFIG.radiusMultiplier
          : enemyKind === 'spitter'
            ? ENEMY_CONFIG.radius * SPITTER_CONFIG.radiusMultiplier
            : enemyKind === 'shade'
              ? ENEMY_CONFIG.radius * SHADE_CONFIG.radiusMultiplier
        : ENEMY_CONFIG.radius
    const enemy = createEnemy(
      startId + index,
      getPerimeterSpawnPoint(arenaBounds, radius, progress),
      waveNumber,
      enemyKind,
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
