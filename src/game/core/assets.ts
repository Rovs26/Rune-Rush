import type { PlayerSkin } from '../types/game'

export type GameAssetKey =
  | 'player_adventurer'
  | 'player_mage'
  | 'enemy_slime'
  | 'background_forest_arena'

const ASSET_PATHS: Record<GameAssetKey, string> = {
  player_adventurer: '/assets/player/adventurer.png',
  player_mage: '/assets/player/mage.png',
  enemy_slime: '/assets/enemies/slime.png',
  background_forest_arena: '/assets/backgrounds/forest-arena.png',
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

export function getSelectedPlayerImageKey(): GameAssetKey {
  return selectedPlayerSkin === 'mage' ? 'player_mage' : 'player_adventurer'
}
