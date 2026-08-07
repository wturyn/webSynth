import { SCOPE_POINTS } from '../modules/catalog'

const HEADER = 2
const COLORS = ['#7dff9a', '#ffc94a']
const GRID_X = 8
const GRID_Y = 6

export class ScopeDisplay {
  readonly element: HTMLCanvasElement
  private readonly context: CanvasRenderingContext2D
  private readonly width: number
  private readonly height: number

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    const ratio = window.devicePixelRatio || 1
    this.element = document.createElement('canvas')
    this.element.className = 'scope-display'
    this.element.width = Math.round(width * ratio)
    this.element.height = Math.round(height * ratio)
    this.element.style.width = `${width}px`
    this.element.style.height = `${height}px`
    this.context = this.element.getContext('2d')!
    this.context.scale(ratio, ratio)
    this.drawGrid()
  }

  draw(data: Float32Array, scale: number): void {
    this.drawGrid()
    const ctx = this.context
    const mid = this.height / 2
    const yScale = mid / scale
    const xStep = this.width / (SCOPE_POINTS - 1)
    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
    for (let channel = 0; channel < 2; channel++) {
      if (!data[channel]) continue
      const offset = HEADER + channel * SCOPE_POINTS
      ctx.strokeStyle = COLORS[channel]
      ctx.shadowColor = COLORS[channel]
      ctx.shadowBlur = 4
      ctx.beginPath()
      for (let n = 0; n < SCOPE_POINTS; n++) {
        const y = Math.min(this.height, Math.max(0, mid - data[offset + n] * yScale))
        if (n === 0) ctx.moveTo(0, y)
        else ctx.lineTo(n * xStep, y)
      }
      ctx.stroke()
    }
    ctx.shadowBlur = 0
  }

  private drawGrid(): void {
    const ctx = this.context
    ctx.fillStyle = '#0b120d'
    ctx.fillRect(0, 0, this.width, this.height)
    ctx.lineWidth = 1
    ctx.strokeStyle = '#1d2e22'
    ctx.beginPath()
    for (let i = 1; i < GRID_X; i++) {
      const x = Math.round((i * this.width) / GRID_X) + 0.5
      ctx.moveTo(x, 0)
      ctx.lineTo(x, this.height)
    }
    for (let i = 1; i < GRID_Y; i++) {
      const y = Math.round((i * this.height) / GRID_Y) + 0.5
      ctx.moveTo(0, y)
      ctx.lineTo(this.width, y)
    }
    ctx.stroke()
    ctx.strokeStyle = '#2f4a37'
    ctx.beginPath()
    ctx.moveTo(0, Math.round(this.height / 2) + 0.5)
    ctx.lineTo(this.width, Math.round(this.height / 2) + 0.5)
    ctx.stroke()
  }
}
