import { PLAYER_CONFIG } from '../core/gameConfig'
import type { ArenaBounds, PlayerState, Vector2 } from '../types/game'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function hasMagnitude(vector: Vector2) {
  return vector.x !== 0 || vector.y !== 0
}

function normalizeOrFallback(vector: Vector2, fallback: Vector2) {
  const magnitude = Math.hypot(vector.x, vector.y)

  if (magnitude === 0) {
    return { ...fallback }
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
  }
}

export function updatePlayer(
  player: PlayerState,
  movement: Vector2,
  dashRequested: boolean,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  player.dashCooldownRemaining = Math.max(
    0,
    player.dashCooldownRemaining - deltaTime,
  )

  if (hasMagnitude(movement)) {
    player.facingDirection.x = movement.x
    player.facingDirection.y = movement.y
  }

  if (
    dashRequested &&
    player.dashDurationRemaining <= 0 &&
    player.dashCooldownRemaining <= 0
  ) {
    const dashDirection = hasMagnitude(movement)
      ? movement
      : normalizeOrFallback(player.facingDirection, { x: 0, y: -1 })

    player.dashDirection.x = dashDirection.x
    player.dashDirection.y = dashDirection.y
    player.facingDirection.x = dashDirection.x
    player.facingDirection.y = dashDirection.y
    player.dashDurationRemaining = PLAYER_CONFIG.dashDuration
    player.dashCooldownRemaining = player.dashCooldown
  }

  if (player.dashDurationRemaining > 0) {
    player.dashDurationRemaining = Math.max(
      0,
      player.dashDurationRemaining - deltaTime,
    )
    player.velocity.x =
      player.dashDirection.x * player.speed * PLAYER_CONFIG.dashSpeedMultiplier
    player.velocity.y =
      player.dashDirection.y * player.speed * PLAYER_CONFIG.dashSpeedMultiplier
  } else {
    player.velocity.x = movement.x * player.speed
    player.velocity.y = movement.y * player.speed
  }

  player.position.x = clamp(
    player.position.x + player.velocity.x * deltaTime,
    arenaBounds.left + player.radius,
    arenaBounds.right - player.radius,
  )
  player.position.y = clamp(
    player.position.y + player.velocity.y * deltaTime,
    arenaBounds.top + player.radius,
    arenaBounds.bottom - player.radius,
  )
}
