import type { DspModule } from '../DspModule'
import { Adsr } from './Adsr'
import { Attenuverter } from './Attenuverter'
import { Lfo } from './Lfo'
import { MidiCv } from './MidiCv'
import { Mixer } from './Mixer'
import { Mult } from './Mult'
import { Noise } from './Noise'
import { Output } from './Output'
import { SampleHold } from './SampleHold'
import { Scope } from './Scope'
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
  noise: (sr) => new Noise(sr),
  sh: (sr) => new SampleHold(sr),
  atten: (sr) => new Attenuverter(sr),
  mult: (sr) => new Mult(sr),
  scope: (sr) => new Scope(sr),
  output: (sr) => new Output(sr),
}
