import * as T from 'three'
const angle = 0.59

export function createViewport(
  renderer: T.WebGLRenderer,
  onTurn: (angle: number) => void,
  invalidate: () => void,
) {
  const canvas = renderer.domElement
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  let rotation = angle,
    zoom = 1,
    w = 1,
    h = 1,
    extent = 0
  let ratio = 1,
    cap = 1
  function frame() {
    invalidate()
    const span = Math.max(11.95, (7.98 * w) / h) * (0.62 + 0.38 * Math.min(w / h / 1.47, 1))
    const width = Math.max(span, 8.63, extent * Math.max(2.26, (1.73 * w) / h)) / zoom
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = (width * h) / (2 * w)
    camera.bottom = -camera.top
    const focus = 0.68
    // Moving an orthographic camera along its axis preserves framing. On tall
    // screens leave enough room for the sea in front of the raft at min zoom.
    const distance = Math.max(1, (camera.top * (16 / 11.33) + 6) / Math.hypot(16, 11.33))
    camera.far = Math.max(100, 2 * Math.hypot(16, 11.33) * distance + 8)
    camera.position.set(
      16 * distance * Math.sin(rotation),
      focus + 11.33 * distance,
      16 * distance * Math.cos(rotation),
    )
    camera.lookAt(0, focus, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    onTurn(rotation - angle)
  }
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    cap = Math.min(2, devicePixelRatio, Math.sqrt(3250000 / (w * h)))
    ratio = cap
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    frame()
  }
  window.addEventListener('resize', resize)
  resize()
  const changeZoom = (v: number) => {
    zoom = T.MathUtils.clamp(zoom * v, 0.56, 2.35)
    frame()
  }
  const reset = () => {
    rotation = angle
    zoom = 1
    frame()
  }
  const rotate = () => {
    rotation += Math.PI / 2
    frame()
  }

  function adapt(fps: number) {
    const next =
      fps < 36
        ? Math.max(Math.min(1, cap), ratio * 0.85)
        : fps > 56
          ? Math.min(cap, ratio * 1.07)
          : ratio
    if (next !== ratio) {
      ratio = next
      renderer.setPixelRatio(ratio)
    }
  }
  return {
    camera,
    rotate,
    changeZoom,
    reset,
    adapt,
    get w() {
      return w
    },
    get h() {
      return h
    },
    turn(delta: number) {
      rotation += delta
      frame()
    },
    fit(radius: number) {
      extent = radius
      frame()
    },
  }
}
export type Viewport = ReturnType<typeof createViewport>
