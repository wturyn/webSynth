import { SCOPE_POINTS, scopeSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

const WAITING = 0
const CAPTURING = 1
const HOLDOFF = 2

const FRAME_SECONDS = 1 / 30
const HEADER = 2

export class Scope extends DspModule {
  private state = WAITING
  private buffer = new Float32Array(HEADER + SCOPE_POINTS * 2)
  private ready: Float32Array | null = null
  private point = 0
  private counter = 0
  private step = 1
  private waited = 0
  private holdoff = 0
  private last = 0

  constructor(sampleRate: number) {
    super(scopeSpec, sampleRate)
  }

  process(): void {
    const x = this.inputs[0]
    const p = this.params

    if (this.state === HOLDOFF) {
      if (--this.holdoff <= 0) {
        this.state = WAITING
        this.waited = 0
      }
    }

    if (this.state === WAITING) {
      const span = (p[0] / 1000) * this.sampleRate
      const free = p[2] < 0.5
      const rising = this.last <= 0 && x > 0
      if (free || rising || ++this.waited > span) {
        this.state = CAPTURING
        this.point = 0
        this.counter = 0
        this.step = Math.max(1, span / SCOPE_POINTS)
      }
    }

    if (this.state === CAPTURING) {
      this.counter += 1
      if (this.counter >= this.step) {
        this.counter -= this.step
        this.buffer[HEADER + this.point] = x
        this.buffer[HEADER + SCOPE_POINTS + this.point] = this.inputs[1]
        if (++this.point === SCOPE_POINTS) {
          this.buffer[0] = this.connected[0]
          this.buffer[1] = this.connected[1]
          this.ready = this.buffer
          this.buffer = new Float32Array(HEADER + SCOPE_POINTS * 2)
          this.state = HOLDOFF
          this.holdoff = Math.max(1, Math.round(FRAME_SECONDS * this.sampleRate - this.step * SCOPE_POINTS))
        }
      }
    }

    this.last = x
  }

  takeDisplay(): Float32Array | null {
    const ready = this.ready
    this.ready = null
    return ready
  }
}
