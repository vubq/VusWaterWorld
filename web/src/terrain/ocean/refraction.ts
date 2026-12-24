import * as T from 'three'

// Isolate submerged geometry so distortion cannot pull above-water meshes
// into the sea. Orthographic depth is linear between camera.near and far.
export function refraction(renderer: T.WebGLRenderer, camera: T.OrthographicCamera) {
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xcffaff, 1.6)
  sun.position.set(-4, 8, 3)
  scene.add(sun, new T.HemisphereLight(0xcffaff, 0x2a8893, 1.5))
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) })
  function draw() {
    const aspect = camera.right / camera.top
    const size = 768
    target.setSize(Math.round(size * Math.min(1, aspect)), Math.round(size * Math.min(1, 1 / aspect)))
    const alpha = renderer.getClearAlpha()
    const pending = renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate = false
    renderer.setRenderTarget(target)
    renderer.setClearAlpha(0)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.setClearAlpha(alpha)
    renderer.shadowMap.needsUpdate = pending
  }
  return { scene, texture: target.texture, depth: target.depthTexture, draw }
}
