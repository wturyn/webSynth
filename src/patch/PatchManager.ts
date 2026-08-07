import type { Synth } from '../synth/Synth'
import { defaultPatch, emptyPatch } from './defaultPatch'
import { parsePatch } from './parsePatch'
import type { Preset } from './presets'
import * as storage from './storage'
import type { Patch } from './types'

const AUTOSAVE_DELAY_MS = 400
const FILE_SUFFIX = '.websynth.json'

export class PatchManager {
  private readonly synth: Synth
  private name: string | null = null
  private dirty = false
  private loading = false
  private autosaveTimer: number | undefined
  onChange: (() => void) | null = null

  constructor(synth: Synth) {
    this.synth = synth
    synth.subscribe(() => this.onSynthChanged())
    window.addEventListener('beforeunload', () => this.persistCurrent())
  }

  get currentName(): string | null {
    return this.name
  }

  get isDirty(): boolean {
    return this.dirty
  }

  get isSaved(): boolean {
    return this.name !== null && storage.hasPatch(this.name)
  }

  get savedNames(): string[] {
    return storage.listPatches()
  }

  restore(): void {
    const current = storage.loadCurrent()
    if (current) this.apply(current.patch, current.name, current.dirty)
    else this.apply(defaultPatch, null, false)
  }

  newEmpty(): void {
    this.apply(emptyPatch, null, false)
  }

  loadDefault(): void {
    this.apply(defaultPatch, null, false)
  }

  loadPreset(preset: Preset): void {
    this.apply(preset.patch, preset.name, false)
  }

  open(name: string): boolean {
    const patch = storage.loadPatch(name)
    if (!patch) return false
    this.apply(patch, name, false)
    return true
  }

  save(): boolean {
    if (!this.name) return false
    this.saveAs(this.name)
    return true
  }

  saveAs(name: string): void {
    storage.storePatch(name, this.synth.toPatch())
    this.name = name
    this.dirty = false
    this.persistCurrent()
    this.notify()
  }

  deleteCurrent(): void {
    if (!this.name) return
    storage.deletePatch(this.name)
    this.name = null
    this.dirty = true
    this.persistCurrent()
    this.notify()
  }

  exportJson(): void {
    const json = JSON.stringify(this.synth.toPatch(), null, 2)
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${(this.name ?? 'untitled').replace(/[^\w\- ]+/g, '_')}${FILE_SUFFIX}`
    link.click()
    URL.revokeObjectURL(url)
  }

  async importFile(file: File): Promise<void> {
    const patch = parsePatch(JSON.parse(await file.text()))
    const name = file.name.replace(FILE_SUFFIX, '').replace(/\.json$/i, '')
    this.apply(patch, null, true)
    this.name = name
    this.persistCurrent()
    this.notify()
  }

  private apply(patch: Patch, name: string | null, dirty: boolean): void {
    this.loading = true
    try {
      this.synth.loadPatch(patch)
    } finally {
      this.loading = false
    }
    this.name = name
    this.dirty = dirty
    this.persistCurrent()
    this.notify()
  }

  private onSynthChanged(): void {
    if (this.loading) return
    if (!this.dirty) {
      this.dirty = true
      this.notify()
    }
    window.clearTimeout(this.autosaveTimer)
    this.autosaveTimer = window.setTimeout(() => this.persistCurrent(), AUTOSAVE_DELAY_MS)
  }

  private persistCurrent(): void {
    window.clearTimeout(this.autosaveTimer)
    storage.saveCurrent({ name: this.name, dirty: this.dirty, patch: this.synth.toPatch() })
  }

  private notify(): void {
    this.onChange?.()
  }
}
