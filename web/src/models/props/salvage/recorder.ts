import type { SalvageMesh } from './shapes'
import { pale, steel, tar } from './shapes'

// Rugged waterproof marine signal / black-box recorder: chamfered rescue-amber alloy case,
// shock-absorbing charcoal rubber side bumpers, cream reflective stripes, and twin tape reels.
export function recorder(m: SalvageMesh) {
  // Heavy charcoal rubberized lower chassis.
  m.roundedBox(
    '#323f4a',
    'polymer',
    [0, 0.008, 0],
    [0.422, 0.15, 0.506],
    0.042,
    1,
    [0, 0, 0],
    (x, _y, z) => [0.5 + z * 1.5, 0.5 + x * 1.5],
  )

  // Rescue-amber waterproof aluminum upper shell with brushed metal wear.
  const shell = m.roundedBox(
    '#e47b27',
    'metal',
    [0, 0.074, 0],
    [0.405, 0.18, 0.476],
    0.046,
    2,
    [0, 0, 0],
    (x, _y, z) => [0.5 + z * 1.5, 0.5 + x * 1.5],
  )
  m.shade(shell, (_x, y) => 0.88 + 0.14 * ((y + 0.02) / 0.18))

  // Twin weathered reflective cream beacon bands across the casing.
  for (const z of [-0.15, 0.15]) {
    m.box(pale, 'canvas', [0, 0.078, z], [0.414, 0.182, 0.042])
  }

  // Chunky shock-absorbing charcoal rubber side rails.
  for (const sign of [-1, 1]) {
    m.roundedBox(tar, 'polymer', [sign * 0.196, 0.078, 0], [0.048, 0.205, 0.445], 0.016, 1)
  }

  // Recessed glazed cassette viewport & protective dark frame.
  m.roundedBox('#212c34', 'polymer', [0, 0.165, -0.01], [0.305, 0.022, 0.194], 0.016, 1)
  m.box('#30434e', 'plain', [0, 0.174, -0.01], [0.275, 0.008, 0.164])

  // Two detailed magnetic tape reels inside the viewport (outer sea-glass rim, dark tape, alloy hub).
  for (const x of [-0.074, 0.074]) {
    m.cyl('#93d1bd', 'metal', [x, 0.184, -0.01], 0.056, 0.018, 12, 0.054)
    m.cyl('#2d3940', 'polymer', [x, 0.192, -0.01], 0.044, 0.008, 10, 0.044)
    m.cyl('#c5d1d4', 'metal', [x, 0.197, -0.01], 0.022, 0.009, 8, 0.02)
    m.cyl(steel, 'metal', [x, 0.202, -0.01], 0.009, 0.005, 6, 0.009)
  }

  // Front golden beacon latch bar & twin metal waterproof clasps.
  m.box('#e8bf44', 'metal', [0, 0.172, 0.198], [0.186, 0.026, 0.036])
  for (const x of [-0.115, 0.115]) {
    m.box(steel, 'metal', [x, 0.125, 0.242], [0.036, 0.052, 0.024])
  }

  m.waterline(0.2, 0.008)
}
