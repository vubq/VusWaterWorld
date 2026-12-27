import type { SalvageMesh } from './shapes'
import { plank } from './plank'

// 16 · Ván chằng dây (RADIUS = 41 cm): weathered salvaged ship plank tightly bound
// at both ends by multi-turn sun-bleached 3-ply hemp lashings, diagonal cross-frapping,
// cinched seizing knot, and a wet trailing line tail.
export function lashed(m: SalvageMesh) {
  plank(m)
  const tones = ['#a98b60', '#c7ab7f', '#b5966b']
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const z = 0.215 * side + 0.036 * i
      const turn = m.tube(
        tones[i + 1],
        'hemp',
        [
          [-0.152, -0.052, z],
          [-0.154, 0.088, z],
          [0, 0.098, z],
          [0.154, 0.088, z],
          [0.152, -0.052, z],
          [0, -0.062, z],
        ],
        0.02,
        24,
        7,
        true,
        5,
      )
      m.shade(turn, (_x, y) => (y < 0 ? 0.72 : 1))
    }
    // Diagonal seizing cross-turn locking the three wraps together.
    m.tube(
      '#9c7d55',
      'hemp',
      [
        [-0.11, 0.096, 0.215 * side - 0.044],
        [0.0, 0.11, 0.215 * side],
        [0.11, 0.096, 0.215 * side + 0.044],
      ],
      0.015,
      10,
      6,
      false,
      2,
    )
  }

  // Slack connecting bight across the plank spine & frayed trailing rope end in water.
  m.tube(
    '#bda075',
    'hemp',
    [
      [0.035, 0.102, -0.215],
      [0.088, 0.122, -0.02],
      [0.032, 0.102, 0.215],
      [-0.082, 0.092, 0.295],
      [-0.175, 0.016, 0.365],
    ],
    (t) => 0.021 - 0.004 * t,
    24,
    7,
    false,
    5,
  )
  m.waterline(0.18, 0.006)
  m.fitRadius(41)
}
