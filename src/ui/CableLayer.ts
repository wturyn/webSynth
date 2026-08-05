import type { CableState } from '../patch/types'
import { CABLE_COLORS } from './cableColors'
import type { PortDirection } from './ModulePanel'

const SVG_NS = 'http://www.w3.org/2000/svg'
const MAX_SAG = 160
const MIN_SAG = 20
const SAG_FACTOR = 0.35
const PLUG_RADIUS = 8

export interface Point {
  x: number
  y: number
}

export type JackResolver = (module: string, port: string, direction: PortDirection) => HTMLElement | undefined

interface CableView {
  group: SVGGElement
  shadow: SVGPathElement
  body: SVGPathElement
  plugA: SVGCircleElement
  plugB: SVGCircleElement
}

function cablePath(a: Point, b: Point): string {
  const distance = Math.hypot(b.x - a.x, b.y - a.y)
  const sag = Math.min(MAX_SAG, MIN_SAG + distance * SAG_FACTOR)
  return `M${a.x} ${a.y} C${a.x} ${a.y + sag} ${b.x} ${b.y + sag} ${b.x} ${b.y}`
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, className: string): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NS, tag)
  element.setAttribute('class', className)
  return element
}

export class CableLayer {
  readonly element: SVGSVGElement
  private readonly rack: HTMLElement
  private readonly resolve: JackResolver
  private readonly onRemove: (id: string) => void
  private readonly cables = new Map<string, { state: CableState; view: CableView }>()
  private temp: CableView | null = null

  constructor(rack: HTMLElement, resolve: JackResolver, onRemove: (id: string) => void) {
    this.rack = rack
    this.resolve = resolve
    this.onRemove = onRemove
    this.element = svg('svg', 'cables')
  }

  add(cable: CableState): void {
    const view = this.createView(cable.color ?? CABLE_COLORS[0])
    view.body.addEventListener('contextmenu', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this.onRemove(cable.id)
    })
    this.cables.set(cable.id, { state: cable, view })
    this.element.append(view.group)
    this.position(cable, view)
  }

  remove(id: string): void {
    this.cables.get(id)?.view.group.remove()
    this.cables.delete(id)
  }

  updateModule(moduleId: string): void {
    for (const { state, view } of this.cables.values()) {
      if (state.from.module === moduleId || state.to.module === moduleId) this.position(state, view)
    }
  }

  updateAll(): void {
    for (const { state, view } of this.cables.values()) this.position(state, view)
  }

  jackCenter(jack: HTMLElement): Point {
    const rect = jack.getBoundingClientRect()
    return this.toLocal(rect.left + rect.width / 2, rect.top + rect.height / 2)
  }

  toLocal(clientX: number, clientY: number): Point {
    const rect = this.rack.getBoundingClientRect()
    return {
      x: clientX - rect.left - this.rack.clientLeft,
      y: clientY - rect.top - this.rack.clientTop,
    }
  }

  showTemp(anchor: Point, end: Point, color: string): void {
    if (!this.temp) {
      this.temp = this.createView(color)
      this.temp.group.classList.add('cable-temp')
      this.element.append(this.temp.group)
    }
    this.draw(this.temp, anchor, end)
  }

  hideTemp(): void {
    this.temp?.group.remove()
    this.temp = null
  }

  private position(cable: CableState, view: CableView): void {
    const from = this.resolve(cable.from.module, cable.from.port, 'out')
    const to = this.resolve(cable.to.module, cable.to.port, 'in')
    if (!from || !to) return
    this.draw(view, this.jackCenter(from), this.jackCenter(to))
  }

  private draw(view: CableView, a: Point, b: Point): void {
    const d = cablePath(a, b)
    view.shadow.setAttribute('d', d)
    view.body.setAttribute('d', d)
    view.plugA.setAttribute('cx', `${a.x}`)
    view.plugA.setAttribute('cy', `${a.y}`)
    view.plugB.setAttribute('cx', `${b.x}`)
    view.plugB.setAttribute('cy', `${b.y}`)
  }

  private createView(color: string): CableView {
    const group = svg('g', 'cable')
    group.style.setProperty('--cable-color', color)
    const shadow = svg('path', 'cable-shadow')
    const body = svg('path', 'cable-body')
    const plugA = svg('circle', 'cable-plug')
    const plugB = svg('circle', 'cable-plug')
    plugA.setAttribute('r', `${PLUG_RADIUS}`)
    plugB.setAttribute('r', `${PLUG_RADIUS}`)
    group.append(shadow, body, plugA, plugB)
    return { group, shadow, body, plugA, plugB }
  }
}
