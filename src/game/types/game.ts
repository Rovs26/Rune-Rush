export type Viewport = {
  width: number
  height: number
  pixelRatio: number
}

export type Vector2 = {
  x: number
  y: number
}

export type PlayerSkin = 'adventurer' | 'mage'
export type PlayerClass = PlayerSkin
export type SpecialPowerId = 'rune_burst' | 'arcane_nova'

export type BestRunRecord = {
  score: number
  wave: number
  playerClass: PlayerClass
}

export type UpgradeId =
  | 'move_speed'
  | 'fire_rate'
  | 'projectile_damage'
  | 'max_health'
  | 'heal'
  | 'rune_magnet_radius'

export type UpgradeChoice = {
  id: UpgradeId
  title: string
  description: string
}

export type UpgradeLevels = Record<UpgradeId, number>

export type UpgradeState = {
  currentChoices: UpgradeChoice[]
  pendingWaveNumber: number | null
  levels: UpgradeLevels
}

export type GamePhase = 'playing' | 'paused' | 'upgrading' | 'gameOver'

export type ArenaBounds = {
  left: number
  right: number
  top: number
  bottom: number
  width: number
  height: number
}

export type PlayerState = {
  playerClass: PlayerClass
  position: Vector2
  velocity: Vector2
  facingDirection: Vector2
  radius: number
  speed: number
  health: number
  maxHealth: number
  damageCooldownRemaining: number
  damageFlashUntilMs?: number
  dashCooldown: number
  dashCooldownRemaining: number
  dashDurationRemaining: number
  dashDirection: Vector2
  specialPowerId: SpecialPowerId
  specialCooldown: number
  specialCooldownRemaining: number
  specialEffectUntilMs?: number
  autoFireCooldownRemaining: number
  autoFireCooldown: number
  projectileDamage: number
  runeMagnetRadius: number
  runePulseUntilMs?: number
}

export type EnemyState = {
  id: number
  position: Vector2
  velocity: Vector2
  radius: number
  speed: number
  touchDamage: number
  health: number
  maxHealth: number
  scoreValue: number
  hitFlashUntilMs?: number
}

export type ProjectileKind = 'standard' | 'arcane_nova'

export type ProjectileState = {
  id: number
  position: Vector2
  velocity: Vector2
  radius: number
  damage: number
  lifetimeRemaining: number
  projectileKind: ProjectileKind
}

export type RunePickupState = {
  id: number
  position: Vector2
  velocity: Vector2
  radius: number
  scoreValue: number
}

export type WaveState = {
  number: number
  duration: number
  timeRemaining: number
  enemyCount: number
}

export type GameState = {
  elapsed: number
  phase: GamePhase
  score: number
  player: PlayerState
  enemies: EnemyState[]
  projectiles: ProjectileState[]
  runePickups: RunePickupState[]
  totalRunesCollected: number
  wave: WaveState
  upgradeState: UpgradeState
  nextEnemyId: number
  nextProjectileId: number
  nextRunePickupId: number
}
