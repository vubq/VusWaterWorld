import type { Model, Point } from '../../render/geometry'
import { wood, hemp, endGrain } from '../construction/timber'

// Chamfered salvaged shipboard plank with weathered wood grain, end-grain cut caps,
// and subtle underside contact darkening — shared across stations and benches.
export function board(m: Model, pos: Point, size: Point, cut: number, color = '#a87e58', rot?: Point) {
  const start = m.vertexCount
  const bevel = Math.min(0.015, Math.min(size[0], size[1], size[2]) * 0.24)
  m.chamferBox(color, pos, size, bevel, rot)
  const alongX = size[0] >= size[2]
  wood(m, start, cut, (x, y, z) =>
    alongX
      ? [
          0.5 + (x - pos[0]) / Math.max(0.05, size[0]),
          0.5 + (z - pos[2]) / Math.max(0.05, size[2]) + (y - pos[1]) * 0.38,
        ]
      : [
          0.5 + (z - pos[2]) / Math.max(0.05, size[2]),
          0.5 + (x - pos[0]) / Math.max(0.05, size[0]) + (y - pos[1]) * 0.38,
        ],
  )
  m.shade(start, (_x, y) => {
    const rel = (y - pos[1]) / Math.max(0.02, size[1])
    return rel < -0.2 ? 0.76 : rel > 0.35 ? 1.03 : 0.92
  })
  if (!rot) {
    for (const s of [-1, 1]) {
      const cap = m.vertexCount
      if (alongX) {
        m.box(
          color,
          [pos[0] + s * (size[0] * 0.5 - 0.002), pos[1], pos[2]],
          [0.006, size[1] * 0.76, size[2] * 0.82],
        )
        endGrain(m, cap, (_x, y, z) => [((z - pos[2]) / size[2]) * 2, ((y - pos[1]) / size[1]) * 2])
      } else {
        m.box(
          color,
          [pos[0], pos[1], pos[2] + s * (size[2] * 0.5 - 0.002)],
          [size[0] * 0.82, size[1] * 0.76, 0.006],
        )
        endGrain(m, cap, (x, y) => [((x - pos[0]) / size[0]) * 2, ((y - pos[1]) / size[1]) * 2])
      }
      m.shade(cap, () => 0.86)
    }
  }
}

// Three snug turns of weathered 3-ply hemp cordage with a cross-frapping cinch turn.
export function binding(
  m: Model,
  x: number,
  y: number,
  z: number,
  halfHeight: number,
  halfDepth: number,
) {
  const tones = ['#b5986e', '#cdb288', '#a3845b']
  for (let i = -1; i <= 1; i++) {
    const start = m.vertexCount
    const p = x + i * 0.032
    m.rope(
      tones[i + 1],
      [
        [p, y - halfHeight, z - halfDepth],
        [p, y + halfHeight, z - halfDepth],
        [p, y + halfHeight + 0.012, z],
        [p, y + halfHeight, z + halfDepth],
        [p, y - halfHeight, z + halfDepth],
        [p, y - halfHeight - 0.011, z],
      ],
      0.017,
      true,
      8,
    )
    hemp(m, start, (_, h, d) => [(h + d) * 3.6, 0.5 + (d - z) / Math.max(0.05, 2 * halfDepth)])
    m.shade(start, (_px, py) => (py < y - halfHeight * 0.4 ? 0.78 : 1))
  }
  const cross = m.vertexCount
  m.rod(
    '#9d7e56',
    [x - 0.046, y + halfHeight * 0.78, z - halfDepth * 0.92],
    [x + 0.046, y + halfHeight * 0.52, z - halfDepth * 0.96],
    0.014,
    8,
  )
  m.rod(
    '#b89b71',
    [x - 0.046, y + halfHeight * 0.52, z + halfDepth * 0.96],
    [x + 0.046, y + halfHeight * 0.78, z + halfDepth * 0.92],
    0.014,
    8,
  )
  hemp(m, cross, (px, py) => [(px - x + py - y) * 8, 0.5])
}
