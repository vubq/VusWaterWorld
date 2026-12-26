import type { Viewport } from '../render/viewport'
import type { Pick } from './picking'
export function bindGestures(
  canvas: HTMLCanvasElement,
  view: Viewport,
  pick: (x: number, y: number) => Pick | undefined,
  hover: (hit?: Pick) => void,
  onPick: (hit: Pick | undefined, x: number, y: number) => void,
) {
  const { changeZoom } = view
  const pointers = new Map<number, [number, number]>()
  let drag = false,
    startX = 0,
    startY = 0
  const dist = () => {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  canvas.onpointerleave = () => hover()
  canvas.onpointerdown = (e) => {
    hover(pick(e.clientX, e.clientY))
    canvas.setPointerCapture(e.pointerId)
    startX = e.clientX
    startY = e.clientY
    drag = pointers.size > 0
    pointers.set(e.pointerId, [startX, startY])
  }
  canvas.onpointermove = (e) => {
    const x = e.clientX,
      y = e.clientY,
      p = pointers.get(e.pointerId)
    if (!p) {
      const hit = pick(x, y)
      hover(hit)
      canvas.style.cursor = hit ? 'pointer' : 'grab'
      return
    }
    const old = pointers.size === 2 ? dist() : 0
    pointers.set(e.pointerId, [x, y])
    if (Math.hypot(x - startX, y - startY) > 6) drag = true
    if (drag) hover()
    if (old) changeZoom(dist() / old)
    else if (drag) {
      view.turn(-(x - p[0]) * 0.009)
    }
  }
  canvas.onpointerup = (e) => {
    hover()
    pointers.delete(e.pointerId)
    const hit = pick(e.clientX, e.clientY)
    if (!drag) onPick(hit, e.clientX, e.clientY)
  }
  canvas.onpointercancel = (e) => {
    hover()
    pointers.delete(e.pointerId)
  }
  canvas.onwheel = (e) => {
    hover()
    e.preventDefault()
    changeZoom(Math.exp(-e.deltaY * 0.001))
  }
}
