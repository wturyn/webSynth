import processorUrl from './worklet/processor.ts?worker&url'
import type { EngineEvent, EngineMessage, PortRef } from './protocol'

export class AudioEngine {
  private context: AudioContext | null = null
  private node: AudioWorkletNode | null = null
  private pending: EngineMessage[] = []
  onDisplay: ((module: string, data: Float32Array) => void) | null = null

  get running(): boolean {
    return this.context?.state === 'running'
  }

  async start(): Promise<void> {
    if (!this.context) {
      const context = new AudioContext({ latencyHint: 'interactive' })
      await context.audioWorklet.addModule(processorUrl)
      const node = new AudioWorkletNode(context, 'synth-engine', {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      })
      node.connect(context.destination)
      node.port.onmessage = (event: MessageEvent<EngineEvent>) => {
        if (event.data.type === 'display') this.onDisplay?.(event.data.module, event.data.data)
      }
      this.context = context
      this.node = node
      for (const msg of this.pending) node.port.postMessage(msg)
      this.pending = []
    }
    await this.context.resume()
  }

  async stop(): Promise<void> {
    await this.context?.suspend()
  }

  addModule(id: string, kind: string, params?: Record<string, number>): void {
    this.send({ type: 'addModule', id, kind, params })
  }

  removeModule(id: string): void {
    this.send({ type: 'removeModule', id })
  }

  connect(id: string, from: PortRef, to: PortRef): void {
    this.send({ type: 'connect', id, from, to })
  }

  disconnect(id: string): void {
    this.send({ type: 'disconnect', id })
  }

  setParam(module: string, param: string, value: number): void {
    this.send({ type: 'setParam', module, param, value })
  }

  clear(): void {
    this.send({ type: 'clear' })
  }

  midi(data: number[]): void {
    this.node?.port.postMessage({ type: 'midi', data } satisfies EngineMessage)
  }

  private send(msg: EngineMessage): void {
    if (this.node) this.node.port.postMessage(msg)
    else this.pending.push(msg)
  }
}
