import { UPGRADE_LABELS, createUpgradeLevels } from '../entities/upgrade'
import type {
  GamePhase,
  UpgradeChoice,
  UpgradeId,
  UpgradeLevels,
} from '../types/game'

export type GameUiSnapshot = {
  phase: GamePhase
  currentWave: number
  pendingWaveNumber: number | null
  upgradeChoices: UpgradeChoice[]
  upgradeLevels: UpgradeLevels
  statSummary: {
    moveSpeed: number
    fireCooldown: number
    projectileDamage: number
    maxHealth: number
    runeMagnetRadius: number
  }
}

const listeners = new Set<(snapshot: GameUiSnapshot) => void>()

let currentSnapshot: GameUiSnapshot = {
  phase: 'playing',
  currentWave: 1,
  pendingWaveNumber: null,
  upgradeChoices: [],
  upgradeLevels: createUpgradeLevels(),
  statSummary: {
    moveSpeed: 0,
    fireCooldown: 0,
    projectileDamage: 0,
    maxHealth: 0,
    runeMagnetRadius: 0,
  },
}

let pendingUpgradeSelection: UpgradeId | null = null

export function subscribeToGameUi(
  listener: (snapshot: GameUiSnapshot) => void,
) {
  listeners.add(listener)
  listener(currentSnapshot)

  return () => {
    listeners.delete(listener)
  }
}

export function getGameUiSnapshot() {
  return currentSnapshot
}

export function publishGameUiSnapshot(snapshot: GameUiSnapshot) {
  currentSnapshot = snapshot
  listeners.forEach((listener) => listener(snapshot))
}

export function submitUpgradeSelection(upgradeId: UpgradeId) {
  pendingUpgradeSelection = upgradeId
}

export function consumeUpgradeSelection() {
  const selection = pendingUpgradeSelection
  pendingUpgradeSelection = null
  return selection
}

export function clearPendingUpgradeSelection() {
  pendingUpgradeSelection = null
}

export { UPGRADE_LABELS }
