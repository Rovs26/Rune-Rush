import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  getUiBannerPath,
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
  getNextWeaponLevel,
  PLAYER_CLASS_CONFIG,
  SPECIAL_POWER_CONFIG,
  STAGE_MAP_CONFIG,
  WEAPON_CONFIG,
  WEAPON_LEVEL_CONFIG,
} from '../game/core/gameConfig'
import {
  UPGRADE_LABELS,
  getGameUiSnapshot,
  submitUpgradeSelection,
  subscribeToGameUi,
  type GameUiSnapshot,
} from '../game'
import {
  submitStageClearContinue,
  submitMarketContinue,
  submitMarketPurchase,
  submitMarketReroll,
} from '../game/core/gameUiBridge'
import type {
  MarketOffer,
  PlayerSkin,
  WeaponId,
  WeaponTraitTag,
} from '../game/types/game'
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

const upgradeDisplayOrder = [
  'move_speed',
  'fire_rate',
  'projectile_damage',
  'max_health',
  'rune_magnet_radius',
] as const

const controlRows = [
  { label: 'Move', value: 'WASD or arrows' },
  { label: 'Dash', value: 'Space' },
  { label: 'Special', value: 'E' },
  { label: 'Pick / Buy', value: '1 / 2 / 3' },
  { label: 'Continue', value: 'Shift' },
  { label: 'Reroll', value: 'Tab (market)' },
  { label: 'Pause', value: 'Esc' },
  { label: 'Restart', value: 'R' },
] as const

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

function CompactStatusCard({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note?: string
}) {
  return (
    <article className="rounded-[22px] border border-white/10 bg-[#0b151f] px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.24em] text-rune/76">
        {label}
      </p>
      <p className="mt-2 text-lg font-semibold leading-6 text-white">{value}</p>
      {note ? (
        <p className="mt-1 text-xs leading-5 text-mist/58">{note}</p>
      ) : null}
    </article>
  )
}

function InfoCard({
  eyebrow,
  title,
  detail,
  children,
  className = '',
}: {
  eyebrow: string
  title: string
  detail?: string
  children: ReactNode
  className?: string
}) {
  return (
    <article className={`rr-panel px-5 py-5 ${className}`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
            {eyebrow}
          </p>
          <h3 className="mt-2 text-xl text-white">{title}</h3>
        </div>
        {detail ? (
          <p className="max-w-[20rem] text-sm leading-6 text-mist/68">{detail}</p>
        ) : null}
      </div>
      <div className="mt-4">{children}</div>
    </article>
  )
}

function getOfferTypeLabel(offer: MarketOffer) {
  if (offer.kind === 'weapon') {
    return 'Weapon'
  }

  if (offer.kind === 'heal') {
    return 'Recovery'
  }

  return 'Upgrade'
}

function getWeaponLevelBadge(level: number) {
  if (level <= 0) {
    return 'Locked'
  }

  return `Lv ${level}`
}

function getWeaponNextLevelPreview(level: number) {
  const safeLevel = Math.max(0, level)

  if (safeLevel >= WEAPON_LEVEL_CONFIG.maxLevel) {
    return `Maxed at Lv ${WEAPON_LEVEL_CONFIG.maxLevel}`
  }

  const nextLevel = getNextWeaponLevel(safeLevel)
  const nextDamageBonus = Math.max(0, nextLevel - 1) * 8
  const nextFireRateBonus = Math.max(0, nextLevel - 1) * 4

  if (safeLevel <= 0) {
    return `Unlock Lv ${nextLevel} • baseline weapon stats`
  }

  return `Next Lv ${nextLevel} • +${nextDamageBonus}% damage • ${nextFireRateBonus}% faster fire`
}

function getOfferRarity(offer: MarketOffer) {
  if (offer.kind === 'weapon') {
    if (offer.weaponId === 'fire_orb') {
      return 'Legendary'
    }

    if (offer.weaponId === 'spirit_bow') {
      return 'Epic'
    }

    if (offer.weaponId === 'arcane_wand' || offer.weaponId === 'twin_daggers') {
      return 'Rare'
    }

    return 'Common'
  }

  if (offer.kind === 'heal') {
    return 'Common'
  }

  if (offer.upgradeId === 'projectile_damage' || offer.upgradeId === 'max_health') {
    return 'Epic'
  }

  if (offer.upgradeId === 'fire_rate') {
    return 'Rare'
  }

  return 'Common'
}

function getOfferRarityClasses(rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary') {
  if (rarity === 'Legendary') {
    return 'border-gold/35 bg-gold/12 text-gold'
  }

  if (rarity === 'Epic') {
    return 'border-fuchsia-300/25 bg-fuchsia-300/10 text-fuchsia-100'
  }

  if (rarity === 'Rare') {
    return 'border-sky-300/25 bg-sky-300/10 text-sky-100'
  }

  return 'border-white/12 bg-white/6 text-mist/88'
}

function getOfferCardClasses(offer: MarketOffer) {
  if (offer.kind === 'weapon') {
    return 'rr-loot-card rr-loot-card-weapon'
  }

  if (offer.kind === 'heal') {
    return 'rr-loot-card rr-loot-card-heal'
  }

  return 'rr-loot-card rr-loot-card-upgrade'
}

function MarketOfferIcon({ offer }: { offer: MarketOffer }) {
  if (offer.kind === 'weapon') {
    return <WeaponIconBadge weaponId={offer.weaponId} size="sm" />
  }

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] border border-white/12 bg-[#111a24] text-xs font-semibold uppercase tracking-[0.24em] text-rune">
      {offer.kind === 'heal' ? 'HP' : 'UP'}
    </div>
  )
}

function OverlayArtwork({
  assetPath,
  className,
}: {
  assetPath: string
  className: string
}) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        backgroundImage: `url(${assetPath})`,
      }}
    />
  )
}

function getPhaseLabel(phase: GameUiSnapshot['phase']) {
  if (phase === 'upgrading') {
    return 'Upgrade Draft'
  }

  if (phase === 'stageClear') {
    return 'Stage Clear'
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

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const tagName = target.tagName

  return (
    target.isContentEditable ||
    tagName === 'INPUT' ||
    tagName === 'TEXTAREA' ||
    tagName === 'SELECT' ||
    target.closest('[contenteditable="true"]') !== null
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

function getClassShellMeta(playerClass: PlayerSkin) {
  if (playerClass === 'mage') {
    return {
      role: 'Arcane glass cannon',
      strength: 'High projectile damage',
      weakness: 'Lower health pool',
    }
  }

  if (playerClass === 'ranger') {
    return {
      role: 'Swift skirmisher',
      strength: 'Fast shots and movement',
      weakness: 'Lower damage per hit',
    }
  }

  if (playerClass === 'knight') {
    return {
      role: 'Frontline tank',
      strength: 'High health and guard',
      weakness: 'Slower movement pace',
    }
  }

  return {
    role: 'All-round striker',
    strength: 'Fast dash reset',
    weakness: 'No extreme damage spike',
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
  const [runClassSkin, setRunClassSkin] = useState<PlayerSkin>(() =>
    getSelectedPlayerSkin(),
  )
  const [isSfxMuted, setIsSfxMutedState] = useState(() => getSfxMuted())
  const [isMusicMuted, setIsMusicMutedState] = useState(() => getMusicMuted())
  const previousWaveRef = useRef(gameUi.currentWave)
  const previousPhaseRef = useRef(gameUi.phase)
  const activeClassSummary = getClassTraitSummary(runClassSkin)
  const queuedClassSummary = getClassTraitSummary(selectedSkin)
  const activeWeaponConfig = WEAPON_CONFIG[gameUi.currentWeaponId]
  const activeWeaponLevel = gameUi.weaponLevels[gameUi.currentWeaponId] ?? 1
  const activeSpecialName = PLAYER_CLASS_CONFIG[runClassSkin].specialPowerId
    ? SPECIAL_POWER_CONFIG[PLAYER_CLASS_CONFIG[runClassSkin].specialPowerId!].name
    : 'Pending'
  const activeClassMeta = getClassShellMeta(runClassSkin)
  const stageMapNodes = buildStageMap(gameUi.currentWave)
  const stageClearBannerPath = getUiBannerPath('stage_clear')
  const marketBannerPath = getUiBannerPath('market')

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

  useEffect(() => {
    if (
      gameUi.currentWave === 1 &&
      (previousWaveRef.current > 1 || previousPhaseRef.current === 'gameOver')
    ) {
      setRunClassSkin(selectedSkin)
    }

    previousWaveRef.current = gameUi.currentWave
    previousPhaseRef.current = gameUi.phase
  }, [gameUi.currentWave, gameUi.phase, selectedSkin])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || event.repeat) {
        return
      }

      if (gameUi.phase === 'market' && event.key === 'Tab') {
        event.preventDefault()

        if (gameUi.currentRunes >= gameUi.marketRerollCost) {
          submitMarketReroll()
        }

        return
      }

      if (event.key === 'Shift') {
        if (gameUi.phase === 'stageClear') {
          event.preventDefault()
          submitStageClearContinue()
          return
        }

        if (gameUi.phase === 'market') {
          event.preventDefault()
          submitMarketContinue()
          return
        }
      }

      const shortcutIndex =
        event.code === 'Digit1' || event.code === 'Numpad1'
          ? 0
          : event.code === 'Digit2' || event.code === 'Numpad2'
            ? 1
            : event.code === 'Digit3' || event.code === 'Numpad3'
              ? 2
              : -1

      if (shortcutIndex === -1) {
        return
      }

      if (gameUi.phase === 'upgrading') {
        const choice = gameUi.upgradeChoices[shortcutIndex]

        if (choice) {
          event.preventDefault()
          submitUpgradeSelection(choice.id)
        }

        return
      }

      if (gameUi.phase === 'market') {
        const offer = gameUi.marketOffers[shortcutIndex]

        if (offer && gameUi.currentRunes >= offer.cost) {
          event.preventDefault()
          submitMarketPurchase(offer.id)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [
    gameUi.currentRunes,
    gameUi.marketOffers,
    gameUi.marketRerollCost,
    gameUi.phase,
    gameUi.upgradeChoices,
  ])

  return (
    <main className="mx-auto flex min-h-screen max-w-[1500px] flex-col px-4 py-4 sm:px-6 md:px-8 xl:px-10 2xl:px-12">
      <header className="rr-panel-strong mb-5 p-4 sm:p-5 md:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="rr-chip">Rune Rush</div>
              <div className="rr-chip">{getPhaseLabel(gameUi.phase)}</div>
              <div className="rr-chip">Stage {gameUi.currentWave}</div>
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-3xl text-white md:text-4xl">
                  Darkwood Arena
                </h1>
                <p className="mt-2 text-sm leading-6 text-mist/70">
                  Hold the lane, keep the build clean, and pivot at markets.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="rr-chip">{activeClassSummary.title}</div>
                <div className="rr-chip">
                  {activeWeaponConfig.name} {getWeaponLevelBadge(activeWeaponLevel)}
                </div>
                <div className="rr-chip">
                  {gameUi.bestRun ? `Best ${gameUi.bestRun.score}` : 'No best yet'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 xl:justify-end">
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

      <section className="flex flex-1 flex-col gap-5">
        <div className="rr-panel-strong min-w-0 p-4 md:p-5">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.34em] text-rune/78">
                Live Run
              </p>
              <h2 className="mt-2 text-2xl text-white">Arena Combat Field</h2>
              <p className="mt-2 text-sm leading-6 text-mist/70">
                Arena first. Build notes sit underneath.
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
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.32em] text-rune/78">
                    Stage Path
                  </p>
                  <p className="mt-2 text-sm leading-6 text-mist/70">
                    Stage {gameUi.currentWave}. Every fifth lane is a boss lane.
                  </p>
                </div>
                <div className="rr-chip">5-stop route</div>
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

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <CompactStatusCard
                label="Stage"
                value={`Stage ${gameUi.currentWave}`}
                note={
                  gameUi.currentWave % STAGE_MAP_CONFIG.bossInterval === 0
                    ? 'Boss lane active'
                    : 'Arena route live'
                }
              />
              <CompactStatusCard
                label="Class"
                value={activeClassSummary.title}
                note={activeSpecialName}
              />
              <CompactStatusCard
                label="Weapon"
                value={activeWeaponConfig.name}
                note={`${getWeaponLevelBadge(activeWeaponLevel)} • ${activeWeaponConfig.traitTags.join(' • ')}`}
              />
              <CompactStatusCard
                label="Runes"
                value={`${gameUi.currentRunes}`}
                note="Spend them at the market"
              />
              <CompactStatusCard
                label="Best Score"
                value={
                  gameUi.bestRun ? `${gameUi.bestRun.score}` : 'No record'
                }
                note={
                  gameUi.bestRun
                    ? `Stage ${gameUi.bestRun.wave}`
                    : 'Finish a run to save one'
                }
              />
            </div>

            <div className="mt-4 rounded-[30px] border border-white/10 bg-[#08121b] p-2 md:p-3">
              <PlaceholderGameCanvas />
            </div>

            {gameUi.phase === 'stageClear' && (
              <div className="rr-overlay-shell">
                <div className="rr-overlay-panel max-w-3xl">
                  <OverlayArtwork
                    assetPath={stageClearBannerPath}
                    className="rr-overlay-art rr-overlay-art-stage-clear"
                  />
                  <div className="relative z-[1] space-y-5">
                    <div className="space-y-2 text-center">
                    <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
                      Stage Clear
                    </p>
                    <h3 className="text-2xl text-white sm:text-3xl md:text-[2.15rem]">
                      Stage {gameUi.currentWave} cleared
                    </h3>
                    <p className="text-sm text-mist/70">
                      Take the reward moment, then keep the run moving. Shift continues.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <CompactStatusCard
                      label="Stage"
                      value={`Stage ${gameUi.currentWave}`}
                    />
                    <CompactStatusCard
                      label="Runes Collected"
                      value={`${gameUi.totalRunesCollected}`}
                    />
                    <CompactStatusCard
                      label="Spendable Runes"
                      value={`${gameUi.currentRunes}`}
                    />
                    <CompactStatusCard
                      label="Class"
                      value={activeClassSummary.title}
                    />
                    <CompactStatusCard
                      label="Weapon"
                      value={`${activeWeaponConfig.name} ${getWeaponLevelBadge(
                        activeWeaponLevel,
                      )}`}
                    />
                  </div>

                  <div className="rounded-[24px] border border-white/10 bg-[#0b151f] p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <WeaponIconBadge weaponId={gameUi.currentWeaponId} size="sm" />
                      <div className="min-w-0 flex-1 space-y-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                            Current loadout
                          </p>
                          <h4 className="mt-2 text-lg text-white">
                            {activeWeaponConfig.name} {getWeaponLevelBadge(activeWeaponLevel)}
                          </h4>
                          <p className="mt-2 text-sm leading-6 text-mist/72">
                            {activeClassMeta.role} using {activeSpecialName}.
                          </p>
                          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-mist/56">
                            {getWeaponNextLevelPreview(activeWeaponLevel)}
                          </p>
                        </div>
                        <WeaponTraitTags weaponId={gameUi.currentWeaponId} />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={submitStageClearContinue}
                      className="rr-button-primary w-full sm:w-auto"
                    >
                      Shift Continue
                    </button>
                  </div>
                  </div>
                </div>
              </div>
            )}

            {gameUi.phase === 'upgrading' &&
              gameUi.upgradeChoices.length > 0 && (
                <div className="rr-overlay-shell">
                  <div className="rr-overlay-panel max-w-3xl space-y-5">
                    <div className="space-y-2 text-center">
                      <p className="text-sm uppercase tracking-[0.34em] text-rune/82">
                        Stage Clear
                      </p>
                      <h3 className="text-2xl text-white sm:text-3xl md:text-[2.15rem]">
                        Choose 1 upgrade for Stage {gameUi.pendingWaveNumber}
                      </h3>
                      <p className="text-sm text-mist/70">
                        Gameplay is paused until you lock in one choice. Press 1, 2, or 3 to pick quickly.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {gameUi.upgradeChoices.map((choice, index) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => submitUpgradeSelection(choice.id)}
                          className="rr-upgrade-card"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                              {UPGRADE_LABELS[choice.id]}
                            </p>
                            <span className="rounded-full border border-white/12 bg-white/6 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-mist/78">
                              Pick {index + 1}
                            </span>
                          </div>
                          <h4 className="mt-3 text-xl text-white">
                            {choice.title}
                          </h4>
                          <p className="mt-3 text-sm leading-6 text-mist/74">
                            {choice.description}
                          </p>
                          <p className="mt-5 text-xs uppercase tracking-[0.24em] text-white/52">
                            Press {index + 1} or click to pick
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            {gameUi.phase === 'market' && gameUi.marketOffers.length > 0 && (
              <div className="rr-overlay-shell">
                <div className="rr-overlay-panel max-w-5xl">
                  <OverlayArtwork
                    assetPath={marketBannerPath}
                    className="rr-overlay-art rr-overlay-art-market"
                  />
                  <div className="relative z-[1] space-y-5">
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
                    <p className="text-xs uppercase tracking-[0.22em] text-mist/58">
                      1 / 2 / 3 buy offers • Tab reroll • Shift continue
                    </p>
                  </div>

                  <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_220px]">
                    <div className="rr-shop-summary">
                      <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                        Spendable runes
                      </p>
                      <p className="mt-3 text-3xl text-white">{gameUi.currentRunes}</p>
                      <p className="mt-2 text-sm leading-6 text-mist/70">
                        Enough to buy now or save for rerolls.
                      </p>
                    </div>

                    <div className="rr-shop-summary">
                      <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                        Equipped weapon
                      </p>
                      <div className="mt-3 flex items-start gap-4">
                        <WeaponIconBadge weaponId={gameUi.currentWeaponId} size="sm" />
                        <div className="min-w-0 flex-1 space-y-3">
                          <div>
                          <h4 className="text-lg text-white">
                              {activeWeaponConfig.name} {getWeaponLevelBadge(activeWeaponLevel)}
                            </h4>
                            <p className="mt-2 text-sm leading-6 text-mist/72">
                              {activeWeaponConfig.description}
                            </p>
                          </div>
                          <WeaponTraitTags weaponId={gameUi.currentWeaponId} />
                          <div className="grid gap-2 sm:grid-cols-2">
                            {formatUpgradeMetric(
                              'Current level',
                              getWeaponLevelBadge(activeWeaponLevel),
                            )}
                            {formatUpgradeMetric(
                              'Next upgrade',
                              activeWeaponLevel >= WEAPON_LEVEL_CONFIG.maxLevel
                                ? 'Maxed'
                                : `Lv ${getNextWeaponLevel(activeWeaponLevel)}`,
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rr-shop-action">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                          Reroll stock
                        </p>
                        <p className="mt-2 text-sm leading-6 text-mist/72">
                          Refresh all three offers.
                        </p>
                      </div>
                      <div className="rr-metric mt-4">
                        <span className="text-sm text-mist/72">Cost</span>
                        <span className="font-semibold text-white">
                          {gameUi.marketRerollCost}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={submitMarketReroll}
                        disabled={gameUi.currentRunes < gameUi.marketRerollCost}
                        className={`mt-4 w-full rounded-[18px] px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] transition ${
                          gameUi.currentRunes >= gameUi.marketRerollCost
                            ? 'bg-rune text-[#08131c] hover:bg-[#8af0dc]'
                            : 'cursor-not-allowed border border-white/10 bg-white/6 text-mist/50'
                        }`}
                      >
                        {gameUi.currentRunes >= gameUi.marketRerollCost
                          ? 'Tab Reroll'
                          : 'Not enough runes'}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {gameUi.marketOffers.map((offer, index) => {
                      const canAfford = gameUi.currentRunes >= offer.cost
                      const isWeaponOffer = offer.kind === 'weapon'
                      const currentOfferLevel = isWeaponOffer
                        ? gameUi.weaponLevels[offer.weaponId] ?? 0
                        : 0
                      const nextOfferLevel = isWeaponOffer
                        ? getNextWeaponLevel(currentOfferLevel)
                        : 0
                      const cardTitle = offer.title
                      const buyLabel =
                        offer.kind === 'heal'
                          ? 'Buy Heal'
                          : offer.kind === 'upgrade'
                            ? 'Buy Upgrade'
                            : currentOfferLevel > 0
                              ? 'Upgrade Weapon'
                              : 'Buy Weapon'
                      const rarity = getOfferRarity(offer)

                      return (
                        <article key={offer.id} className={getOfferCardClasses(offer)}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <MarketOfferIcon offer={offer} />
                              <div className="min-w-0">
                                <p className="text-xs uppercase tracking-[0.28em] text-rune/78">
                                  {getOfferTypeLabel(offer)} offer
                                </p>
                                <h4 className="mt-2 text-xl text-white">
                                  {cardTitle}
                                </h4>
                              </div>
                            </div>
                            <span
                              className={`rounded-full border px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${getOfferRarityClasses(rarity)}`}
                            >
                              {rarity}
                            </span>
                          </div>

                          <div className="mt-4 flex justify-end">
                            <span className="rr-shortcut-badge">
                              Buy {index + 1}
                            </span>
                          </div>

                          <div className="mt-5">
                            <div className="min-w-0 flex-1">
                              <p className="mt-2 text-sm leading-6 text-mist/74">
                                {offer.description}
                              </p>
                              {isWeaponOffer ? (
                                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                  {formatUpgradeMetric(
                                    'Current level',
                                    getWeaponLevelBadge(currentOfferLevel),
                                  )}
                                  {formatUpgradeMetric(
                                    'Buy result',
                                    `Lv ${nextOfferLevel}`,
                                  )}
                                </div>
                              ) : null}
                              {isWeaponOffer ? (
                                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-mist/56">
                                  {getWeaponNextLevelPreview(currentOfferLevel)}
                                </p>
                              ) : null}
                            </div>
                          </div>

                          <div className="mt-5">
                            {isWeaponOffer ? (
                              <WeaponTraitTags weaponId={offer.weaponId} />
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                <span
                                  className={`rounded-full border px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${getOfferRarityClasses(rarity)}`}
                                >
                                  {offer.kind === 'heal' ? 'Recovery' : 'Stat boost'}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="mt-5 rr-metric">
                            <span className="text-sm text-mist/72">Cost</span>
                            <span className="font-semibold text-white">
                              {offer.cost} runes
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => submitMarketPurchase(offer.id)}
                            disabled={!canAfford}
                            className={`mt-5 w-full rounded-[18px] px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] transition ${
                              canAfford
                                ? 'bg-rune text-[#08131c] hover:bg-[#8af0dc]'
                                : 'cursor-not-allowed border border-white/10 bg-white/6 text-mist/50'
                            }`}
                          >
                            {canAfford ? `${buyLabel} • ${index + 1}` : 'Not enough runes'}
                          </button>
                        </article>
                      )
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm leading-6 text-mist/70">
                      Stock is set. Move on when you are ready for Stage{' '}
                      {gameUi.marketPendingWaveNumber}.
                    </p>
                    <button
                      type="button"
                      onClick={submitMarketContinue}
                      className="rr-button-primary w-full sm:w-auto"
                    >
                      Shift Continue
                    </button>
                  </div>
                  </div>
                </div>
              </div>
            )}
          </div>

            {gameUi.phase === 'gameOver' && (
            <article className="rr-panel-strong px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.32em] text-ember/92">
                    Game Over
                  </p>
                  <h3 className="mt-2 text-2xl text-white">Run summary</h3>
                </div>
                <div className="rr-chip">Run closed</div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <CompactStatusCard
                  label="Final Score"
                  value={`${gameUi.score}`}
                  note="Locked when the run ends"
                />
                <CompactStatusCard
                  label="Reached Stage"
                  value={`Stage ${gameUi.currentWave}`}
                />
                <CompactStatusCard
                  label="Class Used"
                  value={activeClassSummary.title}
                />
                <CompactStatusCard
                  label="Weapon Used"
                  value={activeWeaponConfig.name}
                />
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={requestRestart}
                  className="rr-button-secondary w-full sm:w-auto"
                >
                  Restart Run
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="rr-button-primary w-full sm:w-auto"
                >
                  Return to Camp
                </button>
              </div>
            </article>
          )}
        </div>

        {gameUi.phase !== 'gameOver' ? (
          <section className="grid gap-4 xl:grid-cols-3">
            <InfoCard
              eyebrow="Active Class"
              title={activeClassSummary.title}
              detail={activeClassMeta.role}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {(['adventurer', 'mage', 'ranger', 'knight'] as const).map(
                  (skin) => {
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
                        className={`rr-mini-toggle ${
                          isActive ? 'rr-mini-toggle-active' : ''
                        }`}
                      >
                        <span className="text-xs uppercase tracking-[0.28em] text-rune/78">
                          {classConfig.label}
                        </span>
                        <span className="mt-2 text-sm leading-6 text-mist/76">
                          {getClassShellMeta(skin).role}
                        </span>
                      </button>
                    )
                  },
                )}
              </div>

              <div className="mt-4 grid gap-3">
                {formatUpgradeMetric('Active now', activeClassSummary.title)}
                {formatUpgradeMetric('Queued next run', queuedClassSummary.title)}
                {formatUpgradeMetric('Special', activeSpecialName)}
                {formatUpgradeMetric('Strength', activeClassMeta.strength)}
                {formatUpgradeMetric('Weakness', activeClassMeta.weakness)}
              </div>
            </InfoCard>

            <InfoCard
              eyebrow="Current Weapon"
              title={activeWeaponConfig.name}
              detail="Market swaps only"
            >
              <div className="rounded-[24px] border border-white/10 bg-[#0b151f] p-4">
                <div className="flex items-start gap-4">
                  <WeaponIconBadge weaponId={gameUi.currentWeaponId} />
                  <div className="min-w-0 flex-1 space-y-3">
                    <p className="text-sm leading-6 text-mist/72">
                      {activeWeaponConfig.description}
                    </p>
                    <WeaponTraitTags weaponId={gameUi.currentWeaponId} />
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {formatUpgradeMetric('Current weapon', activeWeaponConfig.name)}
                {formatUpgradeMetric(
                  'Weapon level',
                  getWeaponLevelBadge(activeWeaponLevel),
                )}
                {formatUpgradeMetric(
                  'Next level',
                  activeWeaponLevel >= WEAPON_LEVEL_CONFIG.maxLevel
                    ? 'Maxed'
                    : `Lv ${getNextWeaponLevel(activeWeaponLevel)}`,
                )}
                {formatUpgradeMetric(
                  'Reset on restart',
                  WEAPON_CONFIG.rune_bolt.name,
                )}
              </div>
            </InfoCard>

            <InfoCard
              eyebrow="Run Build"
              title="Live combat stats"
              detail="Live totals after class, weapon, and upgrades."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {formatUpgradeMetric(
                  'Move Speed',
                  `${Math.round(gameUi.statSummary.moveSpeed)}`,
                )}
                {formatUpgradeMetric(
                  'Fire Rate',
                  `${(
                    1 / Math.max(gameUi.statSummary.fireCooldown, 0.01)
                  ).toFixed(2)}/s`,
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
            </InfoCard>

            <InfoCard
              eyebrow="Upgrade Levels"
              title="Run bonuses"
              detail="Current stack counts."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {upgradeDisplayOrder.map((id) => (
                  <div key={id} className="rr-metric">
                    <span className="text-sm leading-6 text-mist/72">
                      {UPGRADE_LABELS[id]}
                    </span>
                    <span className="rounded-full border border-rune/20 bg-rune/10 px-3 py-1 text-sm font-semibold text-white">
                      +{gameUi.upgradeLevels[id]}
                    </span>
                  </div>
                ))}
              </div>
            </InfoCard>

            <InfoCard
              eyebrow="Best Run"
              title={gameUi.bestRun ? 'Local record' : 'No saved record yet'}
              detail="Saved locally on this device."
            >
              {gameUi.bestRun ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {formatUpgradeMetric('Score', `${gameUi.bestRun.score}`)}
                  {formatUpgradeMetric('Stage', `${gameUi.bestRun.wave}`)}
                  {formatUpgradeMetric(
                    'Class',
                    PLAYER_CLASS_CONFIG[gameUi.bestRun.playerClass].label,
                  )}
                </div>
              ) : (
                <p className="text-sm leading-6 text-mist/72">
                  Finish a run to lock in your best score, stage, and class.
                </p>
              )}
            </InfoCard>

            <InfoCard
              eyebrow="Controls"
              title="Quick reference"
              detail="Core inputs only."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {controlRows.map((row) => (
                  <div key={row.label} className="rr-metric">
                    <span className="text-sm leading-6 text-mist/72">
                      {row.label}
                    </span>
                    <span className="font-semibold text-white">
                      {row.label === 'Special'
                        ? `${row.value} • ${activeSpecialName}`
                        : row.value}
                    </span>
                  </div>
                ))}
              </div>
            </InfoCard>
          </section>
        ) : null}
      </section>
    </main>
  )
}
