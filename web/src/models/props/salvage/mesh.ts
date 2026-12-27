import type { Point } from '../../../render/geometry'
import type { SalvageMesh } from './shapes'
import { foam } from './foam'

function webbing(m: SalvageMesh, raised: boolean) {
  const at = (i: number, j: number): Point => {
    const x = (i - 3) * 0.095,
      z = (j - 3) * 0.103
    const y = raised ? 0.228 - 1.9 * x * x - 1.14 * z * z : 0.02 + 0.044 * Math.sin(i * 0.88 + j * 0.68)
    return [x + 0.022 * Math.sin(j), y, z]
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      if ((i === 0 && j > 3) || (i === 1 && j === 5)) continue
      const d = (i + j) % 2
      m.rod(d ? '#58c7b6' : '#247c7c', 'hemp', at(i, j + d), at(i + 1, j + 1 - d), 0.016, 5)
    }
  m.tube(
    '#f7c374',
    'hemp',
    Array.from({ length: 7 }, (_, i) => at(i, 0)),
    0.023,
    12,
    6,
  )
  for (const i of [0, 2, 4, 6]) {
    m.ellipsoid(i === 2 ? '#f68137' : '#ffe2a0', 'wood', at(i, 0), [0.051, 0.056, 0.052], 7, 4)
  }
}
export function mesh(m: SalvageMesh) {
  webbing(m, false)
  m.tube(
    '#287970',
    'hemp',
    [
      [0.28, 0.05, -0.31],
      [0.314, 0, 0.1],
      [0.29, 0.03, 0.32],
      [0.1, 0.026, 0.27],
      [-0.05, -0.01, 0.38],
    ],
    0.026,
    18,
    6,
  )
  m.waterline()
}
export function snag(m: SalvageMesh) {
  foam(m)
  webbing(m, true)
}
