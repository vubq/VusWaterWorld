import type { SalvageMesh } from './shapes'
import { rust, steel, tar } from './shapes'
import type { Point } from '../../../render/geometry'

// 12 · Tấm nhôm (RADIUS = 27 cm): three staggered hand-beaten salvaged aluminum plates
// with folded crimp hems, punched rivet dimples, salt-pitted brushed alloy & hemp binding strap.
export function sheet(m: SalvageMesh) {
  const plates: readonly [y: number, yaw: number, tone: string, dx: number, dz: number][] = [
    [-0.032, -0.055, '#7e939b', -0.014, 0.008],
    [0.012, 0.035, '#9cb0b6', 0.012, -0.01],
    [0.054, -0.02, '#b9cacd', -0.004, 0.004],
  ]
  for (const [y, yaw, tone, dx, dz] of plates) {
    const p = m.roundedBox(
      tone,
      'metal',
      [dx, y, dz],
      [0.52, 0.028, 0.345],
      0.01,
      2,
      [0, yaw, 0],
      (x, _y, z) => [0.5 + x * 1.7, 0.5 + z * 2.4],
    )
    m.shade(p, (_x, py) => (py < y ? 0.8 : 1.02))
  }
  // Folded crimp stiffening ribs & oxidized corner rivets on the top plate.
  for (const z of [-0.125, 0.125]) {
    m.roundedBox('#899da4', 'metal', [0, 0.071, z], [0.46, 0.012, 0.026], 0.005, 1, [0, -0.02, 0])
  }
  for (const sx of [-0.215, 0, 0.215]) {
    for (const sz of [-0.135, 0.135]) {
      m.cyl(steel, 'metal', [sx, 0.072, sz], 0.011, 0.008, 8)
    }
  }
  m.box(rust, 'metal', [0.16, 0.069, -0.08], [0.065, 0.007, 0.052], [0, 0.12, 0])

  // Snug braided hemp binding cord cinching the stack across the middle.
  m.tube(
    '#bfa276',
    'hemp',
    [
      [0, -0.055, -0.184],
      [0, 0.076, -0.182],
      [0, 0.084, 0],
      [0, 0.076, 0.182],
      [0, -0.055, 0.184],
      [0, -0.062, 0],
    ],
    0.017,
    24,
    7,
    true,
    4,
  )
  m.waterline(0.2, 0.005)
  m.fitRadius(27)
}

// 13 · Ống nhôm (RADIUS = 22 cm): hand-bent 3.5-turn brushed aluminum condenser tubing coil
// lashed with two hemp ties and fitted with tarnished brass flare couplings at both ends.
export function coil(m: SalvageMesh) {
  const pts: Point[] = []
  const turns = 44
  for (let j = 0; j <= turns; j++) {
    const t = (j * Math.PI) / 6.5
    const r = 0.205 + 0.006 * Math.sin(j * 0.7)
    pts.push([r * Math.cos(t), -0.068 + j * 0.0038, r * Math.sin(t)])
  }
  const pipe = m.tube('#aebfc3', 'metal', pts, 0.033, 88, 12, false, 6)
  m.shade(pipe, (x, y, z) => {
    const inner = Math.hypot(x, z) / 0.21
    return (0.76 + 0.26 * Math.min(1, inner)) * (0.84 + 0.2 * ((y + 0.08) / 0.18))
  })

  // Flared tarnished-brass union nuts on lower intake & upper outlet stubs.
  const first = pts[0],
    last = pts[turns]
  m.rod(
    '#b8894d',
    'metal',
    first,
    [first[0] * 1.06, first[1] - 0.01, first[2] + 0.048],
    0.043,
    12,
    0.039,
  )
  m.cyl(tar, 'metal', [first[0] * 1.06, first[1] - 0.01, first[2] + 0.05], 0.024, 0.01, 10, 0.024, [
    Math.PI / 2,
    0,
    0,
  ])
  m.rod('#b8894d', 'metal', last, [last[0], last[1] + 0.048, last[2] * 0.92], 0.043, 12, 0.039)
  m.cyl(tar, 'metal', [last[0], last[1] + 0.05, last[2] * 0.92], 0.024, 0.01, 10)

  // Two opposing hemp cinch ties keeping the springy coil bundled.
  for (const s of [-1, 1]) {
    const cx = s * 0.204
    m.tube(
      '#b89a6e',
      'hemp',
      [
        [cx - s * 0.042, -0.085, 0],
        [cx + s * 0.044, -0.085, 0],
        [cx + s * 0.046, 0.118, 0],
        [cx - s * 0.042, 0.118, 0],
      ],
      0.015,
      18,
      6,
      true,
      3,
    )
  }
  m.waterline(0.18, -0.01)
  m.fitRadius(22)
}

// 14 · Bó nhiên liệu (RADIUS = 32 cm): seven irregular split driftwood kindling billets
// showing dark weathered bark on outer faces & pale split heartwood/end-grain, tightly
// cinched by twin braided hemp wraps and a tucked reef knot.
export function fuel(m: SalvageMesh) {
  const billets: readonly [
    y: number,
    z: number,
    len: number,
    r: number,
    yaw: number,
    pitch: number,
    col: string,
  ][] = [
    [-0.042, -0.108, 0.62, 0.052, 0.04, -0.02, '#7d563b'],
    [-0.046, 0.0, 0.65, 0.055, -0.02, 0.01, '#6c4932'],
    [-0.04, 0.108, 0.61, 0.051, -0.05, 0.02, '#875e41'],
    [0.036, -0.068, 0.63, 0.05, -0.03, 0.025, '#a87e57'],
    [0.042, 0.066, 0.64, 0.052, 0.045, -0.02, '#966d4a'],
    [0.108, 0.0, 0.59, 0.047, 0.02, 0.015, '#bea682'],
    [0.008, 0.145, 0.56, 0.042, -0.06, -0.01, '#9d7450'],
  ]
  for (const [y, z, len, r, yaw, pitch, col] of billets) {
    const dx = len * 0.5 * Math.cos(yaw)
    const dz = len * 0.5 * Math.sin(yaw)
    const dy = len * 0.5 * Math.sin(pitch)
    const a: Point = [-dx, y - dy, z - dz]
    const b: Point = [dx, y + dy, z + dz]
    const st = m.rod(col, 'wood', a, b, r, 7, r * 0.88)
    m.shade(st, (_px, py, pz) => 0.74 + 0.28 * Math.min(1, (py + 0.09) / 0.22 + Math.abs(pz) * 0.4))
    for (const endPt of [a, b]) {
      m.cyl('#c9a479', 'endGrain', endPt, r * 0.86, 0.012, 7, r * 0.86, [0, yaw, Math.PI / 2])
    }
  }

  for (const x of [-0.155, 0.155]) {
    m.tube(
      '#c2a57a',
      'hemp',
      [
        [x, -0.095, -0.145],
        [x, 0.02, -0.195],
        [x, 0.148, -0.075],
        [x, 0.162, 0.02],
        [x, 0.132, 0.125],
        [x, 0.005, 0.198],
        [x, -0.095, 0.135],
        [x, -0.105, 0],
      ],
      0.019,
      26,
      7,
      true,
      4,
    )
  }
  m.ellipsoid('#a98a5f', 'hemp', [0.155, 0.168, 0.02], [0.032, 0.024, 0.028], 8, 5)
  m.waterline(0.24, 0.004)
  m.fitRadius(32)
}
