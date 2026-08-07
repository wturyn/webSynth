import type { EngineMessage, PortRef } from '../protocol'
import type { DspModule } from './DspModule'
import { dspFactories } from './modules'

interface Cable {
  id: string
  src: DspModule
  srcPort: number
  dst: DspModule
  dstPort: number
}

export class Rack {
  private readonly sampleRate: number
  private readonly modules = new Map<string, DspModule>()
  private readonly cables = new Map<string, Cable>()
  private moduleList: DspModule[] = []
  private cableList: Cable[] = []
  private displayModules: [string, DspModule][] = []

  constructor(sampleRate: number) {
    this.sampleRate = sampleRate
  }

  handle(msg: EngineMessage): void {
    switch (msg.type) {
      case 'addModule':
        this.addModule(msg.id, msg.kind, msg.params)
        break
      case 'removeModule':
        this.removeModule(msg.id)
        break
      case 'connect':
        this.connect(msg.id, msg.from, msg.to)
        break
      case 'disconnect':
        this.disconnect(msg.id)
        break
      case 'setParam':
        this.setParam(msg.module, msg.param, msg.value)
        break
      case 'clear':
        this.modules.clear()
        this.cables.clear()
        this.rebuild()
        break
      case 'midi':
        this.midi(msg.data)
        break
    }
  }

  private midi(data: number[]): void {
    const [status, data1 = 0, data2 = 0] = data
    for (const module of this.moduleList) module.onMidi?.(status, data1, data2)
  }

  process(left: Float32Array, right: Float32Array): void {
    const modules = this.moduleList
    const cables = this.cableList
    const moduleCount = modules.length
    const cableCount = cables.length

    for (let n = 0; n < left.length; n++) {
      for (let c = 0; c < cableCount; c++) {
        const cable = cables[c]
        cable.dst.inputs[cable.dstPort] = cable.src.outputs[cable.srcPort]
      }
      let l = 0
      let r = 0
      for (let m = 0; m < moduleCount; m++) {
        const module = modules[m]
        module.process()
        const sink = module.sink
        if (sink) {
          l += sink[0]
          r += sink[1]
        }
      }
      left[n] = l
      right[n] = r
    }
  }

  private addModule(id: string, kind: string, params?: Record<string, number>): void {
    const factory = dspFactories[kind]
    if (!factory || this.modules.has(id)) return
    const module = factory(this.sampleRate)
    if (params) {
      for (const [param, value] of Object.entries(params)) {
        const index = module.paramIndex(param)
        if (index >= 0) module.params[index] = value
      }
    }
    this.modules.set(id, module)
    this.rebuild()
  }

  private removeModule(id: string): void {
    const module = this.modules.get(id)
    if (!module) return
    for (const cable of [...this.cables.values()]) {
      if (cable.src === module || cable.dst === module) this.detach(cable)
    }
    this.modules.delete(id)
    this.rebuild()
  }

  private connect(id: string, from: PortRef, to: PortRef): void {
    const src = this.modules.get(from.module)
    const dst = this.modules.get(to.module)
    if (!src || !dst || this.cables.has(id)) return
    const srcPort = src.outputIndex(from.port)
    const dstPort = dst.inputIndex(to.port)
    if (srcPort < 0 || dstPort < 0) return
    for (const cable of [...this.cables.values()]) {
      if (cable.dst === dst && cable.dstPort === dstPort) this.detach(cable)
    }
    this.cables.set(id, { id, src, srcPort, dst, dstPort })
    dst.connected[dstPort] = 1
    this.rebuild()
  }

  private disconnect(id: string): void {
    const cable = this.cables.get(id)
    if (!cable) return
    this.detach(cable)
    this.rebuild()
  }

  private detach(cable: Cable): void {
    cable.dst.inputs[cable.dstPort] = 0
    cable.dst.connected[cable.dstPort] = 0
    this.cables.delete(cable.id)
  }

  private setParam(moduleId: string, param: string, value: number): void {
    const module = this.modules.get(moduleId)
    if (!module) return
    const index = module.paramIndex(param)
    if (index >= 0) module.params[index] = value
  }

  collectDisplays(send: (module: string, data: Float32Array) => void): void {
    for (const [id, module] of this.displayModules) {
      const data = module.takeDisplay!()
      if (data) send(id, data)
    }
  }

  private rebuild(): void {
    this.moduleList = [...this.modules.values()]
    this.cableList = [...this.cables.values()]
    this.displayModules = [...this.modules.entries()].filter(([, module]) => module.takeDisplay !== undefined)
  }
}
