export type ParamCurve = 'linear' | 'exp'

export interface ParamSpec {
  id: string
  label: string
  min: number
  max: number
  default: number
  curve?: ParamCurve
  steps?: number
  labels?: string[]
  unit?: string
}

export interface PortSpec {
  id: string
  label: string
}

export interface ModuleSpec {
  kind: string
  name: string
  hp: number
  display?: 'scope'
  params: ParamSpec[]
  inputs: PortSpec[]
  outputs: PortSpec[]
}
