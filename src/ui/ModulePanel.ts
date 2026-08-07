import { getSpec } from '../modules/catalog'
import type { ModuleSpec, PortSpec } from '../modules/types'
import type { ModuleState } from '../patch/types'
import type { Synth } from '../synth/Synth'
import { Knob } from './Knob'
import { HP_PX, ROW_PX } from './layout'
import { ScopeDisplay } from './ScopeDisplay'
import { Switch } from './Switch'

export type PortDirection = 'in' | 'out'

const MAX_SWITCH_POSITIONS = 3
const SCOPE_MARGIN_PX = 14
const SCOPE_HEIGHT_PX = 120

export class ModulePanel {
  readonly element: HTMLDivElement
  readonly spec: ModuleSpec
  readonly id: string
  readonly jacks = new Map<string, HTMLDivElement>()
  private readonly controls = new Map<string, Knob | Switch>()
  private readonly values: Record<string, number>
  private scope: ScopeDisplay | null = null

  constructor(state: ModuleState, synth: Synth) {
    this.id = state.id
    this.spec = getSpec(state.kind)
    this.values = { ...state.params }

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
      const onChange = (value: number) => synth.setParam(state.id, param.id, value)
      const value = state.params[param.id]
      const isSwitch = param.steps !== undefined && param.steps <= MAX_SWITCH_POSITIONS
      const control = isSwitch ? new Switch(param, value, onChange) : new Knob(param, value, onChange)
      this.controls.set(param.id, control)
      knobs.append(control.element)
    }

    const spacer = document.createElement('div')
    spacer.className = 'module-spacer'

    this.element.append(this.screws('top'), title)
    if (this.spec.display === 'scope') {
      this.scope = new ScopeDisplay(this.spec.hp * HP_PX - SCOPE_MARGIN_PX, SCOPE_HEIGHT_PX)
      this.element.append(this.scope.element)
    }
    this.element.append(knobs, spacer)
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
    this.values[param] = value
    this.controls.get(param)?.setValue(value)
  }

  setDisplay(data: Float32Array): void {
    this.scope?.draw(data, this.values.scale ?? 10)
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
