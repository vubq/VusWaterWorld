import type { SalvageMesh } from './shapes'
import type { Point } from '../../../render/geometry'

// 17 · Bó cành củi (RADIUS = 41 cm): gnarled sun-bleached mangrove/driftwood branch bundle
// with organically crooked tapering limbs, forked side twigs, split end-grain stubs,
// and a damp sea-twine lashing cinching the bundle waist.
export function twig(m: SalvageMesh) {
  const branches: readonly {
    pts: Point[]
    r0: number
    r1: number
    col: string
    fork?: [Point, Point, number]
  }[] = [
    {
      pts: [
        [-0.43, -0.026, -0.135],
        [-0.15, 0.008, -0.072],
        [0.14, 0.014, -0.064],
        [0.41, 0.042, -0.148],
      ],
      r0: 0.046,
      r1: 0.028,
      col: '#74523b',
      fork: [[0.12, 0.014, -0.066], [0.29, 0.086, -0.215], 0.024],
    },
    {
      pts: [
        [-0.445, 0.018, 0.018],
        [-0.12, 0.048, -0.01],
        [0.18, 0.055, 0.016],
        [0.435, 0.028, 0.055],
      ],
      r0: 0.052,
      r1: 0.032,
      col: '#967050',
      fork: [[-0.14, 0.046, -0.008], [-0.31, 0.112, 0.088], 0.026],
    },
    {
      pts: [
        [-0.385, -0.022, 0.142],
        [-0.09, 0.004, 0.078],
        [0.17, 0.016, 0.084],
        [0.395, 0.048, 0.172],
      ],
      r0: 0.045,
      r1: 0.026,
      col: '#845f44',
      fork: [[0.15, 0.016, 0.084], [0.305, 0.078, 0.225], 0.022],
    },
    {
      pts: [
        [-0.34, 0.062, -0.058],
        [-0.04, 0.086, -0.022],
        [0.22, 0.078, -0.036],
        [0.36, 0.104, -0.082],
      ],
      r0: 0.036,
      r1: 0.021,
      col: '#ad8662',
    },
  ]

  for (const b of branches) {
    const st = m.tube(
      b.col,
      'wood',
      b.pts,
      (t) => b.r0 + (b.r1 - b.r0) * t + 0.004 * Math.sin(t * 9),
      18,
      8,
      false,
      2.6,
    )
    m.shade(st, (_x, y) => 0.76 + 0.26 * Math.min(1, (y + 0.06) / 0.16))
    const p0 = b.pts[0],
      pN = b.pts[b.pts.length - 1]
    m.cyl('#c49f74', 'endGrain', p0, b.r0 * 0.88, 0.01, 8, b.r0 * 0.88, [0, 0, Math.PI / 2])
    m.cyl('#c49f74', 'endGrain', pN, b.r1 * 0.88, 0.01, 8, b.r1 * 0.88, [0, 0, Math.PI / 2])
    if (b.fork) {
      m.rod(b.col, 'wood', b.fork[0], b.fork[1], b.fork[2], 7, b.fork[2] * 0.45)
    }
  }

  // Two turns of weathered hemp cordage binding the middle of the branch faggot.
  for (const x of [-0.03, 0.015]) {
    m.tube(
      '#bfa278',
      'hemp',
      [
        [x, -0.055, -0.108],
        [x, 0.045, -0.118],
        [x, 0.118, -0.02],
        [x, 0.095, 0.088],
        [x, -0.01, 0.122],
        [x, -0.06, 0.01],
      ],
      0.017,
      20,
      6,
      true,
      3.5,
    )
  }

  m.waterline(0.24, 0.006)
  m.fitRadius(41)
}
