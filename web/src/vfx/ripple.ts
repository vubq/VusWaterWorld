import { Model } from '../render/geometry'
export function ripple(r: number) {
  const m = new Model()
  for (let j of [0, 1, 2, 6, 7, 8, 9, 12]) {
    const a = (j * 6.283) / 13
    m.box(
      j % 2 ? '#d3ffff' : '#87f7f7',
      [Math.sin(a) * r, 0, Math.cos(a) * r],
      [0.151 + 0.09 * Math.sin(j * 12), 0.008, 0.022],
      [0, a, 0],
    )
  }
  const mesh = m.mesh()
  mesh.castShadow = false
  return mesh
}
