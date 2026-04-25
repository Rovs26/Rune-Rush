import type { UpgradeChoice, UpgradeId, UpgradeLevels } from '../types/game'

export const UPGRADE_POOL: UpgradeChoice[] = [
  {
    id: 'move_speed',
    title: 'Swift Boots',
    description: 'Increase move speed for faster repositioning.',
  },
  {
    id: 'fire_rate',
    title: 'Rapid Sigils',
    description: 'Fire more often by reducing auto-attack cooldown.',
  },
  {
    id: 'projectile_damage',
    title: 'Sharpened Volley',
    description: 'Increase projectile damage so enemies drop faster.',
  },
  {
    id: 'max_health',
    title: 'Iron Vitality',
    description: 'Increase max health for a sturdier run.',
  },
  {
    id: 'heal',
    title: 'Second Wind',
    description: 'Restore a chunk of current health immediately.',
  },
  {
    id: 'rune_magnet_radius',
    title: 'Rune Siphon',
    description: 'Pull rune pickups from farther away.',
  },
] as const

export const UPGRADE_LABELS: Record<UpgradeId, string> = {
  move_speed: 'Move Speed',
  fire_rate: 'Fire Rate',
  projectile_damage: 'Projectile Damage',
  max_health: 'Max Health',
  heal: 'Healing',
  rune_magnet_radius: 'Rune Magnet',
}

export function createUpgradeLevels(): UpgradeLevels {
  return {
    move_speed: 0,
    fire_rate: 0,
    projectile_damage: 0,
    max_health: 0,
    heal: 0,
    rune_magnet_radius: 0,
  }
}
