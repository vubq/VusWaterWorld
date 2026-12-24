import vertexShader from './water.vert.glsl?raw'
import fragmentShader from './water.frag.glsl?raw'
import * as T from 'three'
export function ocean() {
  const uniforms = { time: { value: 0 }, day: { value: 1 }, zone: { value: 0 } }
  const surface = new T.PlaneGeometry(64, 64, 128, 128).rotateX(-Math.PI / 2)
  const pos = surface.getAttribute('position')
  for (let i = 0; i < pos.count; i++)
    pos.setXYZ(i, pos.getX(i) + 0.182 * Math.sin(i * 579), 0, pos.getZ(i) + 0.171 * Math.cos(i * 37))
  return new T.Mesh(
    surface,
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
    }),
  )
}
