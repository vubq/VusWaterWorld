import * as T from 'three'
import type { Model, Point } from '../../../render/geometry'

export const side: Point = [Math.PI / 2, 0, 0]
export const pale = '#fff2ca',
  steel = '#65737e',
  tar = '#283744',
  rust = '#b55433'

// Faceted packaging and hulls. A narrow bevel catches light even at sea level.
export function shell(m: Model, color: string, [x, y, z]: Point, [w, h, d]: Point, r: number) {
  const a = w / 2,
    b = d / 2
  const corners = [
    [-a + r, -b],
    [a - r, -b],
    [a, -b + r],
    [a, b - r],
    [a - r, b],
    [-a + r, b],
    [-a, b - r],
    [-a, -b + r],
  ]
  const bevel = Math.min(h * 0.22, r * 0.52)
  const ring = (dy: number, inset: number): Point[] =>
    corners.map(([u, v]) => [x + u * (1 - inset / a), y + dy, z + v * (1 - inset / b)])
  const rings = [
    ring(-h / 2, bevel),
    ring(-h / 2 + bevel, 0),
    ring(h / 2 - bevel, 0),
    ring(h / 2, bevel),
  ]
  for (let j = 0; j < 8; j++) {
    const k = (j + 1) % 8
    for (let i = 0; i < 3; i++) {
      const lo = rings[i],
        hi = rings[i + 1]
      m.tri(color, lo[j], hi[j], lo[k])
      m.tri(color, lo[k], hi[j], hi[k])
    }
    m.tri(color, [x, y + h / 2, z], rings[3][k], rings[3][j])
    m.tri(color, [x, y - h / 2, z], rings[0][j], rings[0][k])
  }
}

export function hoop(
  m: Model,
  c: string,
  p: Point,
  r: number,
  thickness: number,
  scale: Point = [1, 1, 1],
) {
  m.add(new T.TorusGeometry(r, thickness, 5, 16), c, p, scale, side)
}
