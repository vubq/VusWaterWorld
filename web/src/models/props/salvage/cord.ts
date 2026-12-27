import type { Point } from '../../../render/geometry'
import type { SalvageMesh } from './shapes'
import { tar } from './shapes'

// 1 · Dây dù (RADIUS = 34 cm): three organic stacked coils of sun-bleached 3-ply manila/hemp
// cordage cinched by weathered slate-teal canvas seizing cuffs and a whipped trailing end.
export function cord(m: SalvageMesh) {
  const palette = ['#9b764b', '#b89464', '#cbb083']
  for (let layer = 0; layer < 3; layer++) {
    const pts: Point[] = []
    const yBase = -0.018 + layer * 0.058
    const rx = 0.192 + (layer === 1 ? 0.009 : layer === 2 ? -0.005 : 0)
    const rz = 0.242 + (layer === 1 ? -0.006 : 0.004)
    const steps = 18
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const wobble = 0.006 * Math.sin(3 * a + layer * 1.7)
      pts.push([
        Math.cos(a) * (rx + wobble),
        yBase + 0.005 * Math.sin(2 * a + layer),
        Math.sin(a) * (rz + wobble),
      ])
    }
    const start = m.tube(palette[layer], 'hemp', pts, 0.037, 28, 8, true, 8)
    m.shade(start, (x, y, z) => {
      const r = Math.hypot(x / rx, z / rz)
      return (0.76 + 0.26 * Math.min(1, r)) * (0.86 + 0.16 * Math.max(0, y / 0.14))
    })
  }

  for (const sign of [-1, 1]) {
    const cx = sign * 0.194
    m.roundedBox(tar, 'canvas', [cx, 0.044, 0], [0.096, 0.204, 0.11], 0.022, 1, [0, 0, sign * 0.04])
    for (const z of [-0.032, 0.032]) {
      m.box('#447878', 'canvas', [cx, 0.045, z], [0.102, 0.21, 0.022], [0, 0, sign * 0.04])
    }
  }

  m.tube(
    '#c2a375',
    'hemp',
    [
      [0.02, 0.102, 0.242],
      [0.19, 0.09, 0.236],
      [0.275, 0.066, 0.135],
      [0.372, 0.032, 0.068],
    ],
    0.028,
    14,
    7,
    false,
    3,
  )
  m.rod(tar, 'canvas', [0.33, 0.045, 0.092], [0.398, 0.025, 0.056], 0.033, 8, 0.029)

  m.waterline(0.24, 0.008)
  m.fitRadius(34)
}
