import { UPGRADE_POOL } from '../entities/upgrade'
import type {
  ArenaBounds,
  BossKind,
  MarketOffer,
  NonHealUpgradeId,
  NormalEnemyKind,
  PlayerClass,
  SpecialPowerId,
  StageBackdropId,
  WeaponDefinition,
  WeaponId,
  WeaponLevels,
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
  imageOverlay: 'rgba(4, 9, 18, 0.46)',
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

export const SPRITE_RENDER_CONFIG = {
  player: {
    maxSizeMultiplier: 2.02,
    glowMultiplier: 1.82,
    outlineMultiplier: 0.92,
  },
  enemy: {
    maxSizeMultiplier: 2.02,
    glowMultiplier: 1.6,
    outlineMultiplier: 0.94,
  },
  boss: {
    maxSizeMultiplier: 2.34,
    glowMultiplier: 1.76,
    outlineMultiplier: 0.98,
  },
} as const

export const VFX_RENDER_CONFIG = {
  dashAfterimage: {
    scale: 2.1,
    alpha: 0.3,
  },
  special: {
    scale: 5.8,
    alpha: 0.34,
    rotationOffset: -Math.PI / 2,
  },
  fireOrbExplosion: {
    scale: 2.2,
    alpha: 0.34,
  },
  overlayBanner: {
    alpha: 0.12,
    size: 560,
  },
  marketBackdrop: {
    alpha: 0.14,
    size: 760,
  },
} as const

export const DEFAULT_WEAPON_ID = 'rune_bolt' as const satisfies WeaponId

export const WEAPON_LEVEL_CONFIG = {
  baseLevel: 1,
  lockedLevel: 0,
  maxLevel: 5,
  damageBonusPerLevel: 0.08,
  fireCooldownBonusPerLevel: 0.04,
} as const

export const MARKET_CONFIG = {
  nonBossStagesBetweenMarkets: 3,
  visibleOffers: 3,
  initialRerollCost: 4,
  rerollCostIncrease: 3,
  maxRerollCost: 18,
  healCost: 7,
  statUpgradeCost: 9,
} as const

const MARKET_WEAPON_ROTATION: WeaponId[] = [
  'arcane_wand',
  'twin_daggers',
  'spirit_bow',
  'fire_orb',
]

const MARKET_UPGRADE_ROTATION: NonHealUpgradeId[] = [
  'move_speed',
  'fire_rate',
  'projectile_damage',
  'max_health',
  'rune_magnet_radius',
]

export const WEAPON_CONFIG: Record<WeaponId, WeaponDefinition> = {
  rune_bolt: {
    id: 'rune_bolt',
    name: 'Rune Bolt',
    description: 'Baseline rune shot. This is the current live combat behavior.',
    traitTags: ['Default'],
    marketCost: 0,
    damageMultiplier: 1,
    fireCooldownMultiplier: 1,
    projectileSpeedMultiplier: 1,
    projectileLifetimeMultiplier: 1,
    projectileRadiusMultiplier: 1,
    projectileCount: 1,
    pattern: 'single',
  },
  arcane_wand: {
    id: 'arcane_wand',
    name: 'Arcane Wand',
    description: 'Heavier wand bolts hit harder, fire slower, and carry a brighter arcane core.',
    traitTags: ['Heavy'],
    marketCost: 15,
    damageMultiplier: 1.6,
    fireCooldownMultiplier: 1.35,
    projectileSpeedMultiplier: 0.9,
    projectileLifetimeMultiplier: 1.1,
    projectileRadiusMultiplier: 1.25,
    projectileCount: 1,
    pattern: 'focused',
  },
  twin_daggers: {
    id: 'twin_daggers',
    name: 'Twin Daggers',
    description: 'Two fast short-range blades fan out around the target lane.',
    traitTags: ['Fast'],
    marketCost: 13,
    damageMultiplier: 0.68,
    fireCooldownMultiplier: 0.55,
    projectileSpeedMultiplier: 1.45,
    projectileLifetimeMultiplier: 0.55,
    projectileRadiusMultiplier: 0.8,
    projectileCount: 2,
    pattern: 'dual',
    spreadRadians: (18 * Math.PI) / 180,
  },
  spirit_bow: {
    id: 'spirit_bow',
    name: 'Spirit Bow',
    description: 'A narrow high-speed arrow line that travels farther and can pierce through targets.',
    traitTags: ['Piercing'],
    marketCost: 17,
    damageMultiplier: 1.05,
    fireCooldownMultiplier: 1.15,
    projectileSpeedMultiplier: 1.75,
    projectileLifetimeMultiplier: 1.8,
    projectileRadiusMultiplier: 0.75,
    projectileCount: 1,
    pattern: 'bow',
    pierceCount: 2,
  },
  fire_orb: {
    id: 'fire_orb',
    name: 'Fire Orb',
    description: 'A slow heavy orb that bursts on impact and scorches nearby enemies.',
    traitTags: ['Explosive', 'Heavy'],
    marketCost: 20,
    damageMultiplier: 1.35,
    splashDamageMultiplier: 0.75,
    fireCooldownMultiplier: 1.55,
    projectileSpeedMultiplier: 0.72,
    projectileLifetimeMultiplier: 1.25,
    projectileRadiusMultiplier: 1.45,
    projectileCount: 1,
    pattern: 'orb',
    explosionRadius: 75,
  },
}

export function createInitialWeaponLevels(): WeaponLevels {
  return {
    rune_bolt: WEAPON_LEVEL_CONFIG.baseLevel,
    arcane_wand: WEAPON_LEVEL_CONFIG.lockedLevel,
    twin_daggers: WEAPON_LEVEL_CONFIG.lockedLevel,
    spirit_bow: WEAPON_LEVEL_CONFIG.lockedLevel,
    fire_orb: WEAPON_LEVEL_CONFIG.lockedLevel,
  }
}

export function clampWeaponLevel(level: number) {
  return Math.max(
    WEAPON_LEVEL_CONFIG.lockedLevel,
    Math.min(WEAPON_LEVEL_CONFIG.maxLevel, Math.floor(level)),
  )
}

export function getNextWeaponLevel(level: number) {
  const safeLevel = clampWeaponLevel(level)

  if (safeLevel <= WEAPON_LEVEL_CONFIG.lockedLevel) {
    return WEAPON_LEVEL_CONFIG.baseLevel
  }

  return Math.min(WEAPON_LEVEL_CONFIG.maxLevel, safeLevel + 1)
}

export function getWeaponLevelDamageMultiplier(level: number) {
  const safeLevel = Math.max(WEAPON_LEVEL_CONFIG.baseLevel, clampWeaponLevel(level))
  const bonusLevelCount = safeLevel - WEAPON_LEVEL_CONFIG.baseLevel

  return 1 + bonusLevelCount * WEAPON_LEVEL_CONFIG.damageBonusPerLevel
}

export function getWeaponLevelCooldownMultiplier(level: number) {
  const safeLevel = Math.max(WEAPON_LEVEL_CONFIG.baseLevel, clampWeaponLevel(level))
  const bonusLevelCount = safeLevel - WEAPON_LEVEL_CONFIG.baseLevel

  return Math.max(
    0.2,
    1 - bonusLevelCount * WEAPON_LEVEL_CONFIG.fireCooldownBonusPerLevel,
  )
}

function getMarketUpgradeOffer(upgradeId: NonHealUpgradeId, id: string): MarketOffer {
  const upgrade = UPGRADE_POOL.find((choice) => choice.id === upgradeId)

  return {
    id,
    kind: 'upgrade',
    cost: MARKET_CONFIG.statUpgradeCost,
    upgradeId,
    title: upgrade?.title ?? 'Upgrade',
    description: upgrade?.description ?? 'Improve a core combat stat immediately.',
  }
}

export function getMarketOffers(params: {
  nextStageNumber: number
  currentWeaponId: WeaponId
  weaponLevels: WeaponLevels
  currentHealth: number
  maxHealth: number
  currentRunes: number
  rollIndex?: number
}) {
  const {
    nextStageNumber,
    weaponLevels,
    currentHealth,
    maxHealth,
    currentRunes,
    rollIndex = 0,
  } = params
  const availableWeaponIds = MARKET_WEAPON_ROTATION.filter(
    (weaponId) => weaponLevels[weaponId] < WEAPON_LEVEL_CONFIG.maxLevel,
  )
  const weaponOffset =
    (Math.max(0, nextStageNumber - 1) + Math.max(0, rollIndex)) %
    Math.max(availableWeaponIds.length, 1)
  const upgradeOffset =
    (Math.max(0, nextStageNumber - 1) + Math.max(0, rollIndex) * 2) %
    MARKET_UPGRADE_ROTATION.length
  const primaryWeaponId =
    availableWeaponIds.length > 0
      ? availableWeaponIds[weaponOffset % availableWeaponIds.length]
      : null
  const primaryWeapon = primaryWeaponId ? WEAPON_CONFIG[primaryWeaponId] : null
  const primaryUpgradeId =
    MARKET_UPGRADE_ROTATION[upgradeOffset % MARKET_UPGRADE_ROTATION.length]
  const affordableUpgradeId =
    MARKET_UPGRADE_ROTATION[(upgradeOffset + 1) % MARKET_UPGRADE_ROTATION.length]
  const shouldGuaranteeHeal =
    currentHealth < maxHealth &&
    currentRunes >= MARKET_CONFIG.healCost &&
    currentRunes < MARKET_CONFIG.statUpgradeCost
  const guaranteedSecondaryOffer = shouldGuaranteeHeal
    ? ({
        id: `market_heal_${nextStageNumber}_${rollIndex}`,
        kind: 'heal',
        cost: MARKET_CONFIG.healCost,
        healAmount: UPGRADE_CONFIG.healAmount,
        title: 'Second Wind',
        description: `Restore ${UPGRADE_CONFIG.healAmount} health immediately without exceeding max health.`,
      } satisfies MarketOffer)
    : getMarketUpgradeOffer(
        currentRunes >= MARKET_CONFIG.statUpgradeCost
          ? affordableUpgradeId
          : primaryUpgradeId,
        `market_upgrade_${currentRunes >= MARKET_CONFIG.statUpgradeCost ? affordableUpgradeId : primaryUpgradeId}_${nextStageNumber}_${rollIndex}`,
      )

  const offers: MarketOffer[] = []

  if (primaryWeaponId && primaryWeapon) {
    offers.push({
      id: `market_weapon_${primaryWeaponId}_${nextStageNumber}_${rollIndex}`,
      kind: 'weapon',
      cost: primaryWeapon.marketCost,
      weaponId: primaryWeaponId,
      title: primaryWeapon.name,
      description: primaryWeapon.description,
    })
  }

  offers.push(guaranteedSecondaryOffer)

  if (currentHealth < maxHealth && !shouldGuaranteeHeal) {
    offers.push({
      id: `market_heal_${nextStageNumber}_${rollIndex}`,
      kind: 'heal',
      cost: MARKET_CONFIG.healCost,
      healAmount: UPGRADE_CONFIG.healAmount,
      title: 'Second Wind',
      description: `Restore ${UPGRADE_CONFIG.healAmount} health immediately without exceeding max health.`,
    })
  } else {
    const secondaryUpgradeId =
      MARKET_UPGRADE_ROTATION[(upgradeOffset + 2) % MARKET_UPGRADE_ROTATION.length]
    offers.push(
      getMarketUpgradeOffer(
        secondaryUpgradeId,
        `market_upgrade_${secondaryUpgradeId}_${nextStageNumber}_${rollIndex}_alt`,
      ),
    )
  }

  return offers.slice(0, MARKET_CONFIG.visibleOffers)
}

export function getMarketRerollCost(rerollCount: number) {
  return Math.min(
    MARKET_CONFIG.maxRerollCost,
    MARKET_CONFIG.initialRerollCost +
      Math.max(0, rerollCount) * MARKET_CONFIG.rerollCostIncrease,
  )
}

export const PLAYER_CLASS_CONFIG: Record<
  PlayerClass,
  {
    label: string
    specialPowerId: SpecialPowerId | null
    maxHealth: number
    moveSpeedMultiplier: number
    damageMultiplier: number
    fireCooldownMultiplier: number
    dashCooldownMultiplier: number
    magnetRadiusMultiplier: number
    contactDamageTakenMultiplier: number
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
    contactDamageTakenMultiplier: 1,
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
    contactDamageTakenMultiplier: 1,
  },
  ranger: {
    label: 'Ranger',
    specialPowerId: 'arrow_volley',
    maxHealth: 85,
    moveSpeedMultiplier: 1.12,
    damageMultiplier: 0.82,
    fireCooldownMultiplier: 0.72,
    dashCooldownMultiplier: 1,
    magnetRadiusMultiplier: 1.12,
    contactDamageTakenMultiplier: 1,
  },
  knight: {
    label: 'Knight',
    specialPowerId: 'guardian_stand',
    maxHealth: 130,
    moveSpeedMultiplier: 0.85,
    damageMultiplier: 1,
    fireCooldownMultiplier: 1.15,
    dashCooldownMultiplier: 1.15,
    magnetRadiusMultiplier: 1,
    contactDamageTakenMultiplier: 0.72,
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
    spreadRadians?: number
    contactDamageTakenMultiplierWhileActive?: number
    projectileDamageTakenMultiplierWhileActive?: number
    retaliationDamage?: number
    retaliationCooldownMs?: number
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
  arrow_volley: {
    name: 'Arrow Volley',
    cooldown: 7,
    effectDurationMs: 220,
    accentColor: 'rgba(231, 199, 107, 0.88)',
    projectileCount: 5,
    projectileDamage: 10,
    projectileSpeedMultiplier: 1.35,
    projectileLifetimeMultiplier: 1.2,
    spreadRadians: (55 * Math.PI) / 180,
  },
  guardian_stand: {
    name: 'Guardian Stand',
    cooldown: 11,
    effectDurationMs: 3000,
    accentColor: 'rgba(216, 229, 242, 0.9)',
    contactDamageTakenMultiplierWhileActive: 0.35,
    projectileDamageTakenMultiplierWhileActive: 0.6,
    retaliationDamage: 8,
    retaliationCooldownMs: 500,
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

export const BAT_CONFIG = {
  radiusMultiplier: 0.75,
  speedMultiplier: 1.45,
  baseHealth: 14,
  healthPerTier: 4,
  touchDamageMultiplier: 0.75,
  scoreMultiplier: 0.85,
  wobbleAmplitude: 0.72,
  wobbleFrequency: 8.5,
} as const

export const BRUTE_CONFIG = {
  radiusMultiplier: 1.35,
  speedMultiplier: 0.6,
  baseHealth: 80,
  healthPerTier: 12,
  touchDamageMultiplier: 1.6,
  scoreMultiplier: 1.45,
  knockbackReceivedMultiplier: 0.35,
} as const

export const SPITTER_CONFIG = {
  radiusMultiplier: 1,
  speedMultiplier: 0.75,
  baseHealth: 32,
  healthPerTier: 6,
  touchDamageMultiplier: 0.6,
  scoreMultiplier: 1.1,
  preferredRange: 170,
  tooCloseRange: 115,
  shootCooldown: 2.4,
  windupDuration: 0.35,
  shootFlashMs: 180,
  projectileDamage: 9,
  projectileSpeedMultiplier: 0.55,
  projectileLifetimeMultiplier: 2.8,
  projectileRadiusMultiplier: 1.35,
} as const

export const SHADE_CONFIG = {
  radiusMultiplier: 0.9,
  speedMultiplier: 1.1,
  dashSpeedMultiplier: 3,
  baseHealth: 26,
  healthPerTier: 6,
  touchDamageMultiplier: 1.25,
  scoreMultiplier: 1.25,
  normalDuration: 1.4,
  warningDuration: 0.45,
  dashDuration: 0.28,
  recoveryDuration: 0.65,
} as const

export const BOSS_CONFIG: Record<
  BossKind,
  {
    name: string
    radiusMultiplier: number
    speedMultiplier: number
    baseHealth: number
    healthPerStage: number
    touchDamage: number
    scoreMultiplier: number
  }
> = {
  elder_treant: {
    name: 'Elder Treant',
    radiusMultiplier: 2.5,
    speedMultiplier: 0.55,
    baseHealth: 240,
    healthPerStage: 35,
    touchDamage: 16,
    scoreMultiplier: 6,
  },
  moonfang_alpha: {
    name: 'Moonfang Alpha',
    radiusMultiplier: 2.18,
    speedMultiplier: 0.9,
    baseHealth: 188,
    healthPerStage: 28,
    touchDamage: 15,
    scoreMultiplier: 5.8,
  },
  crystal_wyrm: {
    name: 'Crystal Wyrm',
    radiusMultiplier: 2.34,
    speedMultiplier: 0.72,
    baseHealth: 214,
    healthPerStage: 31,
    touchDamage: 15,
    scoreMultiplier: 5.9,
  },
} as const

export const BOSS_ATTACK_CONFIG = {
  rootSlam: {
    cooldown: 4.5,
    warningDuration: 0.85,
    radius: 130,
    damage: 18,
    impactFlashMs: 260,
  },
  thornShot: {
    cooldown: 3.2,
    warningDuration: 0.42,
    projectileCount: 3,
    damage: 10,
    projectileSpeedMultiplier: 0.68,
    projectileLifetimeMultiplier: 2.4,
    spreadRadians: 0.5,
    castFlashMs: 220,
  },
  moonfangLunge: {
    cooldown: 3.4,
    warningDuration: 0.55,
    duration: 0.35,
    speedMultiplier: 3.35,
    telegraphLength: 240,
    castFlashMs: 200,
  },
  crystalShardBurst: {
    cooldown: 3.0,
    warningDuration: 0.42,
    projectileCount: 6,
    damage: 9,
    projectileSpeedMultiplier: 0.72,
    projectileLifetimeMultiplier: 2.45,
    projectileRadiusMultiplier: 1.12,
    castFlashMs: 220,
  },
  crystalLineBlast: {
    cooldown: 4.2,
    warningDuration: 0.75,
    damage: 16,
    range: 360,
    width: 22,
    impactFlashMs: 260,
  },
  crystalWyrmMovement: {
    preferredRange: 240,
    tooCloseRange: 155,
  },
} as const

export const PROJECTILE_CONFIG = {
  radius: 5,
  speed: 450,
  lifetime: 1.25,
  spawnOffset: 24,
} as const

export const RUNE_PICKUP_CONFIG = {
  radius: 8,
  dropChance: 0.7,
  scoreBonus: 12,
  collectionRadius: 14,
  magnetSpeed: 180,
} as const

export const FEEDBACK_CONFIG = {
  playerDamageFlashMs: 150,
  enemyHitFlashMs: 120,
  runeCollectionPulseMs: 220,
  shake: {
    playerHitMagnitude: 3,
    playerHitDurationMs: 120,
    bossHitMagnitude: 4.2,
    bossHitDurationMs: 110,
    fireOrbMagnitude: 4.8,
    fireOrbDurationMs: 140,
    rootSlamMagnitude: 6.2,
    rootSlamDurationMs: 170,
  },
  fireOrbPulseMs: 200,
  enemyDeathBurstMs: 180,
  runeSparkleMs: 180,
} as const

export const AUDIO_CONFIG = {
  effectsMasterVolume: 0.8,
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
  music: {
    masterVolume: 0.28,
    fadeOutMs: 420,
    tracks: {
      menu: {
        volume: 0.78,
      },
      battle: {
        volume: 0.82,
      },
      boss: {
        volume: 0.88,
      },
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
  enemiesPerWave: 1,
  baseDuration: 10,
  durationPerWave: 1.4,
  maxDuration: 18,
  enemyCountCap: 20,
} as const

export const STAGE_MAP_CONFIG = {
  visibleNodes: 5,
  bossInterval: 5,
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
  if (waveNumber <= 4) {
    return waveNumber + 3
  }

  if (waveNumber <= 9) {
    return waveNumber + 2
  }

  if (waveNumber <= 14) {
    return waveNumber + 1
  }

  if (waveNumber <= 16) {
    return waveNumber
  }

  return Math.min(
    16 + Math.floor((waveNumber - 16) / 2),
    WAVE_CONFIG.enemyCountCap,
  )
}

export function isBossStage(stageNumber: number) {
  return stageNumber % STAGE_MAP_CONFIG.bossInterval === 0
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

export function getBatMaxHealth(waveNumber: number) {
  const healthTier = Math.floor((waveNumber - 1) / ENEMY_CONFIG.healthTierEvery)

  return BAT_CONFIG.baseHealth + healthTier * BAT_CONFIG.healthPerTier
}

export function getEnemyScoreValue(waveNumber: number) {
  return ENEMY_CONFIG.baseScoreValue + (waveNumber - 1) * ENEMY_CONFIG.scorePerWave
}

export function getBatScoreValue(waveNumber: number) {
  return Math.round(getEnemyScoreValue(waveNumber) * BAT_CONFIG.scoreMultiplier)
}

export function getBruteMaxHealth(waveNumber: number) {
  const healthTier = Math.floor((waveNumber - 1) / ENEMY_CONFIG.healthTierEvery)

  return BRUTE_CONFIG.baseHealth + healthTier * BRUTE_CONFIG.healthPerTier
}

export function getBruteScoreValue(waveNumber: number) {
  return Math.round(getEnemyScoreValue(waveNumber) * BRUTE_CONFIG.scoreMultiplier)
}

export function getSpitterMaxHealth(waveNumber: number) {
  const healthTier = Math.floor((waveNumber - 1) / ENEMY_CONFIG.healthTierEvery)

  return SPITTER_CONFIG.baseHealth + healthTier * SPITTER_CONFIG.healthPerTier
}

export function getSpitterScoreValue(waveNumber: number) {
  return Math.round(getEnemyScoreValue(waveNumber) * SPITTER_CONFIG.scoreMultiplier)
}

export function getShadeMaxHealth(waveNumber: number) {
  const healthTier = Math.floor((waveNumber - 1) / ENEMY_CONFIG.healthTierEvery)

  return SHADE_CONFIG.baseHealth + healthTier * SHADE_CONFIG.healthPerTier
}

export function getShadeScoreValue(waveNumber: number) {
  return Math.round(getEnemyScoreValue(waveNumber) * SHADE_CONFIG.scoreMultiplier)
}

export function getBossMaxHealth(stageNumber: number) {
  const bossKind = getBossKindForStage(stageNumber)
  const bossConfig = BOSS_CONFIG[bossKind]

  return bossConfig.baseHealth + stageNumber * bossConfig.healthPerStage
}

export function getBossScoreValue(stageNumber: number) {
  const bossKind = getBossKindForStage(stageNumber)
  const bossConfig = BOSS_CONFIG[bossKind]

  return Math.round(getEnemyScoreValue(stageNumber) * bossConfig.scoreMultiplier)
}

export function getBossKindForStage(stageNumber: number): BossKind {
  const rotationIndex =
    Math.floor(stageNumber / STAGE_MAP_CONFIG.bossInterval - 1) % 3

  if (rotationIndex === 1) {
    return 'moonfang_alpha'
  }

  if (rotationIndex === 2) {
    return 'crystal_wyrm'
  }

  return 'elder_treant'
}

export function getBatSpawnRatio(stageNumber: number) {
  if (stageNumber <= 1 || isBossStage(stageNumber)) {
    return 0
  }

  if (stageNumber <= 4) {
    return 0.3
  }

  return 0.4
}

export function getNormalEnemySpawnWeights(stageNumber: number): Array<{
  kind: NormalEnemyKind
  weight: number
}> {
  if (stageNumber <= 3) {
    return [{ kind: 'slime', weight: 1 }]
  }

  if (stageNumber <= 7) {
    return [
      { kind: 'slime', weight: 0.75 },
      { kind: 'bat', weight: 0.25 },
    ]
  }

  if (stageNumber <= 11) {
    return [
      { kind: 'slime', weight: 0.6 },
      { kind: 'bat', weight: 0.25 },
      { kind: 'brute', weight: 0.15 },
    ]
  }

  if (stageNumber <= 15) {
    return [
      { kind: 'slime', weight: 0.5 },
      { kind: 'bat', weight: 0.25 },
      { kind: 'brute', weight: 0.15 },
      { kind: 'spitter', weight: 0.1 },
    ]
  }

  return [
    { kind: 'slime', weight: 0.4 },
    { kind: 'bat', weight: 0.25 },
    { kind: 'brute', weight: 0.15 },
    { kind: 'spitter', weight: 0.12 },
    { kind: 'shade', weight: 0.08 },
  ]
}

export function getStageBackdropId(stageNumber: number): StageBackdropId {
  if (isBossStage(stageNumber)) {
    return 'boss_rune_circle'
  }

  const cycleIndex = (Math.max(stageNumber, 1) - 1) % STAGE_MAP_CONFIG.bossInterval

  if (cycleIndex === 1) {
    return 'ruined_grove'
  }

  if (cycleIndex === 2) {
    return 'moonlit_marsh'
  }

  if (cycleIndex === 3) {
    return 'crystal_thicket'
  }

  return 'arcane_forest'
}
