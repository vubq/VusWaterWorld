import type { Point } from '../../../render/geometry'
import type { SalvageMesh } from './shapes'

function leaf(
  m: SalvageMesh,
  origin: Point,
  dirX: number,
  dirY: number,
  dirZ: number,
  len: number,
  maxW: number,
  colorBase: string,
  colorTip: string,
) {
  const segs = 4
  const mag = Math.hypot(dirX, dirY, dirZ) || 1
  const fx = dirX / mag,
    fy = dirY / mag,
    fz = dirZ / mag
  // Perpendicular horizontal axis for leaf width.
  const px = -fz,
    pz = fx
  const pm = Math.hypot(px, pz) || 1
  const rx = px / pm,
    rz = pz / pm
  const start = m.vertexCount
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const w = maxW * Math.sin(Math.pow(t, 0.72) * Math.PI)
    const droop = -0.042 * t * t
    const cx = origin[0] + fx * len * t
    const cy = origin[1] + fy * len * t + droop
    const cz = origin[2] + fz * len * t
    const col = t > 0.55 ? colorTip : colorBase
    const lit = 0.84 + 0.22 * t
    m.vertex([cx - rx * w, cy + 0.008 * w * 8, cz - rz * w], col, 'botanical', 0.12, t, lit * 0.94)
    m.vertex([cx, cy - 0.004 * Math.sin(t * Math.PI), cz], col, 'botanical', 0.5, t, lit * 1.04)
    m.vertex([cx + rx * w, cy + 0.008 * w * 8, cz + rz * w], col, 'botanical', 0.88, t, lit * 0.94)
    if (i) m.row(3, false)
  }
  return start
}

// Sealed coastal bamboo culm: smoothly curved 16-sided stalk with 4 sculpted double-ridge nodes,
// fibrous pith cut ends, and a slender shoot bearing three arched veined bamboo leaves.
export function bamboo(m: SalvageMesh) {
  const nodes = [-0.38, -0.115, 0.165, 0.41]
  const profile: [number, number, number][] = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const z = -0.47 + t * 0.94
    const taper = 0.11 - 0.014 * t
    let bulge = 0
    let lit = 0.98
    for (const nz of nodes) {
      const d = z - nz
      bulge += 0.016 * Math.exp(-(d * d) / 0.00028) - 0.005 * Math.exp(-((d + 0.015) ** 2) / 0.00018)
      if (Math.abs(d + 0.012) < 0.018) lit = 0.76
      else if (Math.abs(d - 0.006) < 0.015) lit = 1.12
    }
    profile.push([z, taper + bulge, lit])
  }

  m.latheZ(
    (t) => {
      const z = -0.47 + t * 0.94
      for (const nz of nodes) {
        if (Math.abs(z - (nz + 0.006)) < 0.015) return '#cbc56a'
        if (Math.abs(z - (nz - 0.012)) < 0.018) return '#465d2b'
      }
      return t < 0.5 ? '#758b35' : '#859c3c'
    },
    'botanical',
    profile,
    12,
    0.022,
    false,
    [2.2, 1],
    (z) => [0.016 * Math.sin(z * 3.1), 0.007 * Math.cos(z * 2.5), 0],
  )

  // Cut bamboo end-caps showing pale woody outer ring & dark recessed hollow pith.
  for (const [z, r] of [
    [-0.47, 0.11],
    [0.47, 0.096],
  ] as const) {
    const ox = 0.016 * Math.sin(z * 3.1)
    const oy = 0.022 + 0.007 * Math.cos(z * 2.5)
    m.cyl('#d6be6b', 'endGrain', [ox, oy, z], r * 0.98, 0.014, 10, r * 0.98, [Math.PI / 2, 0, 0])
    m.cyl('#523f21', 'endGrain', [ox, oy, z + Math.sign(z) * 0.006], r * 0.56, 0.008, 8, r * 0.56, [
      Math.PI / 2,
      0,
      0,
    ])
  }

  // Slender side twig & three gracefully arched veined bamboo leaves.
  const shootBase: Point = [0.012, 0.068, 0.165]
  const shootMid: Point = [0.095, 0.125, 0.205]
  const shootTip: Point = [0.155, 0.158, 0.232]
  m.tube('#6c8731', 'botanical', [shootBase, shootMid, shootTip], (t) => 0.02 - 0.008 * t, 8, 6, false, 1)

  leaf(m, shootTip, 0.42, 0.24, -0.78, 0.23, 0.044, '#60983b', '#87b844')
  leaf(m, shootTip, 0.28, 0.28, 0.85, 0.22, 0.042, '#73a73e', '#a9c94b')
  leaf(m, shootMid, 0.88, 0.18, 0.18, 0.18, 0.036, '#508538', '#7ba940')

  m.waterline(0.24, 0.008)
}
