import type { ParamSpec } from '../modules/types'
import { formatValue } from './params'

export class Switch {
  readonly element: HTMLDivElement
  private readonly spec: ParamSpec
  private readonly onChange: (value: number) => void
  private readonly positions: number
  private readonly lever: HTMLDivElement
  private readonly readout: HTMLSpanElement
  private index = 0

  constructor(spec: ParamSpec, value: number, onChange: (value: number) => void) {
    this.spec = spec
    this.onChange = onChange
    this.positions = Math.max(2, spec.steps ?? 2)

    this.element = document.createElement('div')
    this.element.className = 'switch-wrap'
    this.element.innerHTML = `
      <span class="switch-readout"></span>
      <div class="switch"><div class="switch-lever"></div></div>
      <span class="knob-label">${spec.label}</span>
    `
    this.lever = this.element.querySelector('.switch-lever')!
    this.readout = this.element.querySelector('.switch-readout')!

    const control = this.element.querySelector<HTMLDivElement>('.switch')!
    control.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      this.commit((this.index + 1) % this.positions)
    })

    this.setValue(value)
  }

  setValue(value: number): void {
    const step = (this.spec.max - this.spec.min) / (this.positions - 1)
    this.index = Math.min(this.positions - 1, Math.max(0, Math.round((value - this.spec.min) / step)))
    this.render()
  }

  private commit(index: number): void {
    this.index = index
    this.render()
    const step = (this.spec.max - this.spec.min) / (this.positions - 1)
    this.onChange(this.spec.min + index * step)
  }

  private render(): void {
    const t = this.index / (this.positions - 1)
    this.lever.style.setProperty('--pos', `${1 - t}`)
    const step = (this.spec.max - this.spec.min) / (this.positions - 1)
    const text = formatValue(this.spec, this.spec.min + this.index * step)
    this.readout.textContent = text
    this.element.title = `${this.spec.label}: ${text}`
  }
}
