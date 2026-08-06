import { catalog } from '../modules/catalog'
import type { CableState, ModuleState, Patch } from './types'

type Json = Record<string, unknown>

function isObject(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}

function parseModule(value: unknown): ModuleState | null {
  if (!isObject(value)) return null
  const { id, kind, row, x, params } = value
  if (typeof id !== 'string' || typeof kind !== 'string' || !isInteger(row) || !isInteger(x)) return null
  const spec = catalog[kind]
  if (!spec) return null
  const source = isObject(params) ? params : {}
  const parsed: Record<string, number> = {}
  for (const param of spec.params) {
    const raw = source[param.id]
    const number = typeof raw === 'number' && Number.isFinite(raw) ? raw : param.default
    parsed[param.id] = Math.min(param.max, Math.max(param.min, number))
  }
  return { id, kind, row, x, params: parsed }
}

function parseCable(value: unknown, modules: Map<string, ModuleState>): CableState | null {
  if (!isObject(value) || !isObject(value.from) || !isObject(value.to) || typeof value.id !== 'string') return null
  const { module: fromModule, port: fromPort } = value.from
  const { module: toModule, port: toPort } = value.to
  if (typeof fromModule !== 'string' || typeof fromPort !== 'string') return null
  if (typeof toModule !== 'string' || typeof toPort !== 'string') return null
  const source = modules.get(fromModule)
  const target = modules.get(toModule)
  if (!source || !target) return null
  if (!catalog[source.kind].outputs.some((p) => p.id === fromPort)) return null
  if (!catalog[target.kind].inputs.some((p) => p.id === toPort)) return null
  return {
    id: value.id,
    from: { module: fromModule, port: fromPort },
    to: { module: toModule, port: toPort },
    color: typeof value.color === 'string' ? value.color : undefined,
  }
}

export function parsePatch(data: unknown): Patch {
  if (!isObject(data) || data.version !== 1 || !Array.isArray(data.modules) || !Array.isArray(data.cables)) {
    throw new Error('This is not a webSynth patch')
  }
  const modules = new Map<string, ModuleState>()
  for (const raw of data.modules) {
    const module = parseModule(raw)
    if (module && !modules.has(module.id)) modules.set(module.id, module)
  }
  const cables = new Map<string, CableState>()
  const usedInputs = new Set<string>()
  for (const raw of data.cables) {
    const cable = parseCable(raw, modules)
    if (!cable || cables.has(cable.id)) continue
    const input = `${cable.to.module}:${cable.to.port}`
    if (usedInputs.has(input)) continue
    usedInputs.add(input)
    cables.set(cable.id, cable)
  }
  return { version: 1, modules: [...modules.values()], cables: [...cables.values()] }
}
