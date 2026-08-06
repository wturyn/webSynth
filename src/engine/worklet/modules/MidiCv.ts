import { midiCvSpec } from '../../../modules/catalog'
import { DspModule } from '../DspModule'

const NOTE_ON = 0x90
const NOTE_OFF = 0x80
const CONTROL_CHANGE = 0xb0
const CHANNEL_PRESSURE = 0xd0
const PITCH_BEND = 0xe0
const CC_MOD_WHEEL = 1
const CC_SUSTAIN = 64
const CC_ALL_SOUND_OFF = 120
const CC_ALL_NOTES_OFF = 123
const PULSE_SECONDS = 0.002
const GATE_HIGH = 10

export class MidiCv extends DspModule {
  private readonly held: number[] = []
  private readonly sustained = new Set<number>()
  private readonly pulseLength: number
  private sustain = false
  private velocity = 0
  private bendAmount = 0
  private modWheel = 0
  private aftertouch = 0
  private targetPitch = 0
  private pitch = 0
  private triggerRemaining = 0
  private gapRemaining = 0
  private glideTime = -1
  private glideCoefficient = 1

  constructor(sampleRate: number) {
    super(midiCvSpec, sampleRate)
    this.pulseLength = Math.max(1, Math.round(PULSE_SECONDS * sampleRate))
  }

  onMidi(status: number, data1: number, data2: number): void {
    const type = status & 0xf0
    const channel = (status & 0x0f) + 1
    const filter = this.params[0]
    if (filter !== 0 && channel !== filter) return

    switch (type) {
      case NOTE_ON:
        if (data2 > 0) this.noteOn(data1, data2)
        else this.noteOff(data1)
        break
      case NOTE_OFF:
        this.noteOff(data1)
        break
      case CONTROL_CHANGE:
        this.controlChange(data1, data2)
        break
      case CHANNEL_PRESSURE:
        this.aftertouch = data1 / 127
        break
      case PITCH_BEND:
        this.bendAmount = (((data2 << 7) | data1) - 8192) / 8192
        break
    }
  }

  process(): void {
    const p = this.params
    const o = this.outputs

    if (p[2] !== this.glideTime) {
      this.glideTime = p[2]
      this.glideCoefficient = this.glideTime > 0 ? 1 - Math.exp(-1 / (this.glideTime * this.sampleRate)) : 1
    }
    this.pitch += (this.targetPitch - this.pitch) * this.glideCoefficient

    const gateOpen = this.held.length > 0 && this.gapRemaining === 0
    if (this.gapRemaining > 0) this.gapRemaining--
    const triggerHigh = this.triggerRemaining > 0
    if (triggerHigh) this.triggerRemaining--

    o[0] = this.pitch + (this.bendAmount * p[1]) / 12
    o[1] = gateOpen ? GATE_HIGH : 0
    o[2] = this.velocity * 10
    o[3] = triggerHigh ? GATE_HIGH : 0
    o[4] = this.modWheel * 10
    o[5] = this.bendAmount * 5
    o[6] = this.aftertouch * 10
  }

  private noteOn(note: number, velocity: number): void {
    const wasHeld = this.held.length > 0
    this.removeHeld(note)
    this.sustained.delete(note)
    this.held.push(note)
    this.velocity = velocity / 127
    this.playNote(note, wasHeld)
  }

  private noteOff(note: number): void {
    if (this.sustain) {
      if (this.held.includes(note)) this.sustained.add(note)
      return
    }
    this.release([note])
  }

  private release(notes: number[]): void {
    const top = this.held[this.held.length - 1]
    for (const note of notes) this.removeHeld(note)
    const newTop = this.held[this.held.length - 1]
    if (newTop !== undefined && newTop !== top) this.playNote(newTop, true)
  }

  private playNote(note: number, legato: boolean): void {
    this.targetPitch = (note - 60) / 12
    this.triggerRemaining = this.pulseLength
    if (legato && this.params[3] >= 0.5) this.gapRemaining = this.pulseLength
  }

  private controlChange(controller: number, value: number): void {
    switch (controller) {
      case CC_MOD_WHEEL:
        this.modWheel = value / 127
        break
      case CC_SUSTAIN:
        this.sustain = value >= 64
        if (!this.sustain && this.sustained.size > 0) {
          const released = [...this.sustained]
          this.sustained.clear()
          this.release(released)
        }
        break
      case CC_ALL_SOUND_OFF:
      case CC_ALL_NOTES_OFF:
        this.held.length = 0
        this.sustained.clear()
        this.sustain = false
        break
    }
  }

  private removeHeld(note: number): void {
    const index = this.held.indexOf(note)
    if (index >= 0) this.held.splice(index, 1)
  }
}
