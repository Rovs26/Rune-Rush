import { useEffect, useState } from 'react'
import {
  DEFAULT_WEAPON_ID,
  PLAYER_CLASS_CONFIG,
  SPECIAL_POWER_CONFIG,
  WEAPON_CONFIG,
} from '../game/core/gameConfig'
import {
  getMusicMuted,
  getSfxMuted,
  setMusicMuted,
  setMusicTrack,
  setSfxMuted,
} from '../game/core/audio'
import {
  clearBestRun,
  getBestRun,
} from '../game/core/gameUiBridge'
import {
  getSelectedPlayerSkin,
  getWeaponIconPath,
  preloadGameAssets,
  setSelectedPlayerSkin,
} from '../game/core/assets'
import type { PlayerSkin, WeaponId, WeaponTraitTag } from '../game/types/game'

const howToPlayItems = [
  { label: 'Move', value: 'WASD or arrows' },
  { label: 'Dash', value: 'Space through danger' },
  { label: 'Special', value: 'E for class power when available' },
  { label: 'Loop', value: 'Clear waves, draft 1 upgrade' },
]

type LandingScreenProps = {
  onStart: () => void
}

function getWeaponTagClasses(tag: WeaponTraitTag) {
  if (tag === 'Heavy') {
    return 'border-ember/24 bg-ember/10 text-ember'
  }

  if (tag === 'Fast') {
    return 'border-rune/20 bg-rune/10 text-rune'
  }

  if (tag === 'Piercing') {
    return 'border-sky-300/20 bg-sky-300/10 text-sky-100'
  }

  if (tag === 'Explosive') {
    return 'border-orange-300/24 bg-orange-300/10 text-orange-100'
  }

  return 'border-white/12 bg-white/6 text-mist/88'
}

function WeaponIconBadge({ weaponId }: { weaponId: WeaponId }) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [weaponId])

  const weapon = WEAPON_CONFIG[weaponId]
  const initials = weapon.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  if (hasError) {
    return (
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] border border-white/12 bg-[#101a24] text-sm font-semibold uppercase tracking-[0.2em] text-rune"
        aria-label={`${weapon.name} fallback icon`}
      >
        {initials}
      </div>
    )
  }

  return (
    <img
      src={getWeaponIconPath(weaponId)}
      alt={`${weapon.name} icon`}
      onError={() => setHasError(true)}
      className="h-14 w-14 shrink-0 rounded-[20px] border border-white/12 bg-[#101a24] object-cover p-2"
    />
  )
}

function WeaponTraitTags({ weaponId }: { weaponId: WeaponId }) {
  return (
    <div className="flex flex-wrap gap-2">
      {WEAPON_CONFIG[weaponId].traitTags.map((tag) => (
        <span
          key={tag}
          className={`rounded-full border px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${getWeaponTagClasses(tag)}`}
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

function getClassSummary(playerClass: PlayerSkin) {
  const config = PLAYER_CLASS_CONFIG[playerClass]
  const special = config.specialPowerId
    ? SPECIAL_POWER_CONFIG[config.specialPowerId]
    : null

  if (playerClass === 'mage') {
    return [
      `${config.maxHealth} health`,
      '+35% projectile damage',
      `${Math.round((config.magnetRadiusMultiplier - 1) * 100)}% wider rune pull`,
      special?.name ?? 'Special power pending',
    ]
  }

  if (playerClass === 'ranger') {
    return [
      `${config.maxHealth} health`,
      '+12% move speed',
      'Fast fire rate, lower shot damage',
      special?.name ?? 'Special power pending',
    ]
  }

  if (playerClass === 'knight') {
    return [
      `${config.maxHealth} health`,
      'Slow movement, steadier attack rhythm',
      'Reduced contact damage taken',
      special?.name ?? 'Special power pending',
    ]
  }

  return [
    `${config.maxHealth} health`,
    'Balanced move and fire rhythm',
    `${Math.round((1 - config.dashCooldownMultiplier) * 100)}% shorter dash cooldown`,
    special?.name ?? 'Special power pending',
  ]
}

export function LandingScreen({ onStart }: LandingScreenProps) {
  const [selectedClass, setSelectedClassState] = useState<PlayerSkin>(() =>
    getSelectedPlayerSkin(),
  )
  const [bestRun, setBestRun] = useState(() => getBestRun())
  const [isSfxMuted, setIsSfxMutedState] = useState(() => getSfxMuted())
  const [isMusicMuted, setIsMusicMutedState] = useState(() => getMusicMuted())

  useEffect(() => {
    preloadGameAssets()
    setMusicTrack('menu')
  }, [])

  const selectedClassConfig = PLAYER_CLASS_CONFIG[selectedClass]
  const defaultWeapon = WEAPON_CONFIG[DEFAULT_WEAPON_ID]

  return (
    <main className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute left-10 top-12 h-28 w-28 rounded-[32px] border border-rune/20 bg-rune/5" />
      <div className="pointer-events-none absolute bottom-12 right-10 h-36 w-36 rounded-full border border-ember/15 bg-ember/5" />

      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-6 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <section className="rr-panel-strong p-5 sm:p-7 md:p-8 lg:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="rr-chip">
                <span className="h-2 w-2 rounded-full bg-rune shadow-[0_0_12px_rgba(111,228,207,0.65)]" />
                Flat arcane forest run
              </div>

              <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-start md:gap-5">
                <img
                  src="/rune-mark.svg"
                  alt="Rune Rush emblem"
                  className="h-18 w-18 rounded-[28px] border border-white/12 bg-[#101a25] p-4 shadow-aura"
                />

                <div className="space-y-4">
                  <p className="text-sm uppercase tracking-[0.42em] text-rune/82">
                    Rune Rush
                  </p>
                  <h1 className="max-w-3xl text-[2.35rem] leading-[0.95] text-white sm:text-5xl md:text-6xl xl:text-[4.8rem]">
                    Hold the clearing.
                    <br />
                    Shape the run.
                  </h1>
                  <p className="max-w-2xl text-base leading-7 text-mist/76 md:text-lg">
                    Survive the slime rush, gather runes, and keep drafting
                    just enough power to stay ahead.
                  </p>
                </div>
              </div>
            </div>

            <div className="rr-panel w-full max-w-none px-5 py-5 lg:max-w-[340px]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs uppercase tracking-[0.34em] text-rune/82">
                  Best Run
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      const nextMuted = !isSfxMuted
                      setSfxMuted(nextMuted)
                      setIsSfxMutedState(nextMuted)
                    }}
                    className="rr-button-secondary w-full px-4 py-2 text-xs sm:w-auto"
                  >
                    {isSfxMuted ? 'SFX Off' : 'SFX On'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextMuted = !isMusicMuted
                      setMusicMuted(nextMuted)
                      setIsMusicMutedState(nextMuted)
                    }}
                    className="rr-button-secondary w-full px-4 py-2 text-xs sm:w-auto"
                  >
                    {isMusicMuted ? 'Music Off' : 'Music On'}
                  </button>
                </div>
              </div>

              {bestRun ? (
                <div className="mt-4 space-y-3">
                  <div className="rr-metric">
                    <span className="text-sm text-mist/72">Score</span>
                    <span className="font-semibold text-white">
                      {bestRun.score}
                    </span>
                  </div>
                  <div className="rr-metric">
                    <span className="text-sm text-mist/72">Wave</span>
                    <span className="font-semibold text-white">
                      {bestRun.wave}
                    </span>
                  </div>
                  <div className="rr-metric">
                    <span className="text-sm text-mist/72">Class</span>
                    <span className="font-semibold text-white">
                      {PLAYER_CLASS_CONFIG[bestRun.playerClass].label}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-6 text-mist/72">
                  No run etched yet. Start one and survive long enough to mark
                  the board.
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!bestRun) {
                    return
                  }

                  if (window.confirm('Clear your local best run?')) {
                    clearBestRun()
                    setBestRun(null)
                  }
                }}
                className="rr-button-secondary mt-5 w-full"
              >
                Reset Best Run
              </button>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <article className="rr-panel px-5 py-5 sm:px-6 sm:py-6">
            <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
              Start Game
            </p>
            <h2 className="mt-3 text-3xl text-white">Enter the clearing</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-mist/72">
              Start with your selected class, kite the wave, and push for a
              better score than your last best run.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <div className="rr-chip">{selectedClassConfig.label}</div>
              <div className="rr-chip">
                {selectedClassConfig.specialPowerId
                  ? SPECIAL_POWER_CONFIG[selectedClassConfig.specialPowerId].name
                  : 'Special pending'}
              </div>
              <div className="rr-chip">{WEAPON_CONFIG[DEFAULT_WEAPON_ID].name}</div>
            </div>

            <p className="mt-4 text-sm leading-6 text-mist/72">
              Weapon scaffolding is live, but each fresh run still opens with{' '}
              {defaultWeapon.name}.
            </p>

            <div className="mt-5 rounded-[24px] border border-white/10 bg-[#0c151f] p-4">
              <div className="flex items-start gap-4">
                <WeaponIconBadge weaponId={DEFAULT_WEAPON_ID} />
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                      Starting weapon
                    </p>
                    <h3 className="mt-2 text-lg text-white">
                      {defaultWeapon.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-mist/72">
                      {defaultWeapon.description}
                    </p>
                  </div>
                  <WeaponTraitTags weaponId={DEFAULT_WEAPON_ID} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMusicTrack('battle')
                onStart()
              }}
              className="rr-button-primary mt-6 w-full sm:w-auto"
            >
              Start Game
            </button>
          </article>

          <article className="rr-panel px-5 py-5 sm:px-6 sm:py-6">
            <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
              How to Play
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {howToPlayItems.map((item) => (
                <div key={item.label} className="rr-metric min-h-[76px] flex-col items-start justify-center gap-1">
                  <span className="text-xs uppercase tracking-[0.24em] text-rune/78">
                    {item.label}
                  </span>
                  <span className="text-sm leading-6 text-white">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="rr-panel px-5 py-5 sm:px-6 sm:py-6 lg:col-span-2">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
                  Classes
                </p>
                <h2 className="mt-2 text-2xl text-white">Choose your opener</h2>
              </div>
              <p className="text-sm leading-6 text-mist/72">
                Class choice persists for this session and applies on start or
                restart.
              </p>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
              {(['adventurer', 'mage', 'ranger', 'knight'] as const).map((playerClass) => {
                const classConfig = PLAYER_CLASS_CONFIG[playerClass]
                const isActive = selectedClass === playerClass

                return (
                  <button
                    key={playerClass}
                    type="button"
                    onClick={() => {
                      setSelectedPlayerSkin(playerClass)
                      setSelectedClassState(playerClass)
                    }}
                    className={`rr-toggle min-h-[190px] lg:min-h-[210px] ${isActive ? 'rr-toggle-active' : ''}`}
                  >
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                        {classConfig.label}
                      </p>
                      <h3 className="mt-3 text-2xl text-white">
                        {classConfig.specialPowerId
                          ? SPECIAL_POWER_CONFIG[classConfig.specialPowerId].name
                          : 'Special Pending'}
                      </h3>
                    </div>

                    <div className="mt-5 space-y-2 text-sm leading-6 text-mist/76">
                      {getClassSummary(playerClass).map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </article>
        </section>
      </div>
    </main>
  )
}
