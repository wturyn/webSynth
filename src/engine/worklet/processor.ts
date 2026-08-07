import type { EngineEvent, EngineMessage } from '../protocol'
import { Rack } from './Rack'

class SynthProcessor extends AudioWorkletProcessor {
  private readonly rack = new Rack(sampleRate)

  constructor() {
    super()
    this.port.onmessage = (event: MessageEvent<EngineMessage>) => this.rack.handle(event.data)
  }

  process(_inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
    const channels = outputs[0]
    this.rack.process(channels[0], channels[1] ?? channels[0])
    this.rack.collectDisplays((module, data) => {
      const event: EngineEvent = { type: 'display', module, data }
      this.port.postMessage(event, [data.buffer])
    })
    return true
  }
}

registerProcessor('synth-engine', SynthProcessor)
