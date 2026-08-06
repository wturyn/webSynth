import type { ParamSpec } from '../modules/types'
import { formatValue, fromNormalized, toNormalized } from './params'

const SWEEP_DEG = 270
const DRAG_SENSITIVITY = 0.005
const FINE_SENSITIVITY = 0.0005
const WHEEL_STEP = 0.02
const FINE_WHEEL_STEP = 0.002
const STEP_PX = 24

export class Knob {
  readonly element: HTMLDivElement
  private readonly spec: ParamSpec
  private readonly onChange: (value: number) => void
  private readonly cap: HTMLDivElement
  private readonly readout: HTMLSpanElement
  private value: number
  private dragNormalized = 0
  private lastY = 0

  constructor(spec: ParamSpec, value: number, onChange: (value: number) => void) {
    this.spec = spec
    this.onChange = onChange
    this.value = value

    this.element = document.createElement('div')
    this.element.className = 'knob-wrap'
    this.element.innerHTML = `
      <div class="knob"><div class="knob-cap"><span class="knob-pointer"></span></div></div>
      <span class="knob-label">${spec.label}</span>
      <span class="knob-readout"></span>
    `
    this.cap = this.element.querySelector('.knob-cap')!
    this.readout = this.element.querySelector('.knob-readout')!

    const knob = this.element.querySelector<HTMLDivElement>('.knob')!
    knob.addEventListener('pointerdown', (e) => this.onPointerDown(e, knob))
    knob.addEventListener('pointermove', (e) => this.onPointerMove(e, knob))
    knob.addEventListener('pointerup', (e) => this.onPointerUp(e, knob))
    knob.addEventListener('pointercancel', (e) => this.onPointerUp(e, knob))
    knob.addEventListener('dblclick', () => this.commit(spec.default))
    knob.addEventListener('wheel', (e) => this.onWheel(e), { passive: false })

    this.render()
  }

  setValue(value: number): void {
    this.value = value
    this.render()
  }

  private onPointerDown(e: PointerEvent, knob: HTMLDivElement): void {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    knob.setPointerCapture(e.pointerId)
    this.dragNormalized = toNormalized(this.spec, this.value)
    this.lastY = e.clientY
    this.element.classList.add('active')
  }

  private onPointerMove(e: PointerEvent, knob: HTMLDivElement): void {
    if (!knob.hasPointerCapture(e.pointerId)) return
    const sensitivity = this.spec.steps
      ? Math.max(DRAG_SENSITIVITY, 1 / ((this.spec.steps - 1) * STEP_PX))
      : e.shiftKey
        ? FINE_SENSITIVITY
        : DRAG_SENSITIVITY
    this.dragNormalized += (this.lastY - e.clientY) * sensitivity
    this.dragNormalized = Math.min(1, Math.max(0, this.dragNormalized))
    this.lastY = e.clientY
    this.commit(fromNormalized(this.spec, this.dragNormalized))
  }

  private onPointerUp(e: PointerEvent, knob: HTMLDivElement): void {
    if (knob.hasPointerCapture(e.pointerId)) knob.releasePointerCapture(e.pointerId)
    this.element.classList.remove('active')
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault()
    const step = this.spec.steps ? 1 / (this.spec.steps - 1) : e.shiftKey ? FINE_WHEEL_STEP : WHEEL_STEP
    const normalized = toNormalized(this.spec, this.value) + (e.deltaY < 0 ? step : -step)
    this.commit(fromNormalized(this.spec, normalized))
  }

  private commit(value: number): void {
    if (value === this.value) return
    this.value = value
    this.render()
    this.onChange(value)
  }

  private render(): void {
    const angle = (toNormalized(this.spec, this.value) - 0.5) * SWEEP_DEG
    this.cap.style.transform = `rotate(${angle}deg)`
    const text = formatValue(this.spec, this.value)
    this.readout.textContent = text
    this.element.title = `${this.spec.label}: ${text}`
  }
}
