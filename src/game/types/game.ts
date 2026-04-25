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
  position: Vector2
  velocity: Vector2
  radius: number
  speed: number
  health: number
  maxHealth: number
  damageCooldownRemaining: number
  damageFlashUntilMs?: number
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

export type ProjectileState = {
  id: number
  position: Vector2
  velocity: Vector2
  radius: number
  damage: number
  lifetimeRemaining: number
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
