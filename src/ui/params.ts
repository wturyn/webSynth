import type { ParamSpec } from '../modules/types'

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

export function toNormalized(spec: ParamSpec, value: number): number {
  if (spec.curve === 'exp') return clamp01(Math.log(value / spec.min) / Math.log(spec.max / spec.min))
  return clamp01((value - spec.min) / (spec.max - spec.min))
}

export function fromNormalized(spec: ParamSpec, normalized: number): number {
  const n = clamp01(normalized)
  let value = spec.curve === 'exp' ? spec.min * (spec.max / spec.min) ** n : spec.min + (spec.max - spec.min) * n
  if (spec.steps && spec.steps > 1) {
    const step = (spec.max - spec.min) / (spec.steps - 1)
    value = spec.min + Math.round((value - spec.min) / step) * step
  }
  return value
}

export function formatValue(spec: ParamSpec, value: number): string {
  if (spec.labels && spec.steps && spec.steps > 1) {
    const index = Math.round(((value - spec.min) / (spec.max - spec.min)) * (spec.steps - 1))
    const label = spec.labels[index]
    if (label !== undefined) return label
  }
  const range = Math.abs(spec.max - spec.min)
  const digits = spec.steps ? 0 : range >= 100 ? 0 : range >= 10 ? 1 : 2
  const text = value.toFixed(digits)
  return spec.unit ? `${text} ${spec.unit}` : text
}
