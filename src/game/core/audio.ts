import { AUDIO_CONFIG } from './gameConfig'

export type SoundEffectId =
  | 'shoot'
  | 'hit'
  | 'rune'
  | 'playerHit'
  | 'upgrade'
  | 'special'
  | 'gameOver'

const AUDIO_STORAGE_KEY = 'rune-rush.audio-muted'

const AUDIO_PATHS: Record<SoundEffectId, string> = {
  shoot: '/assets/sfx/shoot.wav',
  hit: '/assets/sfx/hit.wav',
  rune: '/assets/sfx/rune.wav',
  playerHit: '/assets/sfx/player-hit.wav',
  upgrade: '/assets/sfx/upgrade.wav',
  special: '/assets/sfx/special.wav',
  gameOver: '/assets/sfx/game-over.wav',
}

type AudioEntry = {
  audio: HTMLAudioElement | null
  isMissing: boolean
  lastPlayedAt: number
}

const audioEntries: Partial<Record<SoundEffectId, AudioEntry>> = {}

function loadMutedPreference() {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    return window.localStorage.getItem(AUDIO_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

let isMuted = loadMutedPreference()

function persistMutedPreference() {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, String(isMuted))
  } catch {
    // Ignore persistence failures and keep the session running.
  }
}

function getAudioEntry(effectId: SoundEffectId) {
  const existingEntry = audioEntries[effectId]

  if (existingEntry) {
    return existingEntry
  }

  if (typeof Audio === 'undefined') {
    const inertEntry = {
      audio: null,
      isMissing: true,
      lastPlayedAt: 0,
    }
    audioEntries[effectId] = inertEntry
    return inertEntry
  }

  const audio = new Audio(AUDIO_PATHS[effectId])
  audio.preload = 'auto'

  const entry: AudioEntry = {
    audio,
    isMissing: false,
    lastPlayedAt: 0,
  }

  const markMissing = () => {
    entry.isMissing = true
  }

  audio.addEventListener('error', markMissing)
  audioEntries[effectId] = entry

  return entry
}

export function getAudioMuted() {
  return isMuted
}

export function setAudioMuted(nextMuted: boolean) {
  isMuted = nextMuted
  persistMutedPreference()
}

export function playSound(effectId: SoundEffectId) {
  if (isMuted || typeof window === 'undefined') {
    return
  }

  const entry = getAudioEntry(effectId)

  if (entry.isMissing || !entry.audio) {
    return
  }

  const timing = AUDIO_CONFIG.effects[effectId]
  const now = window.performance.now()

  if (now - entry.lastPlayedAt < timing.minIntervalMs) {
    return
  }

  entry.lastPlayedAt = now

  const playbackInstance = entry.audio.cloneNode() as HTMLAudioElement
  playbackInstance.volume = timing.volume * AUDIO_CONFIG.masterVolume
  playbackInstance.addEventListener('error', () => {
    entry.isMissing = true
  })

  void playbackInstance.play().catch(() => {
    // Ignore blocked or missing playback. Audio is optional.
  })
}
