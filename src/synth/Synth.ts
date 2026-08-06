import type { AudioEngine } from '../engine/AudioEngine'
import type { PortRef } from '../engine/protocol'
import { getSpec } from '../modules/catalog'
import type { CableState, ModuleState, Patch } from '../patch/types'
import { RACK_HP, RACK_ROWS } from './rackSize'

export type SynthEvent =
  | { type: 'moduleAdded'; module: ModuleState }
  | { type: 'moduleRemoved'; id: string }
  | { type: 'moduleMoved'; module: ModuleState }
  | { type: 'paramChanged'; id: string; param: string; value: number }
  | { type: 'cableAdded'; cable: CableState }
  | { type: 'cableRemoved'; id: string }

export type SynthListener = (event: SynthEvent) => void

export interface Slot {
  row: number
  x: number
}

export class Synth {
  private readonly engine: AudioEngine
  private readonly modules = new Map<string, ModuleState>()
  private readonly cables = new Map<string, CableState>()
  private readonly listeners = new Set<SynthListener>()
  private cableCounter = 0

  constructor(engine: AudioEngine) {
    this.engine = engine
  }

  get moduleList(): ModuleState[] {
    return [...this.modules.values()]
  }

  get cableList(): CableState[] {
    return [...this.cables.values()]
  }

  getModule(id: string): ModuleState | undefined {
    return this.modules.get(id)
  }

  subscribe(listener: SynthListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  addModule(kind: string, slot: Slot, params?: Record<string, number>, id?: string): ModuleState {
    const spec = getSpec(kind)
    const moduleId = id ?? this.nextModuleId(kind)
    const module: ModuleState = {
      id: moduleId,
      kind,
      row: slot.row,
      x: slot.x,
      params: Object.fromEntries(spec.params.map((p) => [p.id, params?.[p.id] ?? p.default])),
    }
    this.modules.set(moduleId, module)
    this.engine.addModule(moduleId, kind, module.params)
    this.emit({ type: 'moduleAdded', module })
    return module
  }

  removeModule(id: string): void {
    if (!this.modules.has(id)) return
    for (const cable of this.cableList) {
      if (cable.from.module === id || cable.to.module === id) this.disconnect(cable.id)
    }
    this.modules.delete(id)
    this.engine.removeModule(id)
    this.emit({ type: 'moduleRemoved', id })
  }

  moveModule(id: string, slot: Slot): void {
    const module = this.modules.get(id)
    if (!module) return
    module.row = slot.row
    module.x = slot.x
    this.emit({ type: 'moduleMoved', module })
  }

  setParam(id: string, param: string, value: number): void {
    const module = this.modules.get(id)
    if (!module || module.params[param] === value) return
    module.params[param] = value
    this.engine.setParam(id, param, value)
    this.emit({ type: 'paramChanged', id, param, value })
  }

  cableAtInput(module: string, port: string): CableState | undefined {
    for (const cable of this.cables.values()) {
      if (cable.to.module === module && cable.to.port === port) return cable
    }
    return undefined
  }

  connect(from: PortRef, to: PortRef, options: { id?: string; color?: string } = {}): CableState {
    const existing = this.cableAtInput(to.module, to.port)
    if (existing) this.disconnect(existing.id)
    const cable: CableState = {
      id: options.id ?? this.nextCableId(),
      from: { module: from.module, port: from.port },
      to: { module: to.module, port: to.port },
      color: options.color,
    }
    this.cables.set(cable.id, cable)
    this.engine.connect(cable.id, cable.from, cable.to)
    this.emit({ type: 'cableAdded', cable })
    return cable
  }

  disconnect(id: string): void {
    if (!this.cables.delete(id)) return
    this.engine.disconnect(id)
    this.emit({ type: 'cableRemoved', id })
  }

  canPlace(slot: Slot, hp: number, ignoreId?: string): boolean {
    if (slot.row < 0 || slot.row >= RACK_ROWS || slot.x < 0 || slot.x + hp > RACK_HP) return false
    for (const module of this.modules.values()) {
      if (module.id === ignoreId || module.row !== slot.row) continue
      const otherHp = getSpec(module.kind).hp
      if (slot.x < module.x + otherHp && module.x < slot.x + hp) return false
    }
    return true
  }

  nearestFreeSlot(slot: Slot, hp: number, ignoreId?: string): Slot | null {
    for (let distance = 0; distance <= RACK_HP; distance++) {
      for (const x of [slot.x - distance, slot.x + distance]) {
        const candidate = { row: slot.row, x }
        if (this.canPlace(candidate, hp, ignoreId)) return candidate
      }
    }
    return null
  }

  findFreeSlot(hp: number): Slot | null {
    for (let row = 0; row < RACK_ROWS; row++) {
      for (let x = 0; x + hp <= RACK_HP; x++) {
        if (this.canPlace({ row, x }, hp)) return { row, x }
      }
    }
    return null
  }

  loadPatch(patch: Patch): void {
    for (const module of this.moduleList) this.removeModule(module.id)
    this.cableCounter = 0
    for (const module of patch.modules) {
      const hp = getSpec(module.kind).hp
      const slot = this.canPlace(module, hp) ? { row: module.row, x: module.x } : this.findFreeSlot(hp)
      if (slot) this.addModule(module.kind, slot, module.params, module.id)
    }
    for (const cable of patch.cables) {
      if (!this.modules.has(cable.from.module) || !this.modules.has(cable.to.module)) continue
      this.connect(cable.from, cable.to, { id: cable.id, color: cable.color })
    }
  }

  toPatch(): Patch {
    return {
      version: 1,
      modules: this.moduleList.map((m) => ({ ...m, params: { ...m.params } })),
      cables: this.cableList.map((c) => ({ ...c, from: { ...c.from }, to: { ...c.to } })),
    }
  }

  private nextModuleId(kind: string): string {
    let n = 1
    while (this.modules.has(`${kind}${n}`)) n++
    return `${kind}${n}`
  }

  private nextCableId(): string {
    let id: string
    do id = `cable${++this.cableCounter}`
    while (this.cables.has(id))
    return id
  }

  private emit(event: SynthEvent): void {
    for (const listener of this.listeners) listener(event)
  }
}
