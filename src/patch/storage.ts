import { parsePatch } from './parsePatch'
import type { Patch } from './types'

const CURRENT_KEY = 'websynth.current'
const LIBRARY_KEY = 'websynth.library'

export interface CurrentPatch {
  name: string | null
  dirty: boolean
  patch: Patch
}

function readJson(key: string): unknown {
  try {
    const text = localStorage.getItem(key)
    return text ? JSON.parse(text) : null
  } catch {
    return null
  }
}

function readLibrary(): Record<string, unknown> {
  const library = readJson(LIBRARY_KEY)
  return typeof library === 'object' && library !== null && !Array.isArray(library)
    ? (library as Record<string, unknown>)
    : {}
}

export function loadCurrent(): CurrentPatch | null {
  const stored = readJson(CURRENT_KEY) as Partial<CurrentPatch> | null
  if (!stored) return null
  try {
    return {
      name: typeof stored.name === 'string' ? stored.name : null,
      dirty: stored.dirty === true,
      patch: parsePatch(stored.patch),
    }
  } catch {
    return null
  }
}

export function saveCurrent(current: CurrentPatch): void {
  localStorage.setItem(CURRENT_KEY, JSON.stringify(current))
}

export function listPatches(): string[] {
  return Object.keys(readLibrary()).sort((a, b) => a.localeCompare(b))
}

export function hasPatch(name: string): boolean {
  return name in readLibrary()
}

export function loadPatch(name: string): Patch | null {
  const raw = readLibrary()[name]
  if (raw === undefined) return null
  try {
    return parsePatch(raw)
  } catch {
    return null
  }
}

export function storePatch(name: string, patch: Patch): void {
  const library = readLibrary()
  library[name] = patch
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(library))
}

export function deletePatch(name: string): void {
  const library = readLibrary()
  delete library[name]
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(library))
}
