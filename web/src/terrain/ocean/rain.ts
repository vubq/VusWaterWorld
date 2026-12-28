import * as T from 'three'
import vertexShader from './rain.vert.glsl?raw'
import fragmentShader from './rain.frag.glsl?raw'
import type { ocean } from './surface'

// One instanced quad changes from a streak to a ring as it hits the waves.
export function rain(scene: T.Scene, sea: ReturnType<typeof ocean>) {
  const geometry = new T.InstancedBufferGeometry()
  const quad = new T.PlaneGeometry()
  geometry.setAttribute('position', quad.attributes.position)
  geometry.setIndex(quad.index)
  const count = 1250
  const seeds = Float32Array.from({ length: 4 * count }, (_, i) =>
    T.MathUtils.seededRandom(73 + i * 1771),
  )
  geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4))
  const { waterCenter, waveX, waveZ, amplitude, offset, phases, wind, gain, time, day } = sea.uniforms
  const intensity = { value: 0 },
    pixel = { value: 0 }
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      waterCenter,
      waveX,
      waveZ,
      amplitude,
      offset,
      phases,
      wind,
      gain,
      time,
      day,
      intensity,
      pixel,
    },
  })
  const drops = new T.Mesh(geometry, material)
  drops.frustumCulled = false
  drops.renderOrder = 2
  scene.add(drops)
  return (amount: number, worldWidth: number, width: number) => {
    drops.visible = amount > 0.005
    pixel.value = worldWidth / width
    intensity.value = amount * (1 - 0.57 * T.MathUtils.smoothstep(pixel.value, 0.012, 0.046))
    geometry.instanceCount = Math.floor(count * Math.min(1, 0.3 + worldWidth / 24))
  }
}
