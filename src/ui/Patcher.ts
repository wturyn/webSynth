import type { Synth } from '../synth/Synth'
import type { CableLayer, JackResolver, Point } from './CableLayer'
import { nextCableColor } from './cableColors'
import type { PortDirection } from './ModulePanel'

interface JackRef {
  module: string
  port: string
  direction: PortDirection
}

interface PatchDrag {
  pointerId: number
  anchor: JackRef
  anchorPoint: Point
  color: string
}

function jackRef(jack: HTMLElement): JackRef {
  return {
    module: jack.dataset.module!,
    port: jack.dataset.port!,
    direction: jack.dataset.direction as PortDirection,
  }
}

export class Patcher {
  private readonly rack: HTMLElement
  private readonly synth: Synth
  private readonly cables: CableLayer
  private readonly resolve: JackResolver
  private drag: PatchDrag | null = null
  private target: HTMLElement | null = null

  constructor(rack: HTMLElement, synth: Synth, cables: CableLayer, resolve: JackResolver) {
    this.rack = rack
    this.synth = synth
    this.cables = cables
    this.resolve = resolve
    rack.addEventListener('pointerdown', (e) => this.onPointerDown(e))
    rack.addEventListener('pointermove', (e) => this.onPointerMove(e))
    rack.addEventListener('pointerup', (e) => this.onPointerUp(e))
    rack.addEventListener('pointercancel', (e) => this.onPointerCancel(e))
  }

  private onPointerDown(e: PointerEvent): void {
    const jack = (e.target as Element).closest<HTMLElement>('.jack')
    if (!jack || e.button !== 0 || this.drag) return
    e.preventDefault()

    let anchor = jackRef(jack)
    let anchorJack: HTMLElement | undefined = jack
    let color = ''

    if (anchor.direction === 'in') {
      const existing = this.synth.cableAtInput(anchor.module, anchor.port)
      if (existing) {
        this.synth.disconnect(existing.id)
        anchor = { module: existing.from.module, port: existing.from.port, direction: 'out' }
        anchorJack = this.resolve(anchor.module, anchor.port, 'out')
        color = existing.color ?? ''
      }
    }
    if (!anchorJack) return

    this.drag = {
      pointerId: e.pointerId,
      anchor,
      anchorPoint: this.cables.jackCenter(anchorJack),
      color: color || nextCableColor(),
    }
    this.rack.setPointerCapture(e.pointerId)
    this.rack.classList.add(anchor.direction === 'out' ? 'patching-from-out' : 'patching-from-in')
    this.cables.showTemp(this.drag.anchorPoint, this.cables.toLocal(e.clientX, e.clientY), this.drag.color)
  }

  private onPointerMove(e: PointerEvent): void {
    const drag = this.drag
    if (!drag || drag.pointerId !== e.pointerId) return
    const target = this.findTarget(e)
    if (target !== this.target) {
      this.target?.classList.remove('jack-target')
      target?.classList.add('jack-target')
      this.target = target
    }
    const end = target ? this.cables.jackCenter(target) : this.cables.toLocal(e.clientX, e.clientY)
    this.cables.showTemp(drag.anchorPoint, end, drag.color)
  }

  private onPointerUp(e: PointerEvent): void {
    const drag = this.drag
    if (!drag || drag.pointerId !== e.pointerId) return
    const target = this.findTarget(e)
    this.finish(e.pointerId)
    if (!target) return
    const other = jackRef(target)
    const [from, to] = drag.anchor.direction === 'out' ? [drag.anchor, other] : [other, drag.anchor]
    this.synth.connect(
      { module: from.module, port: from.port },
      { module: to.module, port: to.port },
      { color: drag.color },
    )
  }

  private onPointerCancel(e: PointerEvent): void {
    if (this.drag?.pointerId === e.pointerId) this.finish(e.pointerId)
  }

  private finish(pointerId: number): void {
    this.drag = null
    this.target?.classList.remove('jack-target')
    this.target = null
    if (this.rack.hasPointerCapture(pointerId)) this.rack.releasePointerCapture(pointerId)
    this.rack.classList.remove('patching-from-out', 'patching-from-in')
    this.cables.hideTemp()
  }

  private findTarget(e: PointerEvent): HTMLElement | null {
    const drag = this.drag
    if (!drag) return null
    const element = document.elementFromPoint(e.clientX, e.clientY)
    const jack = element?.closest<HTMLElement>('.jack')
    if (!jack || jack.dataset.direction === drag.anchor.direction) return null
    return jack
  }
}
