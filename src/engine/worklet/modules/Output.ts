import { outputSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

const VOLT_TO_SAMPLE = 0.2
const SMOOTHING = 0.001

export class Output extends DspModule {
  private level = 0

  constructor(sampleRate: number) {
    super(outputSpec, sampleRate)
    this.sink = new Float64Array(2)
  }

  process(): void {
    const i = this.inputs
    const sink = this.sink!
    this.level += (this.params[0] - this.level) * SMOOTHING
    const gain = this.level * VOLT_TO_SAMPLE
    const left = i[0]
    const right = this.connected[1] ? i[1] : left
    sink[0] = Math.tanh(left * gain)
    sink[1] = Math.tanh(right * gain)
  }
}
