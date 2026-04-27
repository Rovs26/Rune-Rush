import {
  DEFAULT_WEAPON_ID,
  getWeaponLevelCooldownMultiplier,
  getWeaponLevelDamageMultiplier,
  PLAYER_CONFIG,
  PROJECTILE_CONFIG,
  WEAPON_CONFIG,
} from '../core/gameConfig'
import { createProjectile } from '../entities/projectile'
import type {
  EnemyState,
  PlayerState,
  ProjectileKind,
  ProjectileState,
  Vector2,
} from '../types/game'

function getNearestEnemy(
  player: PlayerState,
  enemies: EnemyState[],
): EnemyState | null {
  let nearestEnemy: EnemyState | null = null
  let nearestDistanceSquared = Number.POSITIVE_INFINITY

  for (const enemy of enemies) {
    const dx = enemy.position.x - player.position.x
    const dy = enemy.position.y - player.position.y
    const distanceSquared = dx * dx + dy * dy

    if (distanceSquared < nearestDistanceSquared) {
      nearestDistanceSquared = distanceSquared
      nearestEnemy = enemy
    }
  }

  return nearestEnemy
}

function normalizeVector(vector: Vector2) {
  const magnitude = Math.hypot(vector.x, vector.y)

  if (magnitude === 0) {
    return { x: 0, y: -1 }
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
  }
}

function rotateVector(vector: Vector2, angleRadians: number) {
  const cosine = Math.cos(angleRadians)
  const sine = Math.sin(angleRadians)

  return {
    x: vector.x * cosine - vector.y * sine,
    y: vector.x * sine + vector.y * cosine,
  }
}

function getAutoFireWeaponId(player: PlayerState) {
  if (
    player.currentWeaponId === 'rune_bolt' ||
    player.currentWeaponId === 'arcane_wand' ||
    player.currentWeaponId === 'twin_daggers' ||
    player.currentWeaponId === 'spirit_bow' ||
    player.currentWeaponId === 'fire_orb'
  ) {
    return player.currentWeaponId
  }

  return DEFAULT_WEAPON_ID
}

export function fireProjectiles(
  player: PlayerState,
  enemies: EnemyState[],
  deltaTime: number,
  nextProjectileId: number,
) {
  const autoFireWeaponId = getAutoFireWeaponId(player)
  const weapon = WEAPON_CONFIG[autoFireWeaponId]
  const weaponLevel = Math.max(1, player.weaponLevels[autoFireWeaponId] ?? 0)
  const weaponDamageMultiplier = getWeaponLevelDamageMultiplier(weaponLevel)
  const weaponCooldownMultiplier = getWeaponLevelCooldownMultiplier(weaponLevel)

  player.autoFireCooldownRemaining = Math.max(
    0,
    player.autoFireCooldownRemaining - deltaTime,
  )

  if (player.autoFireCooldownRemaining > 0 || enemies.length === 0) {
    return {
      projectiles: [] as ProjectileState[],
      nextProjectileId,
      didFire: false,
    }
  }

  const targetEnemy = getNearestEnemy(player, enemies)

  if (!targetEnemy) {
    return {
      projectiles: [] as ProjectileState[],
      nextProjectileId,
      didFire: false,
    }
  }

  const direction = normalizeVector({
    x: targetEnemy.position.x - player.position.x,
    y: targetEnemy.position.y - player.position.y,
  })

  const spawnPosition = {
    x:
      player.position.x +
      direction.x * (PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset),
    y:
      player.position.y +
      direction.y * (PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset),
  }

  player.autoFireCooldownRemaining =
    player.autoFireCooldown *
    weapon.fireCooldownMultiplier *
    weaponCooldownMultiplier

  if (autoFireWeaponId === 'twin_daggers') {
    const halfSpread = (weapon.spreadRadians ?? 0) / 2
    const sideVector = {
      x: -direction.y,
      y: direction.x,
    }
    const spawnDistance =
      PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset * 0.82
    const lateralOffset = player.radius * 0.32
    const leftDirection = rotateVector(direction, -halfSpread)
    const rightDirection = rotateVector(direction, halfSpread)
    const sharedDamage =
      player.projectileDamage * weapon.damageMultiplier * weaponDamageMultiplier
    const sharedOptions = {
      projectileKind: 'standard' as const,
      weaponId: autoFireWeaponId,
      pierceCount: weapon.pierceCount,
      splashDamage:
        weapon.splashDamageMultiplier !== undefined
          ? player.projectileDamage *
            weapon.splashDamageMultiplier *
            weaponDamageMultiplier
          : undefined,
      explosionRadius: weapon.explosionRadius,
      speedMultiplier: weapon.projectileSpeedMultiplier,
      lifetimeMultiplier: weapon.projectileLifetimeMultiplier,
      radiusMultiplier: weapon.projectileRadiusMultiplier,
    }

    return {
      projectiles: [
        createProjectile(
          nextProjectileId,
          {
            x:
              player.position.x +
              direction.x * spawnDistance -
              sideVector.x * lateralOffset,
            y:
              player.position.y +
              direction.y * spawnDistance -
              sideVector.y * lateralOffset,
          },
          leftDirection,
          sharedDamage,
          sharedOptions,
        ),
        createProjectile(
          nextProjectileId + 1,
          {
            x:
              player.position.x +
              direction.x * spawnDistance +
              sideVector.x * lateralOffset,
            y:
              player.position.y +
              direction.y * spawnDistance +
              sideVector.y * lateralOffset,
          },
          rightDirection,
          sharedDamage,
          sharedOptions,
        ),
      ] as ProjectileState[],
      nextProjectileId: nextProjectileId + 2,
      didFire: true,
    }
  }

  return {
    projectiles: [
      createProjectile(
        nextProjectileId,
        spawnPosition,
        direction,
        player.projectileDamage * weapon.damageMultiplier * weaponDamageMultiplier,
        {
          projectileKind: 'standard',
          weaponId: autoFireWeaponId,
          pierceCount: weapon.pierceCount,
          splashDamage:
            weapon.splashDamageMultiplier !== undefined
              ? player.projectileDamage *
                weapon.splashDamageMultiplier *
                weaponDamageMultiplier
              : undefined,
          explosionRadius: weapon.explosionRadius,
          speedMultiplier: weapon.projectileSpeedMultiplier,
          lifetimeMultiplier: weapon.projectileLifetimeMultiplier,
          radiusMultiplier: weapon.projectileRadiusMultiplier,
        },
      ),
    ] as ProjectileState[],
    nextProjectileId: nextProjectileId + 1,
    didFire: true,
  }
}

export function createRadialProjectileBurst(
  player: PlayerState,
  nextProjectileId: number,
  options: {
    projectileCount: number
    damage: number
    speedMultiplier: number
    lifetimeMultiplier: number
    projectileKind: ProjectileKind
  },
) {
  const spawnDistance = PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset * 0.58
  const projectiles: ProjectileState[] = []

  for (let index = 0; index < options.projectileCount; index += 1) {
    const angle = (index / options.projectileCount) * Math.PI * 2
    const direction = {
      x: Math.cos(angle),
      y: Math.sin(angle),
    }
    const spawnPosition = {
      x: player.position.x + direction.x * spawnDistance,
      y: player.position.y + direction.y * spawnDistance,
    }

    projectiles.push(
      createProjectile(
        nextProjectileId + index,
        spawnPosition,
        direction,
        options.damage,
        {
          speedMultiplier: options.speedMultiplier,
          lifetimeMultiplier: options.lifetimeMultiplier,
          projectileKind: options.projectileKind,
        },
      ),
    )
  }

  return {
    projectiles,
    nextProjectileId: nextProjectileId + options.projectileCount,
  }
}

export function createDirectedProjectileCone(
  player: PlayerState,
  enemies: EnemyState[],
  nextProjectileId: number,
  options: {
    projectileCount: number
    damage: number
    speedMultiplier: number
    lifetimeMultiplier: number
    spreadRadians: number
    projectileKind: ProjectileKind
  },
) {
  const targetEnemy = getNearestEnemy(player, enemies)
  const fallbackDirection = normalizeVector(player.facingDirection)
  const baseDirection = targetEnemy
    ? normalizeVector({
        x: targetEnemy.position.x - player.position.x,
        y: targetEnemy.position.y - player.position.y,
      })
    : fallbackDirection
  const baseAngle = Math.atan2(baseDirection.y, baseDirection.x)
  const spawnDistance = PLAYER_CONFIG.radius + PROJECTILE_CONFIG.spawnOffset * 0.82
  const projectiles: ProjectileState[] = []

  for (let index = 0; index < options.projectileCount; index += 1) {
    const spreadOffset =
      options.projectileCount <= 1
        ? 0
        : (index / (options.projectileCount - 1) - 0.5) * options.spreadRadians
    const angle = baseAngle + spreadOffset
    const direction = {
      x: Math.cos(angle),
      y: Math.sin(angle),
    }
    const spawnPosition = {
      x: player.position.x + direction.x * spawnDistance,
      y: player.position.y + direction.y * spawnDistance,
    }

    projectiles.push(
      createProjectile(
        nextProjectileId + index,
        spawnPosition,
        direction,
        options.damage,
        {
          speedMultiplier: options.speedMultiplier,
          lifetimeMultiplier: options.lifetimeMultiplier,
          projectileKind: options.projectileKind,
          radiusMultiplier: 0.92,
        },
      ),
    )
  }

  return {
    projectiles,
    nextProjectileId: nextProjectileId + options.projectileCount,
  }
}
