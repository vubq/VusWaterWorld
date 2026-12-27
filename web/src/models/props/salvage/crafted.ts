import type { SalvageMesh } from './shapes'
import type { Point } from '../../../render/geometry'

export function sheet(m: SalvageMesh) {
  for (let i = -1; i <= 1; i++)
    m.roundedBox(
      i === 0 ? '#7997a3' : '#b5d3d6',
      'metal',
      [0, i * 0.045, 0],
      [0.577, 0.027, 0.35],
      0.012,
      2,
      [0, i * 0.045, 0],
    )
  for (const s of [-1, 1])
    m.rod('#d6e5de', 'metal', [-0.27, 0.06, s * 0.156], [0.27, 0.06, s * 0.156], 0.015, 8)
}
export function coil(m: SalvageMesh) {
  const pts: Point[] = []
  for (let j = 0; j <= 42; j++) {
    const t = (j * Math.PI) / 7
    pts.push([0.196 * Math.cos(t), -0.126 + j * 0.006, 0.196 * Math.sin(t)])
  }
  m.tube('#afc5c7', 'metal', pts, 0.034, 80, 10)
  m.rod('#d99139', 'metal', pts[42], [0.196, 0.126, 0.126], 0.043)
}
export function fuel(m: SalvageMesh) {
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 2; j++) {
      const y = -0.05 + 0.1 * j
      m.rod(
        j ? '#eeaf68' : '#aa5929',
        'wood',
        [-0.33 + 0.027 * i, y, 0.11 * i],
        [0.29 + 0.018 * j, y, 0.115 * i],
        0.064,
        6,
        0.05,
      )
    }
  for (const x of [-0.157, 0.157])
    m.tube(
      '#f3d3a5',
      'hemp',
      Array.from(
        { length: 12 },
        (_, i) => [x, 0.129 * Math.cos((i * Math.PI) / 6), 0.205 * Math.sin((i * Math.PI) / 6)] as Point,
      ),
      0.018,
      28,
      6,
      true,
    )
}
