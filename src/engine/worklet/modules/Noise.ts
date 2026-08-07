import { noiseSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

const PINK_GAIN = 0.3
const RED_LEAK = 0.02
const RED_GAIN = 10

export class Noise extends DspModule {
  private b0 = 0
  private b1 = 0
  private b2 = 0
  private b3 = 0
  private b4 = 0
  private b5 = 0
  private b6 = 0
  private red = 0

  constructor(sampleRate: number) {
    super(noiseSpec, sampleRate)
  }

  process(): void {
    const white = Math.random() + Math.random() - 1

    this.b0 = 0.99886 * this.b0 + white * 0.0555179
    this.b1 = 0.99332 * this.b1 + white * 0.0750759
    this.b2 = 0.969 * this.b2 + white * 0.153852
    this.b3 = 0.8665 * this.b3 + white * 0.3104856
    this.b4 = 0.55 * this.b4 + white * 0.5329522
    this.b5 = -0.7616 * this.b5 - white * 0.016898
    const pink = this.b0 + this.b1 + this.b2 + this.b3 + this.b4 + this.b5 + this.b6 + white * 0.5362
    this.b6 = white * 0.115926

    this.red = (this.red + RED_LEAK * white) / (1 + RED_LEAK)

    this.outputs[0] = white * 5
    this.outputs[1] = pink * PINK_GAIN * 5
    this.outputs[2] = this.red * RED_GAIN * 5
  }
}
