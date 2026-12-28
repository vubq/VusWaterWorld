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
  const center = new T.Vector2()
  let follow: T.Object3D | undefined,
    last = 0
  const minimum = () => Math.min(0.56, 8 / Math.max(1, extent))
  function frame() {
    invalidate()
    // Ease a panned inspection back to the centre at the widest overview.
    if (!follow && extent > 8) {
      const reach = extent * T.MathUtils.smoothstep(zoom, minimum(), minimum() * 1.45)
      center.clampScalar(-reach, reach)
    }
    const span = Math.max(11.95, (7.98 * w) / h) * (0.62 + 0.38 * Math.min(w / h / 1.47, 1))
    const width = Math.max(span, 8.63, Math.min(extent, 8) * Math.max(2.26, (1.73 * w) / h)) / zoom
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
      center.x + 16 * distance * Math.sin(rotation),
      focus + 11.33 * distance,
      center.y + 16 * distance * Math.cos(rotation),
    )
    camera.lookAt(center.x, focus, center.y)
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
    const dt = Math.min(0.1, (ms - last) / 1000)
    last = ms
    if (follow && !follow.visible) follow = undefined
    if (follow) {
      const dx = follow.position.x - center.x,
        dz = follow.position.z - center.y
      if (Math.abs(dx) + Math.abs(dz) > 0.001) {
        const alpha = reduce.matches ? 1 : 1 - Math.exp(-dt * 9)
        center.x += dx * alpha
        center.y += dz * alpha
        frame()
      }
    }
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
    zoom = T.MathUtils.clamp(zoom * v, minimum(), 3.8)
    frame()
  }
  function zoomStep(v: number) {
    ease(tween?.to ?? rotation, T.MathUtils.clamp((tween?.zoom ?? zoom) * v, minimum(), 3.8))
  }
  function reset() {
    // Equivalent angles give the same projection. Rebase to take the short way home.
    rotation = angle + Math.atan2(Math.sin(rotation - angle), Math.cos(rotation - angle))
    follow = undefined
    center.set(0, 0)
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
    center,
    followPerson(person?: T.Object3D) {
      follow = extent > 5 ? person : undefined
      invalidate()
    },
    pan(dx: number, dy: number) {
      follow = undefined
      const units = (2 * camera.right) / w
      const forward = (dy * Math.hypot(16, 11.33)) / 11.33
      const limit = Math.max(2, extent)
      center.x = T.MathUtils.clamp(
        center.x - units * (dx * Math.cos(rotation) + forward * Math.sin(rotation)),
        -limit,
        limit,
      )
      center.y = T.MathUtils.clamp(
        center.y + units * (dx * Math.sin(rotation) - forward * Math.cos(rotation)),
        -limit,
        limit,
      )
      frame()
    },
    fit(radius: number) {
      extent = radius
      zoom = Math.max(minimum(), zoom)
      center.clampScalar(-Math.max(2, radius), Math.max(2, radius))
      frame()
    },
  }
}
export type Viewport = ReturnType<typeof createViewport>
