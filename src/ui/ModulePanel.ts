import { getSpec } from '../modules/catalog'
import type { ModuleSpec, PortSpec } from '../modules/types'
import type { ModuleState } from '../patch/types'
import type { Synth } from '../synth/Synth'
import { Knob } from './Knob'
import { HP_PX, ROW_PX } from './layout'

export type PortDirection = 'in' | 'out'

export class ModulePanel {
  readonly element: HTMLDivElement
  readonly spec: ModuleSpec
  readonly id: string
  readonly jacks = new Map<string, HTMLDivElement>()
  private readonly knobs = new Map<string, Knob>()

  constructor(state: ModuleState, synth: Synth) {
    this.id = state.id
    this.spec = getSpec(state.kind)

    this.element = document.createElement('div')
    this.element.className = `module module-${state.kind}`
    this.element.dataset.module = state.id
    this.element.style.width = `${this.spec.hp * HP_PX}px`
    this.element.style.height = `${ROW_PX}px`

    const title = document.createElement('div')
    title.className = 'module-title'
    title.textContent = this.spec.name

    const knobs = document.createElement('div')
    knobs.className = 'module-knobs'
    for (const param of this.spec.params) {
      const knob = new Knob(param, state.params[param.id], (value) => synth.setParam(state.id, param.id, value))
      this.knobs.set(param.id, knob)
      knobs.append(knob.element)
    }

    const spacer = document.createElement('div')
    spacer.className = 'module-spacer'

    this.element.append(this.screws('top'), title, knobs, spacer)
    if (this.spec.inputs.length) this.element.append(this.jackSection('in', this.spec.inputs))
    if (this.spec.outputs.length) this.element.append(this.jackSection('out', this.spec.outputs))
    this.element.append(this.screws('bottom'))

    this.setPosition(state.row, state.x)
  }

  setPosition(row: number, x: number): void {
    this.element.style.left = `${x * HP_PX}px`
    this.element.style.top = `${row * ROW_PX}px`
  }

  setParam(param: string, value: number): void {
    this.knobs.get(param)?.setValue(value)
  }

  private jackSection(direction: PortDirection, ports: PortSpec[]): HTMLDivElement {
    const section = document.createElement('div')
    section.className = `module-jacks jacks-${direction}`
    for (const port of ports) {
      const wrap = document.createElement('div')
      wrap.className = 'jack-wrap'
      const jack = document.createElement('div')
      jack.className = 'jack'
      jack.dataset.module = this.id
      jack.dataset.port = port.id
      jack.dataset.direction = direction
      const label = document.createElement('span')
      label.className = 'jack-label'
      label.textContent = port.label
      wrap.append(jack, label)
      section.append(wrap)
      this.jacks.set(`${direction}:${port.id}`, jack)
    }
    return section
  }

  private screws(position: 'top' | 'bottom'): HTMLDivElement {
    const screws = document.createElement('div')
    screws.className = `screws screws-${position}`
    screws.innerHTML = '<i></i><i></i>'
    return screws
  }
}
