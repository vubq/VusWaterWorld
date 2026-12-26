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
  // Interpolate only discrete camera commands on the render clock. Pinching
  // and dragging take control immediately, including mid-turn and while paused.
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: true }
  let tween: { at: number; from: number; scale: number; to: number; zoom: number } | undefined
  function advance(ms: number) {
    if (!tween) return
    const t = reduce.matches ? 1 : T.MathUtils.clamp((ms - tween.at) / 225, 0, 1)
    const u = 1 - (1 - t) ** 3
    rotation = T.MathUtils.lerp(tween.from, tween.to, u)
    zoom = T.MathUtils.lerp(tween.scale, tween.zoom, u)
    if (t === 1) tween = undefined
    frame()
  }
  function ease(to: number, scale: number) {
    tween = { at: performance.now(), from: rotation, scale: zoom, to, zoom: scale }
    if (reduce.matches) advance(tween.at)
    else invalidate()
  }
  function changeZoom(v: number) {
    tween = undefined
    zoom = T.MathUtils.clamp(zoom * v, 0.56, 2.35)
    frame()
  }
  function zoomStep(v: number) {
    ease(tween?.to ?? rotation, T.MathUtils.clamp((tween?.zoom ?? zoom) * v, 0.56, 2.35))
  }
  function reset() {
    // Equivalent angles give the same projection. Rebase to take the short way home.
    rotation = angle + Math.atan2(Math.sin(rotation - angle), Math.cos(rotation - angle))
    ease(angle, 1)
  }
  function rotate() {
    ease((tween?.to ?? rotation) + Math.PI / 2, tween?.zoom ?? zoom)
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
    advance,
    zoomStep,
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
      tween = undefined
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
