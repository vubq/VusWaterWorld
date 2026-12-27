import type { SalvageMesh } from './shapes'
import { rust, tar } from './shapes'

// Weathered salvaged ship hull plank: sun-bleached wood grain matching the raft & depot,
// concentric end-grain caps, worn marine teal hull paint bands, and rusted iron bolts.
export function plank(m: SalvageMesh) {
  const len = 0.98,
    w = 0.29,
    h = 0.135
  const base = m.roundedBox(
    '#b68859',
    'wood',
    [0, 0.018, 0],
    [w, h, len],
    0.024,
    1,
    [0, 0, 0],
    (x, _y, z) => [(z + len / 2) / len, (x + w / 2) / w],
  )
  // Brighten sunlit deck face slightly and darken lower immersed hull side.
  m.shade(base, (_x, y, z) => {
    const top = y > 0.06 ? 1.1 : y > 0.0 ? 0.92 : 0.72
    const endWear = 1 - 0.12 * Math.pow(Math.abs(z) / (len * 0.5), 4)
    return top * endWear
  })

  // Concentric wood end-grain slices at both cut plank ends.
  for (const sign of [-1, 1]) {
    const ez = sign * (len * 0.5 - 0.004)
    m.box('#946c48', 'endGrain', [0, 0.018, ez], [w * 0.84, h * 0.72, 0.012], [0, 0, 0], (x, y) => [
      0.5 + x / w,
      0.5 + (y - 0.018) / h,
    ])
  }

  // Subtle dark split-wood check & recessed weathered knot on the top face.
  m.box('#5c341d', 'wood', [-0.012, 0.084, 0.425], [0.026, 0.008, 0.125], [0, 0.06, 0])
  m.cyl('#7a4526', 'endGrain', [0.025, 0.084, 0.065], 0.036, 0.008, 10, 0.032)
  m.cyl('#4f2b17', 'endGrain', [0.025, 0.087, 0.065], 0.018, 0.007, 8, 0.015)

  // Peeled marine teal hull-paint strips with grain showing through + faded sea-foam trim.
  for (const [z, drift] of [
    [-0.34, 0.006],
    [0.33, -0.005],
  ] as const) {
    m.box('#286d75', 'wood', [drift, 0.084, z], [w * 0.94, 0.012, 0.082], [0, 0, 0], (x, _y, pz) => [
      (pz + len / 2) / len,
      (x + w / 2) / w,
    ])
    m.box(
      '#6caea6',
      'wood',
      [drift, 0.085, z - 0.044],
      [w * 0.91, 0.01, 0.018],
      [0, 0, 0],
      (x, _y, pz) => [(pz + len / 2) / len, (x + w / 2) / w],
    )
    // Recessed rusted iron bolts & dark iron stain rings.
    for (const x of [-0.088, 0.088]) {
      m.cyl(rust, 'metal', [x, 0.088, z], 0.024, 0.008, 8, 0.022)
      m.cyl(tar, 'metal', [x, 0.095, z], 0.016, 0.014, 6, 0.013)
    }
  }

  m.waterline(0.28, 0.012)
}
