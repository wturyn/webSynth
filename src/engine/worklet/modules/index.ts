import type { DspModule } from '../DspModule'
import { Adsr } from './Adsr'
import { Lfo } from './Lfo'
import { MidiCv } from './MidiCv'
import { Mixer } from './Mixer'
import { Output } from './Output'
import { Vca } from './Vca'
import { Vcf } from './Vcf'
import { Vco } from './Vco'

export const dspFactories: Record<string, (sampleRate: number) => DspModule> = {
  midicv: (sr) => new MidiCv(sr),
  vco: (sr) => new Vco(sr),
  vcf: (sr) => new Vcf(sr),
  vca: (sr) => new Vca(sr),
  adsr: (sr) => new Adsr(sr),
  lfo: (sr) => new Lfo(sr),
  mixer: (sr) => new Mixer(sr),
  output: (sr) => new Output(sr),
}
