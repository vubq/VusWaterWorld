import * as T from 'three'
import type { SalvageMesh } from './shapes'

// Sculpted buoyant volcanic pumice boulder built on a pole-free subdivided icosahedron
// so smooth curved erosion and concave volcanic gas vesicles never pinch at the crown.
export function pumice(m: SalvageMesh) {
  const pits: readonly [x: number, z: number, r: number, depth: number][] = [
    [-0.088, 0.056, 0.06, 0.055],
    [0.084, -0.064, 0.054, 0.05],
    [-0.128, -0.072, 0.05, 0.048],
    [0.128, 0.058, 0.046, 0.044],
    [0.022, 0.114, 0.048, 0.045],
    [-0.015, -0.012, 0.045, 0.044],
    [-0.145, 0.085, 0.034, 0.034],
    [0.008, -0.118, 0.038, 0.036],
    [0.155, -0.026, 0.034, 0.033],
  ]

  const src = new T.IcosahedronGeometry(1, 4)
  const pAttr = src.getAttribute('position')
  const table = new Map<string, number>()
  const v = new T.Vector3()
  const tri: [number, number, number] = [0, 0, 0]

  for (let i = 0; i < pAttr.count; i++) {
    v.fromBufferAttribute(pAttr, i)
    const key = `${Math.round(v.x * 4000)},${Math.round(v.y * 4000)},${Math.round(v.z * 4000)}`
    let out = table.get(key)
    if (out === undefined) {
      const a = Math.atan2(v.z, v.x)
      // Asymmetric coastal volcanic rock lobes & weathered boulder silhouette.
      const lobe =
        1 +
        0.11 * Math.sin(2 * a + 0.6) +
        0.085 * Math.cos(3 * a - 0.9 + v.y * 0.7) +
        0.055 * Math.sin(5 * a + 1.8 * v.y) +
        0.035 * Math.cos(7 * v.x - 5 * v.z)
      const skirt = 1 + 0.13 * Math.exp(-((v.y + 0.15) ** 2) / 0.22)
      const x = v.x * 0.295 * lobe * skirt
      const z = v.z * 0.268 * lobe * skirt
      // Natural slightly canted volcanic plateau top, deeper buoyant submerged belly.
      let y =
        v.y >= 0
          ? 0.014 + 0.152 * Math.pow(v.y, 0.68) * (0.94 + 0.12 * lobe)
          : 0.014 - 0.158 * Math.pow(-v.y, 0.84)
      y += 0.026 * x - 0.018 * z

      // Carve crisp concave volcanic gas vesicles into the exposed upper dome.
      let cavity = 0
      if (v.y > 0.15) {
        const crownMask = Math.min(1, (v.y - 0.15) / 0.28)
        for (const [px, pz, pr, pd] of pits) {
          const d2 = (x - px) ** 2 + (z - pz) ** 2
          const r2 = pr * pr
          if (d2 < r2) {
            const norm = 1 - d2 / r2
            const w = Math.pow(norm, 1.35) * crownMask
            y -= pd * w
            cavity = Math.max(cavity, w)
          }
        }
      }

      const col =
        cavity > 0.28
          ? '#614d44'
          : cavity > 0.1
            ? '#978172'
            : y > 0.115
              ? '#e4d4b7'
              : y > 0.018
                ? '#cbb69b'
                : '#a48f7e'
      const lit = (0.82 + 0.22 * (v.y * 0.5 + 0.5)) * (1 - 0.44 * cavity)
      out = m.vertex([x, y, z], col, 'pumice', 0.5 + x * 1.45, 0.5 + z * 1.45, lit)
      table.set(key, out)
    }
    const slot = i % 3
    tri[slot] = out
    if (slot === 2) m.tri(tri[0], tri[1], tri[2])
  }
  src.dispose()
  m.waterline(0.26, 0.012)
}
