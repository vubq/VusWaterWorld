import type { Viewport } from '../render/viewport'
import type { Pick } from './picking'
export function bindGestures(
  canvas: HTMLCanvasElement,
  view: Viewport,
  pick: (x: number, y: number) => Pick | undefined,
  onPick: (hit: Pick) => void,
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
  canvas.onpointerdown = (e) => {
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
      canvas.style.cursor = pick(x, y) ? 'pointer' : 'grab'
      return
    }
    const old = pointers.size === 2 ? dist() : 0
    pointers.set(e.pointerId, [x, y])
    if (Math.hypot(x - startX, y - startY) > 6) drag = true
    if (old) changeZoom(dist() / old)
    else if (drag) {
      view.turn(-(x - p[0]) * 0.009)
    }
  }
  canvas.onpointerup = (e) => {
    pointers.delete(e.pointerId)
    const hit = pick(e.clientX, e.clientY)
    if (!drag && hit) onPick(hit)
  }
  canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
  canvas.onwheel = (e) => {
    e.preventDefault()
    changeZoom(Math.exp(-e.deltaY * 0.001))
  }
}
