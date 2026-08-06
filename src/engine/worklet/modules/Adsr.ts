import { adsrSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

const IDLE = 0
const ATTACK = 1
const DECAY = 2
const RELEASE = 3

const ATTACK_TARGET = 1.2
const ATTACK_RATIO = Math.log(ATTACK_TARGET / (ATTACK_TARGET - 1))
const DECAY_RATIO = 3
const SILENCE = 1e-5

export class Adsr extends DspModule {
  private stage = IDLE
  private level = 0
  private gateHigh = false
  private retrigHigh = false
  private attackTime = -1
  private decayTime = -1
  private releaseTime = -1
  private attackCoefficient = 0
  private decayCoefficient = 0
  private releaseCoefficient = 0

  constructor(sampleRate: number) {
    super(adsrSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const p = this.params

    const gate = i[0] > 1
    if (gate && !this.gateHigh) this.stage = ATTACK
    else if (!gate && this.gateHigh) this.stage = RELEASE
    this.gateHigh = gate

    const retrig = i[1] > 1
    if (retrig && !this.retrigHigh && gate) this.stage = ATTACK
    this.retrigHigh = retrig

    this.updateCoefficients()

    switch (this.stage) {
      case ATTACK:
        this.level += (ATTACK_TARGET - this.level) * this.attackCoefficient
        if (this.level >= 1) {
          this.level = 1
          this.stage = DECAY
        }
        break
      case DECAY:
        this.level += (p[2] - this.level) * this.decayCoefficient
        break
      case RELEASE:
        this.level -= this.level * this.releaseCoefficient
        if (this.level < SILENCE) {
          this.level = 0
          this.stage = IDLE
        }
        break
    }

    this.outputs[0] = this.level * 10
    this.outputs[1] = -this.level * 10
  }

  private updateCoefficients(): void {
    const p = this.params
    if (p[0] !== this.attackTime) {
      this.attackTime = p[0]
      this.attackCoefficient = this.coefficient(p[0], ATTACK_RATIO)
    }
    if (p[1] !== this.decayTime) {
      this.decayTime = p[1]
      this.decayCoefficient = this.coefficient(p[1], DECAY_RATIO)
    }
    if (p[3] !== this.releaseTime) {
      this.releaseTime = p[3]
      this.releaseCoefficient = this.coefficient(p[3], DECAY_RATIO)
    }
  }

  private coefficient(seconds: number, ratio: number): number {
    return 1 - Math.exp(-ratio / (seconds * this.sampleRate))
  }
}
