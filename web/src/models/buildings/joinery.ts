import type { Model, Point } from '../../render/geometry'
import { wood, hemp } from '../construction/timber'

export function board(m: Model, pos: Point, size: Point, cut: number, color = '#c27b46') {
  const start = m.vertexCount
  m.box(color, pos, size)
  wood(m, start, cut, (x, y, z) => [
    0.5 + (x - pos[0]) / size[0],
    0.5 + (z - pos[2]) / size[2] + (y - pos[1]) * 0.42,
  ])
}

export function binding(
  m: Model,
  x: number,
  y: number,
  z: number,
  halfHeight: number,
  halfDepth: number,
) {
  for (let i = -1; i <= 1; i++) {
    const start = m.vertexCount
    const p = x + i * 0.037
    m.rope(
      i ? '#edc389' : '#fff0b6',
      [
        [p, y - halfHeight, z - halfDepth],
        [p, y + halfHeight, z - halfDepth],
        [p, y + halfHeight + 0.014, z],
        [p, y + halfHeight, z + halfDepth],
        [p, y - halfHeight, z + halfDepth],
        [p, y - halfHeight - 0.012, z],
      ],
      0.019,
      true,
    )
    hemp(m, start, (_, h, d) => [(h + d) * 4, 0.5 + (d - z) / (2 * halfDepth)])
  }
}
