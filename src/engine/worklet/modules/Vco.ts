import { vcoSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'
import { C4, TWO_PI, clamp, polyBlep } from '../dsp'

const DRIFT_STEP = 2.7e-5
const DRIFT_RETURN = 2e-5
const TOLERANCE = 0.004

export class Vco extends DspModule {
  private phase = Math.random()
  private drift = 0
  private lastSync = 0
  private readonly tolerance = (Math.random() - 0.5) * TOLERANCE

  constructor(sampleRate: number) {
    super(vcoSpec, sampleRate)
  }

  process(): void {
    const i = this.inputs
    const p = this.params
    const o = this.outputs

    this.drift += (Math.random() * 2 - 1) * DRIFT_STEP - this.drift * DRIFT_RETURN

    const pitch = i[0] + p[0] + (p[1] + p[2]) / 12 + i[1] * p[4] + this.tolerance + this.drift
    const freq = Math.min(C4 * 2 ** pitch, this.sampleRate * 0.45)
    const dt = freq / this.sampleRate

    const sync = i[3]
    if (sync > 1 && this.lastSync <= 1) this.phase = 0
    this.lastSync = sync

    let phase = this.phase + dt
    phase -= Math.floor(phase)
    this.phase = phase

    const pw = clamp(p[3] + i[2] * 0.1 * p[5], 0.02, 0.98)
    let fall = phase - pw
    if (fall < 0) fall += 1

    const saw = 2 * phase - 1 - polyBlep(phase, dt)
    const square = (phase < pw ? 1 : -1) + polyBlep(phase, dt) - polyBlep(fall, dt)
    const tri = 1 - 4 * Math.abs(phase - 0.5)
    const sine = Math.sin(TWO_PI * phase)

    o[0] = 5 * saw
    o[1] = 5 * square
    o[2] = 5 * tri
    o[3] = 5 * sine
  }
}
