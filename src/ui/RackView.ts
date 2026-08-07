import type { ModuleState } from '../patch/types'
import { RACK_HP, RACK_ROWS } from '../synth/rackSize'
import type { Synth, SynthEvent } from '../synth/Synth'
import { CableLayer } from './CableLayer'
import { showContextMenu } from './ContextMenu'
import { HP_PX, ROW_PX } from './layout'
import { ModulePanel, type PortDirection } from './ModulePanel'
import { Patcher } from './Patcher'

interface DragState {
  panel: ModulePanel
  pointerId: number
  offsetX: number
  offsetY: number
}

export class RackView {
  readonly element: HTMLDivElement
  private readonly synth: Synth
  private readonly panels = new Map<string, ModulePanel>()
  private readonly cables: CableLayer
  private drag: DragState | null = null

  constructor(synth: Synth) {
    this.synth = synth
    this.element = document.createElement('div')
    this.element.className = 'rack'
    this.element.style.setProperty('--hp', `${HP_PX}px`)
    this.element.style.setProperty('--row', `${ROW_PX}px`)
    this.element.style.width = `${RACK_HP * HP_PX}px`
    this.element.style.height = `${RACK_ROWS * ROW_PX}px`

    for (let row = 0; row < RACK_ROWS; row++) {
      const rowElement = document.createElement('div')
      rowElement.className = 'rack-row'
      rowElement.style.top = `${row * ROW_PX}px`
      this.element.append(rowElement)
    }

    const resolveJack = (module: string, port: string, direction: PortDirection) => this.getJack(module, port, direction)
    this.cables = new CableLayer(this.element, resolveJack, (id) => synth.disconnect(id))
    this.element.append(this.cables.element)
    new Patcher(this.element, synth, this.cables, resolveJack)

    this.element.addEventListener('pointermove', (e) => this.onDragMove(e))
    this.element.addEventListener('pointerup', (e) => this.onDragEnd(e))
    this.element.addEventListener('pointercancel', (e) => this.onDragEnd(e))

    for (const module of synth.moduleList) this.addPanel(module)
    for (const cable of synth.cableList) this.cables.add(cable)
    synth.subscribe((event) => this.onSynthEvent(event))
  }

  refreshCables(): void {
    this.cables.updateAll()
  }

  updateDisplay(module: string, data: Float32Array): void {
    this.panels.get(module)?.setDisplay(data)
  }

  private getJack(module: string, port: string, direction: PortDirection): HTMLElement | undefined {
    return this.panels.get(module)?.jacks.get(`${direction}:${port}`)
  }

  private onSynthEvent(event: SynthEvent): void {
    switch (event.type) {
      case 'moduleAdded':
        this.addPanel(event.module)
        break
      case 'moduleRemoved':
        this.panels.get(event.id)?.element.remove()
        this.panels.delete(event.id)
        break
      case 'moduleMoved':
        this.panels.get(event.module.id)?.setPosition(event.module.row, event.module.x)
        this.cables.updateModule(event.module.id)
        break
      case 'paramChanged':
        this.panels.get(event.id)?.setParam(event.param, event.value)
        break
      case 'cableAdded':
        this.cables.add(event.cable)
        break
      case 'cableRemoved':
        this.cables.remove(event.id)
        break
    }
  }

  private addPanel(module: ModuleState): void {
    const panel = new ModulePanel(module, this.synth)
    panel.element.addEventListener('pointerdown', (e) => this.onDragStart(e, panel))
    panel.element.addEventListener('contextmenu', (e) => {
      e.preventDefault()
      showContextMenu(e.clientX, e.clientY, [
        { label: `Delete ${panel.spec.name}`, action: () => this.synth.removeModule(panel.id) },
      ])
    })
    this.panels.set(module.id, panel)
    this.element.append(panel.element)
  }

  private onDragStart(e: PointerEvent, panel: ModulePanel): void {
    if (e.button !== 0 || (e.target as HTMLElement).closest('.knob, .jack')) return
    e.preventDefault()
    const rect = panel.element.getBoundingClientRect()
    this.drag = {
      panel,
      pointerId: e.pointerId,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    }
    this.element.setPointerCapture(e.pointerId)
    panel.element.classList.add('dragging')
  }

  private onDragMove(e: PointerEvent): void {
    const drag = this.drag
    if (!drag || drag.pointerId !== e.pointerId) return
    const rack = this.element.getBoundingClientRect()
    const maxLeft = (RACK_HP - drag.panel.spec.hp) * HP_PX
    const maxTop = (RACK_ROWS - 1) * ROW_PX
    const left = Math.min(maxLeft, Math.max(0, e.clientX - rack.left - drag.offsetX))
    const top = Math.min(maxTop, Math.max(0, e.clientY - rack.top - drag.offsetY))
    drag.panel.element.style.left = `${left}px`
    drag.panel.element.style.top = `${top}px`
    this.cables.updateModule(drag.panel.id)
  }

  private onDragEnd(e: PointerEvent): void {
    const drag = this.drag
    if (!drag || drag.pointerId !== e.pointerId) return
    this.drag = null
    if (this.element.hasPointerCapture(e.pointerId)) this.element.releasePointerCapture(e.pointerId)
    const { panel } = drag
    panel.element.classList.remove('dragging')

    const target = {
      row: Math.round(parseFloat(panel.element.style.top) / ROW_PX),
      x: Math.round(parseFloat(panel.element.style.left) / HP_PX),
    }
    const slot = this.synth.nearestFreeSlot(target, panel.spec.hp, panel.id)
    const module = this.synth.getModule(panel.id)!
    if (slot) this.synth.moveModule(panel.id, slot)
    panel.setPosition(module.row, module.x)
    this.cables.updateModule(panel.id)
  }
}
