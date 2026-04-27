import {
  BAT_CONFIG,
  BOSS_CONFIG,
  BRUTE_CONFIG,
  ENEMY_CONFIG,
  SHADE_CONFIG,
  SPITTER_CONFIG,
  getBossKindForStage,
  getBossMaxHealth,
  getBossScoreValue,
  getBatMaxHealth,
  getBatScoreValue,
  getBruteMaxHealth,
  getBruteScoreValue,
  getEnemyMaxHealth,
  getEnemyScoreValue,
  getShadeMaxHealth,
  getShadeScoreValue,
  getSpitterMaxHealth,
  getSpitterScoreValue,
} from '../core/gameConfig'
import type { BossKind, EnemyKind, EnemyState, Vector2 } from '../types/game'

export const ENEMY_VISUALS = {
  fill: '#f06b6b',
  core: '#ffd3d3',
  glow: 'rgba(240, 107, 107, 0.24)',
  stroke: '#3c1014',
} as const

export const BAT_VISUALS = {
  fill: '#b18bf4',
  core: '#efe3ff',
  glow: 'rgba(177, 139, 244, 0.24)',
  stroke: '#2a1947',
} as const

export const BRUTE_VISUALS = {
  fill: '#8f6c50',
  core: '#eed8c6',
  glow: 'rgba(190, 141, 101, 0.24)',
  stroke: '#3e2818',
} as const

export const SPITTER_VISUALS = {
  fill: '#67925b',
  core: '#dbf2c8',
  glow: 'rgba(136, 189, 112, 0.22)',
  stroke: '#20311d',
} as const

export const SHADE_VISUALS = {
  fill: '#4a638d',
  core: '#e2eeff',
  glow: 'rgba(110, 151, 225, 0.2)',
  stroke: '#16233d',
} as const

export const BOSS_VISUALS = {
  elder_treant: {
    fill: '#7e8f52',
    core: '#d9ebb0',
    glow: 'rgba(177, 214, 123, 0.22)',
    stroke: '#21311a',
  },
  moonfang_alpha: {
    fill: '#7286aa',
    core: '#eef3ff',
    glow: 'rgba(167, 188, 236, 0.22)',
    stroke: '#1d243a',
  },
  crystal_wyrm: {
    fill: '#6f99c6',
    core: '#e6fbff',
    glow: 'rgba(115, 214, 255, 0.24)',
    stroke: '#173447',
  },
} as const satisfies Record<
  BossKind,
  {
    fill: string
    core: string
    glow: string
    stroke: string
  }
>

export function createEnemy(
  id: number,
  position: Vector2,
  waveNumber: number,
  enemyKind: Extract<EnemyKind, 'slime' | 'bat' | 'brute' | 'spitter' | 'shade'> = 'slime',
): EnemyState {
  const isBat = enemyKind === 'bat'
  const isBrute = enemyKind === 'brute'
  const isSpitter = enemyKind === 'spitter'
  const isShade = enemyKind === 'shade'
  const maxHealth = isBat
    ? getBatMaxHealth(waveNumber)
    : isBrute
      ? getBruteMaxHealth(waveNumber)
      : isSpitter
        ? getSpitterMaxHealth(waveNumber)
        : isShade
          ? getShadeMaxHealth(waveNumber)
      : getEnemyMaxHealth(waveNumber)
  const baseSpeed = ENEMY_CONFIG.baseSpeed + (waveNumber - 1) * ENEMY_CONFIG.speedPerWave

  return {
    id,
    enemyKind,
    isBoss: false,
    name: isBat
      ? 'Bat'
      : isBrute
        ? 'Brute'
        : isSpitter
          ? 'Spitter'
          : isShade
            ? 'Shade'
            : 'Slime',
    position: { ...position },
    velocity: { x: 0, y: 0 },
    radius: isBat
      ? ENEMY_CONFIG.radius * BAT_CONFIG.radiusMultiplier
      : isBrute
        ? ENEMY_CONFIG.radius * BRUTE_CONFIG.radiusMultiplier
        : isSpitter
          ? ENEMY_CONFIG.radius * SPITTER_CONFIG.radiusMultiplier
          : isShade
            ? ENEMY_CONFIG.radius * SHADE_CONFIG.radiusMultiplier
        : ENEMY_CONFIG.radius,
    speed: isBat
      ? baseSpeed * BAT_CONFIG.speedMultiplier
      : isBrute
        ? baseSpeed * BRUTE_CONFIG.speedMultiplier
        : isSpitter
          ? baseSpeed * SPITTER_CONFIG.speedMultiplier
          : isShade
            ? baseSpeed * SHADE_CONFIG.speedMultiplier
        : baseSpeed,
    touchDamage: isBat
      ? Math.round(ENEMY_CONFIG.touchDamage * BAT_CONFIG.touchDamageMultiplier)
      : isBrute
        ? Math.round(ENEMY_CONFIG.touchDamage * BRUTE_CONFIG.touchDamageMultiplier)
        : isSpitter
          ? Math.round(ENEMY_CONFIG.touchDamage * SPITTER_CONFIG.touchDamageMultiplier)
          : isShade
            ? Math.round(ENEMY_CONFIG.touchDamage * SHADE_CONFIG.touchDamageMultiplier)
        : ENEMY_CONFIG.touchDamage,
    health: maxHealth,
    maxHealth,
    scoreValue: isBat
      ? getBatScoreValue(waveNumber)
      : isBrute
        ? getBruteScoreValue(waveNumber)
        : isSpitter
          ? getSpitterScoreValue(waveNumber)
          : isShade
            ? getShadeScoreValue(waveNumber)
        : getEnemyScoreValue(waveNumber),
    bossAttackState: null,
    rootSlamCooldownRemaining: 0,
    thornShotCooldownRemaining: 0,
    moonfangLungeCooldownRemaining: 0,
    moonfangLungeDurationRemaining: 0,
    moonfangLungeDirection: { x: 0, y: 1 },
    crystalShardCooldownRemaining: 0,
    crystalLineCooldownRemaining: 0,
    crystalLineDirection: { x: 0, y: 1 },
    spitterShootCooldownRemaining: isSpitter
      ? SPITTER_CONFIG.shootCooldown * (0.35 + Math.random() * 0.4)
      : 0,
    spitterShootWindupRemaining: 0,
    shadePhase: 'normal',
    shadePhaseTimeRemaining: isShade
      ? SHADE_CONFIG.normalDuration * (0.75 + Math.random() * 0.5)
      : 0,
    shadeDashDirection: { x: 0, y: 1 },
    movementPhase: Math.random() * Math.PI * 2,
    knockbackReceivedMultiplier: isBrute
      ? BRUTE_CONFIG.knockbackReceivedMultiplier
      : 1,
  }
}

export function createBossEnemy(
  id: number,
  position: Vector2,
  stageNumber: number,
): EnemyState {
  const bossKind = getBossKindForStage(stageNumber)
  const bossConfig = BOSS_CONFIG[bossKind]
  const maxHealth = getBossMaxHealth(stageNumber)
  const baseEnemySpeed =
    ENEMY_CONFIG.baseSpeed + (stageNumber - 1) * ENEMY_CONFIG.speedPerWave

  return {
    id,
    enemyKind: bossKind,
    isBoss: true,
    name: bossConfig.name,
    position: { ...position },
    velocity: { x: 0, y: 0 },
    radius: ENEMY_CONFIG.radius * bossConfig.radiusMultiplier,
    speed: baseEnemySpeed * bossConfig.speedMultiplier,
    touchDamage: bossConfig.touchDamage,
    health: maxHealth,
    maxHealth,
    scoreValue: getBossScoreValue(stageNumber),
    bossAttackState: null,
    rootSlamCooldownRemaining: bossKind === 'elder_treant' ? 2 : 0,
    thornShotCooldownRemaining: bossKind === 'elder_treant' ? 1.4 : 0,
    moonfangLungeCooldownRemaining: bossKind === 'moonfang_alpha' ? 1.4 : 0,
    moonfangLungeDurationRemaining: 0,
    moonfangLungeDirection: { x: 0, y: 1 },
    crystalShardCooldownRemaining: bossKind === 'crystal_wyrm' ? 1.1 : 0,
    crystalLineCooldownRemaining: bossKind === 'crystal_wyrm' ? 2.1 : 0,
    crystalLineDirection: { x: 0, y: 1 },
    spitterShootCooldownRemaining: 0,
    spitterShootWindupRemaining: 0,
    shadePhase: 'normal',
    shadePhaseTimeRemaining: 0,
    shadeDashDirection: { x: 0, y: 1 },
    movementPhase: 0,
    knockbackReceivedMultiplier: 1,
  }
}
