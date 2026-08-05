import type { DspModule } from '../DspModule'
import { Output } from './Output'
import { Vco } from './Vco'

export const dspFactories: Record<string, (sampleRate: number) => DspModule> = {
  vco: (sr) => new Vco(sr),
  output: (sr) => new Output(sr),
}
