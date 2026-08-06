import type { MidiHandler } from './MidiInput'

const KEY_OFFSETS: Record<string, number> = {
  KeyA: 0,
  KeyW: 1,
  KeyS: 2,
  KeyE: 3,
  KeyD: 4,
  KeyF: 5,
  KeyT: 6,
  KeyG: 7,
  KeyY: 8,
  KeyH: 9,
  KeyU: 10,
  KeyJ: 11,
  KeyK: 12,
  KeyO: 13,
  KeyL: 14,
  KeyP: 15,
  Semicolon: 16,
}

const VELOCITY = 100
const MIN_OCTAVE = -4
const MAX_OCTAVE = 4

export class ComputerKeyboard {
  private readonly onMessage: MidiHandler
  private readonly active = new Map<string, number>()
  private octave = 0
  onOctaveChanged: ((octave: number) => void) | null = null

  constructor(onMessage: MidiHandler) {
    this.onMessage = onMessage
    window.addEventListener('keydown', (e) => this.onKeyDown(e))
    window.addEventListener('keyup', (e) => this.onKeyUp(e))
    window.addEventListener('blur', () => this.releaseAll())
  }

  get baseNoteName(): string {
    return `C${4 + this.octave}`
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || this.isTyping(e)) return
    if (e.code === 'KeyZ' || e.code === 'KeyX') {
      this.releaseAll()
      const delta = e.code === 'KeyZ' ? -1 : 1
      this.octave = Math.min(MAX_OCTAVE, Math.max(MIN_OCTAVE, this.octave + delta))
      this.onOctaveChanged?.(this.octave)
      return
    }
    const offset = KEY_OFFSETS[e.code]
    if (offset === undefined || this.active.has(e.code)) return
    const note = 60 + this.octave * 12 + offset
    this.active.set(e.code, note)
    this.onMessage([0x90, note, VELOCITY])
  }

  private onKeyUp(e: KeyboardEvent): void {
    const note = this.active.get(e.code)
    if (note === undefined) return
    this.active.delete(e.code)
    this.onMessage([0x80, note, 0])
  }

  private releaseAll(): void {
    for (const note of this.active.values()) this.onMessage([0x80, note, 0])
    this.active.clear()
  }

  private isTyping(e: KeyboardEvent): boolean {
    const target = e.target as HTMLElement | null
    return !!target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  }
}
