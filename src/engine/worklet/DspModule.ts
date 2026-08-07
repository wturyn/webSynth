import type { ModuleSpec } from '../../modules/types'

export abstract class DspModule {
  readonly spec: ModuleSpec
  readonly sampleRate: number
  readonly inputs: Float64Array
  readonly outputs: Float64Array
  readonly params: Float64Array
  readonly connected: Uint8Array
  sink: Float64Array | null = null

  constructor(spec: ModuleSpec, sampleRate: number) {
    this.spec = spec
    this.sampleRate = sampleRate
    this.inputs = new Float64Array(spec.inputs.length)
    this.outputs = new Float64Array(spec.outputs.length)
    this.params = new Float64Array(spec.params.map((p) => p.default))
    this.connected = new Uint8Array(spec.inputs.length)
  }

  paramIndex(id: string): number {
    return this.spec.params.findIndex((p) => p.id === id)
  }

  inputIndex(id: string): number {
    return this.spec.inputs.findIndex((p) => p.id === id)
  }

  outputIndex(id: string): number {
    return this.spec.outputs.findIndex((p) => p.id === id)
  }

  onMidi?(status: number, data1: number, data2: number): void

  takeDisplay?(): Float32Array | null

  abstract process(): void
}
