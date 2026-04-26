import type { Vector2 } from '../types/game'

const LEFT_KEYS = ['ArrowLeft', 'KeyA']
const RIGHT_KEYS = ['ArrowRight', 'KeyD']
const UP_KEYS = ['ArrowUp', 'KeyW']
const DOWN_KEYS = ['ArrowDown', 'KeyS']
const MOVEMENT_KEYS = new Set([
  ...LEFT_KEYS,
  ...RIGHT_KEYS,
  ...UP_KEYS,
  ...DOWN_KEYS,
])

export class KeyboardInput {
  private readonly pressedKeys = new Set<string>()
  private pauseQueued = false
  private restartQueued = false
  private dashQueued = false
  private specialQueued = false

  constructor(private readonly target: Window) {}

  start() {
    this.target.addEventListener('keydown', this.onKeyDown)
    this.target.addEventListener('keyup', this.onKeyUp)
    this.target.addEventListener('blur', this.onBlur)
  }

  stop() {
    this.target.removeEventListener('keydown', this.onKeyDown)
    this.target.removeEventListener('keyup', this.onKeyUp)
    this.target.removeEventListener('blur', this.onBlur)
    this.pressedKeys.clear()
    this.pauseQueued = false
    this.restartQueued = false
    this.dashQueued = false
    this.specialQueued = false
  }

  getMovementVector(): Vector2 {
    const horizontal =
      Number(this.isAnyPressed(RIGHT_KEYS)) - Number(this.isAnyPressed(LEFT_KEYS))
    const vertical =
      Number(this.isAnyPressed(DOWN_KEYS)) - Number(this.isAnyPressed(UP_KEYS))

    if (horizontal === 0 && vertical === 0) {
      return { x: 0, y: 0 }
    }

    const magnitude = Math.hypot(horizontal, vertical)

    return {
      x: horizontal / magnitude,
      y: vertical / magnitude,
    }
  }

  consumePauseToggle() {
    const isQueued = this.pauseQueued
    this.pauseQueued = false
    return isQueued
  }

  consumeRestart() {
    const isQueued = this.restartQueued
    this.restartQueued = false
    return isQueued
  }

  consumeDash() {
    const isQueued = this.dashQueued
    this.dashQueued = false
    return isQueued
  }

  consumeSpecial() {
    const isQueued = this.specialQueued
    this.specialQueued = false
    return isQueued
  }

  private isAnyPressed(codes: string[]) {
    return codes.some((code) => this.pressedKeys.has(code))
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (MOVEMENT_KEYS.has(event.code)) {
      event.preventDefault()
    }

    if (event.code === 'Space') {
      event.preventDefault()
    }

    if (event.code === 'KeyE') {
      event.preventDefault()
    }

    if (event.code === 'Escape' && !event.repeat) {
      this.pauseQueued = true
    }

    if ((event.code === 'KeyR' || event.code === 'Enter') && !event.repeat) {
      this.restartQueued = true
    }

    if (event.code === 'Space' && !event.repeat) {
      this.dashQueued = true
    }

    if (event.code === 'KeyE' && !event.repeat) {
      this.specialQueued = true
    }

    this.pressedKeys.add(event.code)
  }

  private onKeyUp = (event: KeyboardEvent) => {
    if (MOVEMENT_KEYS.has(event.code)) {
      event.preventDefault()
    }

    if (event.code === 'Space') {
      event.preventDefault()
    }

    if (event.code === 'KeyE') {
      event.preventDefault()
    }

    this.pressedKeys.delete(event.code)
  }

  private onBlur = () => {
    this.pressedKeys.clear()
    this.dashQueued = false
    this.specialQueued = false
  }
}
