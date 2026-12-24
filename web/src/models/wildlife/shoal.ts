import * as T from 'three'
import { Model } from '../../render/geometry'
export function shoal() {
  const m = new Model()
  for (let i = 0; i < 7; i++) {
    const x = i * 0.24,
      z = Math.sin(i * 7.85) * 0.39,
      r = 0.13 + 0.061 * Math.cos(i * 551)
    m.gem('#004879', [x, 0, z], [2 * r, 0.021, r * 0.75])
    m.tri(
      '#004879',
      [x - r * 0.56, 0, z],
      [x - r * 1.41, 0, z + r * 0.46],
      [x - r * 1.41, 0, z - r * 0.46],
    )
  }
  const mesh = m.mesh()
  return new T.Mesh(
    mesh.geometry,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    }),
  )
}
