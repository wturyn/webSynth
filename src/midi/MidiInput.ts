export const ALL_INPUTS = 'all'

export interface MidiDevice {
  id: string
  name: string
}

export type MidiHandler = (data: number[]) => void

export class MidiInput {
  private readonly onMessage: MidiHandler
  private access: MIDIAccess | null = null
  private selected = ALL_INPUTS
  onDevicesChanged: (() => void) | null = null

  constructor(onMessage: MidiHandler) {
    this.onMessage = onMessage
  }

  get available(): boolean {
    return this.access !== null
  }

  get devices(): MidiDevice[] {
    if (!this.access) return []
    return [...this.access.inputs.values()].map((input) => ({ id: input.id, name: input.name ?? input.id }))
  }

  async init(): Promise<boolean> {
    if (!navigator.requestMIDIAccess) return false
    try {
      this.access = await navigator.requestMIDIAccess()
    } catch {
      return false
    }
    this.attach()
    this.access.onstatechange = () => {
      this.attach()
      this.onDevicesChanged?.()
    }
    return true
  }

  select(id: string): void {
    this.selected = id
  }

  private attach(): void {
    if (!this.access) return
    for (const input of this.access.inputs.values()) {
      input.onmidimessage = (event) => {
        if (this.selected !== ALL_INPUTS && this.selected !== input.id) return
        const data = event.data
        if (!data || data.length === 0 || data[0] >= 0xf0) return
        this.onMessage([...data])
      }
    }
  }
}
