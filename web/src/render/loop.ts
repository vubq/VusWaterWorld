import * as T from 'three'
import type { Viewport } from './viewport'
export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  return renderer
}
export function renderLoop(renderer: T.WebGLRenderer, view: Viewport, draw: (time: number) => void) {
  let dirty = true,
    ready = false
  let resolveFrame: (() => void) | undefined
  let rejectFrame: (error: unknown) => void
  const firstFrame = new Promise<void>((resolve, reject) => {
    resolveFrame = resolve
    rejectFrame = reject
  })
  renderer.info.autoReset = false
  let t = 0,
    last = 0,
    frames = 0,
    sample = 0,
    paused = false
  renderer.setAnimationLoop((ms) => {
    if (!ready || document.hidden || (paused && !dirty)) {
      last = ms
      sample = ms
      frames = 0
      return
    }
    dirty = false
    if (!paused) t += Math.min(0.08, (ms - last) * 0.001)
    last = ms

    renderer.info.reset()
    view.advance(ms)
    if (resolveFrame) {
      try {
        draw(t)
        resolveFrame()
        resolveFrame = undefined
      } catch (error) {
        renderer.setAnimationLoop(null)
        rejectFrame(error)
        return
      }
    } else draw(t)
    frames++
    if (ms - sample > 2200) {
      const fps = (frames * 1000) / (ms - sample)
      renderer.domElement.dataset.stats = JSON.stringify({
        fps: Math.round(fps),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        ratio: renderer.getPixelRatio(),
      })

      if (sample > 0) view.adapt(fps)
      sample = ms
      frames = 0
    }
  })

  return {
    firstFrame,
    invalidate() {
      dirty = true
    },
    start() {
      ready = dirty = true
    },
    pause(value: boolean) {
      paused = value
    },
  }
}
