import { getSelectedPlayerSkin } from './assets'
import { playSound } from './audio'
import { createPlayer } from '../entities/player'
import { createUpgradeLevels } from '../entities/upgrade'
import { applyUpgrade } from '../systems/applyUpgrade'
import { dropRunes } from '../systems/dropRunes'
import {
  createDirectedProjectileCone,
  createRadialProjectileBurst,
  fireProjectiles,
} from '../systems/fireProjectiles'
import { generateUpgradeChoices } from '../systems/generateUpgradeChoices'
import { handleEnemyCollisions } from '../systems/handleEnemyCollisions'
import { handleProjectileCollisions } from '../systems/handleProjectileCollisions'
import { handleRuneCollection } from '../systems/handleRuneCollection'
import { renderArena } from '../systems/renderArena'
import { renderEnemies } from '../systems/renderEnemies'
import { renderHud } from '../systems/renderHud'
import { renderPlayer } from '../systems/renderPlayer'
import { renderProjectiles } from '../systems/renderProjectiles'
import { renderRunePickups } from '../systems/renderRunePickups'
import { startWave, updateWave } from '../systems/updateWave'
import { updateEnemies } from '../systems/updateEnemies'
import { updatePlayer } from '../systems/updatePlayer'
import { updateProjectiles } from '../systems/updateProjectiles'
import { updateRunePickups } from '../systems/updateRunePickups'
import type {
  FeedbackEffectKind,
  GameState,
  Viewport,
} from '../types/game'
import {
  clearPendingMarketContinue,
  clearPendingMarketPurchase,
  clearPendingMarketReroll,
  clearPendingStageClearContinue,
  clearPendingUpgradeSelection,
  consumeMarketContinue,
  consumeMarketPurchase,
  consumeMarketReroll,
  consumeStageClearContinue,
  consumeUpgradeSelection,
  getBestRun,
  publishGameUiSnapshot,
  saveBestRunIfNeeded,
} from './gameUiBridge'
import {
  FEEDBACK_CONFIG,
  MARKET_CONFIG,
  MAX_FRAME_DELTA,
  PLAYER_CONFIG,
  SPECIAL_POWER_CONFIG,
  WEAPON_LEVEL_CONFIG,
  getMarketOffers,
  getNextWeaponLevel,
  getMarketRerollCost,
  getArenaBounds,
  getPlayerSpawnPosition,
} from './gameConfig'
import { KeyboardInput } from './input'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function createInitialState(viewport: Viewport): GameState {
  const arenaBounds = getArenaBounds(viewport)
  const waveStart = startWave(1, arenaBounds, 1)
  const selectedPlayerClass = getSelectedPlayerSkin()

  return {
    elapsed: 0,
    phase: 'playing',
    score: 0,
    stage: waveStart.wave.number,
    nonBossClearsSinceMarket: 0,
    currentRunes: 0,
    player: createPlayer(getPlayerSpawnPosition(viewport), selectedPlayerClass),
    enemies: waveStart.enemies,
    projectiles: [],
    runePickups: [],
    totalRunesCollected: 0,
    wave: waveStart.wave,
    feedback: {
      screenShakeUntilMs: 0,
      screenShakeMagnitude: 0,
      lastRootSlamImpactUntilMs: 0,
      worldEffects: [],
      nextWorldEffectId: 1,
    },
    stageClearState: {
      clearedStageNumber: null,
      pendingWaveNumber: null,
      nextStep: 'upgrade',
      marketReason: null,
    },
    upgradeState: {
      currentChoices: [],
      pendingWaveNumber: null,
      levels: createUpgradeLevels(),
    },
    marketState: {
      currentOffers: [],
      pendingWaveNumber: null,
      reason: null,
      rerollCount: 0,
      offerRollIndex: 0,
    },
    nextEnemyId: waveStart.nextEnemyId,
    nextProjectileId: 1,
    nextRunePickupId: 1,
  }
}

export class GameRuntime {
  private frameId: number | null = null
  private lastFrameTime: number | null = null
  private lastUiSignature: string | null = null
  private readonly input = new KeyboardInput(window)
  private state: GameState | null = null

  constructor(private readonly canvas: HTMLCanvasElement) {}

  start() {
    if (this.frameId !== null) {
      return
    }

    clearPendingUpgradeSelection()
    clearPendingStageClearContinue()
    clearPendingMarketContinue()
    clearPendingMarketPurchase()
    clearPendingMarketReroll()
    this.input.start()
    this.lastFrameTime = null
    this.frameId = window.requestAnimationFrame(this.tick)
  }

  stop() {
    if (this.frameId !== null) {
      window.cancelAnimationFrame(this.frameId)
      this.frameId = null
    }

    clearPendingUpgradeSelection()
    clearPendingStageClearContinue()
    clearPendingMarketContinue()
    clearPendingMarketPurchase()
    clearPendingMarketReroll()
    this.input.stop()
    this.lastFrameTime = null
  }

  private tick = (time: number) => {
    const context = this.canvas.getContext('2d')

    if (!context) {
      return
    }

    const viewport = this.syncViewport(context)

    if (!this.state) {
      this.state = createInitialState(viewport)
    }

    const restartRequested = this.input.consumeRestart()
    const pauseRequested = this.input.consumePauseToggle()
    const dashRequested = this.input.consumeDash()
    const specialRequested = this.input.consumeSpecial()
    const arenaBounds = getArenaBounds(viewport)
    const now = performance.now()

    if (restartRequested) {
      clearPendingUpgradeSelection()
      clearPendingStageClearContinue()
      clearPendingMarketContinue()
      clearPendingMarketPurchase()
      clearPendingMarketReroll()
      this.state = createInitialState(viewport)
      this.lastFrameTime = time
    }

    if (this.state.phase === 'stageClear') {
      this.maybeContinueFromStageClear(arenaBounds)
    } else if (this.state.phase === 'upgrading') {
      this.maybeApplySelectedUpgrade(arenaBounds)
    } else if (this.state.phase === 'market') {
      this.maybePurchaseFromMarket()
      this.maybeRerollMarket()
      this.maybeContinueFromMarket(arenaBounds)
    } else if (pauseRequested && this.state.phase !== 'gameOver') {
      this.state.phase = this.state.phase === 'paused' ? 'playing' : 'paused'
    }

    const deltaTime = this.getDeltaTime(time)

    if (this.state.phase === 'playing') {
      this.state.elapsed += deltaTime
      this.state.player.damageCooldownRemaining = Math.max(
        0,
        this.state.player.damageCooldownRemaining - deltaTime,
      )
      this.state.player.specialCooldownRemaining = Math.max(
        0,
        this.state.player.specialCooldownRemaining - deltaTime,
      )
      updatePlayer(
        this.state.player,
        this.input.getMovementVector(),
        dashRequested,
        deltaTime,
        arenaBounds,
      )
      const enemyUpdateState = updateEnemies(
        this.state.enemies,
        this.state.player,
        deltaTime,
        arenaBounds,
        this.state.nextProjectileId,
      )
      this.state.projectiles.push(...enemyUpdateState.spawnedProjectiles)
      this.state.nextProjectileId = enemyUpdateState.nextProjectileId
      this.maybeTriggerRootSlamShake()

      if (enemyUpdateState.bossAttackDamage > 0) {
        this.applyPlayerDamage(enemyUpdateState.bossAttackDamage, 'impact')
      }

      this.maybeUseSpecialPower(specialRequested, arenaBounds)

      const firedProjectiles = fireProjectiles(
        this.state.player,
        this.state.enemies,
        deltaTime,
        this.state.nextProjectileId,
      )
      this.state.projectiles.push(...firedProjectiles.projectiles)
      this.state.nextProjectileId = firedProjectiles.nextProjectileId

      if (firedProjectiles.didFire) {
        playSound('shoot')
      }

      const projectileUpdateState = updateProjectiles(
        this.state.projectiles,
        this.state.player,
        deltaTime,
        arenaBounds,
      )
      this.state.projectiles = projectileUpdateState.projectiles

      if (projectileUpdateState.playerDamage > 0) {
        this.applyPlayerDamage(projectileUpdateState.playerDamage, 'projectile')
      }

      const projectileCollisionState = handleProjectileCollisions(
        this.state.projectiles,
        this.state.enemies,
      )
      this.state.projectiles = projectileCollisionState.projectiles
      this.state.enemies = projectileCollisionState.enemies
      this.state.score += projectileCollisionState.scoreGained

      if (projectileCollisionState.bossHitCount > 0) {
        this.triggerScreenShake(
          FEEDBACK_CONFIG.shake.bossHitMagnitude,
          FEEDBACK_CONFIG.shake.bossHitDurationMs,
        )
      }

      projectileCollisionState.fireOrbExplosions.forEach((explosion) => {
        this.pushWorldEffect(
          'fire_orb_pulse',
          explosion.position.x,
          explosion.position.y,
          explosion.radius,
          FEEDBACK_CONFIG.fireOrbPulseMs,
        )
      })

      if (projectileCollisionState.fireOrbExplosions.length > 0) {
        this.triggerScreenShake(
          FEEDBACK_CONFIG.shake.fireOrbMagnitude,
          FEEDBACK_CONFIG.shake.fireOrbDurationMs,
        )
      }

      projectileCollisionState.defeatedEnemies.forEach((enemy) => {
        this.pushWorldEffect(
          'enemy_death',
          enemy.position.x,
          enemy.position.y,
          enemy.radius * (enemy.isBoss ? 1.85 : 1.35),
          FEEDBACK_CONFIG.enemyDeathBurstMs,
          enemy.isBoss,
        )
      })

      if (projectileCollisionState.hitCount > 0) {
        playSound('hit')
      }

      const runeDropState = dropRunes(
        projectileCollisionState.defeatedEnemies,
        this.state.nextRunePickupId,
      )
      this.state.runePickups.push(...runeDropState.runePickups)
      this.state.nextRunePickupId = runeDropState.nextRunePickupId

      if (projectileCollisionState.defeatedEnemies.some((enemy) => enemy.isBoss)) {
        this.state.projectiles = this.state.projectiles.filter(
          (projectile) => projectile.owner !== 'boss',
        )
      }

      updateRunePickups(
        this.state.runePickups,
        this.state.player,
        deltaTime,
        arenaBounds,
      )

      const runeCollectionState = handleRuneCollection(
        this.state.player,
        this.state.runePickups,
      )
      this.state.runePickups = runeCollectionState.runePickups
      this.state.currentRunes += runeCollectionState.runesCollected
      this.state.totalRunesCollected += runeCollectionState.runesCollected
      this.state.score += runeCollectionState.scoreGained

      if (runeCollectionState.runesCollected > 0) {
        playSound('rune')
        runeCollectionState.collectedPositions.forEach((position) => {
          this.pushWorldEffect(
            'rune_sparkle',
            position.x,
            position.y,
            PLAYER_CONFIG.radius * 1.2,
            FEEDBACK_CONFIG.runeSparkleMs,
          )
        })
      }

      const enemyCollisionState = handleEnemyCollisions(
        this.state.player,
        this.state.enemies,
        deltaTime,
      )

      if (enemyCollisionState.retaliationHitCount > 0) {
        this.resolveDefeatedEnemies()
      }

      if (enemyCollisionState.damageTaken > 0) {
        playSound('playerHit')
      }

      if (this.state.player.health <= 0) {
        this.state.player.health = 0
        this.state.player.velocity.x = 0
        this.state.player.velocity.y = 0
        this.state.player.dashDurationRemaining = 0
        this.state.player.specialEffectUntilMs = undefined
        this.state.projectiles = []
        saveBestRunIfNeeded({
          score: this.state.score,
          wave: this.state.wave.number,
          playerClass: this.state.player.playerClass,
        })
        playSound('gameOver')
        this.state.phase = 'gameOver'
      } else {
        const waveOutcome = updateWave(this.state, deltaTime)

        if (waveOutcome === 'cleared') {
          this.handleClearedWave()
        } else if (waveOutcome === 'timedOut') {
          this.beginWave(this.state.wave.number + 1, arenaBounds)
        }
      }
    } else {
      this.state.player.velocity.x = 0
      this.state.player.velocity.y = 0
      this.state.enemies.forEach((enemy) => {
        enemy.velocity.x = 0
        enemy.velocity.y = 0
      })
      this.state.runePickups.forEach((runePickup) => {
        runePickup.velocity.x = 0
        runePickup.velocity.y = 0
      })
    }

    this.pruneFeedbackEffects(now)
    context.save()
    context.setTransform(viewport.pixelRatio, 0, 0, viewport.pixelRatio, 0, 0)
    context.clearRect(0, 0, viewport.width, viewport.height)
    context.restore()

    const shakeOffset = this.getScreenShakeOffset(now)

    context.save()
    context.translate(shakeOffset.x, shakeOffset.y)
    renderArena(context, viewport, this.state)
    renderProjectiles(context, this.state.projectiles, this.state.feedback.worldEffects)
    renderRunePickups(context, this.state.runePickups, this.state.feedback.worldEffects)
    renderEnemies(context, this.state.enemies, this.state.feedback.worldEffects)
    renderPlayer(context, this.state.player)
    context.restore()
    renderHud(context, viewport, this.state)

    this.publishUiState()
    this.frameId = window.requestAnimationFrame(this.tick)
  }

  private beginWave(waveNumber: number, arenaBounds: ReturnType<typeof getArenaBounds>) {
    if (!this.state) {
      return
    }

    clearPendingUpgradeSelection()
    clearPendingStageClearContinue()
    clearPendingMarketContinue()
    clearPendingMarketPurchase()
    clearPendingMarketReroll()
    const waveStart = startWave(waveNumber, arenaBounds, this.state.nextEnemyId)
    this.state.stage = waveNumber
    this.state.wave = waveStart.wave
    this.state.enemies = waveStart.enemies
    this.state.projectiles = []
    this.state.nextEnemyId = waveStart.nextEnemyId
    this.state.upgradeState.currentChoices = []
    this.state.upgradeState.pendingWaveNumber = null
    this.state.marketState.currentOffers = []
    this.state.marketState.pendingWaveNumber = null
    this.state.marketState.reason = null
    this.state.marketState.rerollCount = 0
    this.state.marketState.offerRollIndex = 0
    this.state.phase = 'playing'
    this.state.feedback.screenShakeUntilMs = 0
    this.state.feedback.screenShakeMagnitude = 0
    this.state.feedback.lastRootSlamImpactUntilMs = 0
    this.state.feedback.worldEffects = []
    this.state.stageClearState.clearedStageNumber = null
    this.state.stageClearState.pendingWaveNumber = null
    this.state.stageClearState.nextStep = 'upgrade'
    this.state.stageClearState.marketReason = null
  }

  private enterUpgradeSelection() {
    if (!this.state) {
      return false
    }

    const nextWaveNumber =
      this.state.stageClearState.pendingWaveNumber ?? this.state.wave.number + 1
    const nextChoices = generateUpgradeChoices(this.state.player)

    if (nextChoices.length === 0) {
      this.state.upgradeState.currentChoices = []
      this.state.upgradeState.pendingWaveNumber = null
      return false
    }

    clearPendingStageClearContinue()
    clearPendingMarketContinue()
    clearPendingMarketPurchase()
    clearPendingMarketReroll()
    this.state.phase = 'upgrading'
    this.state.projectiles = []
    this.state.player.specialEffectUntilMs = undefined
    this.state.upgradeState.pendingWaveNumber = nextWaveNumber
    this.state.upgradeState.currentChoices = nextChoices
    this.state.marketState.currentOffers = []
    this.state.marketState.pendingWaveNumber = null
    this.state.marketState.reason = null
    this.state.marketState.rerollCount = 0
    this.state.marketState.offerRollIndex = 0
    this.state.feedback.worldEffects = []
    this.state.stageClearState.clearedStageNumber = null
    this.state.stageClearState.pendingWaveNumber = null
    this.state.stageClearState.nextStep = 'upgrade'
    this.state.stageClearState.marketReason = null
    return true
  }

  private enterMarket(reason: 'milestone' | 'boss') {
    if (!this.state) {
      return
    }

    clearPendingUpgradeSelection()
    clearPendingStageClearContinue()
    clearPendingMarketContinue()
    clearPendingMarketPurchase()
    clearPendingMarketReroll()
    const nextWaveNumber =
      this.state.stageClearState.pendingWaveNumber ?? this.state.wave.number + 1

    this.state.phase = 'market'
    this.state.projectiles = []
    this.state.player.specialEffectUntilMs = undefined
    this.state.upgradeState.currentChoices = []
    this.state.upgradeState.pendingWaveNumber = null
    this.state.marketState.pendingWaveNumber = nextWaveNumber
    this.state.marketState.reason = reason
    this.state.marketState.rerollCount = 0
    this.state.marketState.offerRollIndex = 0
    this.state.feedback.worldEffects = []
    this.state.stageClearState.clearedStageNumber = null
    this.state.stageClearState.pendingWaveNumber = null
    this.state.stageClearState.nextStep = 'upgrade'
    this.state.stageClearState.marketReason = null
    this.refreshMarketOffers()
    this.state.nonBossClearsSinceMarket = 0
  }

  private enterStageClear(nextStep: 'market' | 'upgrade', reason: 'milestone' | 'boss' | null) {
    if (!this.state) {
      return
    }

    clearPendingUpgradeSelection()
    clearPendingStageClearContinue()
    clearPendingMarketContinue()
    clearPendingMarketPurchase()
    clearPendingMarketReroll()
    this.state.phase = 'stageClear'
    this.state.projectiles = []
    this.state.player.specialEffectUntilMs = undefined
    this.state.feedback.worldEffects = []
    this.state.upgradeState.currentChoices = []
    this.state.upgradeState.pendingWaveNumber = null
    this.state.marketState.currentOffers = []
    this.state.marketState.pendingWaveNumber = null
    this.state.marketState.reason = null
    this.state.marketState.rerollCount = 0
    this.state.marketState.offerRollIndex = 0
    this.state.stageClearState.clearedStageNumber = this.state.wave.number
    this.state.stageClearState.pendingWaveNumber = this.state.wave.number + 1
    this.state.stageClearState.nextStep = nextStep
    this.state.stageClearState.marketReason = reason
  }

  private handleClearedWave() {
    if (!this.state) {
      return
    }

    if (this.state.wave.isBossStage) {
      this.enterStageClear('market', 'boss')
      return
    }

    this.state.nonBossClearsSinceMarket += 1

    if (
      this.state.nonBossClearsSinceMarket >=
      MARKET_CONFIG.nonBossStagesBetweenMarkets
    ) {
      this.enterStageClear('market', 'milestone')
      return
    }

    this.enterStageClear('upgrade', null)
  }

  private maybeContinueFromStageClear(
    arenaBounds: ReturnType<typeof getArenaBounds>,
  ) {
    if (!this.state || this.state.phase !== 'stageClear') {
      return
    }

    const shouldContinue = consumeStageClearContinue()

    if (!shouldContinue) {
      return
    }

    if (this.state.stageClearState.nextStep === 'market') {
      this.enterMarket(this.state.stageClearState.marketReason ?? 'milestone')
      return
    }

    const didEnterUpgradeSelection = this.enterUpgradeSelection()

    if (!didEnterUpgradeSelection) {
      this.beginWave(
        this.state.stageClearState.pendingWaveNumber ?? this.state.wave.number + 1,
        arenaBounds,
      )
    }
  }

  private maybeContinueFromMarket(
    arenaBounds: ReturnType<typeof getArenaBounds>,
  ) {
    if (!this.state || this.state.phase !== 'market') {
      return
    }

    const shouldContinue = consumeMarketContinue()

    if (!shouldContinue) {
      return
    }

    this.beginWave(
      this.state.marketState.pendingWaveNumber ?? this.state.wave.number + 1,
      arenaBounds,
    )
  }

  private maybePurchaseFromMarket() {
    if (!this.state || this.state.phase !== 'market') {
      return
    }

    const selectedOfferId = consumeMarketPurchase()

    if (!selectedOfferId) {
      return
    }

    const selectedOffer = this.state.marketState.currentOffers.find(
      (offer) => offer.id === selectedOfferId,
    )

    if (!selectedOffer) {
      return
    }

    if (this.state.currentRunes < selectedOffer.cost) {
      return
    }

    this.state.currentRunes -= selectedOffer.cost

    if (selectedOffer.kind === 'weapon') {
      const currentLevel = this.state.player.weaponLevels[selectedOffer.weaponId]
      const nextLevel = getNextWeaponLevel(currentLevel)

      this.state.player.weaponLevels[selectedOffer.weaponId] = Math.min(
        WEAPON_LEVEL_CONFIG.maxLevel,
        nextLevel,
      )
      this.state.player.currentWeaponId = selectedOffer.weaponId
    } else if (selectedOffer.kind === 'heal') {
      this.state.player.health = Math.min(
        this.state.player.maxHealth,
        this.state.player.health + selectedOffer.healAmount,
      )
    } else {
      applyUpgrade(this.state, selectedOffer.upgradeId)
    }

    this.refreshMarketOffers()
  }

  private maybeRerollMarket() {
    if (!this.state || this.state.phase !== 'market') {
      return
    }

    const shouldReroll = consumeMarketReroll()

    if (!shouldReroll) {
      return
    }

    const rerollCost = getMarketRerollCost(this.state.marketState.rerollCount)

    if (this.state.currentRunes < rerollCost) {
      return
    }

    this.state.currentRunes -= rerollCost
    this.state.marketState.rerollCount += 1
    this.state.marketState.offerRollIndex += 1
    this.refreshMarketOffers()
  }

  private refreshMarketOffers() {
    if (!this.state) {
      return
    }

    this.state.marketState.currentOffers = getMarketOffers({
      nextStageNumber:
        this.state.marketState.pendingWaveNumber ?? this.state.wave.number + 1,
      currentWeaponId: this.state.player.currentWeaponId,
      weaponLevels: this.state.player.weaponLevels,
      currentHealth: this.state.player.health,
      maxHealth: this.state.player.maxHealth,
      currentRunes: this.state.currentRunes,
      rollIndex: this.state.marketState.offerRollIndex,
    })
  }

  private maybeUseSpecialPower(
    specialRequested: boolean,
    arenaBounds: ReturnType<typeof getArenaBounds>,
  ) {
    if (!this.state || !specialRequested) {
      return
    }

    const player = this.state.player

    if (!player.specialPowerId || player.specialCooldownRemaining > 0) {
      return
    }

    const specialConfig = SPECIAL_POWER_CONFIG[player.specialPowerId]
    const now = performance.now()

    player.specialCooldownRemaining = player.specialCooldown
    player.specialEffectUntilMs = now + specialConfig.effectDurationMs
    playSound('special')

    if (player.specialPowerId === 'rune_burst') {
      const radius = specialConfig.radius ?? 0
      const damage = specialConfig.damage ?? 0
      const knockback = specialConfig.knockback ?? 0

      this.state.enemies.forEach((enemy) => {
        const dx = enemy.position.x - player.position.x
        const dy = enemy.position.y - player.position.y
        const distance = Math.hypot(dx, dy)

        if (distance > radius + enemy.radius) {
          return
        }

        const direction =
          distance > 0
            ? { x: dx / distance, y: dy / distance }
            : { ...player.facingDirection }
        const appliedKnockback =
          knockback * enemy.knockbackReceivedMultiplier

        enemy.health -= damage
        enemy.hitFlashUntilMs = now + FEEDBACK_CONFIG.enemyHitFlashMs
        enemy.position.x = clamp(
          enemy.position.x + direction.x * appliedKnockback,
          arenaBounds.left + enemy.radius,
          arenaBounds.right - enemy.radius,
        )
        enemy.position.y = clamp(
          enemy.position.y + direction.y * appliedKnockback,
          arenaBounds.top + enemy.radius,
          arenaBounds.bottom - enemy.radius,
        )
        enemy.velocity.x = direction.x * appliedKnockback * 4
        enemy.velocity.y = direction.y * appliedKnockback * 4
      })

      this.resolveDefeatedEnemies()
      return
    }

    if (player.specialPowerId === 'arrow_volley') {
      const volley = createDirectedProjectileCone(
        player,
        this.state.enemies,
        this.state.nextProjectileId,
        {
          projectileCount: specialConfig.projectileCount ?? 0,
          damage: specialConfig.projectileDamage ?? player.projectileDamage,
          speedMultiplier: specialConfig.projectileSpeedMultiplier ?? 1,
          lifetimeMultiplier: specialConfig.projectileLifetimeMultiplier ?? 1,
          spreadRadians: specialConfig.spreadRadians ?? 0,
          projectileKind: 'arrow_volley',
        },
      )

      this.state.projectiles.push(...volley.projectiles)
      this.state.nextProjectileId = volley.nextProjectileId
      return
    }

    if (player.specialPowerId === 'guardian_stand') {
      return
    }

    const burst = createRadialProjectileBurst(
      player,
      this.state.nextProjectileId,
      {
        projectileCount: specialConfig.projectileCount ?? 0,
        damage: specialConfig.projectileDamage ?? player.projectileDamage,
        speedMultiplier: specialConfig.projectileSpeedMultiplier ?? 1,
        lifetimeMultiplier: specialConfig.projectileLifetimeMultiplier ?? 1,
        projectileKind: 'arcane_nova',
      },
    )

    this.state.projectiles.push(...burst.projectiles)
    this.state.nextProjectileId = burst.nextProjectileId
  }

  private resolveDefeatedEnemies() {
    if (!this.state) {
      return
    }

    const defeatedEnemies = this.state.enemies.filter((enemy) => enemy.health <= 0)

    if (defeatedEnemies.length === 0) {
      return
    }

    this.state.enemies = this.state.enemies.filter((enemy) => enemy.health > 0)
    this.state.score += defeatedEnemies.reduce(
      (score, enemy) => score + enemy.scoreValue,
      0,
    )

    defeatedEnemies.forEach((enemy) => {
      this.pushWorldEffect(
        'enemy_death',
        enemy.position.x,
        enemy.position.y,
        enemy.radius * (enemy.isBoss ? 1.85 : 1.35),
        FEEDBACK_CONFIG.enemyDeathBurstMs,
        enemy.isBoss,
      )
    })

    if (defeatedEnemies.some((enemy) => enemy.isBoss)) {
      this.state.projectiles = this.state.projectiles.filter(
        (projectile) => projectile.owner !== 'boss',
      )
    }

    const runeDropState = dropRunes(defeatedEnemies, this.state.nextRunePickupId)
    this.state.runePickups.push(...runeDropState.runePickups)
    this.state.nextRunePickupId = runeDropState.nextRunePickupId
  }

  private applyPlayerDamage(
    damage: number,
    damageType: 'impact' | 'projectile' = 'impact',
  ) {
    if (!this.state || damage <= 0) {
      return
    }

    const player = this.state.player
    const now = performance.now()

    if (player.dashDurationRemaining > 0 || player.damageCooldownRemaining > 0) {
      return
    }

    const guardianStandActive =
      player.specialPowerId === 'guardian_stand' &&
      player.specialEffectUntilMs !== undefined &&
      player.specialEffectUntilMs > now
    const projectileDamageMultiplier =
      guardianStandActive && damageType === 'projectile'
        ? SPECIAL_POWER_CONFIG.guardian_stand
            .projectileDamageTakenMultiplierWhileActive ?? 1
        : 1
    const adjustedDamage = Math.max(
      1,
      Math.round(damage * projectileDamageMultiplier),
    )

    player.health = Math.max(0, player.health - adjustedDamage)
    player.damageCooldownRemaining = PLAYER_CONFIG.damageCooldown
    player.damageFlashUntilMs = now + FEEDBACK_CONFIG.playerDamageFlashMs
    this.triggerScreenShake(
      FEEDBACK_CONFIG.shake.playerHitMagnitude,
      FEEDBACK_CONFIG.shake.playerHitDurationMs,
    )
    playSound('playerHit')
  }

  private maybeApplySelectedUpgrade(
    arenaBounds: ReturnType<typeof getArenaBounds>,
  ) {
    if (!this.state || this.state.phase !== 'upgrading') {
      return
    }

    const selectedUpgradeId = consumeUpgradeSelection()

    if (!selectedUpgradeId) {
      return
    }

    const hasMatchingChoice = this.state.upgradeState.currentChoices.some(
      (choice) => choice.id === selectedUpgradeId,
    )

    if (!hasMatchingChoice) {
      return
    }

    applyUpgrade(this.state, selectedUpgradeId)
    playSound('upgrade')
    this.beginWave(
      this.state.upgradeState.pendingWaveNumber ?? this.state.wave.number + 1,
      arenaBounds,
    )
  }

  private publishUiState() {
    if (!this.state) {
      return
    }

    const snapshot = {
      phase: this.state.phase,
      currentWave: this.state.wave.number,
      totalRunesCollected: this.state.totalRunesCollected,
      pendingWaveNumber: this.state.upgradeState.pendingWaveNumber,
      upgradeChoices: this.state.upgradeState.currentChoices,
      marketOffers: this.state.marketState.currentOffers,
      marketPendingWaveNumber: this.state.marketState.pendingWaveNumber,
      marketReason: this.state.marketState.reason,
      marketRerollCost: getMarketRerollCost(this.state.marketState.rerollCount),
      upgradeLevels: this.state.upgradeState.levels,
      bestRun: getBestRun(),
      score: this.state.score,
      currentRunes: this.state.currentRunes,
      currentWeaponId: this.state.player.currentWeaponId,
      weaponLevels: { ...this.state.player.weaponLevels },
      statSummary: {
        moveSpeed: this.state.player.speed,
        fireCooldown: this.state.player.autoFireCooldown,
        projectileDamage: this.state.player.projectileDamage,
        maxHealth: this.state.player.maxHealth,
        runeMagnetRadius: this.state.player.runeMagnetRadius,
      },
    }
    const signature = JSON.stringify(snapshot)

    if (signature === this.lastUiSignature) {
      return
    }

    this.lastUiSignature = signature
    publishGameUiSnapshot(snapshot)
  }

  private getDeltaTime(time: number) {
    if (this.lastFrameTime === null) {
      this.lastFrameTime = time
      return 0
    }

    const deltaTime = Math.min(
      (time - this.lastFrameTime) / 1000,
      MAX_FRAME_DELTA,
    )

    this.lastFrameTime = time

    return deltaTime
  }

  private triggerScreenShake(magnitude: number, durationMs: number) {
    if (!this.state) {
      return
    }

    const now = performance.now()
    this.state.feedback.screenShakeMagnitude = Math.max(
      now < this.state.feedback.screenShakeUntilMs
        ? this.state.feedback.screenShakeMagnitude
        : 0,
      magnitude,
    )
    this.state.feedback.screenShakeUntilMs = Math.max(
      this.state.feedback.screenShakeUntilMs,
      now + durationMs,
    )
  }

  private getScreenShakeOffset(now: number) {
    if (
      !this.state ||
      this.state.feedback.screenShakeUntilMs <= now ||
      this.state.feedback.screenShakeMagnitude <= 0
    ) {
      return { x: 0, y: 0 }
    }

    const remainingRatio = Math.max(
      0,
      Math.min(
        1,
        (this.state.feedback.screenShakeUntilMs - now) / 180,
      ),
    )
    const magnitude =
      this.state.feedback.screenShakeMagnitude * remainingRatio

    return {
      x: Math.sin(now * 0.11) * magnitude,
      y: Math.cos(now * 0.15 + 0.8) * magnitude * 0.9,
    }
  }

  private pruneFeedbackEffects(now: number) {
    if (!this.state) {
      return
    }

    this.state.feedback.worldEffects = this.state.feedback.worldEffects.filter(
      (effect) => effect.startedAtMs + effect.durationMs > now,
    )

    if (this.state.feedback.screenShakeUntilMs <= now) {
      this.state.feedback.screenShakeUntilMs = 0
      this.state.feedback.screenShakeMagnitude = 0
    }
  }

  private pushWorldEffect(
    kind: FeedbackEffectKind,
    x: number,
    y: number,
    radius: number,
    durationMs: number,
    isBoss = false,
  ) {
    if (!this.state) {
      return
    }

    this.state.feedback.worldEffects.push({
      id: this.state.feedback.nextWorldEffectId,
      kind,
      position: { x, y },
      radius,
      startedAtMs: performance.now(),
      durationMs,
      isBoss,
    })
    this.state.feedback.nextWorldEffectId += 1
  }

  private maybeTriggerRootSlamShake() {
    if (!this.state) {
      return
    }

    const latestRootSlamImpactUntilMs = this.state.enemies.reduce(
      (latest, enemy) =>
        Math.max(latest, enemy.rootSlamImpactUntilMs ?? 0),
      0,
    )

    if (
      latestRootSlamImpactUntilMs <= 0 ||
      latestRootSlamImpactUntilMs ===
        this.state.feedback.lastRootSlamImpactUntilMs
    ) {
      return
    }

    this.state.feedback.lastRootSlamImpactUntilMs =
      latestRootSlamImpactUntilMs
    this.triggerScreenShake(
      FEEDBACK_CONFIG.shake.rootSlamMagnitude,
      FEEDBACK_CONFIG.shake.rootSlamDurationMs,
    )
  }

  private syncViewport(context: CanvasRenderingContext2D): Viewport {
    const bounds = this.canvas.getBoundingClientRect()
    const pixelRatio = window.devicePixelRatio || 1
    const width = Math.max(1, Math.floor(bounds.width))
    const height = Math.max(1, Math.floor(bounds.height))
    const renderWidth = Math.floor(width * pixelRatio)
    const renderHeight = Math.floor(height * pixelRatio)

    if (
      this.canvas.width !== renderWidth ||
      this.canvas.height !== renderHeight
    ) {
      this.canvas.width = renderWidth
      this.canvas.height = renderHeight

      if (this.state) {
        const arenaBounds = getArenaBounds({ width, height, pixelRatio })

        this.state.player.position.x = Math.min(
          Math.max(
            this.state.player.position.x,
            arenaBounds.left + this.state.player.radius,
          ),
          arenaBounds.right - this.state.player.radius,
        )
        this.state.player.position.y = Math.min(
          Math.max(
            this.state.player.position.y,
            arenaBounds.top + this.state.player.radius,
          ),
          arenaBounds.bottom - this.state.player.radius,
        )

        this.state.enemies.forEach((enemy) => {
          enemy.position.x = Math.min(
            Math.max(enemy.position.x, arenaBounds.left + enemy.radius),
            arenaBounds.right - enemy.radius,
          )
          enemy.position.y = Math.min(
            Math.max(enemy.position.y, arenaBounds.top + enemy.radius),
            arenaBounds.bottom - enemy.radius,
          )
        })

        this.state.runePickups.forEach((runePickup) => {
          runePickup.position.x = Math.min(
            Math.max(
              runePickup.position.x,
              arenaBounds.left + runePickup.radius,
            ),
            arenaBounds.right - runePickup.radius,
          )
          runePickup.position.y = Math.min(
            Math.max(
              runePickup.position.y,
              arenaBounds.top + runePickup.radius,
            ),
            arenaBounds.bottom - runePickup.radius,
          )
        })
      }
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

    return { width, height, pixelRatio }
  }
}
