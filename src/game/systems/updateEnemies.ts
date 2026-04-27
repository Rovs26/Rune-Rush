import {
  BAT_CONFIG,
  BOSS_ATTACK_CONFIG,
  ENEMY_CONFIG,
  SHADE_CONFIG,
  SPITTER_CONFIG,
} from '../core/gameConfig'
import { createProjectile } from '../entities/projectile'
import type {
  ArenaBounds,
  EnemyState,
  PlayerState,
  ProjectileState,
  Vector2,
} from '../types/game'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function normalizeVector(vector: Vector2) {
  const magnitude = Math.hypot(vector.x, vector.y)

  if (magnitude === 0) {
    return { x: 0, y: 0 }
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
  }
}

function scaleVector(vector: Vector2, scalar: number) {
  return {
    x: vector.x * scalar,
    y: vector.y * scalar,
  }
}

function getDistance(vector: Vector2) {
  return Math.hypot(vector.x, vector.y)
}

function getSeparationVector(enemy: EnemyState, enemies: EnemyState[]) {
  return enemies.reduce<Vector2>(
    (separation, otherEnemy) => {
      if (enemy.id === otherEnemy.id) {
        return separation
      }

      const dx = enemy.position.x - otherEnemy.position.x
      const dy = enemy.position.y - otherEnemy.position.y
      const distance = Math.hypot(dx, dy)

      if (distance === 0 || distance >= ENEMY_CONFIG.separationDistance) {
        return separation
      }

      const strength =
        (ENEMY_CONFIG.separationDistance - distance) /
        ENEMY_CONFIG.separationDistance

      return {
        x: separation.x + (dx / distance) * strength,
        y: separation.y + (dy / distance) * strength,
      }
    },
    { x: 0, y: 0 },
  )
}

function moveEnemy(
  enemy: EnemyState,
  movementVector: Vector2,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  moveEnemyWithSpeed(
    enemy,
    movementVector,
    enemy.speed,
    deltaTime,
    arenaBounds,
  )
}

function moveEnemyWithSpeed(
  enemy: EnemyState,
  movementVector: Vector2,
  speed: number,
  deltaTime: number,
  arenaBounds: ArenaBounds,
) {
  enemy.velocity.x = movementVector.x * speed
  enemy.velocity.y = movementVector.y * speed

  enemy.position.x = clamp(
    enemy.position.x + enemy.velocity.x * deltaTime,
    arenaBounds.left + enemy.radius,
    arenaBounds.right - enemy.radius,
  )
  enemy.position.y = clamp(
    enemy.position.y + enemy.velocity.y * deltaTime,
    arenaBounds.top + enemy.radius,
    arenaBounds.bottom - enemy.radius,
  )
}

function createThornSpread(
  enemy: EnemyState,
  player: PlayerState,
  startProjectileId: number,
) {
  const baseDirection = normalizeVector({
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  })
  const baseAngle = Math.atan2(baseDirection.y, baseDirection.x)
  const projectiles: ProjectileState[] = []
  const spawnDistance = enemy.radius * 0.92
  const projectileCount = BOSS_ATTACK_CONFIG.thornShot.projectileCount

  for (let index = 0; index < projectileCount; index += 1) {
    const spreadOffset =
      projectileCount <= 1
        ? 0
        : (index / (projectileCount - 1) - 0.5) *
          BOSS_ATTACK_CONFIG.thornShot.spreadRadians
    const angle = baseAngle + spreadOffset
    const direction = {
      x: Math.cos(angle),
      y: Math.sin(angle),
    }

    projectiles.push(
      createProjectile(
        startProjectileId + index,
        {
          x: enemy.position.x + direction.x * spawnDistance,
          y: enemy.position.y + direction.y * spawnDistance,
        },
        direction,
        BOSS_ATTACK_CONFIG.thornShot.damage,
        {
          owner: 'boss',
          projectileKind: 'boss_thorn',
          speedMultiplier: BOSS_ATTACK_CONFIG.thornShot.projectileSpeedMultiplier,
          lifetimeMultiplier: BOSS_ATTACK_CONFIG.thornShot.projectileLifetimeMultiplier,
          radiusMultiplier: 1.15,
        },
      ),
    )
  }

  return projectiles
}

function createCrystalShardBurst(
  enemy: EnemyState,
  startProjectileId: number,
) {
  const projectiles: ProjectileState[] = []
  const projectileCount = BOSS_ATTACK_CONFIG.crystalShardBurst.projectileCount
  const spawnDistance = enemy.radius * 0.96

  for (let index = 0; index < projectileCount; index += 1) {
    const angle = (index / projectileCount) * Math.PI * 2
    const direction = {
      x: Math.cos(angle),
      y: Math.sin(angle),
    }

    projectiles.push(
      createProjectile(
        startProjectileId + index,
        {
          x: enemy.position.x + direction.x * spawnDistance,
          y: enemy.position.y + direction.y * spawnDistance,
        },
        direction,
        BOSS_ATTACK_CONFIG.crystalShardBurst.damage,
        {
          owner: 'boss',
          projectileKind: 'crystal_shard',
          speedMultiplier:
            BOSS_ATTACK_CONFIG.crystalShardBurst.projectileSpeedMultiplier,
          lifetimeMultiplier:
            BOSS_ATTACK_CONFIG.crystalShardBurst.projectileLifetimeMultiplier,
          radiusMultiplier:
            BOSS_ATTACK_CONFIG.crystalShardBurst.projectileRadiusMultiplier,
        },
      ),
    )
  }

  return projectiles
}

function isPlayerInsideLineAttack(
  player: PlayerState,
  origin: Vector2,
  direction: Vector2,
  range: number,
  width: number,
) {
  const toPlayer = {
    x: player.position.x - origin.x,
    y: player.position.y - origin.y,
  }
  const forwardDistance = toPlayer.x * direction.x + toPlayer.y * direction.y

  if (forwardDistance < 0 || forwardDistance > range + player.radius) {
    return false
  }

  const perpendicularDistance = Math.abs(
    toPlayer.x * direction.y - toPlayer.y * direction.x,
  )

  return perpendicularDistance <= width + player.radius
}

function updateElderTreantBoss(
  enemy: EnemyState,
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  nextProjectileId: number,
) {
  let projectileCursor = nextProjectileId
  let bossAttackDamage = 0
  const spawnedProjectiles: ProjectileState[] = []
  const now = performance.now()

  enemy.rootSlamCooldownRemaining = Math.max(
    0,
    enemy.rootSlamCooldownRemaining - deltaTime,
  )
  enemy.thornShotCooldownRemaining = Math.max(
    0,
    enemy.thornShotCooldownRemaining - deltaTime,
  )

  if (enemy.bossAttackState) {
    enemy.velocity.x = 0
    enemy.velocity.y = 0
    enemy.bossAttackState.windupRemaining = Math.max(
      0,
      enemy.bossAttackState.windupRemaining - deltaTime,
    )

    if (enemy.bossAttackState.windupRemaining <= 0) {
      if (enemy.bossAttackState.kind === 'root_slam') {
        const dx = player.position.x - enemy.position.x
        const dy = player.position.y - enemy.position.y
        const distance = Math.hypot(dx, dy)
        const hitRadius = BOSS_ATTACK_CONFIG.rootSlam.radius + player.radius

        enemy.rootSlamImpactUntilMs =
          now + BOSS_ATTACK_CONFIG.rootSlam.impactFlashMs
        enemy.rootSlamCooldownRemaining = BOSS_ATTACK_CONFIG.rootSlam.cooldown

        if (distance <= hitRadius && player.dashDurationRemaining <= 0) {
          bossAttackDamage = BOSS_ATTACK_CONFIG.rootSlam.damage
        }
      } else if (enemy.bossAttackState.kind === 'thorn_shot') {
        const thorns = createThornSpread(enemy, player, projectileCursor)
        spawnedProjectiles.push(...thorns)
        projectileCursor += thorns.length
        enemy.thornShotCastUntilMs =
          now + BOSS_ATTACK_CONFIG.thornShot.castFlashMs
        enemy.thornShotCooldownRemaining = BOSS_ATTACK_CONFIG.thornShot.cooldown
      }

      enemy.bossAttackState = null
    }

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  const toPlayer = {
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  }
  const distanceToPlayer = Math.hypot(toPlayer.x, toPlayer.y)

  if (
    enemy.rootSlamCooldownRemaining <= 0 &&
    distanceToPlayer <= BOSS_ATTACK_CONFIG.rootSlam.radius * 1.25
  ) {
    enemy.bossAttackState = {
      kind: 'root_slam',
      windupRemaining: BOSS_ATTACK_CONFIG.rootSlam.warningDuration,
    }
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  if (enemy.thornShotCooldownRemaining <= 0) {
    enemy.bossAttackState = {
      kind: 'thorn_shot',
      windupRemaining: BOSS_ATTACK_CONFIG.thornShot.warningDuration,
    }
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  const chaseVector = normalizeVector(toPlayer)
  moveEnemy(enemy, chaseVector, deltaTime, arenaBounds)

  return {
    nextProjectileId: projectileCursor,
    spawnedProjectiles,
    bossAttackDamage,
  }
}

function updateMoonfangAlphaBoss(
  enemy: EnemyState,
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  nextProjectileId: number,
) {
  const spawnedProjectiles: ProjectileState[] = []
  let bossAttackDamage = 0

  enemy.moonfangLungeCooldownRemaining = Math.max(
    0,
    enemy.moonfangLungeCooldownRemaining - deltaTime,
  )

  if (enemy.bossAttackState?.kind === 'moonfang_lunge') {
    enemy.velocity.x = 0
    enemy.velocity.y = 0
    enemy.bossAttackState.windupRemaining = Math.max(
      0,
      enemy.bossAttackState.windupRemaining - deltaTime,
    )

    if (enemy.bossAttackState.windupRemaining <= 0) {
      enemy.moonfangLungeDirection =
        enemy.bossAttackState.direction &&
        (enemy.bossAttackState.direction.x !== 0 ||
          enemy.bossAttackState.direction.y !== 0)
          ? enemy.bossAttackState.direction
          : { x: 0, y: 1 }
      enemy.moonfangLungeDurationRemaining =
        BOSS_ATTACK_CONFIG.moonfangLunge.duration
      enemy.moonfangLungeCooldownRemaining =
        BOSS_ATTACK_CONFIG.moonfangLunge.cooldown
      enemy.moonfangLungeFlashUntilMs =
        performance.now() + BOSS_ATTACK_CONFIG.moonfangLunge.castFlashMs
      enemy.bossAttackState = null
    }

    return {
      nextProjectileId,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  if (enemy.moonfangLungeDurationRemaining > 0) {
    moveEnemyWithSpeed(
      enemy,
      enemy.moonfangLungeDirection,
      enemy.speed * BOSS_ATTACK_CONFIG.moonfangLunge.speedMultiplier,
      deltaTime,
      arenaBounds,
    )

    enemy.moonfangLungeDurationRemaining = Math.max(
      0,
      enemy.moonfangLungeDurationRemaining - deltaTime,
    )

    if (enemy.moonfangLungeDurationRemaining <= 0) {
      enemy.velocity.x = 0
      enemy.velocity.y = 0
    }

    return {
      nextProjectileId,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  const toPlayer = {
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  }
  const distanceToPlayer = getDistance(toPlayer)
  const chaseVector = normalizeVector(toPlayer)

  if (
    enemy.moonfangLungeCooldownRemaining <= 0 &&
    distanceToPlayer <= BOSS_ATTACK_CONFIG.moonfangLunge.telegraphLength + 40
  ) {
    enemy.bossAttackState = {
      kind: 'moonfang_lunge',
      windupRemaining: BOSS_ATTACK_CONFIG.moonfangLunge.warningDuration,
      direction:
        chaseVector.x === 0 && chaseVector.y === 0
          ? { x: 0, y: 1 }
          : chaseVector,
    }
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    return {
      nextProjectileId,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  moveEnemyWithSpeed(enemy, chaseVector, enemy.speed * 1.08, deltaTime, arenaBounds)

  return {
    nextProjectileId,
    spawnedProjectiles,
    bossAttackDamage,
  }
}

function updateCrystalWyrmBoss(
  enemy: EnemyState,
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  nextProjectileId: number,
) {
  let projectileCursor = nextProjectileId
  let bossAttackDamage = 0
  const spawnedProjectiles: ProjectileState[] = []
  const now = performance.now()

  enemy.crystalShardCooldownRemaining = Math.max(
    0,
    enemy.crystalShardCooldownRemaining - deltaTime,
  )
  enemy.crystalLineCooldownRemaining = Math.max(
    0,
    enemy.crystalLineCooldownRemaining - deltaTime,
  )

  if (enemy.bossAttackState) {
    enemy.velocity.x = 0
    enemy.velocity.y = 0
    enemy.bossAttackState.windupRemaining = Math.max(
      0,
      enemy.bossAttackState.windupRemaining - deltaTime,
    )

    if (enemy.bossAttackState.windupRemaining <= 0) {
      if (enemy.bossAttackState.kind === 'crystal_shard_burst') {
        const shards = createCrystalShardBurst(enemy, projectileCursor)
        spawnedProjectiles.push(...shards)
        projectileCursor += shards.length
        enemy.crystalShardCastUntilMs =
          now + BOSS_ATTACK_CONFIG.crystalShardBurst.castFlashMs
        enemy.crystalShardCooldownRemaining =
          BOSS_ATTACK_CONFIG.crystalShardBurst.cooldown
      } else if (enemy.bossAttackState.kind === 'crystal_line_blast') {
        enemy.crystalLineDirection =
          enemy.bossAttackState.direction &&
          (enemy.bossAttackState.direction.x !== 0 ||
            enemy.bossAttackState.direction.y !== 0)
            ? enemy.bossAttackState.direction
            : enemy.crystalLineDirection
        enemy.crystalLineImpactUntilMs =
          now + BOSS_ATTACK_CONFIG.crystalLineBlast.impactFlashMs
        enemy.crystalLineCooldownRemaining =
          BOSS_ATTACK_CONFIG.crystalLineBlast.cooldown

        if (
          isPlayerInsideLineAttack(
            player,
            enemy.position,
            enemy.crystalLineDirection,
            BOSS_ATTACK_CONFIG.crystalLineBlast.range,
            BOSS_ATTACK_CONFIG.crystalLineBlast.width,
          ) &&
          player.dashDurationRemaining <= 0
        ) {
          bossAttackDamage = BOSS_ATTACK_CONFIG.crystalLineBlast.damage
        }
      }

      enemy.bossAttackState = null
    }

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  const toPlayer = {
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  }
  const distanceToPlayer = getDistance(toPlayer)
  const chaseVector = normalizeVector(toPlayer)

  if (
    enemy.crystalLineCooldownRemaining <= 0 &&
    distanceToPlayer <= BOSS_ATTACK_CONFIG.crystalLineBlast.range * 0.9
  ) {
    enemy.crystalLineDirection =
      chaseVector.x === 0 && chaseVector.y === 0 ? { x: 0, y: 1 } : chaseVector
    enemy.bossAttackState = {
      kind: 'crystal_line_blast',
      windupRemaining: BOSS_ATTACK_CONFIG.crystalLineBlast.warningDuration,
      direction: enemy.crystalLineDirection,
    }
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  if (enemy.crystalShardCooldownRemaining <= 0) {
    enemy.bossAttackState = {
      kind: 'crystal_shard_burst',
      windupRemaining: BOSS_ATTACK_CONFIG.crystalShardBurst.warningDuration,
    }
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
      bossAttackDamage,
    }
  }

  let desiredMovement = { x: 0, y: 0 }

  if (distanceToPlayer > BOSS_ATTACK_CONFIG.crystalWyrmMovement.preferredRange) {
    desiredMovement = chaseVector
  } else if (
    distanceToPlayer < BOSS_ATTACK_CONFIG.crystalWyrmMovement.tooCloseRange
  ) {
    desiredMovement = scaleVector(chaseVector, -1)
  }

  if (desiredMovement.x === 0 && desiredMovement.y === 0) {
    enemy.velocity.x = 0
    enemy.velocity.y = 0
  } else {
    moveEnemyWithSpeed(enemy, desiredMovement, enemy.speed * 0.94, deltaTime, arenaBounds)
  }

  return {
    nextProjectileId: projectileCursor,
    spawnedProjectiles,
    bossAttackDamage,
  }
}

function createSpitterSpore(
  enemy: EnemyState,
  player: PlayerState,
  projectileId: number,
) {
  const direction = normalizeVector({
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  })
  const spawnDistance = enemy.radius * 1.05
  const spawnDirection =
    direction.x === 0 && direction.y === 0 ? { x: 0, y: 1 } : direction

  return createProjectile(
    projectileId,
    {
      x: enemy.position.x + spawnDirection.x * spawnDistance,
      y: enemy.position.y + spawnDirection.y * spawnDistance,
    },
    spawnDirection,
    SPITTER_CONFIG.projectileDamage,
    {
      owner: 'enemy',
      projectileKind: 'spitter_spore',
      speedMultiplier: SPITTER_CONFIG.projectileSpeedMultiplier,
      lifetimeMultiplier: SPITTER_CONFIG.projectileLifetimeMultiplier,
      radiusMultiplier: SPITTER_CONFIG.projectileRadiusMultiplier,
    },
  )
}

function updateBossEnemy(
  enemy: EnemyState,
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  nextProjectileId: number,
) {
  if (enemy.enemyKind === 'moonfang_alpha') {
    return updateMoonfangAlphaBoss(
      enemy,
      player,
      deltaTime,
      arenaBounds,
      nextProjectileId,
    )
  }

  if (enemy.enemyKind === 'crystal_wyrm') {
    return updateCrystalWyrmBoss(
      enemy,
      player,
      deltaTime,
      arenaBounds,
      nextProjectileId,
    )
  }

  return updateElderTreantBoss(
    enemy,
    player,
    deltaTime,
    arenaBounds,
    nextProjectileId,
  )
}

function updateSpitterEnemy(
  enemy: EnemyState,
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  nextProjectileId: number,
  separationVector: Vector2,
) {
  const now = performance.now()
  let projectileCursor = nextProjectileId
  const spawnedProjectiles: ProjectileState[] = []

  enemy.spitterShootCooldownRemaining = Math.max(
    0,
    enemy.spitterShootCooldownRemaining - deltaTime,
  )

  const toPlayer = {
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  }
  const distanceToPlayer = Math.hypot(toPlayer.x, toPlayer.y)
  const chaseVector = normalizeVector(toPlayer)

  if (enemy.spitterShootWindupRemaining > 0) {
    enemy.spitterShootWindupRemaining = Math.max(
      0,
      enemy.spitterShootWindupRemaining - deltaTime,
    )
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    if (enemy.spitterShootWindupRemaining <= 0) {
      spawnedProjectiles.push(
        createSpitterSpore(enemy, player, projectileCursor),
      )
      projectileCursor += 1
      enemy.spitterShootCooldownRemaining = SPITTER_CONFIG.shootCooldown
      enemy.spitterShootFlashUntilMs = now + SPITTER_CONFIG.shootFlashMs
    }

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
    }
  }

  if (
    enemy.spitterShootCooldownRemaining <= 0 &&
    distanceToPlayer <= SPITTER_CONFIG.preferredRange * 1.5
  ) {
    enemy.spitterShootWindupRemaining = SPITTER_CONFIG.windupDuration
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    return {
      nextProjectileId: projectileCursor,
      spawnedProjectiles,
    }
  }

  let desiredMovement = { x: 0, y: 0 }

  if (distanceToPlayer > SPITTER_CONFIG.preferredRange) {
    desiredMovement = chaseVector
  } else if (distanceToPlayer < SPITTER_CONFIG.tooCloseRange) {
    desiredMovement = scaleVector(chaseVector, -1)
  }

  const movementVector = normalizeVector({
    x: desiredMovement.x + separationVector.x * ENEMY_CONFIG.separationForce * 0.9,
    y: desiredMovement.y + separationVector.y * ENEMY_CONFIG.separationForce * 0.9,
  })

  if (movementVector.x === 0 && movementVector.y === 0) {
    enemy.velocity.x = 0
    enemy.velocity.y = 0
  } else {
    moveEnemy(enemy, movementVector, deltaTime, arenaBounds)
  }

  return {
    nextProjectileId: projectileCursor,
    spawnedProjectiles,
  }
}

function updateShadeEnemy(
  enemy: EnemyState,
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  separationVector: Vector2,
) {
  const toPlayer = {
    x: player.position.x - enemy.position.x,
    y: player.position.y - enemy.position.y,
  }
  const chaseVector = normalizeVector(toPlayer)

  if (enemy.shadePhase === 'warning') {
    enemy.shadePhaseTimeRemaining = Math.max(
      0,
      enemy.shadePhaseTimeRemaining - deltaTime,
    )
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    if (enemy.shadePhaseTimeRemaining <= 0) {
      enemy.shadePhase = 'dash'
      enemy.shadePhaseTimeRemaining = SHADE_CONFIG.dashDuration
      enemy.shadeDashDirection =
        chaseVector.x === 0 && chaseVector.y === 0
          ? { x: 0, y: 1 }
          : chaseVector
    }
  }

  if (enemy.shadePhase === 'dash') {
    const dashSpeed =
      enemy.speed * (SHADE_CONFIG.dashSpeedMultiplier / SHADE_CONFIG.speedMultiplier)

    moveEnemyWithSpeed(
      enemy,
      enemy.shadeDashDirection,
      dashSpeed,
      deltaTime,
      arenaBounds,
    )

    enemy.shadePhaseTimeRemaining = Math.max(
      0,
      enemy.shadePhaseTimeRemaining - deltaTime,
    )

    if (enemy.shadePhaseTimeRemaining <= 0) {
      enemy.shadePhase = 'recovery'
      enemy.shadePhaseTimeRemaining = SHADE_CONFIG.recoveryDuration
      enemy.velocity.x = 0
      enemy.velocity.y = 0
    }

    return
  }

  if (enemy.shadePhase === 'recovery') {
    enemy.shadePhaseTimeRemaining = Math.max(
      0,
      enemy.shadePhaseTimeRemaining - deltaTime,
    )
    enemy.velocity.x = 0
    enemy.velocity.y = 0

    if (enemy.shadePhaseTimeRemaining <= 0) {
      enemy.shadePhase = 'normal'
      enemy.shadePhaseTimeRemaining = SHADE_CONFIG.normalDuration
    }

    return
  }

  const movementVector = normalizeVector({
    x: chaseVector.x + separationVector.x * ENEMY_CONFIG.separationForce,
    y: chaseVector.y + separationVector.y * ENEMY_CONFIG.separationForce,
  })

  moveEnemy(enemy, movementVector, deltaTime, arenaBounds)

  enemy.shadePhaseTimeRemaining = Math.max(
    0,
    enemy.shadePhaseTimeRemaining - deltaTime,
  )

  if (enemy.shadePhaseTimeRemaining <= 0) {
    enemy.shadePhase = 'warning'
    enemy.shadePhaseTimeRemaining = SHADE_CONFIG.warningDuration
    enemy.velocity.x = 0
    enemy.velocity.y = 0
  }
}

export function updateEnemies(
  enemies: EnemyState[],
  player: PlayerState,
  deltaTime: number,
  arenaBounds: ArenaBounds,
  nextProjectileId: number,
) {
  let projectileCursor = nextProjectileId
  let bossAttackDamage = 0
  const spawnedProjectiles: ProjectileState[] = []

  enemies.forEach((enemy) => {
    if (enemy.isBoss) {
      const bossUpdate = updateBossEnemy(
        enemy,
        player,
        deltaTime,
        arenaBounds,
        projectileCursor,
      )
      projectileCursor = bossUpdate.nextProjectileId
      spawnedProjectiles.push(...bossUpdate.spawnedProjectiles)
      bossAttackDamage = Math.max(bossAttackDamage, bossUpdate.bossAttackDamage)
      return
    }

    const toPlayer = {
      x: player.position.x - enemy.position.x,
      y: player.position.y - enemy.position.y,
    }
    const chaseVector = normalizeVector(toPlayer)
    const separationVector = getSeparationVector(enemy, enemies)

    if (enemy.enemyKind === 'spitter') {
      const spitterUpdate = updateSpitterEnemy(
        enemy,
        player,
        deltaTime,
        arenaBounds,
        projectileCursor,
        separationVector,
      )
      projectileCursor = spitterUpdate.nextProjectileId
      spawnedProjectiles.push(...spitterUpdate.spawnedProjectiles)
      return
    }

    if (enemy.enemyKind === 'shade') {
      updateShadeEnemy(
        enemy,
        player,
        deltaTime,
        arenaBounds,
        separationVector,
      )
      return
    }

    enemy.movementPhase += deltaTime * BAT_CONFIG.wobbleFrequency
    const wobbleDirection =
      enemy.enemyKind === 'bat'
        ? {
            x: -chaseVector.y * Math.sin(enemy.movementPhase) * BAT_CONFIG.wobbleAmplitude,
            y: chaseVector.x * Math.sin(enemy.movementPhase) * BAT_CONFIG.wobbleAmplitude,
          }
        : { x: 0, y: 0 }
    const movementVector = normalizeVector({
      x:
        chaseVector.x +
        separationVector.x * ENEMY_CONFIG.separationForce +
        wobbleDirection.x,
      y:
        chaseVector.y +
        separationVector.y * ENEMY_CONFIG.separationForce +
        wobbleDirection.y,
    })

    moveEnemy(enemy, movementVector, deltaTime, arenaBounds)
  })

  return {
    nextProjectileId: projectileCursor,
    spawnedProjectiles,
    bossAttackDamage,
  }
}
