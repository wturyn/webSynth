import type { DspModule } from '../DspModule'
import { MidiCv } from './MidiCv'
import { Output } from './Output'
import { Vco } from './Vco'

export const dspFactories: Record<string, (sampleRate: number) => DspModule> = {
  midicv: (sr) => new MidiCv(sr),
  vco: (sr) => new Vco(sr),
  output: (sr) => new Output(sr),
}
