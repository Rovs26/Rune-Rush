import { getStageBackdropId } from './gameConfig'
import type { PlayerSkin } from '../types/game'

export type GameAssetKey =
  | 'player_adventurer'
  | 'player_mage'
  | 'player_ranger'
  | 'player_knight'
  | 'enemy_slime'
  | 'enemy_bat'
  | 'enemy_brute'
  | 'enemy_spitter'
  | 'enemy_shade'
  | 'boss_elder_treant'
  | 'boss_moonfang_alpha'
  | 'boss_crystal_wyrm'
  | 'background_forest_arena'
  | 'background_stage_1_arcane_forest'
  | 'background_stage_2_ruined_grove'
  | 'background_stage_3_moonlit_marsh'
  | 'background_stage_4_crystal_thicket'
  | 'background_boss_ancient_rune_circle'

const ASSET_PATHS: Record<GameAssetKey, string> = {
  player_adventurer: '/assets/player/adventurer.png',
  player_mage: '/assets/player/mage.png',
  player_ranger: '/assets/player/ranger.png',
  player_knight: '/assets/player/knight.png',
  enemy_slime: '/assets/enemies/slime.png',
  enemy_bat: '/assets/enemies/bat.png',
  enemy_brute: '/assets/enemies/brute.png',
  enemy_spitter: '/assets/enemies/spitter.png',
  enemy_shade: '/assets/enemies/shade.png',
  boss_elder_treant: '/assets/bosses/elder-treant.png',
  boss_moonfang_alpha: '/assets/bosses/moonfang-alpha.png',
  boss_crystal_wyrm: '/assets/bosses/crystal-wyrm.png',
  background_forest_arena: '/assets/backgrounds/forest-arena.png',
  background_stage_1_arcane_forest:
    '/assets/backgrounds/stage-1-arcane-forest.png',
  background_stage_2_ruined_grove:
    '/assets/backgrounds/stage-2-ruined-grove.png',
  background_stage_3_moonlit_marsh:
    '/assets/backgrounds/stage-3-moonlit-marsh.png',
  background_stage_4_crystal_thicket:
    '/assets/backgrounds/stage-4-crystal-thicket.png',
  background_boss_ancient_rune_circle:
    '/assets/backgrounds/boss-ancient-rune-circle.png',
}

const imageCache: Partial<Record<GameAssetKey, HTMLImageElement>> = {}

let hasStartedLoading = false
let selectedPlayerSkin: PlayerSkin = 'adventurer'

function loadImage(key: GameAssetKey, source: string) {
  if (imageCache[key]) {
    return
  }

  const image = new Image()
  image.decoding = 'async'
  image.src = source
  imageCache[key] = image
}

export function preloadGameAssets() {
  if (hasStartedLoading) {
    return
  }

  hasStartedLoading = true

  ;(Object.entries(ASSET_PATHS) as [GameAssetKey, string][]).forEach(
    ([key, source]) => {
      loadImage(key, source)
    },
  )
}

export function getGameImage(key: GameAssetKey) {
  preloadGameAssets()

  const image = imageCache[key]
  if (!image || !image.complete || image.naturalWidth === 0) {
    return null
  }

  return image
}

export function getSelectedPlayerSkin() {
  return selectedPlayerSkin
}

export function setSelectedPlayerSkin(skin: PlayerSkin) {
  selectedPlayerSkin = skin
}

export function getPlayerImageKey(playerSkin: PlayerSkin): GameAssetKey {
  if (playerSkin === 'mage') {
    return 'player_mage'
  }

  if (playerSkin === 'ranger') {
    return 'player_ranger'
  }

  if (playerSkin === 'knight') {
    return 'player_knight'
  }

  return 'player_adventurer'
}

export function getSelectedPlayerImageKey(): GameAssetKey {
  return getPlayerImageKey(selectedPlayerSkin)
}

export function getStageBackgroundImage(stageNumber: number) {
  const backdropId = getStageBackdropId(stageNumber)

  if (backdropId === 'ruined_grove') {
    return getGameImage('background_stage_2_ruined_grove')
  }

  if (backdropId === 'moonlit_marsh') {
    return getGameImage('background_stage_3_moonlit_marsh')
  }

  if (backdropId === 'crystal_thicket') {
    return getGameImage('background_stage_4_crystal_thicket')
  }

  if (backdropId === 'boss_rune_circle') {
    return getGameImage('background_boss_ancient_rune_circle')
  }

  return getGameImage('background_stage_1_arcane_forest')
}
