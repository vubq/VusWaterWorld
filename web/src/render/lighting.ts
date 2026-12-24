import * as T from 'three'
export function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight(0xfff2d4, 2.38)
  sun.position.set(-4, 8, 3)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -6, right: 6, bottom: -6, top: 6, near: 0.1, far: 24 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.00054
  sun.shadow.radius = 2
  const sky = new T.HemisphereLight(0xfff9eb, 0xffced1, 1.87)

  scene.add(sun, sky)
  return (minute: number) => {
    const day =
      T.MathUtils.smoothstep(minute, 305, 450) * (1 - T.MathUtils.smoothstep(minute, 1040, 1170))
    sky.color.set(0xa1beff).lerp(new T.Color(0xfff9eb), day)
    sky.intensity = 0.93 + 0.94 * day
    sun.intensity = 0.31 + 2.07 * day
    return day
  }
}
