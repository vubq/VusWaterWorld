import type { Model, Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { hemp, wood } from '../construction/timber'

const sides = [-1, 1]
const teak = '#845032',
  flax = '#dbb577',
  hem = '#99482e'
const ridge = 1.42,
  end = 0.78

function spar(m: Model, a: Point, b: Point, radius: number) {
  const start = m.vertexCount
  m.rod(teak, a, b, radius, 9)
  wood(m, start, 3, (x, y, z) => [
    Math.hypot(x - a[0], y - a[1], z - a[2]) / 1.95,
    0.5 + (x - a[0]) * 0.44,
  ])
}
function tie(m: Model, a: Point, b: Point, radius = 0.015) {
  const start = m.vertexCount
  m.rod(flax, a, b, radius, 7)
  hemp(m, start, (x, y, z) => [Math.hypot(x - a[0], y - a[1], z - a[2]) * 1.43, 0.5 + (x - a[0]) * 0.4])
}
function cot(side: number) {
  return (m: Model, x: number, z: number) => {
    for (let i = 0; i < 3; i++) {
      const cx = x + side * (0.18 + i * 0.183)
      const start = m.vertexCount
      m.chamferBox(i === 1 ? '#ae8053' : '#956643', [cx, 0.124, z], [0.175, 0.065, 1.48], 0.009)
      wood(m, start, side + i + 3, (a, _, b) => [0.5 + (b - z) / 1.48, 0.5 + (a - cx) / 0.175])
    }
  }
}
// A cut sail hangs between two lashed A-frames. Slight belly and different
// seam colours keep the folds visible even at the default isometric zoom.
function canvas(side: number) {
  return (m: Model, x: number, z: number) => {
    const surface = (u: number, v: number): Point => {
      const sag = 1 - v * v
      const bow = Math.sin(u * Math.PI)
      return [
        x + side * (0.858 * u - 0.047 * bow * sag),
        ridge - 1.235 * u - 0.049 * sag - 0.061 * bow + 0.012 * Math.sin(v * 9) * bow,
        z + v * 0.813,
      ]
    }
    const rows = [0, 0.055, 0.23, 0.46, 0.68, 0.83, 0.94, 1]
    const cols = [-1, -0.94, -0.7, -0.38, -0.34, 0, 0.31, 0.35, 0.68, 0.94, 1]
    for (let i = 1; i < rows.length; i++)
      for (let j = 1; j < cols.length; j++) {
        const a = surface(rows[i - 1], cols[j - 1]),
          b = surface(rows[i], cols[j - 1])
        const c = surface(rows[i], cols[j]),
          d = surface(rows[i - 1], cols[j])
        const color =
          i === 1 || i === 7 || j === 1 || j === 10
            ? hem
            : i === 6
              ? '#c57245'
              : j === 4 || j === 7
                ? '#c79760'
                : j < 4
                  ? '#e6c598'
                  : j < 7
                    ? '#f2d7ab'
                    : '#dfbd8d'
        m.tri(color, a, b, c)
        m.tri(color, a, c, d)
      }
    for (const dir of sides) {
      const tip: Point = [x, ridge, z + dir * 0.81]
      const foot: Point = [x + side * 0.85, 0.175, z + dir * 0.81]
      const waist: Point = [x + side * 0.33, 0.655, z + dir * 0.84]
      m.tri('#b45c37', tip, foot, waist)
      m.tri('#d99b63', waist, foot, [x + side * 0.45, 0.175, z + dir * 0.81])
      m.rod('#f3d4a1', tip, waist, 0.029, 7, 0.065)
      m.rod('#e4b682', waist, [x + side * 0.45, 0.175, z + dir * 0.81], 0.065, 7, 0.04)
      tie(
        m,
        [waist[0], waist[1] - 0.01, waist[2] - 0.075],
        [waist[0], waist[1] + 0.014, waist[2] + 0.06],
        0.022,
      )
    }
    // Rolled bedding made from the same sail as the roof.
    m.chamferBox(
      side > 0 ? '#537c76' : '#a15335',
      [x + side * 0.35, 0.195, z],
      [0.478, 0.075, 1.28],
      0.03,
    )
    m.rod('#e8cfa2', [x + side * 0.14, 0.265, z - 0.51], [x + side * 0.56, 0.265, z - 0.51], 0.078, 9)
  }
}

export const tent: Assembly = {
  height: 1.56,
  parts: [
    part('sleepers', 8, [0, 1], (m, x, z) => {
      for (const d of sides)
        spar(m, [x - 0.78, 0.055, z + d * 0.56], [x + 0.78, 0.055, z + d * 0.56], 0.052)
    }),
    part('portCot', 20, [0, 2], cot(-1)),
    part('starboardCot', 33, [0, 3], cot(1)),
    part('frames', 46, [0, 4], (m, x, z) => {
      for (const d of sides)
        for (const s of sides)
          spar(
            m,
            [x + s * 0.804, 0.05, z + d * end],
            [x - s * 0.113, 1.525, z + d * end + s * 0.036],
            0.041,
          )
      spar(m, [x, 1.366, z - 0.956], [x, 1.366, z + 0.956], 0.051)
    }),
    part('ridgeKnots', 58, [1, 1], (m, x, z) => {
      for (const d of sides)
        for (let i = 0; i < 3; i++) {
          const a = z + d * (0.85 + i * 0.03)
          m.cyl(flax, [x, 1.366, a], 0.065, 0.029, 10, 0.065, [Math.PI / 2, 0, 0])
        }
    }),
    part('guyLines', 70, [1, 2], (m, x, z) => {
      for (const d of sides)
        for (const s of sides) {
          const peg: Point = [x + s * 0.94, 0.091, z + d * 0.66]
          m.cyl(teak, peg, 0.035, 0.18, 8)
          tie(m, [x + s * 0.541, 0.515, z + d * 0.8], peg)
          m.cyl(flax, peg, 0.047, 0.05, 9)
        }
    }),
    part('portSail', 83, [10, 1], canvas(-1)),
    part('starboardSail', 94, [10, 2], canvas(1)),
    part('ridgeCover', 100, [10, 2], (m, x, z) => {
      for (let i = -3; i < 3; i++) {
        const point = (t: number): Point => [x, 1.386 + 0.047 * (t / 3) ** 2, z + t * 0.28]
        m.rod('#b25e3b', point(i), point(i + 1), 0.04, 8)
      }
    }),
  ],
}
