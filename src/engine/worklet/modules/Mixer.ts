import { mixerSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

const RAIL = 12

export class Mixer extends DspModule {
  constructor(sampleRate: number) {
    super(mixerSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const p = this.params
    const sum = i[0] * p[0] + i[1] * p[1] + i[2] * p[2] + i[3] * p[3]
    this.outputs[0] = RAIL * Math.tanh((sum * p[4]) / RAIL)
  }
}
