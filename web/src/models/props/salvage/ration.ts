import type { SalvageMesh } from './shapes'
import { pale, tar } from './shapes'

// Vacuum-sealed marine survival ration pouch: smoothly pillowed crinkled foil envelope
// tapering to crimped heat-sealed ends, cream waxed-paper band, and three toasted biscuits.
export function ration(m: SalvageMesh) {
  // Smooth pillowed foil pouch constructed as a continuous lofted grid along Z.
  const zSteps = 8,
    radial = 12
  const start = m.vertexCount
  for (let i = 0; i <= zSteps; i++) {
    const t = i / zSteps
    const z = (t - 0.5) * 0.56
    // Bulge cleanly across middle and pinch flat into heat-sealed crimp margins.
    const pinch = Math.sin(t * Math.PI)
    const bulge = Math.pow(pinch, 0.48)
    const rx = 0.205 + 0.018 * (1 - bulge)
    const ry = 0.015 + 0.082 * bulge
    const col = t > 0.14 && t < 0.86 ? '#cf6231' : '#a93a24'
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ca = Math.cos(a),
        sa = Math.sin(a)
      // Superellipse cross-section gives crisp pillowed corners rather than a sausage.
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72)
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78)
      const y = 0.036 + ry * sy
      const lit = 0.82 + 0.22 * (sa * 0.5 + 0.5)
      m.vertex([rx * sx, y, z], col, 'foil', t, j / radial, lit)
    }
    if (i) m.row(radial)
  }
  // Soft AO around the cream paper band seams.
  m.shade(start, (_x, _y, z) => (Math.abs(Math.abs(z) - 0.125) < 0.025 ? 0.86 : 1))

  // Heat-sealed crimped foil end tabs with fine vertical seal ribs.
  for (const sign of [-1, 1]) {
    const tz = sign * 0.302
    m.box('#a83b25', 'foil', [0, 0.036, tz], [0.445, 0.024, 0.072])
    for (let j = -3; j <= 3; j++) {
      m.box('#db9145', 'foil', [j * 0.062, 0.048, tz], [0.02, 0.008, 0.058])
    }
  }

  // Snug cream waxed-paper belly band wrapping the middle of the pillowed pouch.
  const bandSteps = 4
  const bStart = m.vertexCount
  for (let i = 0; i <= bandSteps; i++) {
    const t = i / bandSteps
    const z = (t - 0.5) * 0.244
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72)
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78)
      const isTrim = i === 0 || i === bandSteps
      m.vertex(
        [0.216 * sx, 0.036 + 0.103 * sy, z],
        isTrim ? tar : pale,
        'canvas',
        t * 0.6,
        j / radial,
        0.86 + 0.16 * (sa * 0.5 + 0.5),
      )
    }
    if (i) m.row(radial)
  }
  m.shade(bStart, (_x, y) => (y < 0 ? 0.8 : 1))

  // Three bevelled golden-baked hardtack biscuit icons embossed cleanly on the cream band.
  for (let i = -1; i <= 1; i++) {
    const bx = i * 0.088
    const rot = i * 0.1
    m.box('#b8682c', 'canvas', [bx, 0.144, 0], [0.076, 0.018, 0.152], [0, rot, 0])
    m.box('#e8b259', 'canvas', [bx, 0.153, 0], [0.064, 0.008, 0.138], [0, rot, 0])
    for (const dz of [-0.038, 0, 0.038]) {
      m.cyl('#8c4c22', 'plain', [bx, 0.158, dz], 0.007, 0.004, 5)
    }
  }

  m.waterline(0.22, 0.004)
}
