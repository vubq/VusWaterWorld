import type { Model } from '../../render/geometry'
import { endGrain, wood } from '../construction/timber'

const sides = [-1, 1]
const cut = '#bd966c',
  shade = '#34251f'

// Slatted shipboard stowage crate with chamfered corner battens, diagonal braces,
// recessed plank walls, and lid end-grain. All UV projectors are strictly local to (x, y, z).
export function crate(m: Model, x: number, y: number, z: number, w = 0.57) {
  const r = w * 0.5
  const t = w * 0.105
  const bev = t * 0.18
  const core = m.vertexCount
  m.box(shade, [x, y + r, z], [w * 0.9, w * 0.95, w * 0.9])
  wood(m, core, 0, (px, py) => [(px - x) / w + 0.5, (py - y) / w])

  for (const side of sides) {
    for (let i = 0; i < 5; i++) {
      const tint = ['#a67e59', '#875f40', '#946a47', '#b08762', '#8f613b'][i]
      const a = (i - 2) * w * 0.192
      let first = m.vertexCount
      m.chamferBox(tint, [x + a, y + r, z + side * r * 0.93], [w * 0.178, w * 0.94, t * 0.42], bev * 0.6)
      wood(m, first, i, (px, py) => [(py - y) / w, 0.5 + ((px - x - a) / t) * 0.3])
      first = m.vertexCount
      m.chamferBox(tint, [x + side * r * 0.93, y + r, z + a], [t * 0.42, w * 0.94, w * 0.178], bev * 0.6)
      wood(m, first, i + 2, (_x, py, pz) => [(py - y) / w, 0.5 + ((pz - z - a) / t) * 0.3])
    }
    for (const k of sides) {
      let f = m.vertexCount
      m.chamferBox(cut, [x + side * r, y + r, z + k * r], [t, w, t], bev)
      wood(m, f, 4, (_px, py, pz) => [(py - y) / w, 0.5 + (pz - z - k * r) / t])
      f = m.vertexCount
      m.chamferBox(cut, [x, y + r + k * (r - t * 0.5), z + side * r], [w, t, t], bev)
      wood(m, f, 5, (px, py) => [0.5 + (px - x) / w, 0.5 + (py - y - r) / w])
      f = m.vertexCount
      m.chamferBox('#ae8359', [x + side * r, y + r + k * (r - t * 0.5), z], [t, t, w], bev)
      wood(m, f, 6, (_px, py, pz) => [0.5 + (pz - z) / w, 0.5 + (py - y - r) / w])
    }
    const diag = m.vertexCount
    m.chamferBox(
      '#c49b68',
      [x, y + r, z + side * r],
      [w * 1.13, t * 0.92, t * 0.78],
      bev * 0.7,
      [0, 0, 0.77],
    )
    wood(m, diag, 3, (px, py) => [0.5 + (px - x) / w, 0.5 + (py - y) / w])
  }
  for (let i = 0; i < 4; i++) {
    const lx = x + (i - 1.5) * w * 0.225
    const lid = m.vertexCount
    m.chamferBox('#a4774f', [lx, y + w - 0.021, z], [w * 0.214, 0.042, w * 0.93], bev * 0.6)
    wood(m, lid, i + 1, (_px, _py, pz) => [0.5 + (pz - z) / w, 0.5])
    for (const s of sides) {
      const cap = m.vertexCount
      m.box('#b78c62', [lx, y + w - 0.021, z + s * w * 0.464], [w * 0.18, 0.03, 0.006])
      endGrain(m, cap, (px, py) => [((px - lx) / w) * 8, ((py - y - w + 0.021) / 0.04) * 2])
    }
  }
}
