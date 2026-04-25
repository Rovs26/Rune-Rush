import { createPlayer } from '../entities/player'
import { createUpgradeLevels } from '../entities/upgrade'
import { applyUpgrade } from '../systems/applyUpgrade'
import { dropRunes } from '../systems/dropRunes'
import { fireProjectiles } from '../systems/fireProjectiles'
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
import type { GameState, Viewport } from '../types/game'
import {
  clearPendingUpgradeSelection,
  consumeUpgradeSelection,
  publishGameUiSnapshot,
} from './gameUiBridge'
import {
  MAX_FRAME_DELTA,
  getArenaBounds,
  getPlayerSpawnPosition,
} from './gameConfig'
import { KeyboardInput } from './input'

function createInitialState(viewport: Viewport): GameState {
  const arenaBounds = getArenaBounds(viewport)
  const waveStart = startWave(1, arenaBounds, 1)

  return {
    elapsed: 0,
    phase: 'playing',
    score: 0,
    player: createPlayer(getPlayerSpawnPosition(viewport)),
    enemies: waveStart.enemies,
    projectiles: [],
    runePickups: [],
    totalRunesCollected: 0,
    wave: waveStart.wave,
    upgradeState: {
      currentChoices: [],
      pendingWaveNumber: null,
      levels: createUpgradeLevels(),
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
    const arenaBounds = getArenaBounds(viewport)

    if (this.state.phase === 'gameOver' && restartRequested) {
      this.state = createInitialState(viewport)
      this.lastFrameTime = time
    }

    if (this.state.phase === 'upgrading') {
      this.maybeApplySelectedUpgrade(arenaBounds)
    } else if (pauseRequested && this.state.phase !== 'gameOver') {
      this.state.phase = this.state.phase === 'paused' ? 'playing' : 'paused'
    }

    const deltaTime = this.getDeltaTime(time)

    if (this.state.phase === 'playing') {
      this.state.elapsed += deltaTime
      updatePlayer(
        this.state.player,
        this.input.getMovementVector(),
        deltaTime,
        arenaBounds,
      )
      updateEnemies(this.state.enemies, this.state.player, deltaTime, arenaBounds)

      const firedProjectiles = fireProjectiles(
        this.state.player,
        this.state.enemies,
        deltaTime,
        this.state.nextProjectileId,
      )
      this.state.projectiles.push(...firedProjectiles.projectiles)
      this.state.nextProjectileId = firedProjectiles.nextProjectileId

      this.state.projectiles = updateProjectiles(
        this.state.projectiles,
        deltaTime,
        arenaBounds,
      )

      const projectileCollisionState = handleProjectileCollisions(
        this.state.projectiles,
        this.state.enemies,
      )
      this.state.projectiles = projectileCollisionState.projectiles
      this.state.enemies = projectileCollisionState.enemies
      this.state.score += projectileCollisionState.scoreGained

      const runeDropState = dropRunes(
        projectileCollisionState.defeatedEnemies,
        this.state.nextRunePickupId,
      )
      this.state.runePickups.push(...runeDropState.runePickups)
      this.state.nextRunePickupId = runeDropState.nextRunePickupId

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
      this.state.totalRunesCollected += runeCollectionState.runesCollected
      this.state.score += runeCollectionState.scoreGained

      handleEnemyCollisions(this.state.player, this.state.enemies, deltaTime)

      if (this.state.player.health <= 0) {
        this.state.player.health = 0
        this.state.player.velocity.x = 0
        this.state.player.velocity.y = 0
        this.state.projectiles = []
        this.state.phase = 'gameOver'
      } else {
        const waveOutcome = updateWave(this.state, deltaTime)

        if (waveOutcome === 'cleared') {
          this.enterUpgradeSelection()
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

    renderArena(context, viewport, this.state)
    renderProjectiles(context, this.state.projectiles)
    renderRunePickups(context, this.state.runePickups)
    renderEnemies(context, this.state.enemies)
    renderPlayer(context, this.state.player)
    renderHud(context, viewport, this.state)

    this.publishUiState()
    this.frameId = window.requestAnimationFrame(this.tick)
  }

  private beginWave(waveNumber: number, arenaBounds: ReturnType<typeof getArenaBounds>) {
    if (!this.state) {
      return
    }

    const waveStart = startWave(waveNumber, arenaBounds, this.state.nextEnemyId)
    this.state.wave = waveStart.wave
    this.state.enemies = waveStart.enemies
    this.state.projectiles = []
    this.state.nextEnemyId = waveStart.nextEnemyId
    this.state.upgradeState.currentChoices = []
    this.state.upgradeState.pendingWaveNumber = null
    this.state.phase = 'playing'
  }

  private enterUpgradeSelection() {
    if (!this.state) {
      return
    }

    this.state.phase = 'upgrading'
    this.state.projectiles = []
    this.state.upgradeState.pendingWaveNumber = this.state.wave.number + 1
    this.state.upgradeState.currentChoices = generateUpgradeChoices(
      this.state.player,
    )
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
      pendingWaveNumber: this.state.upgradeState.pendingWaveNumber,
      upgradeChoices: this.state.upgradeState.currentChoices,
      upgradeLevels: this.state.upgradeState.levels,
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
