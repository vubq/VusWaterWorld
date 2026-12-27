import type { SalvageMesh } from './shapes'
import { pale, rust, steel, tar } from './shapes'

// 5 · Hộp dữ liệu (RADIUS = 25 cm): salt-weathered maritime black-box voyage recorder
// with oxidized distress-ochre alloy casing, heavy ribbed rubber corner bumpers,
// faded SOLAS reflective bands, recessed glazed tape deck, and corroded metal clasps.
export function recorder(m: SalvageMesh) {
  m.roundedBox(
    '#2c363f',
    'polymer',
    [0, 0.008, 0],
    [0.422, 0.15, 0.506],
    0.042,
    1,
    [0, 0, 0],
    (x, _y, z) => [0.5 + z * 1.5, 0.5 + x * 1.5],
  )

  const shell = m.roundedBox(
    '#c66b2d',
    'metal',
    [0, 0.074, 0],
    [0.404, 0.178, 0.474],
    0.044,
    2,
    [0, 0, 0],
    (x, _y, z) => [0.5 + z * 1.5, 0.5 + x * 1.5],
  )
  m.shade(shell, (_x, y) => 0.86 + 0.16 * ((y + 0.02) / 0.18))

  // Faded salt-scuffed reflective beacon stripes & small corrosion patch.
  for (const z of [-0.152, 0.152]) {
    m.box('#dfd2b2', 'canvas', [0, 0.078, z], [0.412, 0.18, 0.038])
  }
  m.box(rust, 'metal', [-0.145, 0.162, -0.18], [0.068, 0.008, 0.058])

  // Heavy shock-absorbing dark rubber side bumpers.
  for (const sign of [-1, 1]) {
    m.roundedBox(tar, 'polymer', [sign * 0.196, 0.078, 0], [0.048, 0.204, 0.446], 0.016, 1)
  }

  // Recessed armored viewport bezel & glazed tape deck window.
  m.roundedBox('#1e272e', 'polymer', [0, 0.164, -0.01], [0.304, 0.024, 0.194], 0.016, 1)
  m.box('#2b3c46', 'plain', [0, 0.173, -0.01], [0.272, 0.008, 0.162])

  for (const x of [-0.074, 0.074]) {
    m.cyl('#86a9a2', 'metal', [x, 0.182, -0.01], 0.054, 0.016, 14, 0.052)
    m.cyl('#252f35', 'polymer', [x, 0.19, -0.01], 0.042, 0.008, 12, 0.042)
    m.cyl(pale, 'metal', [x, 0.195, -0.01], 0.021, 0.008, 10, 0.019)
    m.cyl(steel, 'metal', [x, 0.2, -0.01], 0.008, 0.005, 8, 0.008)
  }

  // Tarnished brass latch bar & twin stainless toggle clasps.
  m.box('#bf964a', 'metal', [0, 0.17, 0.198], [0.184, 0.024, 0.034])
  for (const x of [-0.115, 0.115]) {
    m.roundedBox(steel, 'metal', [x, 0.124, 0.242], [0.036, 0.054, 0.024], 0.006, 1)
  }

  m.waterline(0.22, 0.008)
  m.fitRadius(25)
}
