import { attenuverterSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'
import { clamp } from '../dsp'

const RAIL = 12

export class Attenuverter extends DspModule {
  constructor(sampleRate: number) {
    super(attenuverterSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const p = this.params
    this.outputs[0] = clamp(i[0] * p[0] + p[1], -RAIL, RAIL)
    this.outputs[1] = clamp(i[1] * p[2] + p[3], -RAIL, RAIL)
  }
}
