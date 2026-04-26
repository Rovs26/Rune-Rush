import { UPGRADE_LABELS, createUpgradeLevels } from '../entities/upgrade'
import type {
  BestRunRecord,
  GamePhase,
  UpgradeChoice,
  UpgradeId,
  UpgradeLevels,
} from '../types/game'

const BEST_RUN_STORAGE_KEY = 'rune-rush.best-run'

function loadBestRun(): BestRunRecord | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawValue = window.localStorage.getItem(BEST_RUN_STORAGE_KEY)

    if (!rawValue) {
      return null
    }

    const parsedValue = JSON.parse(rawValue) as Partial<BestRunRecord>

    if (
      typeof parsedValue.score !== 'number' ||
      typeof parsedValue.wave !== 'number' ||
      (parsedValue.playerClass !== 'adventurer' &&
        parsedValue.playerClass !== 'mage')
    ) {
      return null
    }

    return {
      score: parsedValue.score,
      wave: parsedValue.wave,
      playerClass: parsedValue.playerClass,
    }
  } catch {
    return null
  }
}

function persistBestRun(bestRun: BestRunRecord | null) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    if (bestRun) {
      window.localStorage.setItem(BEST_RUN_STORAGE_KEY, JSON.stringify(bestRun))
      return
    }

    window.localStorage.removeItem(BEST_RUN_STORAGE_KEY)
  } catch {
    // Ignore localStorage write failures and keep the session running.
  }
}

export type GameUiSnapshot = {
  phase: GamePhase
  currentWave: number
  pendingWaveNumber: number | null
  upgradeChoices: UpgradeChoice[]
  upgradeLevels: UpgradeLevels
  bestRun: BestRunRecord | null
  statSummary: {
    moveSpeed: number
    fireCooldown: number
    projectileDamage: number
    maxHealth: number
    runeMagnetRadius: number
  }
}

const listeners = new Set<(snapshot: GameUiSnapshot) => void>()
let currentBestRun: BestRunRecord | null = loadBestRun()

let currentSnapshot: GameUiSnapshot = {
  phase: 'playing',
  currentWave: 1,
  pendingWaveNumber: null,
  upgradeChoices: [],
  upgradeLevels: createUpgradeLevels(),
  bestRun: currentBestRun,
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

export function getBestRun() {
  return currentBestRun
}

export function publishGameUiSnapshot(snapshot: GameUiSnapshot) {
  currentSnapshot = {
    ...snapshot,
    bestRun: currentBestRun,
  }
  listeners.forEach((listener) => listener(currentSnapshot))
}

export function saveBestRunIfNeeded(candidate: BestRunRecord) {
  if (currentBestRun && candidate.score <= currentBestRun.score) {
    return false
  }

  currentBestRun = candidate
  persistBestRun(currentBestRun)

  return true
}

export function clearBestRun() {
  currentBestRun = null
  currentSnapshot = {
    ...currentSnapshot,
    bestRun: null,
  }
  persistBestRun(null)
  listeners.forEach((listener) => listener(currentSnapshot))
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
