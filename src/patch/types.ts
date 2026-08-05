import type { PortRef } from '../engine/protocol'

export interface ModuleState {
  id: string
  kind: string
  row: number
  x: number
  params: Record<string, number>
}

export interface CableState {
  id: string
  from: PortRef
  to: PortRef
  color?: string
}

export interface Patch {
  version: 1
  modules: ModuleState[]
  cables: CableState[]
}
