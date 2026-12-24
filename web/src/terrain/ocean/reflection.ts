import * as T from 'three'

// Layer 1 contains above-water meshes only. Reuse the reflection between updates
// while the water continues to refract it at the display frame rate.
export function reflection(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.OrthographicCamera) {
  const target = new T.WebGLRenderTarget(384, 256)
  const mirror = new T.OrthographicCamera()
  const direction = new T.Vector3()
  let last = -1
  let dirty = true
  function draw(t: number) {
    if (!dirty && t - last < 0.12) return
    dirty = false
    last = t
    mirror.copy(camera)
    mirror.layers.set(1)
    mirror.position.y = -camera.position.y
    camera.getWorldDirection(direction)
    direction.y *= -1
    mirror.lookAt(direction.add(mirror.position))
    const aspect = camera.right / camera.top
    target.setSize(Math.round(384 * Math.min(1, aspect)), Math.round(384 * Math.min(1, 1 / aspect)))
    const alpha = renderer.getClearAlpha()
    const pending = renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate = false
    renderer.setRenderTarget(target)
    renderer.setClearAlpha(0)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    renderer.setClearAlpha(alpha)
    renderer.shadowMap.needsUpdate = pending
  }
  return {
    texture: target.texture,
    draw,
    invalidate() {
      dirty = true
    },
  }
}
