import { multSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

export class Mult extends DspModule {
  constructor(sampleRate: number) {
    super(multSpec, sampleRate)
  }

  process(): void {
    const x = this.inputs[0]
    this.outputs[0] = x
    this.outputs[1] = x
    this.outputs[2] = x
  }
}
