import type { Point } from '../../../render/geometry'
import type { SalvageMesh } from './shapes'

// Lush floating kelp frond cluster echoing Vườn Rong: gnarled woody holdfast stipe,
// six undulating midrib-folded botanical kelp blades with sunlit olive tips, and five golden bladders.
export function kelp(m: SalvageMesh) {
  // Gnarled curving holdfast stipe dipping slightly beneath the surface.
  m.tube(
    '#6c5328',
    'botanical',
    [
      [-0.012, -0.048, -0.37],
      [0.014, 0.008, -0.28],
      [0, 0.048, -0.175],
    ],
    (t) => 0.029 - 0.007 * t,
    8,
    6,
    false,
    1.5,
  )

  // Six gracefully arched, wavy kelp blades with V-folded central midrib and natural colour transition.
  const fronds: readonly [spread: number, len: number, width: number, phase: number, lift: number, hue: number][] = [
    [-0.245, 0.61, 0.072, 0.2, 0.032, 0],
    [-0.135, 0.69, 0.082, 1.3, 0.052, 1],
    [-0.015, 0.74, 0.086, 2.4, 0.066, 2],
    [0.105, 0.7, 0.08, 3.6, 0.054, 1],
    [0.22, 0.62, 0.07, 4.7, 0.036, 0],
    [0.035, 0.56, 0.064, 5.5, 0.082, 2],
  ]
  const baseCols = ['#295a42', '#376d44', '#427c42']
  const midCols = ['#468247', '#679c40', '#7ca940']
  const tipCols = ['#84a846', '#a4be48', '#b7c94e']

  for (const [spread, len, maxW, phase, lift, hue] of fronds) {
    const segs = 7
    for (let i = 0; i <= segs; i++) {
      const t = i / segs
      const w = maxW * Math.sin(Math.pow(t, 0.62) * Math.PI)
      const ruffle = 0.03 * Math.sin(t * 9.2 + phase) * t
      const cx = spread * Math.pow(t, 0.88) + ruffle
      const cy = 0.045 + lift * Math.sin(t * Math.PI * 0.85) + 0.022 * Math.sin(t * 7.2 + phase) - 0.045 * t * t
      const cz = -0.22 + t * len
      const col = t < 0.3 ? baseCols[hue] : t < 0.7 ? midCols[hue] : tipCols[hue]
      const lit = 0.78 + 0.28 * t
      const edgeRipple = 0.013 * Math.sin(t * 14 + phase)
      m.vertex([cx - w, cy + 0.011 + edgeRipple, cz], col, 'botanical', 0.08, t, lit * 0.94)
      m.vertex([cx, cy - 0.005, cz], col, 'botanical', 0.5, t, lit * 1.05)
      m.vertex([cx + w, cy + 0.011 - edgeRipple, cz], col, 'botanical', 0.92, t, lit * 0.94)
      if (i) m.row(3, false)
    }
  }

  // Five smooth organic pear-shaped pneumatocysts (gas bladders) anchored by slender stems.
  const bladders: readonly [Point, number][] = [
    [[-0.092, 0.086, -0.205], 0.045],
    [[-0.032, 0.108, -0.145], 0.05],
    [[0.04, 0.104, -0.175], 0.048],
    [[0.098, 0.082, -0.125], 0.043],
    [[0.004, 0.096, -0.238], 0.041],
  ]
  for (const [pos, r] of bladders) {
    m.rod('#6d5c2a', 'botanical', [0, 0.042, -0.195], [pos[0], pos[1] - r * 0.6, pos[2]], 0.009, 6, 0.007)
    m.ellipsoid(
      (phi) => (phi > 0.1 ? '#f2c14e' : '#c98a2f'),
      'botanical',
      pos,
      [r * 0.92, r * 0.95, r * 1.18],
      8,
      4,
      (phi, a) => 1 + 0.06 * Math.sin(3 * a + phi),
    )
  }

  m.waterline(0.24, 0.008)
}
