import { AUDIO_CONFIG } from './gameConfig'
import type { MusicTrackId } from '../types/game'

export type SoundEffectId =
  | 'shoot'
  | 'hit'
  | 'rune'
  | 'playerHit'
  | 'upgrade'
  | 'special'
  | 'gameOver'

const SFX_STORAGE_KEY = 'rune-rush.sfx-muted'
const MUSIC_STORAGE_KEY = 'rune-rush.music-muted'

const SOUND_EFFECT_PATHS: Record<SoundEffectId, string> = {
  shoot: '/assets/sfx/shoot.wav',
  hit: '/assets/sfx/hit.wav',
  rune: '/assets/sfx/rune.wav',
  playerHit: '/assets/sfx/player-hit.wav',
  upgrade: '/assets/sfx/upgrade.wav',
  special: '/assets/sfx/special.wav',
  gameOver: '/assets/sfx/game-over.wav',
}

const MUSIC_TRACK_PATHS: Record<MusicTrackId, string> = {
  menu: '/assets/music/menu-loop.mp3',
  battle: '/assets/music/battle-loop.mp3',
  boss: '/assets/music/boss-loop.mp3',
}

type SoundEffectEntry = {
  audio: HTMLAudioElement | null
  isMissing: boolean
  lastPlayedAt: number
}

type MusicEntry = {
  audio: HTMLAudioElement | null
  isMissing: boolean
}

const soundEffectEntries: Partial<Record<SoundEffectId, SoundEffectEntry>> = {}
const musicEntries: Partial<Record<MusicTrackId, MusicEntry>> = {}

let isSfxMuted = loadBooleanPreference(SFX_STORAGE_KEY)
let isMusicMuted = loadBooleanPreference(MUSIC_STORAGE_KEY)
let desiredMusicTrackId: MusicTrackId | null = null
let currentMusicTrackId: MusicTrackId | null = null
let currentMusicAudio: HTMLAudioElement | null = null
let musicFadeFrameId: number | null = null

function loadBooleanPreference(storageKey: string) {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    return window.localStorage.getItem(storageKey) === 'true'
  } catch {
    return false
  }
}

function persistBooleanPreference(storageKey: string, value: boolean) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(storageKey, String(value))
  } catch {
    // Ignore persistence failures and keep the session running.
  }
}

function cancelMusicFade() {
  if (musicFadeFrameId === null || typeof window === 'undefined') {
    return
  }

  window.cancelAnimationFrame(musicFadeFrameId)
  musicFadeFrameId = null
}

function stopCurrentMusicImmediately() {
  cancelMusicFade()

  if (currentMusicAudio) {
    currentMusicAudio.pause()

    try {
      currentMusicAudio.currentTime = 0
    } catch {
      // Ignore seek failures on optional audio assets.
    }
  }

  currentMusicAudio = null
  currentMusicTrackId = null
}

function getSoundEffectEntry(effectId: SoundEffectId) {
  const existingEntry = soundEffectEntries[effectId]

  if (existingEntry) {
    return existingEntry
  }

  if (typeof Audio === 'undefined') {
    const inertEntry: SoundEffectEntry = {
      audio: null,
      isMissing: true,
      lastPlayedAt: 0,
    }
    soundEffectEntries[effectId] = inertEntry
    return inertEntry
  }

  const audio = new Audio(SOUND_EFFECT_PATHS[effectId])
  audio.preload = 'auto'

  const entry: SoundEffectEntry = {
    audio,
    isMissing: false,
    lastPlayedAt: 0,
  }

  audio.addEventListener('error', () => {
    entry.isMissing = true
  })

  soundEffectEntries[effectId] = entry
  return entry
}

function getMusicEntry(trackId: MusicTrackId) {
  const existingEntry = musicEntries[trackId]

  if (existingEntry) {
    return existingEntry
  }

  if (typeof Audio === 'undefined') {
    const inertEntry: MusicEntry = {
      audio: null,
      isMissing: true,
    }
    musicEntries[trackId] = inertEntry
    return inertEntry
  }

  const audio = new Audio(MUSIC_TRACK_PATHS[trackId])
  audio.preload = 'auto'
  audio.loop = true

  const entry: MusicEntry = {
    audio,
    isMissing: false,
  }

  audio.addEventListener('error', () => {
    entry.isMissing = true

    if (currentMusicTrackId === trackId) {
      stopCurrentMusicImmediately()
    }
  })

  musicEntries[trackId] = entry
  return entry
}

function startMusicTrack(trackId: MusicTrackId) {
  if (typeof window === 'undefined') {
    return
  }

  const entry = getMusicEntry(trackId)

  if (entry.isMissing || !entry.audio) {
    return
  }

  const nextAudio = entry.audio
  const targetVolume =
    AUDIO_CONFIG.music.tracks[trackId].volume * AUDIO_CONFIG.music.masterVolume

  cancelMusicFade()

  if (currentMusicTrackId === trackId && currentMusicAudio === nextAudio) {
    nextAudio.volume = targetVolume

    if (!nextAudio.paused) {
      return
    }

    void nextAudio.play().catch(() => {
      // Ignore autoplay or missing playback failures. Music is optional.
    })
    return
  }

  if (currentMusicAudio && currentMusicAudio !== nextAudio) {
    currentMusicAudio.pause()

    try {
      currentMusicAudio.currentTime = 0
    } catch {
      // Ignore seek failures on optional audio assets.
    }
  }

  currentMusicAudio = nextAudio
  currentMusicTrackId = trackId
  nextAudio.loop = true
  nextAudio.volume = targetVolume

  try {
    nextAudio.currentTime = 0
  } catch {
    // Ignore seek failures on optional audio assets.
  }

  void nextAudio.play().catch(() => {
    // Ignore autoplay or missing playback failures. Music is optional.
  })
}

export function getSfxMuted() {
  return isSfxMuted
}

export function setSfxMuted(nextMuted: boolean) {
  isSfxMuted = nextMuted
  persistBooleanPreference(SFX_STORAGE_KEY, isSfxMuted)
}

export function getMusicMuted() {
  return isMusicMuted
}

export function setMusicMuted(nextMuted: boolean) {
  isMusicMuted = nextMuted
  persistBooleanPreference(MUSIC_STORAGE_KEY, isMusicMuted)

  if (isMusicMuted) {
    stopCurrentMusicImmediately()
    return
  }

  if (desiredMusicTrackId) {
    startMusicTrack(desiredMusicTrackId)
  }
}

export function stopMusic(fadeOutMs = AUDIO_CONFIG.music.fadeOutMs) {
  desiredMusicTrackId = null

  if (!currentMusicAudio || typeof window === 'undefined') {
    stopCurrentMusicImmediately()
    return
  }

  if (fadeOutMs <= 0) {
    stopCurrentMusicImmediately()
    return
  }

  cancelMusicFade()

  const audioToFade = currentMusicAudio
  const startingVolume = audioToFade.volume
  const fadeStartAt = window.performance.now()

  const stepFade = () => {
    if (currentMusicAudio !== audioToFade) {
      return
    }

    const elapsed = window.performance.now() - fadeStartAt
    const progress = Math.min(1, elapsed / fadeOutMs)
    audioToFade.volume = startingVolume * (1 - progress)

    if (progress >= 1) {
      stopCurrentMusicImmediately()
      return
    }

    musicFadeFrameId = window.requestAnimationFrame(stepFade)
  }

  musicFadeFrameId = window.requestAnimationFrame(stepFade)
}

export function setMusicTrack(trackId: MusicTrackId | null) {
  desiredMusicTrackId = trackId

  if (trackId === null) {
    stopMusic()
    return
  }

  if (isMusicMuted) {
    return
  }

  startMusicTrack(trackId)
}

export function playSound(effectId: SoundEffectId) {
  if (isSfxMuted || typeof window === 'undefined') {
    return
  }

  const entry = getSoundEffectEntry(effectId)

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
  playbackInstance.volume = timing.volume * AUDIO_CONFIG.effectsMasterVolume
  playbackInstance.addEventListener('error', () => {
    entry.isMissing = true
  })

  void playbackInstance.play().catch(() => {
    // Ignore blocked or missing playback. Audio is optional.
  })
}
