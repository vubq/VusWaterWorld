import type { SalvageMesh } from './shapes'
export function reedbundle(m: SalvageMesh) {
  for (const i of [-1, 0, 1]) {
    const x = i * 0.128,
      y = i === 0 ? 0.074 : -0.011,
      h = 0.423 + i * 0.031
    m.rod(i === 1 ? '#80a355' : '#b1bd5a', 'wood', [x, y, -h], [x, y, h], 0.077, 11, 0.071)
    for (const z of [-0.31, 0.04, 0.29]) {
      const t = z + i * 0.033
      m.rod('#e2d273', 'wood', [x, y, t], [x, y, t + 0.023], 0.082, 10)
    }
    for (const s of [-1, 1]) {
      m.rod('#f8df86', 'endGrain', [x, y, h * s], [x, y, (h + 0.014) * s], 0.073, 11)
      m.rod('#6b4c2b', 'wood', [x, y, (h + 0.014) * s], [x, y, (h + 0.017) * s], 0.046, 11)
    }
  }
  for (const s of [-1, 1])
    for (const j of [-1, 0, 1]) {
      const z = s * 0.17 + 0.033 * j
      m.tube(
        j ? '#af632f' : '#ffe28e',
        'hemp',
        [
          [-0.203, 0, z],
          [0, 0.155, z],
          [0.203, 0, z],
          [0.135, -0.083, z],
          [-0.135, -0.083, z],
        ],
        0.02,
        16,
        6,
        true,
      )
    }
  m.waterline()
}
