import * as T from 'three'
export function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight(0xffefd7, 2.5)
  sun.position.set(-4, 8, 3)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -6, right: 6, bottom: -6, top: 6, near: 0.1, far: 24 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.00054
  sun.shadow.radius = 2.7
  const sky = new T.HemisphereLight(0xe4efff, 0xb3c5c2, 1.69)

  sun.layers.enable(1)
  sky.layers.enable(1)
  scene.add(sun, sky)
  const noon = new T.Color(0xe4efff)
  function daylight(minute: number, cloud: number) {
    const day =
      T.MathUtils.smoothstep(minute, 305, 450) * (1 - T.MathUtils.smoothstep(minute, 1040, 1170))
    sky.color.set(0xa1beff).lerp(noon, day * (1 - 0.26 * cloud))
    sky.intensity = 0.96 + 0.73 * day
    sun.intensity = 0.31 + 2.19 * day * (1 - 0.56 * cloud)
    return day
  }
  // The deck is the only shadow-casting assembly. Reuse the cached projection
  // in its local space so the shadows do not slide as the raft rocks.
  const baked = new T.Matrix4(),
    inverse = new T.Matrix4()
  function trackDeck(deck: T.Group, refresh: boolean) {
    if (refresh) baked.multiplyMatrices(sun.shadow.matrix, deck.matrixWorld)
    else sun.shadow.matrix.multiplyMatrices(baked, inverse.copy(deck.matrixWorld).invert())
  }
  function fit(radius: number) {
    const cam = sun.shadow.camera
    sun.position.set(-4, 8, 3).multiplyScalar(radius / 6)
    Object.assign(cam, { left: -radius, right: radius, bottom: -radius, top: radius, far: 4 * radius })
    cam.updateProjectionMatrix()
  }
  return { daylight, trackDeck, fit }
}
