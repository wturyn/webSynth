export interface PortRef {
  module: string
  port: string
}

export type EngineMessage =
  | { type: 'addModule'; id: string; kind: string; params?: Record<string, number> }
  | { type: 'removeModule'; id: string }
  | { type: 'connect'; id: string; from: PortRef; to: PortRef }
  | { type: 'disconnect'; id: string }
  | { type: 'setParam'; module: string; param: string; value: number }
  | { type: 'clear' }
  | { type: 'midi'; data: number[] }

export type EngineEvent = { type: 'display'; module: string; data: Float32Array }
