import type { SalvageMesh } from './shapes'

// 20 · Bó tre buộc (RADIUS = 41 cm): five staggered sun-cured coastal bamboo culms
// with sculpted double-ridge nodes, hollow dark pith cut ends, and dark weathered
// rattan/hemp lashing bands cinching both ends of the raft bundle.
export function reedbundle(m: SalvageMesh) {
  const culms: readonly [x: number, y: number, halfL: number, r: number, yaw: number, col: string][] = [
    [-0.145, -0.014, 0.415, 0.068, 0.022, '#7d8f43'],
    [-0.002, -0.018, 0.442, 0.072, -0.012, '#6d813a'],
    [0.142, -0.012, 0.422, 0.067, -0.025, '#899a4b'],
    [-0.072, 0.068, 0.405, 0.064, -0.018, '#97a355'],
    [0.072, 0.066, 0.412, 0.065, 0.02, '#829347'],
  ]

  for (const [x, y, h, r, yaw, col] of culms) {
    const dx = Math.sin(yaw) * h
    const a: [number, number, number] = [x - dx, y, -h]
    const b: [number, number, number] = [x + dx, y, h]
    const st = m.rod(col, 'botanical', a, b, r, 12, r * 0.92)
    m.shade(st, (_px, py) => 0.76 + 0.26 * Math.min(1, (py + 0.08) / 0.18))

    // Sculpted double-ridge culm nodes along each stalk (open-ended collars, no hidden internal discs).
    for (const nz of [-0.27, 0.03, 0.28]) {
      const t = nz + x * 0.18
      const nx = x + Math.sin(yaw) * t
      m.rod('#53632c', 'botanical', [nx, y, t - 0.012], [nx, y, t + 0.004], r * 1.07, 10, r * 1.07, true)
      m.rod('#beb46e', 'botanical', [nx, y, t + 0.004], [nx, y, t + 0.018], r * 1.08, 10, r * 1.08, true)
    }

    // Woody outer ring & recessed hollow pith at both cut ends.
    for (const s of [-1, 1]) {
      const ex = x + s * dx,
        ez = s * h
      const er = s > 0 ? r * 0.92 : r
      m.cyl('#cbb673', 'endGrain', [ex, y, ez], er * 0.96, 0.014, 10, er * 0.96, [Math.PI / 2, 0, 0])
      m.cyl('#463620', 'endGrain', [ex, y, ez + s * 0.005], er * 0.56, 0.009, 8, er * 0.56, [
        Math.PI / 2,
        0,
        0,
      ])
    }
  }

  // Twin multi-turn braided hemp/rattan bindings with cross-seizing.
  const ropeTones = ['#9a7952', '#c3a67b', '#ad8d63']
  for (const s of [-1, 1]) {
    for (const j of [-1, 0, 1]) {
      const z = s * 0.185 + 0.028 * j
      const wrap = m.tube(
        ropeTones[j + 1],
        'hemp',
        [
          [-0.218, -0.02, z],
          [-0.145, 0.128, z],
          [0, 0.142, z],
          [0.145, 0.126, z],
          [0.218, -0.02, z],
          [0.14, -0.088, z],
          [-0.14, -0.088, z],
        ],
        0.0175,
        22,
        7,
        true,
        4.5,
      )
      m.shade(wrap, (_px, py) => (py < -0.03 ? 0.72 : 1))
    }
  }

  m.waterline(0.24, 0.006)
  m.fitRadius(41)
}
