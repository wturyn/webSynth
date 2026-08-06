import { lfoSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'
import { TWO_PI, clamp } from '../dsp'

export class Lfo extends DspModule {
  private phase = 0
  private resetHigh = false

  constructor(sampleRate: number) {
    super(lfoSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const p = this.params
    const o = this.outputs

    const reset = i[1] > 1
    if (reset && !this.resetHigh) this.phase = 0
    this.resetHigh = reset

    const rate = clamp(p[0] * 2 ** i[0], 0.001, this.sampleRate * 0.25)
    let phase = this.phase + rate / this.sampleRate
    phase -= Math.floor(phase)
    this.phase = phase

    const sine = Math.sin(TWO_PI * phase)
    const tri = phase < 0.25 ? 4 * phase : phase < 0.75 ? 2 - 4 * phase : 4 * phase - 4
    const saw = 2 * phase - 1
    const square = phase < 0.5 ? 1 : -1

    if (p[1] >= 0.5) {
      o[0] = (sine + 1) * 5
      o[1] = (tri + 1) * 5
      o[2] = (saw + 1) * 5
      o[3] = (square + 1) * 5
    } else {
      o[0] = sine * 5
      o[1] = tri * 5
      o[2] = saw * 5
      o[3] = square * 5
    }
  }
}
