import { useEffect, useState } from 'react'
import {
  getSelectedPlayerSkin,
  getWeaponIconPath,
  preloadGameAssets,
  setSelectedPlayerSkin,
} from '../game/core/assets'
import {
  getMusicMuted,
  getSfxMuted,
  setMusicMuted,
  setMusicTrack,
  setSfxMuted,
} from '../game/core/audio'
import {
  PLAYER_CLASS_CONFIG,
  SPECIAL_POWER_CONFIG,
  STAGE_MAP_CONFIG,
  WEAPON_CONFIG,
} from '../game/core/gameConfig'
import {
  UPGRADE_LABELS,
  getGameUiSnapshot,
  submitUpgradeSelection,
  subscribeToGameUi,
  type GameUiSnapshot,
} from '../game'
import {
  submitMarketContinue,
  submitMarketPurchase,
  submitMarketReroll,
} from '../game/core/gameUiBridge'
import type { PlayerSkin, WeaponId, WeaponTraitTag } from '../game/types/game'
import { PlaceholderGameCanvas } from './PlaceholderGameCanvas'

type GameScreenProps = {
  onExit: () => void
}

type StageMapNode = {
  stage: number
  label: string
  isCurrent: boolean
  isBoss: boolean
  isCleared: boolean
}

const systemCards = [
  { label: 'Combat', value: 'Nearest-target auto-fire is active' },
  { label: 'Runes', value: 'Drops drift in once you move close' },
  { label: 'Draft', value: 'Clears pause for upgrades and milestone markets' },
]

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

function WeaponIconBadge({
  weaponId,
  size = 'md',
}: {
  weaponId: WeaponId
  size?: 'sm' | 'md'
}) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [weaponId])

  const weapon = WEAPON_CONFIG[weaponId]
  const iconPath = getWeaponIconPath(weaponId)
  const sizeClasses =
    size === 'sm'
      ? 'h-12 w-12 rounded-2xl'
      : 'h-16 w-16 rounded-[22px]'
  const initials = weapon.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  if (hasError) {
    return (
      <div
        className={`${sizeClasses} flex shrink-0 items-center justify-center border border-white/12 bg-[#101a24] text-sm font-semibold uppercase tracking-[0.2em] text-rune`}
        aria-label={`${weapon.name} fallback icon`}
      >
        {initials}
      </div>
    )
  }

  return (
    <img
      src={iconPath}
      alt={`${weapon.name} icon`}
      onError={() => setHasError(true)}
      className={`${sizeClasses} shrink-0 border border-white/12 bg-[#101a24] object-cover p-2`}
    />
  )
}

function formatUpgradeMetric(label: string, value: string) {
  return (
    <div className="rr-metric">
      <span className="text-sm text-mist/72">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  )
}

function getPhaseLabel(phase: GameUiSnapshot['phase']) {
  if (phase === 'upgrading') {
    return 'Upgrade Draft'
  }

  if (phase === 'market') {
    return 'Market Open'
  }

  if (phase === 'paused') {
    return 'Paused'
  }

  if (phase === 'gameOver') {
    return 'Run Lost'
  }

  return 'Run Active'
}

function requestRestart() {
  window.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'r',
      code: 'KeyR',
    }),
  )
}

function getClassTraitSummary(playerClass: PlayerSkin) {
  const config = PLAYER_CLASS_CONFIG[playerClass]
  const specialName = config.specialPowerId
    ? SPECIAL_POWER_CONFIG[config.specialPowerId].name
    : 'Special power pending'

  if (playerClass === 'mage') {
    return {
      title: config.label,
      lines: [
        `${config.maxHealth} health`,
        `+35% projectile damage`,
        specialName,
        `${Math.round((config.magnetRadiusMultiplier - 1) * 100)}% wider rune pull`,
      ],
    }
  }

  if (playerClass === 'ranger') {
    return {
      title: config.label,
      lines: [
        `${config.maxHealth} health`,
        '+12% move speed',
        'Fast fire rate, lower shot damage',
        specialName,
      ],
    }
  }

  if (playerClass === 'knight') {
    return {
      title: config.label,
      lines: [
        `${config.maxHealth} health`,
        'Slow movement, steadier fire rate',
        'Reduced contact damage taken',
        specialName,
      ],
    }
  }

  return {
    title: config.label,
    lines: [
      `${config.maxHealth} health`,
      'Balanced attack cadence',
      specialName,
      `${Math.round((1 - config.dashCooldownMultiplier) * 100)}% shorter dash cooldown`,
    ],
  }
}

function getUpcomingBossStage(stage: number) {
  if (stage % STAGE_MAP_CONFIG.bossInterval === 0) {
    return stage + STAGE_MAP_CONFIG.bossInterval
  }

  return (
    stage + (STAGE_MAP_CONFIG.bossInterval - (stage % STAGE_MAP_CONFIG.bossInterval))
  )
}

function buildStageMap(currentStage: number): StageMapNode[] {
  const safeStage = Math.max(1, currentStage)
  const stageNumbers: number[] = []
  const pushStage = (stage: number) => {
    if (stage < 1 || stageNumbers.includes(stage)) {
      return
    }

    stageNumbers.push(stage)
  }

  if (safeStage > 1) {
    pushStage(safeStage - 1)
  }

  pushStage(safeStage)
  pushStage(safeStage + 1)
  pushStage(safeStage + 2)
  pushStage(getUpcomingBossStage(safeStage))

  let fillerStage = safeStage + 3
  while (stageNumbers.length < STAGE_MAP_CONFIG.visibleNodes) {
    pushStage(fillerStage)
    fillerStage += 1
  }

  return stageNumbers
    .sort((left, right) => left - right)
    .slice(0, STAGE_MAP_CONFIG.visibleNodes)
    .map((stage) => {
    const isBoss = stage % STAGE_MAP_CONFIG.bossInterval === 0
    const isCurrent = stage === safeStage
    const isCleared = stage < safeStage
    let label = 'Ahead'

    if (isCurrent) {
      label = isBoss ? 'Boss' : 'Current'
    } else if (stage === safeStage - 1) {
      label = 'Cleared'
    } else if (stage === safeStage + 1) {
      label = isBoss ? 'Next Boss' : 'Next'
    } else if (stage === safeStage + 2) {
      label = isBoss ? 'Boss' : 'Incoming'
    } else if (isBoss) {
      label = 'Boss'
    }

    return {
      stage,
      label,
      isCurrent,
      isBoss,
      isCleared,
    }
    })
}

export function GameScreen({ onExit }: GameScreenProps) {
  const [gameUi, setGameUi] = useState<GameUiSnapshot>(() => getGameUiSnapshot())
  const [selectedSkin, setSelectedSkinState] = useState<PlayerSkin>(() =>
    getSelectedPlayerSkin(),
  )
  const [isSfxMuted, setIsSfxMutedState] = useState(() => getSfxMuted())
  const [isMusicMuted, setIsMusicMutedState] = useState(() => getMusicMuted())
  const selectedClassSummary = getClassTraitSummary(selectedSkin)
  const activeWeaponConfig = WEAPON_CONFIG[gameUi.currentWeaponId]
  const stageMapNodes = buildStageMap(gameUi.currentWave)

  useEffect(() => {
    preloadGameAssets()
    return subscribeToGameUi(setGameUi)
  }, [])

  useEffect(() => {
    if (gameUi.phase === 'gameOver') {
      setMusicTrack(null)
      return
    }

    const nextTrack =
      gameUi.currentWave % STAGE_MAP_CONFIG.bossInterval === 0 ? 'boss' : 'battle'

    setMusicTrack(nextTrack)
  }, [gameUi.currentWave, gameUi.phase])

  return (
    <main className="mx-auto flex min-h-screen max-w-[1500px] flex-col px-4 py-4 sm:px-6 md:px-8 xl:px-10 2xl:px-12">
      <header className="rr-panel-strong mb-5 p-4 sm:p-5 md:p-6">
        <div className="flex flex-col gap-5 2xl:flex-row 2xl:items-start 2xl:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rr-chip">Rune Rush</div>
              <div className="rr-chip">{getPhaseLabel(gameUi.phase)}</div>
            </div>
            <div>
              <h1 className="text-3xl text-white md:text-4xl xl:text-[2.8rem]">
                Forest Arena Run
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-mist/72 md:text-base">
                Move, dash, collect, and draft. Escape pauses. R restarts. Clear
                waves to keep the build rolling.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 2xl:justify-end">
            <button
              type="button"
              onClick={() => {
                const nextMuted = !isSfxMuted
                setSfxMuted(nextMuted)
                setIsSfxMutedState(nextMuted)
              }}
              className="rr-button-secondary w-full sm:w-auto"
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
              className="rr-button-secondary w-full sm:w-auto"
            >
              {isMusicMuted ? 'Music Off' : 'Music On'}
            </button>
            <button type="button" onClick={requestRestart} className="rr-button-secondary w-full sm:w-auto">
              Restart Run
            </button>
            <button type="button" onClick={onExit} className="rr-button-primary w-full sm:w-auto">
              Return to Camp
            </button>
          </div>
        </div>
      </header>

      <section className="mb-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {systemCards.map((card) => (
          <article key={card.label} className="rr-panel px-5 py-4">
            <p className="text-xs uppercase tracking-[0.32em] text-mist/60">
              {card.label}
            </p>
            <p className="mt-2 text-base font-semibold leading-6 text-white">
              {card.value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid flex-1 gap-5 2xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rr-panel-strong min-w-0 p-4 md:p-5">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.34em] text-rune/78">
                Live Arena
              </p>
              <h2 className="mt-2 text-2xl text-white">Canvas Combat Field</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-mist/72">
                Keep the run moving with WASD or arrows, then use Space to dash
                through danger, and press E for your class special when it is
                available. Use the shell controls if you want to restart or
                step back to camp.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="rr-chip">WASD</div>
              <div className="rr-chip">Arrow keys</div>
              <div className="rr-chip">Space dash</div>
              <div className="rr-chip">E special</div>
              <div className="rr-chip">Esc pause</div>
            </div>
          </div>

          <div className="mt-4 relative">
            <div className="mb-4 rounded-[24px] border border-white/10 bg-[#09131d] px-4 py-4 md:px-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
                    Stage Path
                  </p>
                  <p className="mt-2 text-sm leading-6 text-mist/72">
                    Stage {gameUi.currentWave} is active. Every fifth stage is marked as a boss lane.
                  </p>
                </div>
                <div className="rr-chip">5-node route view</div>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
                {stageMapNodes.map((node) => (
                  <div
                    key={node.stage}
                    className="flex min-w-0 flex-col items-center gap-2 text-center"
                  >
                    <div
                      className={[
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-semibold transition sm:h-12 sm:w-12 sm:text-sm',
                        node.isCurrent && node.isBoss
                          ? 'border-gold bg-[#1d1a10] text-white shadow-[0_0_0_3px_rgba(231,199,107,0.16)]'
                          : node.isCurrent
                            ? 'border-rune bg-rune/14 text-white shadow-[0_0_0_3px_rgba(111,228,207,0.12)]'
                          : node.isBoss
                            ? 'border-gold bg-gold/10 text-gold'
                            : node.isCleared
                              ? 'border-white/10 bg-[#0a1118] text-mist/48'
                              : 'border-white/12 bg-[#101821] text-white',
                      ].join(' ')}
                    >
                      {node.stage}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist/68 sm:text-[11px] sm:tracking-[0.18em]">
                        {node.label}
                      </p>
                      <p className="text-[10px] leading-4 text-mist/54 sm:text-[11px]">
                        {node.isBoss ? 'Boss stage' : `Stage ${node.stage}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[30px] border border-white/10 bg-[#08121b] p-2 md:p-3">
              <PlaceholderGameCanvas />
            </div>

            {gameUi.phase === 'upgrading' &&
              gameUi.upgradeChoices.length > 0 && (
                <div className="rr-overlay-shell">
                  <div className="rr-overlay-panel max-w-3xl space-y-5">
                    <div className="space-y-2 text-center">
                      <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
                        Wave Clear
                      </p>
                      <h3 className="text-2xl text-white sm:text-3xl md:text-[2.15rem]">
                        Choose 1 upgrade for Wave {gameUi.pendingWaveNumber}
                      </h3>
                      <p className="text-sm text-mist/70">
                        Gameplay is paused until you lock in one choice.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {gameUi.upgradeChoices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => submitUpgradeSelection(choice.id)}
                          className="rr-upgrade-card"
                        >
                          <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                            {UPGRADE_LABELS[choice.id]}
                          </p>
                          <h4 className="mt-3 text-xl text-white">
                            {choice.title}
                          </h4>
                          <p className="mt-3 text-sm leading-6 text-mist/74">
                            {choice.description}
                          </p>
                          <p className="mt-5 text-xs uppercase tracking-[0.24em] text-white/52">
                            Choose this boon
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            {gameUi.phase === 'market' && gameUi.marketOffers.length > 0 && (
              <div className="rr-overlay-shell">
                <div className="rr-overlay-panel max-w-5xl space-y-5">
                  <div className="space-y-2 text-center">
                    <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
                      {gameUi.marketReason === 'boss' ? 'Boss Market' : 'Travel Market'}
                    </p>
                    <h3 className="text-2xl text-white sm:text-3xl md:text-[2.15rem]">
                      Resupply before Stage {gameUi.marketPendingWaveNumber}
                    </h3>
                    <p className="text-sm text-mist/70">
                      Gameplay is paused. Spend runes here on weapons, healing, or direct stat upgrades before the next stage.
                    </p>
                  </div>

                  <div className="grid gap-3 xl:grid-cols-2">
                    <div className="rounded-[24px] border border-white/10 bg-[#0b151f] p-4">
                      <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                        Current runes
                      </p>
                      <div className="mt-3 rr-metric">
                        <span className="text-sm text-mist/72">Spendable now</span>
                        <span className="font-semibold text-white">
                          {gameUi.currentRunes}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-white/10 bg-[#0b151f] p-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                            Market reroll
                          </p>
                          <p className="mt-2 text-sm leading-6 text-mist/72">
                            Refresh the three weapon offers. Cost rises each time in this visit.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={submitMarketReroll}
                          disabled={gameUi.currentRunes < gameUi.marketRerollCost}
                          className={`w-full rounded-full px-4 py-3 text-sm font-semibold transition sm:w-auto ${
                            gameUi.currentRunes >= gameUi.marketRerollCost
                              ? 'bg-rune text-[#08131c] hover:bg-[#8af0dc]'
                              : 'cursor-not-allowed border border-white/10 bg-white/6 text-mist/50'
                          }`}
                        >
                          {gameUi.currentRunes >= gameUi.marketRerollCost
                            ? `Reroll • ${gameUi.marketRerollCost}`
                            : `Need ${gameUi.marketRerollCost}`}
                        </button>
                      </div>
                      <div className="mt-4 rr-metric">
                        <span className="text-sm text-mist/72">Next reroll cost</span>
                        <span className="font-semibold text-white">
                          {gameUi.marketRerollCost} runes
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-white/10 bg-[#0b151f] p-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                      Current weapon
                    </p>
                    <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
                      <WeaponIconBadge weaponId={gameUi.currentWeaponId} size="sm" />
                      <div className="min-w-0 flex-1 space-y-3">
                        <div>
                          <h4 className="text-lg text-white">
                            {activeWeaponConfig.name}
                          </h4>
                          <p className="mt-2 text-sm leading-6 text-mist/72">
                            {activeWeaponConfig.description}
                          </p>
                        </div>
                        <WeaponTraitTags weaponId={gameUi.currentWeaponId} />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {gameUi.marketOffers.map((offer, index) => {
                      const canAfford = gameUi.currentRunes >= offer.cost
                      const isWeaponOffer = offer.kind === 'weapon'
                      const cardTitle = offer.title
                      const buyLabel =
                        offer.kind === 'heal'
                          ? 'Buy Heal'
                          : offer.kind === 'upgrade'
                            ? 'Buy Upgrade'
                            : 'Buy Weapon'

                      return (
                        <article
                          key={offer.id}
                          className="rounded-[24px] border border-white/10 bg-[#0c1822] p-4"
                        >
                          <div className="flex items-start gap-3">
                            {isWeaponOffer ? (
                              <WeaponIconBadge weaponId={offer.weaponId} size="sm" />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-[#101a24] text-xs font-semibold uppercase tracking-[0.2em] text-rune">
                                {offer.kind === 'heal' ? 'HP' : 'UP'}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                                {offer.kind === 'weapon'
                                  ? `Weapon 0${index + 1}`
                                  : offer.kind === 'heal'
                                    ? 'Recovery'
                                    : `Upgrade 0${index + 1}`}
                              </p>
                              <h4 className="mt-2 text-xl text-white">{cardTitle}</h4>
                              <p className="mt-2 text-sm leading-6 text-mist/74">
                                {offer.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4">
                            {isWeaponOffer ? (
                              <WeaponTraitTags weaponId={offer.weaponId} />
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                <span className="rounded-full border border-white/12 bg-white/6 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-mist/88">
                                  {offer.kind === 'heal' ? 'Recovery' : 'Stat'}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="mt-4 rr-metric">
                            <span className="text-sm text-mist/72">Cost</span>
                            <span className="font-semibold text-white">
                              {offer.cost} runes
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => submitMarketPurchase(offer.id)}
                            disabled={!canAfford}
                            className={`mt-5 w-full rounded-full px-4 py-3 text-sm font-semibold transition ${
                              canAfford
                                ? 'bg-rune text-[#08131c] hover:bg-[#8af0dc]'
                                : 'cursor-not-allowed border border-white/10 bg-white/6 text-mist/50'
                            }`}
                          >
                            {canAfford ? buyLabel : 'Not enough runes'}
                          </button>
                        </article>
                      )
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm leading-6 text-mist/70">
                      Continue when you are ready to enter Stage{' '}
                      {gameUi.marketPendingWaveNumber}.
                    </p>
                    <button
                      type="button"
                      onClick={submitMarketContinue}
                      className="rr-button-primary w-full sm:w-auto"
                    >
                      Continue to Stage {gameUi.marketPendingWaveNumber}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {gameUi.phase === 'gameOver' && (
            <div className="mt-4 flex flex-col gap-4 rounded-[26px] border border-ember/20 bg-[#12110f] px-5 py-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-ember/92">
                  Run Over
                </p>
                <p className="mt-2 text-sm leading-6 text-mist/76">
                  Restart the run or return to camp when you are done.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={requestRestart} className="rr-button-secondary w-full sm:w-auto">
                  Restart Run
                </button>
                <button type="button" onClick={onExit} className="rr-button-primary w-full sm:w-auto">
                  Return to Camp
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="grid gap-4 md:grid-cols-2 2xl:grid-cols-1 2xl:content-start">
          <article className="rr-panel px-5 py-5 md:col-span-2 2xl:col-span-1">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
                  Class
                </p>
                <p className="mt-2 text-sm leading-6 text-mist/72">
                  Applies on next run start or restart.
                </p>
              </div>
              <div className="rr-chip">Selected class</div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-1">
              {(['adventurer', 'mage', 'ranger', 'knight'] as const).map((skin) => {
                const isActive = selectedSkin === skin
                const classConfig = PLAYER_CLASS_CONFIG[skin]

                return (
                  <button
                    key={skin}
                    type="button"
                    onClick={() => {
                      setSelectedPlayerSkin(skin)
                      setSelectedSkinState(skin)
                    }}
                    className={`rr-toggle ${isActive ? 'rr-toggle-active' : ''}`}
                  >
                    <span className="text-xs uppercase tracking-[0.28em] text-rune/78">
                      {classConfig.label}
                    </span>
                    <span className="text-sm leading-6 text-mist/76">
                      {skin === 'mage'
                        ? 'Arcane Nova, higher damage, wider rune pull'
                        : skin === 'ranger'
                          ? 'Arrow Volley, fast movement, rapid shots, lower damage'
                        : skin === 'knight'
                            ? 'Guardian Stand, high health, reduced contact damage'
                        : 'Rune Burst, balanced baseline, faster dash reset'}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-4 space-y-3">
              <div className="rr-metric">
                <span className="text-sm text-mist/72">Active baseline</span>
                <span className="font-semibold text-white">
                  {selectedClassSummary.title}
                </span>
              </div>
              {selectedClassSummary.lines.map((line) => (
                <div key={line} className="rr-metric">
                  <span className="text-sm leading-6 text-mist/72">{line}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rr-panel px-5 py-5 md:col-span-2 2xl:col-span-1">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
                  Current Weapon
                </p>
                <p className="mt-2 text-sm leading-6 text-mist/72">
                  Weapon changes now come from market purchases only.
                </p>
              </div>
              <div className="rr-chip">Market swap</div>
            </div>

            <div className="mt-4 rounded-[24px] border border-white/10 bg-[#0b151f] p-4">
              <div className="flex items-start gap-4">
                <WeaponIconBadge weaponId={gameUi.currentWeaponId} />
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                      Equipped now
                    </p>
                    <h3 className="mt-2 text-xl text-white">
                      {activeWeaponConfig.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-mist/72">
                      {activeWeaponConfig.description}
                    </p>
                  </div>
                  <WeaponTraitTags weaponId={gameUi.currentWeaponId} />
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rr-metric">
                <span className="text-sm leading-6 text-mist/72">
                  Market stops are the only way to switch weapons mid-run.
                </span>
              </div>
              <div className="rr-metric">
                <span className="text-sm leading-6 text-mist/72">
                  Restart still resets the run to Rune Bolt.
                </span>
              </div>
            </div>
          </article>

          <article className="rr-panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
              Run Build
            </p>
            <div className="mt-4 space-y-3">
              {formatUpgradeMetric(
                'Move Speed',
                `${Math.round(gameUi.statSummary.moveSpeed)}`,
              )}
              {formatUpgradeMetric(
                'Fire Rate',
                `${(1 / Math.max(gameUi.statSummary.fireCooldown, 0.01)).toFixed(2)}/s`,
              )}
              {formatUpgradeMetric(
                'Projectile Damage',
                `${Math.round(gameUi.statSummary.projectileDamage)}`,
              )}
              {formatUpgradeMetric(
                'Max Health',
                `${Math.round(gameUi.statSummary.maxHealth)}`,
              )}
              {formatUpgradeMetric(
                'Rune Magnet',
                `${Math.round(gameUi.statSummary.runeMagnetRadius)}`,
              )}
            </div>
          </article>

          <article className="rr-panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
              Best Run
            </p>

            {gameUi.bestRun ? (
              <div className="mt-4 space-y-3">
                {formatUpgradeMetric('Score', `${gameUi.bestRun.score}`)}
                {formatUpgradeMetric('Wave', `${gameUi.bestRun.wave}`)}
                {formatUpgradeMetric(
                  'Class',
                  PLAYER_CLASS_CONFIG[gameUi.bestRun.playerClass].label,
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-mist/72">
                No local best run yet. Finish a run to lock one in.
              </p>
            )}
          </article>

          <article className="rr-panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
              Upgrade Levels
            </p>
            <div className="mt-4 space-y-3">
              {Object.entries(gameUi.upgradeLevels).map(([id, level]) => (
                <div key={id} className="rr-metric">
                  <span className="text-sm leading-6 text-mist/72">
                    {UPGRADE_LABELS[id as keyof typeof UPGRADE_LABELS]}
                  </span>
                  <span className="rounded-full border border-rune/20 bg-rune/10 px-3 py-1 text-sm font-semibold text-white">
                    +{level}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="rr-panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
              Controls
            </p>
            <div className="mt-4 space-y-3 text-sm leading-6 text-mist/72">
              <div className="rr-metric">
                <span>Move</span>
                <span className="font-semibold text-white">WASD / Arrows</span>
              </div>
              <div className="rr-metric">
                <span>Pause</span>
                <span className="font-semibold text-white">Escape</span>
              </div>
              <div className="rr-metric">
                <span>Dash</span>
                <span className="font-semibold text-white">Space</span>
              </div>
              <div className="rr-metric">
                <span>Special</span>
                <span className="font-semibold text-white">E</span>
              </div>
              <div className="rr-metric">
                <span>Restart</span>
                <span className="font-semibold text-white">R</span>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </main>
  )
}
