import { Model } from '../../render/geometry'

// Nose points along +X. A pale belly, dorsal fin and forked tail remain
// distinguishable through the surface even when the school turns broadside.
export function fishModel() {
  const m = new Model()
  m.gem('#175c70', [0, 0, 0], [0.34, 0.119, 0.1])
  m.gem('#81cfc4', [0.017, -0.025, 0], [0.27, 0.072, 0.094])
  m.gem('#103857', [-0.012, 0.027, 0], [0.28, 0.084, 0.089])
  m.tri('#21506a', [-0.1, 0.03, 0], [-0.03, 0.105, 0], [0.037, 0.035, 0])
  for (const sign of [-1, 1]) {
    m.tri('#4d9ca7', [0.053, 0, sign * 0.041], [-0.042, -0.027, sign * 0.087], [-0.023, 0, sign * 0.04])
    m.gem('#102f4b', [0.101, 0.015, sign * 0.033], [0.02, 0.022, 0.012])
    m.gem('#236482', [-0.179, sign * 0.026, 0], [0.12, 0.043, 0.028], [0, 0, -sign * 0.67])
  }
  return m.mesh()
}
