import {
  createInitialWeaponLevels,
  DEFAULT_WEAPON_ID,
  PLAYER_CLASS_CONFIG,
  PLAYER_CONFIG,
  SPECIAL_POWER_CONFIG,
} from '../core/gameConfig'
import type { PlayerClass, PlayerState, Vector2 } from '../types/game'

export const PLAYER_VISUALS = {
  fill: '#e7c76b',
  core: '#fff4ca',
  glow: 'rgba(231, 199, 107, 0.32)',
  facing: '#08101d',
} as const

export function createPlayer(
  position: Vector2,
  playerClass: PlayerClass,
): PlayerState {
  const classConfig = PLAYER_CLASS_CONFIG[playerClass]
  const specialConfig = classConfig.specialPowerId
    ? SPECIAL_POWER_CONFIG[classConfig.specialPowerId]
    : null

  return {
    playerClass,
    currentWeaponId: DEFAULT_WEAPON_ID,
    weaponLevels: createInitialWeaponLevels(),
    position: { ...position },
    velocity: { x: 0, y: 0 },
    facingDirection: { x: 0, y: -1 },
    radius: PLAYER_CONFIG.radius,
    speed: PLAYER_CONFIG.speed * classConfig.moveSpeedMultiplier,
    health: classConfig.maxHealth,
    maxHealth: classConfig.maxHealth,
    damageCooldownRemaining: 0,
    dashCooldown: PLAYER_CONFIG.dashCooldown * classConfig.dashCooldownMultiplier,
    dashCooldownRemaining: 0,
    dashDurationRemaining: 0,
    dashDirection: { x: 0, y: -1 },
    specialPowerId: classConfig.specialPowerId,
    specialCooldown: specialConfig?.cooldown ?? 0,
    specialCooldownRemaining: 0,
    autoFireCooldownRemaining: 0,
    autoFireCooldown:
      PLAYER_CONFIG.autoFireCooldown * classConfig.fireCooldownMultiplier,
    projectileDamage:
      PLAYER_CONFIG.projectileDamage * classConfig.damageMultiplier,
    runeMagnetRadius:
      PLAYER_CONFIG.baseRuneMagnetRadius * classConfig.magnetRadiusMultiplier,
    contactDamageTakenMultiplier: classConfig.contactDamageTakenMultiplier,
  }
}
