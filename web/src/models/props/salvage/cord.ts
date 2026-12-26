import type { Point } from '../../../render/geometry'
import type { SalvageMesh } from './shapes'
import { tar } from './shapes'

// Coiled braided maritime parachute/hemp cord: three organic stacked braided loops,
// snug teal-banded canvas binding cuffs, and a whipped trailing end.
export function cord(m: SalvageMesh) {
  const palette = ['#b6782a', '#dca040', '#ecc060']
  for (let layer = 0; layer < 3; layer++) {
    const pts: Point[] = []
    const yBase = -0.018 + layer * 0.06
    const rx = 0.192 + (layer === 1 ? 0.009 : layer === 2 ? -0.005 : 0)
    const rz = 0.242 + (layer === 1 ? -0.006 : 0.004)
    const steps = 16
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const wobble = 0.006 * Math.sin(3 * a + layer * 1.7)
      pts.push([
        Math.cos(a) * (rx + wobble),
        yBase + 0.005 * Math.sin(2 * a + layer),
        Math.sin(a) * (rz + wobble),
      ])
    }
    const start = m.tube(palette[layer], 'hemp', pts, 0.038, 24, 7, true, 7)
    // Soft shadow inside the inner coil opening.
    m.shade(start, (x, y, z) => {
      const r = Math.hypot(x / rx, z / rz)
      return (0.78 + 0.24 * Math.min(1, r)) * (0.88 + 0.14 * Math.max(0, y / 0.14))
    })
  }

  // Contoured woven binding cuffs cinching left and right sides of the coil.
  for (const sign of [-1, 1]) {
    const cx = sign * 0.194
    m.roundedBox(tar, 'canvas', [cx, 0.044, 0], [0.098, 0.208, 0.112], 0.022, 1, [0, 0, sign * 0.04])
    for (const z of [-0.032, 0.032]) {
      m.box('#469f9d', 'canvas', [cx, 0.045, z], [0.104, 0.214, 0.024], [0, 0, sign * 0.04])
    }
  }

  // Organic trailing loose end with dark whipped tip.
  m.tube(
    '#e1a946',
    'hemp',
    [
      [0.02, 0.105, 0.242],
      [0.19, 0.092, 0.236],
      [0.275, 0.068, 0.135],
      [0.372, 0.032, 0.068],
    ],
    0.029,
    12,
    6,
    false,
    2.5,
  )
  m.rod(tar, 'canvas', [0.33, 0.045, 0.092], [0.398, 0.025, 0.056], 0.034, 8, 0.03)

  m.waterline(0.24, 0.008)
}
