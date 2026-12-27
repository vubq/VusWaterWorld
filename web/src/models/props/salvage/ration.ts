import type { SalvageMesh } from './shapes'
import { pale, tar } from './shapes'

// 3 · Lương khô (RADIUS = 32 cm): vacuum-sealed marine emergency ration packet
// with crinkled weathered rust-terracotta foil pouch, ribbed heat-crimped seams,
// salt-stained waxed-linen belly label, and contoured vacuum-pressed biscuit ridges.
export function ration(m: SalvageMesh) {
  const zSteps = 10,
    radial = 14
  const start = m.vertexCount
  for (let i = 0; i <= zSteps; i++) {
    const t = i / zSteps
    const z = (t - 0.5) * 0.56
    const pinch = Math.sin(t * Math.PI)
    const bulge = Math.pow(pinch, 0.46)
    // Subtle vacuum-pressed block indentations under the foil skin.
    const rib = 1 - 0.045 * bulge * Math.cos((t - 0.5) * Math.PI * 6)
    const rx = (0.204 + 0.018 * (1 - bulge)) * rib
    const ry = (0.015 + 0.08 * bulge) * (0.96 + 0.04 * rib)
    const col = t > 0.14 && t < 0.86 ? '#b85730' : '#8f3522'
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.68)
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.75)
      const y = 0.036 + ry * sy
      const lit = 0.8 + 0.24 * (sa * 0.5 + 0.5)
      m.vertex([rx * sx, y, z], col, 'foil', t, j / radial, lit)
    }
    if (i) m.row(radial)
  }
  m.shade(start, (_x, _y, z) => (Math.abs(Math.abs(z) - 0.125) < 0.026 ? 0.84 : 1))

  // Heat-sealed crimped foil end margins with fine serrated crimp ridges.
  for (const sign of [-1, 1]) {
    const tz = sign * 0.302
    m.roundedBox('#933724', 'foil', [0, 0.036, tz], [0.442, 0.022, 0.07], 0.006, 1)
    for (let j = -4; j <= 4; j++) {
      m.box('#c57d42', 'foil', [j * 0.048, 0.047, tz], [0.016, 0.006, 0.056])
    }
  }

  // Snug waxed-linen belly band wrapping the packet waist.
  const bandSteps = 4
  const bStart = m.vertexCount
  for (let i = 0; i <= bandSteps; i++) {
    const t = i / bandSteps
    const z = (t - 0.5) * 0.24
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.68)
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.75)
      const isTrim = i === 0 || i === bandSteps
      m.vertex(
        [0.212 * sx, 0.036 + 0.1 * sy, z],
        isTrim ? tar : pale,
        'canvas',
        t * 0.6,
        j / radial,
        0.84 + 0.18 * (sa * 0.5 + 0.5),
      )
    }
    if (i) m.row(radial)
  }
  m.shade(bStart, (_x, y) => (y < 0 ? 0.78 : 1))

  // Smooth rounded embossed ration bar seals printed on the waxed label.
  for (let i = -1; i <= 1; i++) {
    const bx = i * 0.084
    m.roundedBox('#9f5d2d', 'canvas', [bx, 0.138, 0], [0.064, 0.012, 0.14], 0.005, 1, [0, i * 0.06, 0])
    m.roundedBox('#d4a158', 'canvas', [bx, 0.143, 0], [0.054, 0.007, 0.126], 0.003, 1, [0, i * 0.06, 0])
  }

  m.waterline(0.24, 0.004)
  m.fitRadius(32)
}
