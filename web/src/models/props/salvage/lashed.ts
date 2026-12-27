import type { SalvageMesh } from './shapes'
import { plank } from './plank'
export function lashed(m: SalvageMesh) {
  plank(m)
  for (const side of [-1, 1])
    for (let i = -1; i <= 1; i++) {
      const z = 0.21 * side + 0.043 * i
      m.tube(
        i ? '#efab47' : '#ffda88',
        'hemp',
        [
          [-0.156, -0.054, z],
          [-0.156, 0.093, z],
          [0, 0.104, z],
          [0.156, 0.093, z],
          [0.156, -0.054, z],
          [0, -0.068, z],
        ],
        0.024,
        26,
        7,
        true,
      )
    }
  m.tube(
    '#ffc258',
    'hemp',
    [
      [0.04, 0.12, -0.21],
      [0.106, 0.162, 0.02],
      [0.038, 0.12, 0.21],
      [-0.095, 0.12, 0.299],
      [-0.188, 0.02, 0.377],
    ],
    0.026,
    24,
    7,
  )
}
