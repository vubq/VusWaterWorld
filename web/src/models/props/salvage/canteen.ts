import type { SalvageMesh } from './shapes'
import { pale, tar } from './shapes'

// Contoured maritime expedition canteen (full cerulean water vs frosted pale-sage empty).
// Smooth pillowed polymer shell, woven harness straps, ridged screw cap, and hemp lanyard.
export function canteen(m: SalvageMesh, empty = false) {
  const bodyColor = empty ? '#9ba9a2' : '#256ea1'
  const shoulderColor = empty ? '#becac3' : '#4a98c4'
  const capColor = empty ? '#637371' : '#d26230'

  // Smooth ergonomic flask shell with rounded shoulders & salt-scuffed polymer texture.
  const body = m.roundedBox(
    bodyColor,
    'polymer',
    [0, 0.032, -0.052],
    [0.356, 0.244, 0.456],
    0.076,
    2,
    [0, 0, 0],
    (x, y, z) => [0.5 + z * 1.5, 0.5 + x * 1.6 + y * 0.8],
  )
  m.shade(body, (_x, y, z) => {
    const strapDip = Math.min(Math.abs(z + 0.18), Math.abs(z - 0.09))
    const ao = strapDip < 0.04 ? 0.84 : 1
    return ao * (0.85 + 0.18 * ((y + 0.09) / 0.24))
  })

  // Raised smooth sunlit shoulder dome on top face.
  m.roundedBox(
    shoulderColor,
    'polymer',
    [0, 0.128, -0.052],
    [0.268, 0.076, 0.365],
    0.034,
    1,
    [0, 0, 0],
    (x, _y, z) => [0.5 + z * 1.5, 0.5 + x * 1.6],
  )

  // Molded grip ribs along both sides of the canteen.
  for (const sign of [-1, 1]) {
    for (const z of [-0.11, -0.05, 0.01]) {
      m.box(bodyColor, 'polymer', [sign * 0.176, 0.034, z], [0.014, 0.125, 0.024])
    }
  }

  // Twin contoured woven harness straps hugging the curved flask profile.
  for (const z of [-0.185, 0.092]) {
    m.roundedBox(tar, 'canvas', [0, 0.032, z], [0.372, 0.262, 0.038], 0.052, 1)
  }

  // Threaded bottle neck, white tamper-seal collar, and ridged screw cap.
  m.latheZ(
    (t) => (t < 0.35 ? tar : t < 0.48 ? pale : capColor),
    'polymer',
    [
      [0.16, 0.068, 0.84],
      [0.215, 0.068, 0.88],
      [0.22, 0.092, 0.96],
      [0.242, 0.093, 1.0],
      [0.246, 0.088, 0.96],
      [0.312, 0.086, 1.0],
      [0.324, 0.076, 0.92],
    ],
    12,
    0.038,
    true,
    [1, 1],
    (z, a) => {
      // Fine knurled ridges around the screw cap body.
      const knurl = z > 0.248 && z < 0.312 ? 0.0045 * Math.cos(a * 6) : 0
      return [0, 0, knurl]
    },
  )

  // Braided hemp cap-retainer lanyard curving naturally from strap to cap collar.
  m.tube(
    '#c89a56',
    'hemp',
    [
      [0.095, 0.108, 0.102],
      [0.182, 0.104, 0.195],
      [0.118, 0.072, 0.275],
      [0.058, 0.048, 0.278],
    ],
    0.015,
    12,
    6,
    false,
    3,
  )

  // Full canteen carries a clean embossed water-drop emblem; empty shows a subtle dry bar.
  if (!empty) {
    m.ellipsoid('#f4f2de', 'plain', [0, 0.169, -0.076], [0.068, 0.012, 0.068], 10, 4)
    const tip = m.vertex([0, 0.175, 0.054], '#f4f2de', 'plain', 0.5, 0.5, 1)
    const l = m.vertex([-0.062, 0.172, -0.056], '#f4f2de', 'plain', 0.5, 0.5, 0.98)
    const r = m.vertex([0.062, 0.172, -0.056], '#f4f2de', 'plain', 0.5, 0.5, 0.98)
    m.tri(l, tip, r)
  } else {
    m.box('#6e7e7a', 'polymer', [0, 0.168, -0.052], [0.11, 0.008, 0.028])
  }

  m.waterline(0.22, 0.008)
}
