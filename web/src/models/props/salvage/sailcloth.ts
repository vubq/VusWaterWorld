import type { SalvageMesh } from './shapes'
import { pale, tar } from './shapes'

// Rolled weathered maritime sailcloth lashed to a broken driftwood spar,
// with woven linen texture, terracotta sail stripes, dark cinch cords, and a draped rippled tail.
export function sailcloth(m: SalvageMesh) {
  // Broken weathered wooden boom spar with grain & concentric cut end-grain.
  m.latheZ(
    '#835734',
    'wood',
    [
      [-0.415, 0.072, 0.86],
      [-0.25, 0.078, 0.95],
      [0.25, 0.076, 0.96],
      [0.415, 0.068, 0.86],
    ],
    10,
    0.052,
    false,
    [1.2, 1],
  )
  for (const [z, r] of [
    [-0.415, 0.072],
    [0.415, 0.068],
  ] as const) {
    m.cyl('#b28354', 'endGrain', [0, 0.052, z], r * 0.96, 0.012, 10, r * 0.96, [Math.PI / 2, 0, 0])
  }

  // Softly billowing 14-sided rolled woven canvas bolt pinched slightly under twin lashing cords.
  const cords = [-0.195, 0.195]
  const rollSteps = 16
  const rollProfile: [number, number, number][] = []
  for (let i = 0; i <= rollSteps; i++) {
    const t = i / rollSteps
    const z = (t - 0.5) * 0.63
    const endTaper = 1 - 0.08 * Math.pow(Math.abs(t * 2 - 1), 6)
    let pinch = 0
    for (const cz of cords) pinch += 0.013 * Math.exp(-((z - cz) ** 2) / 0.00055)
    const puff = 0.006 * Math.sin(t * Math.PI * 3)
    const r = (0.136 + puff) * endTaper - pinch
    rollProfile.push([z, r, 1 - pinch * 8])
  }
  m.latheZ(
    (t) => {
      const z = (t - 0.5) * 0.63
      if (Math.abs(Math.abs(z) - 0.175) < 0.044) return '#a94b38'
      return pale
    },
    'canvas',
    rollProfile,
    14,
    0.052,
    true,
    [1.8, 2.2],
    (z, a) => [0, 0, 0.003 * Math.sin(3 * a + z * 8)],
  )

  // Twin dark braided lashing ropes cinching the rolled sailcloth.
  for (const cz of cords) {
    m.latheZ(
      tar,
      'hemp',
      [
        [cz - 0.014, 0.125, 0.85],
        [cz, 0.138, 1.0],
        [cz + 0.014, 0.125, 0.85],
      ],
      12,
      0.052,
      false,
      [1, 3],
    )
  }

  // Draped, gently rippled loose sailcloth flap unwinding toward +X down to the water.
  const zSegs = 8,
    uSegs = 4
  const flapStart = m.vertexCount
  for (let iz = 0; iz <= zSegs; iz++) {
    const vz = iz / zSegs
    const z = -0.285 + vz * 0.57
    const stripe = Math.abs(Math.abs(z) - 0.175) < 0.044
    // Organic slightly frayed/scalloped free hem edge.
    const fray = 0.028 * Math.sin(vz * Math.PI * 7) + 0.014 * Math.cos(vz * Math.PI * 13)
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs
      const reach = 0.255 + fray
      const x = 0.055 + u * reach
      const drape = 0.152 - 0.145 * Math.pow(u, 1.25)
      const ripple = 0.014 * Math.sin(vz * Math.PI * 5 + u * 2.2) * Math.sin(u * Math.PI * 0.85)
      const y = drape + ripple
      const col = stripe ? '#b85440' : u > 0.72 ? '#e6cca0' : '#f2e0ba'
      const lit = 0.86 + 0.16 * (1 - u * 0.5)
      m.vertex([x, y, z + 0.012 * u * Math.sin(vz * 6)], col, 'canvas', u * 0.9, vz * 1.6, lit)
    }
    if (iz) m.row(uSegs + 1, false)
  }
  m.shade(flapStart, (x) => (x < 0.11 ? 0.88 : 1))

  m.waterline(0.26, 0.008)
}
