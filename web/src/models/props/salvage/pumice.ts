import { ShapeUtils, Vector2 } from 'three'
import type { Model, Point } from '../../../render/geometry'

// Carve shallow pits into the sunlit face. The sides taper unevenly below water.
export function pumice(m: Model) {
  const rim = [
    [-0.21, -0.06],
    [-0.13, -0.17],
    [0.08, -0.16],
    [0.19, -0.09],
    [0.2, 0.05],
    [0.1, 0.17],
    [-0.09, 0.175],
    [-0.18, 0.11],
  ].map(([x, z]) => new Vector2(x, z))
  const pits = [
    [-0.062, 0.048, 0.053],
    [0.065, -0.052, 0.039],
    [-0.117, -0.08, 0.047],
    [-0.146, 0.076, 0.018],
    [0.128, 0.048, 0.029],
    [0.039, 0.106, 0.04],
    [-0.024, -0.087, 0.019],
    [0.013, 0.011, 0.015],
  ].map(([x, z, r]) =>
    Array.from({ length: 7 }, (_, i) => {
      const angle = (i * Math.PI * 2) / 7
      return new Vector2(x + Math.cos(angle) * r, z + Math.sin(angle) * r)
    }),
  )
  const top = ({ x, y }: Vector2): Point => [x, 0.167 + x * 0.13 - y * 0.08, y]
  const faces = ShapeUtils.triangulateShape(rim, pits)
  const vertices = [...rim, ...pits.flat()].map(top)
  for (const [a, b, c] of faces) m.tri('#e9d8bb', vertices[a], vertices[c], vertices[b])
  for (const pit of pits) {
    const centre = pit.reduce((v, p) => v.add(p), new Vector2()).divideScalar(pit.length)
    const [x, y, z] = top(centre)
    pit.forEach((p, i) => {
      const q = pit[(i + 1) % pit.length]
      m.tri(i < 3 ? '#715750' : '#967568', top(p), top(q), [x, y - 0.056, z])
    })
  }
  const belt: Point[] = rim.map(({ x, y }, i) => [x * 1.42, i % 2 ? 0.05 : -0.01, y * 1.5])
  rim.forEach((p, i) => {
    const j = (i + 1) % rim.length
    m.tri('#d6bea3', top(p), top(rim[j]), belt[i])
    m.tri('#c3a991', belt[i], top(rim[j]), belt[j])
    m.tri('#a68f80', belt[i], belt[j], [0, -0.21, 0])
  })
}
