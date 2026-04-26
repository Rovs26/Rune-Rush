import type {
  ArenaBounds,
  PlayerClass,
  SpecialPowerId,
  Vector2,
  Viewport,
} from '../types/game'

export const GAME_TITLE = 'Rune Rush'
export const MAX_FRAME_DELTA = 1 / 20

export const ARENA_CONFIG = {
  gridSize: 48,
  edgePadding: 28,
  floorTop: '#0b1527',
  floorBottom: '#06101c',
  gridLine: 'rgba(148, 163, 184, 0.055)',
  arenaGlow: 'rgba(111, 228, 207, 0.12)',
  arenaRing: 'rgba(111, 228, 207, 0.46)',
  text: '#eef5ff',
  panel: 'rgba(4, 8, 18, 0.84)',
  panelBorder: 'rgba(216, 229, 242, 0.18)',
  pauseOverlay: 'rgba(5, 8, 20, 0.58)',
} as const

export const PLAYER_CONFIG = {
  radius: 18,
  speed: 260,
  maxHealth: 100,
  damageCooldown: 0.55,
  dashDuration: 0.18,
  dashCooldown: 2,
  dashSpeedMultiplier: 4,
  autoFireCooldown: 0.42,
  projectileDamage: 16,
  baseRuneMagnetRadius: 120,
} as const

export const PLAYER_CLASS_CONFIG: Record<
  PlayerClass,
  {
    label: string
    specialPowerId: SpecialPowerId
    maxHealth: number
    moveSpeedMultiplier: number
    damageMultiplier: number
    fireCooldownMultiplier: number
    dashCooldownMultiplier: number
    magnetRadiusMultiplier: number
  }
> = {
  adventurer: {
    label: 'Adventurer',
    specialPowerId: 'rune_burst',
    maxHealth: 100,
    moveSpeedMultiplier: 1,
    damageMultiplier: 1,
    fireCooldownMultiplier: 1,
    dashCooldownMultiplier: 0.85,
    magnetRadiusMultiplier: 1,
  },
  mage: {
    label: 'Mage',
    specialPowerId: 'arcane_nova',
    maxHealth: 80,
    moveSpeedMultiplier: 0.92,
    damageMultiplier: 1.35,
    fireCooldownMultiplier: 1.12,
    dashCooldownMultiplier: 1,
    magnetRadiusMultiplier: 1.25,
  },
}

export const SPECIAL_POWER_CONFIG: Record<
  SpecialPowerId,
  {
    name: string
    cooldown: number
    effectDurationMs: number
    accentColor: string
    radius?: number
    damage?: number
    knockback?: number
    projectileCount?: number
    projectileDamage?: number
    projectileSpeedMultiplier?: number
    projectileLifetimeMultiplier?: number
  }
> = {
  rune_burst: {
    name: 'Rune Burst',
    cooldown: 8,
    effectDurationMs: 280,
    accentColor: 'rgba(111, 228, 207, 0.88)',
    radius: 110,
    damage: 12,
    knockback: 95,
  },
  arcane_nova: {
    name: 'Arcane Nova',
    cooldown: 10,
    effectDurationMs: 260,
    accentColor: 'rgba(192, 214, 255, 0.9)',
    projectileCount: 10,
    projectileDamage: 18,
    projectileSpeedMultiplier: 0.82,
    projectileLifetimeMultiplier: 0.9,
  },
}

export const ENEMY_CONFIG = {
  radius: 13,
  baseSpeed: 74,
  speedPerWave: 4,
  baseHealth: 30,
  healthPerTier: 8,
  healthTierEvery: 3,
  touchDamage: 10,
  separationDistance: 34,
  separationForce: 1.2,
  spawnInset: 18,
  spawnJitter: 18,
  baseScoreValue: 20,
  scorePerWave: 4,
} as const

export const PROJECTILE_CONFIG = {
  radius: 5,
  speed: 450,
  lifetime: 1.25,
  spawnOffset: 24,
} as const

export const RUNE_PICKUP_CONFIG = {
  radius: 8,
  dropChance: 0.58,
  scoreBonus: 12,
  collectionRadius: 14,
  magnetSpeed: 180,
} as const

export const FEEDBACK_CONFIG = {
  playerDamageFlashMs: 150,
  enemyHitFlashMs: 120,
  runeCollectionPulseMs: 220,
} as const

export const AUDIO_CONFIG = {
  masterVolume: 0.8,
  effects: {
    shoot: {
      volume: 0.12,
      minIntervalMs: 70,
    },
    hit: {
      volume: 0.14,
      minIntervalMs: 45,
    },
    rune: {
      volume: 0.18,
      minIntervalMs: 60,
    },
    playerHit: {
      volume: 0.18,
      minIntervalMs: 140,
    },
    upgrade: {
      volume: 0.2,
      minIntervalMs: 180,
    },
    special: {
      volume: 0.2,
      minIntervalMs: 180,
    },
    gameOver: {
      volume: 0.24,
      minIntervalMs: 300,
    },
  },
} as const

export const UPGRADE_CONFIG = {
  choicesPerWave: 3,
  moveSpeedIncrease: 24,
  fireCooldownReduction: 0.05,
  minFireCooldown: 0.14,
  projectileDamageIncrease: 5,
  maxHealthIncrease: 20,
  healAmount: 32,
  runeMagnetRadiusIncrease: 34,
} as const

export const WAVE_CONFIG = {
  baseEnemyCount: 4,
  enemiesPerWave: 2,
  baseDuration: 10,
  durationPerWave: 1.4,
  maxDuration: 18,
} as const

export const RUNE_NODES = [
  { x: 0.22, y: 0.22, radius: 8, phase: 0.1 },
  { x: 0.72, y: 0.18, radius: 10, phase: 1.1 },
  { x: 0.83, y: 0.48, radius: 7, phase: 2.4 },
  { x: 0.3, y: 0.7, radius: 9, phase: 3.2 },
  { x: 0.62, y: 0.76, radius: 8, phase: 4.4 },
] as const

export function getArenaBounds(viewport: Viewport): ArenaBounds {
  const left = ARENA_CONFIG.edgePadding
  const top = ARENA_CONFIG.edgePadding
  const right = viewport.width - ARENA_CONFIG.edgePadding
  const bottom = viewport.height - ARENA_CONFIG.edgePadding

  return {
    left,
    right,
    top,
    bottom,
    width: right - left,
    height: bottom - top,
  }
}

export function getPlayerSpawnPosition(viewport: Viewport): Vector2 {
  const bounds = getArenaBounds(viewport)

  return {
    x: bounds.left + bounds.width / 2,
    y: bounds.top + bounds.height / 2,
  }
}

export function getWaveEnemyCount(waveNumber: number) {
  return WAVE_CONFIG.baseEnemyCount + (waveNumber - 1) * WAVE_CONFIG.enemiesPerWave
}

export function getWaveDuration(waveNumber: number) {
  return Math.min(
    WAVE_CONFIG.baseDuration + (waveNumber - 1) * WAVE_CONFIG.durationPerWave,
    WAVE_CONFIG.maxDuration,
  )
}

export function getEnemyMaxHealth(waveNumber: number) {
  const healthTier = Math.floor((waveNumber - 1) / ENEMY_CONFIG.healthTierEvery)

  return ENEMY_CONFIG.baseHealth + healthTier * ENEMY_CONFIG.healthPerTier
}

export function getEnemyScoreValue(waveNumber: number) {
  return ENEMY_CONFIG.baseScoreValue + (waveNumber - 1) * ENEMY_CONFIG.scorePerWave
}
