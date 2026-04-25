import type { ArenaBounds, PlayerState, Vector2 } from '../types/game'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function updatePlayer(
  player: PlayerState,
  movement: Vector2,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  player.velocity.x = movement.x * player.speed
  player.velocity.y = movement.y * player.speed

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
