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
  { label: 'Loop', value: 'Clear stages, draft 1 upgrade' },
]

const classCardMeta: Record<
  PlayerSkin,
  { role: string; strength: string; weakness: string }
> = {
  adventurer: {
    role: 'All-round striker',
    strength: 'Fast dash reset',
    weakness: 'No extreme damage spike',
  },
  mage: {
    role: 'Arcane glass cannon',
    strength: 'High projectile damage',
    weakness: 'Lower health pool',
  },
  ranger: {
    role: 'Swift skirmisher',
    strength: 'Fast shots and movement',
    weakness: 'Lower damage per hit',
  },
  knight: {
    role: 'Frontline tank',
    strength: 'High health and guard',
    weakness: 'Slower movement pace',
  },
}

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
  const selectedClassMeta = classCardMeta[selectedClass]
  const selectedSpecialName = selectedClassConfig.specialPowerId
    ? SPECIAL_POWER_CONFIG[selectedClassConfig.specialPowerId].name
    : 'No special yet'

  return (
    <main className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute left-10 top-12 h-28 w-28 rounded-[32px] border border-rune/20 bg-rune/5" />
      <div className="pointer-events-none absolute bottom-12 right-10 h-36 w-36 rounded-full border border-ember/15 bg-ember/5" />

      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-6 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <section className="rr-panel-strong p-5 sm:p-7 md:p-8 lg:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[24px] border border-white/12 bg-[#101a25] shadow-aura">
                <img
                  src="/rune-mark.svg"
                  alt="Rune Rush emblem"
                  className="h-9 w-9"
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.38em] text-rune/82">
                  Rune Rush
                </p>
                <h1 className="mt-2 text-4xl leading-none text-white sm:text-5xl md:text-6xl">
                  Enter the Clearing
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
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

          <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_330px]">
            <div className="space-y-5">
              <div className="max-w-3xl space-y-3">
                <div className="rr-chip">Dark forest arcade roguelite</div>
                <p className="text-base leading-7 text-mist/76 md:text-lg">
                  Pick a class, hold the arena, and push a cleaner build deeper
                  into the run.
                </p>
              </div>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
                <article className="rr-menu-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.34em] text-rune/82">
                        Selected Class
                      </p>
                      <h2 className="mt-2 text-3xl text-white">
                        {selectedClassConfig.label}
                      </h2>
                    </div>
                    <div className="rr-chip">{selectedClassMeta.role}</div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <div className="rr-chip">{selectedSpecialName}</div>
                    <div className="rr-chip">{defaultWeapon.name}</div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rr-menu-stat">
                      <span className="text-[11px] uppercase tracking-[0.28em] text-rune/76">
                        Strength
                      </span>
                      <p className="mt-2 text-sm leading-6 text-white">
                        {selectedClassMeta.strength}
                      </p>
                    </div>
                    <div className="rr-menu-stat">
                      <span className="text-[11px] uppercase tracking-[0.28em] text-rune/76">
                        Weakness
                      </span>
                      <p className="mt-2 text-sm leading-6 text-white">
                        {selectedClassMeta.weakness}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-[22px] border border-white/10 bg-[#0c151f] p-4">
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
                </article>

                <article className="rr-action-card p-5 sm:p-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.34em] text-rune/82">
                      Play
                    </p>
                    <h2 className="mt-2 text-3xl text-white">Start a new run</h2>
                    <p className="mt-3 text-sm leading-6 text-mist/72">
                      Class choice persists until you change it again.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMusicTrack('battle')
                      onStart()
                    }}
                    className="rr-hero-play mt-6 w-full"
                  >
                    Play
                  </button>
                </article>
              </div>
            </div>

            <div className="grid gap-4">
              <article className="rr-menu-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.34em] text-rune/82">
                    Best Run
                  </p>
                  <div className="rr-chip">Local save</div>
                </div>

                {bestRun ? (
                  <div className="mt-4 grid gap-3">
                    <div className="rr-metric">
                      <span className="text-sm text-mist/72">Score</span>
                      <span className="font-semibold text-white">
                        {bestRun.score}
                      </span>
                    </div>
                    <div className="rr-metric">
                      <span className="text-sm text-mist/72">Stage</span>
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
                    No best run saved yet.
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
              </article>

              <article className="rr-menu-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.34em] text-rune/82">
                    How to Play
                  </p>
                  <div className="rr-chip">Quick read</div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  {howToPlayItems.map((item) => (
                    <div
                      key={item.label}
                      className="rr-menu-stat min-h-[78px] justify-center"
                    >
                      <span className="text-[11px] uppercase tracking-[0.28em] text-rune/76">
                        {item.label}
                      </span>
                      <p className="mt-2 text-sm leading-6 text-white">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.34em] text-rune/82">
                Classes
              </p>
              <h2 className="mt-2 text-2xl text-white sm:text-3xl">
                Choose a class
              </h2>
            </div>
            <p className="text-sm leading-6 text-mist/70">
              Compare the opener, then lock the one you want to carry into the
              next run.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {(['adventurer', 'mage', 'ranger', 'knight'] as const).map(
              (playerClass) => {
                const classConfig = PLAYER_CLASS_CONFIG[playerClass]
                const classMeta = classCardMeta[playerClass]
                const isActive = selectedClass === playerClass

                return (
                  <button
                    key={playerClass}
                    type="button"
                    onClick={() => {
                      setSelectedPlayerSkin(playerClass)
                      setSelectedClassState(playerClass)
                    }}
                    className={`rr-class-card ${
                      isActive ? 'rr-class-card-active' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                          {classMeta.role}
                        </p>
                        <h3 className="mt-3 text-3xl text-white">
                          {classConfig.label}
                        </h3>
                      </div>
                      {isActive ? <div className="rr-chip">Selected</div> : null}
                    </div>

                    <div className="mt-5 space-y-4">
                      <div className="rr-menu-stat">
                        <span className="text-[11px] uppercase tracking-[0.28em] text-rune/76">
                          Special
                        </span>
                        <p className="mt-2 text-sm leading-6 text-white">
                          {classConfig.specialPowerId
                            ? SPECIAL_POWER_CONFIG[classConfig.specialPowerId].name
                            : 'No special yet'}
                        </p>
                      </div>

                      <div className="grid gap-3">
                        <div className="rr-menu-stat">
                          <span className="text-[11px] uppercase tracking-[0.28em] text-rune/76">
                            Strength
                          </span>
                          <p className="mt-2 text-sm leading-6 text-white">
                            {classMeta.strength}
                          </p>
                        </div>
                        <div className="rr-menu-stat">
                          <span className="text-[11px] uppercase tracking-[0.28em] text-rune/76">
                            Weakness
                          </span>
                          <p className="mt-2 text-sm leading-6 text-white">
                            {classMeta.weakness}
                          </p>
                        </div>
                      </div>
                    </div>
                  </button>
                )
              },
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
