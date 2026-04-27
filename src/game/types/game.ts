export type Viewport = {
  width: number
  height: number
  pixelRatio: number
}

export type Vector2 = {
  x: number
  y: number
}

export type PlayerSkin = 'adventurer' | 'mage' | 'ranger' | 'knight'
export type PlayerClass = PlayerSkin
export type WeaponId =
  | 'rune_bolt'
  | 'arcane_wand'
  | 'twin_daggers'
  | 'spirit_bow'
  | 'fire_orb'
export type WeaponPattern = 'single' | 'focused' | 'dual' | 'bow' | 'orb'
export type WeaponTraitTag =
  | 'Default'
  | 'Heavy'
  | 'Fast'
  | 'Piercing'
  | 'Explosive'
export type MusicTrackId = 'menu' | 'battle' | 'boss'
export type SpecialPowerId =
  | 'rune_burst'
  | 'arcane_nova'
  | 'arrow_volley'
  | 'guardian_stand'
export type BossKind = 'elder_treant' | 'moonfang_alpha' | 'crystal_wyrm'
export type NormalEnemyKind = 'slime' | 'bat' | 'brute' | 'spitter' | 'shade'
export type EnemyKind =
  | NormalEnemyKind
  | BossKind
export type StageBackdropId =
  | 'arcane_forest'
  | 'ruined_grove'
  | 'moonlit_marsh'
  | 'crystal_thicket'
  | 'boss_rune_circle'
export type BossAttackKind =
  | 'root_slam'
  | 'thorn_shot'
  | 'moonfang_lunge'
  | 'crystal_shard_burst'
  | 'crystal_line_blast'
export type ShadePhase = 'normal' | 'warning' | 'dash' | 'recovery'
export type ProjectileOwner = 'player' | 'enemy' | 'boss'
export type FeedbackEffectKind =
  | 'fire_orb_pulse'
  | 'enemy_death'
  | 'rune_sparkle'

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
export type NonHealUpgradeId = Exclude<UpgradeId, 'heal'>

export type UpgradeChoice = {
  id: UpgradeId
  title: string
  description: string
}

export type MarketOffer =
  | {
      id: string
      kind: 'weapon'
      cost: number
      weaponId: WeaponId
      title: string
      description: string
    }
  | {
      id: string
      kind: 'heal'
      cost: number
      healAmount: number
      title: string
      description: string
    }
  | {
      id: string
      kind: 'upgrade'
      cost: number
      upgradeId: NonHealUpgradeId
      title: string
      description: string
    }

export type MarketReason = 'milestone' | 'boss' | null

export type WeaponDefinition = {
  id: WeaponId
  name: string
  description: string
  traitTags: WeaponTraitTag[]
  marketCost: number
  damageMultiplier: number
  splashDamageMultiplier?: number
  fireCooldownMultiplier: number
  projectileSpeedMultiplier: number
  projectileLifetimeMultiplier: number
  projectileRadiusMultiplier: number
  projectileCount: number
  pattern: WeaponPattern
  spreadRadians?: number
  pierceCount?: number
  explosionRadius?: number
}

export type WeaponLevels = Record<WeaponId, number>

export type UpgradeLevels = Record<UpgradeId, number>

export type UpgradeState = {
  currentChoices: UpgradeChoice[]
  pendingWaveNumber: number | null
  levels: UpgradeLevels
}

export type MarketState = {
  currentOffers: MarketOffer[]
  pendingWaveNumber: number | null
  reason: MarketReason
  rerollCount: number
  offerRollIndex: number
}

export type StageClearState = {
  clearedStageNumber: number | null
  pendingWaveNumber: number | null
  nextStep: 'market' | 'upgrade'
  marketReason: MarketReason
}

export type GamePhase =
  | 'playing'
  | 'paused'
  | 'stageClear'
  | 'upgrading'
  | 'market'
  | 'gameOver'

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
  currentWeaponId: WeaponId
  weaponLevels: WeaponLevels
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
  specialPowerId: SpecialPowerId | null
  specialCooldown: number
  specialCooldownRemaining: number
  specialEffectUntilMs?: number
  autoFireCooldownRemaining: number
  autoFireCooldown: number
  projectileDamage: number
  runeMagnetRadius: number
  contactDamageTakenMultiplier: number
  runePulseUntilMs?: number
}

export type EnemyState = {
  id: number
  enemyKind: EnemyKind
  isBoss: boolean
  name: string
  position: Vector2
  velocity: Vector2
  radius: number
  speed: number
  touchDamage: number
  health: number
  maxHealth: number
  scoreValue: number
  bossAttackState: {
    kind: BossAttackKind
    windupRemaining: number
    direction?: Vector2
  } | null
  rootSlamCooldownRemaining: number
  thornShotCooldownRemaining: number
  moonfangLungeCooldownRemaining: number
  moonfangLungeDurationRemaining: number
  moonfangLungeDirection: Vector2
  crystalShardCooldownRemaining: number
  crystalLineCooldownRemaining: number
  crystalLineDirection: Vector2
  spitterShootCooldownRemaining: number
  spitterShootWindupRemaining: number
  shadePhase: ShadePhase
  shadePhaseTimeRemaining: number
  shadeDashDirection: Vector2
  rootSlamImpactUntilMs?: number
  thornShotCastUntilMs?: number
  moonfangLungeFlashUntilMs?: number
  crystalShardCastUntilMs?: number
  crystalLineImpactUntilMs?: number
  spitterShootFlashUntilMs?: number
  guardianRetaliationUntilMs?: number
  hitFlashUntilMs?: number
  movementPhase: number
  knockbackReceivedMultiplier: number
}

export type ProjectileKind =
  | 'standard'
  | 'arcane_nova'
  | 'arrow_volley'
  | 'boss_thorn'
  | 'crystal_shard'
  | 'spitter_spore'

export type ProjectileState = {
  id: number
  owner: ProjectileOwner
  weaponId?: WeaponId
  remainingPierceCount?: number
  splashDamage?: number
  explosionRadius?: number
  hitEnemyIds?: number[]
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

export type FeedbackEffectState = {
  id: number
  kind: FeedbackEffectKind
  position: Vector2
  radius: number
  startedAtMs: number
  durationMs: number
  isBoss?: boolean
}

export type FeedbackState = {
  screenShakeUntilMs: number
  screenShakeMagnitude: number
  lastRootSlamImpactUntilMs: number
  worldEffects: FeedbackEffectState[]
  nextWorldEffectId: number
}

export type WaveState = {
  number: number
  isBossStage: boolean
  duration: number
  timeRemaining: number
  enemyCount: number
}

export type GameState = {
  elapsed: number
  phase: GamePhase
  score: number
  stage: number
  nonBossClearsSinceMarket: number
  currentRunes: number
  player: PlayerState
  enemies: EnemyState[]
  projectiles: ProjectileState[]
  runePickups: RunePickupState[]
  totalRunesCollected: number
  wave: WaveState
  feedback: FeedbackState
  stageClearState: StageClearState
  upgradeState: UpgradeState
  marketState: MarketState
  nextEnemyId: number
  nextProjectileId: number
  nextRunePickupId: number
}
