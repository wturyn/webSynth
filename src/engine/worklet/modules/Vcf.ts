import { vcfSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'
import { clamp } from '../dsp'

const VOLT_TO_UNIT = 0.2
const UNIT_TO_VOLT = 5
const MAX_FEEDBACK = 4.2
const BASS_COMPENSATION = 0.5
const MAX_DRIVE = 4
const CUTOFF_SMOOTHING = 0.002
const NOISE = 1e-5

export class Vcf extends DspModule {
  private s1 = 0
  private s2 = 0
  private s3 = 0
  private s4 = 0
  private logCutoff: number

  constructor(sampleRate: number) {
    super(vcfSpec, sampleRate)
    this.logCutoff = Math.log2(this.params[0])
  }

  process(): void {
    const i = this.inputs
    const p = this.params
    const o = this.outputs
    const sr = this.sampleRate

    this.logCutoff += (Math.log2(p[0]) - this.logCutoff) * CUTOFF_SMOOTHING
    const cutoff = clamp(2 ** (this.logCutoff + i[1] * p[3] + i[2]), 10, sr * 0.45)
    const g = Math.tan((Math.PI * cutoff) / sr)
    const G = g / (1 + g)
    const leak = 1 / (1 + g)
    const k = MAX_FEEDBACK * p[1]
    const drive = 1 + p[2] * MAX_DRIVE

    const x = i[0] * VOLT_TO_UNIT * drive + (Math.random() - 0.5) * NOISE
    const G2 = G * G
    const S = G2 * G * this.s1 * leak + G2 * this.s2 * leak + G * this.s3 * leak + this.s4 * leak
    const u = Math.tanh((x * (1 + BASS_COMPENSATION * k) - k * S) / (1 + k * G2 * G2))

    let v = (u - this.s1) * G
    const y1 = v + this.s1
    this.s1 = y1 + v
    v = (y1 - this.s2) * G
    const y2 = v + this.s2
    this.s2 = y2 + v
    v = (y2 - this.s3) * G
    const y3 = v + this.s3
    this.s3 = y3 + v
    v = (y3 - this.s4) * G
    const y4 = v + this.s4
    this.s4 = y4 + v

    o[0] = y4 * UNIT_TO_VOLT
    o[1] = y2 * UNIT_TO_VOLT
    o[2] = 2 * (y1 - y2) * UNIT_TO_VOLT
    o[3] = (u - 2 * y1 + y2) * UNIT_TO_VOLT
  }
}
