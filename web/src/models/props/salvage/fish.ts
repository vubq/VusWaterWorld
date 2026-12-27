import type { SalvageMesh } from './shapes'
import type { Point } from '../../../render/geometry'

// 15 · Cá tươi (RADIUS = 33 cm): sculpted pelagic ocean bonito/mackerel with continuous
// lofted muscular body, narrow caudal peduncle, swept crescent tail & dorsal/pectoral fins,
// counter-shaded deep pelagic teal-indigo back, silvery lateral flank & pearl belly,
// subtle gill operculum crease, and dark glossy eye with golden iris rim.
export function fish(m: SalvageMesh) {
  // Profile from snout (+X = +0.34) to caudal peduncle (-X = -0.25).
  const stations: readonly [x: number, ry: number, rz: number, bendZ: number][] = [
    [0.345, 0.018, 0.015, 0.004],
    [0.31, 0.056, 0.042, 0.008],
    [0.245, 0.098, 0.072, 0.012],
    [0.155, 0.128, 0.094, 0.012],
    [0.045, 0.136, 0.098, 0.006],
    [-0.065, 0.118, 0.082, -0.004],
    [-0.165, 0.076, 0.05, -0.012],
    [-0.235, 0.034, 0.022, -0.016],
    [-0.268, 0.024, 0.014, -0.017],
  ]
  const radial = 16
  const bodyStart = m.vertexCount
  for (let i = 0; i < stations.length; i++) {
    const [x, ry, rz, bz] = stations[i]
    const u = i / (stations.length - 1)
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const sy = Math.sin(a),
        cz = Math.cos(a)
      // Slightly sharper dorsal keel & fuller rounded belly.
      const keel = sy > 0 ? 1 - 0.08 * sy : 1 + 0.05 * -sy
      const py = 0.022 + ry * sy * keel
      const pz = bz + rz * cz
      const col = sy > 0.36 ? '#1e5864' : sy > 0.06 ? '#478b8e' : sy > -0.28 ? '#b4c9c6' : '#e6e2d3'
      const gillDip = Math.abs(x - 0.215) < 0.016 && sy < 0.45 ? 0.82 : 1
      const lit = (0.76 + 0.28 * (sy * 0.5 + 0.5)) * gillDip
      m.vertex([x, py, pz], col, 'plain', u, j / radial, lit)
    }
    if (i) m.row(radial)
  }
  // Close snout cap cleanly.
  const snoutTip = m.vertex([0.356, 0.02, 0.004], '#2c6872', 'plain', 0, 0.5, 0.94)
  for (let j = 0; j < radial; j++) m.tri(snoutTip, bodyStart + j, bodyStart + ((j + 1) % radial))

  // Swept forked caudal (tail) fin membrane built as thin sculpted double-sided blades.
  for (const s of [-1, 1]) {
    const root: Point = [-0.258, 0.022 + s * 0.016, -0.017]
    const midOuter: Point = [-0.355, 0.022 + s * 0.088, -0.022]
    const tip: Point = [-0.412, 0.022 + s * 0.138, -0.025]
    const innerFork: Point = [-0.318, 0.022 + s * 0.024, -0.019]
    const a0 = m.vertex(root, '#366870', 'botanical', 0.5, 0.1, 0.9)
    const a1 = m.vertex(midOuter, '#4f7f82', 'botanical', 0.2, 0.6, 0.96)
    const a2 = m.vertex(tip, '#7a9b96', 'botanical', 0.5, 1, 1)
    const a3 = m.vertex(innerFork, '#5c8788', 'botanical', 0.8, 0.5, 0.88)
    m.quad(a0, a1, a2, a3)
    m.quad(a0, a3, a2, a1)
  }

  // Sculpted spiny dorsal fin & subtle second anal/adipose finlet.
  {
    const d0 = m.vertex([0.11, 0.145, 0.01], '#245d68', 'botanical', 0.2, 0, 0.92)
    const d1 = m.vertex([0.02, 0.218, 0.006], '#3c787e', 'botanical', 0.5, 1, 1)
    const d2 = m.vertex([-0.085, 0.172, -0.002], '#4d8588', 'botanical', 0.8, 0.7, 0.95)
    const d3 = m.vertex([-0.105, 0.118, -0.004], '#2a646e', 'botanical', 0.8, 0, 0.88)
    m.quad(d0, d1, d2, d3)
    m.quad(d0, d3, d2, d1)
  }

  // Swept pectoral fins & realistic golden-rimmed dark eyes on both sides.
  for (const s of [-1, 1]) {
    const p0 = m.vertex([0.165, 0.002, 0.012 + s * 0.086], '#528588', 'botanical', 0.3, 0, 0.9)
    const p1 = m.vertex([0.065, -0.028, 0.01 + s * 0.168], '#89a8a4', 'botanical', 0.5, 1, 0.98)
    const p2 = m.vertex([0.015, -0.012, 0.008 + s * 0.115], '#6b9292', 'botanical', 0.8, 0.6, 0.92)
    const p3 = m.vertex([0.095, 0.014, 0.01 + s * 0.088], '#46767a', 'botanical', 0.6, 0, 0.88)
    m.quad(p0, p1, p2, p3)
    m.quad(p0, p3, p2, p1)

    m.ellipsoid('#d8be84', 'plain', [0.268, 0.044, 0.009 + 0.052 * s], [0.028, 0.028, 0.015], 10, 6)
    m.ellipsoid('#171b24', 'plain', [0.272, 0.045, 0.009 + 0.06 * s], [0.017, 0.018, 0.011], 8, 5)
  }

  m.waterline(0.18, 0.004)
  m.fitRadius(33)
}
