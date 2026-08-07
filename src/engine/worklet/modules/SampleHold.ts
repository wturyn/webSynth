import { sampleHoldSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

export class SampleHold extends DspModule {
  private held = 0
  private value = 0
  private trigHigh = false

  constructor(sampleRate: number) {
    super(sampleHoldSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const trig = i[1] > 1
    if (trig && !this.trigHigh) {
      this.held = this.connected[0] ? i[0] : (Math.random() * 2 - 1) * 5
    }
    this.trigHigh = trig

    const slew = this.params[0]
    if (slew > 0) this.value += (this.held - this.value) * (1 - Math.exp(-1 / (slew * this.sampleRate)))
    else this.value = this.held
    this.outputs[0] = this.value
  }
}
