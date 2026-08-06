import { vcaSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'
import { clamp } from '../dsp'

const SMOOTHING = 0.05

export class Vca extends DspModule {
  private gain = 0

  constructor(sampleRate: number) {
    super(vcaSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const p = this.params
    let target = clamp(p[0] + (this.connected[1] ? i[1] * 0.1 : 0), 0, 1)
    if (p[1] >= 0.5) target = target * target * target
    this.gain += (target - this.gain) * SMOOTHING
    this.outputs[0] = i[0] * this.gain
  }
}
