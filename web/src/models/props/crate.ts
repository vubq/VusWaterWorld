import type { Model } from '../../render/geometry'
import { wood } from '../construction/timber'

const sides = [-1, 1]
const cut = '#c69e72',
  shade = '#412e26'

export function crate(m: Model, x: number, y: number, z: number, w = 0.57) {
  const r = w * 0.5
  const t = w * 0.107
  m.box(shade, [x, y + r, z], [w * 0.91, w * 0.96, w * 0.91])
  for (const side of sides) {
    for (let i = 0; i < 5; i++) {
      const tint = ['#ac825d', '#896040', '#966b46', '#b48a64', '#946336'][i]
      const a = (i - 2) * w * 0.192
      let first = m.vertexCount
      m.box(tint, [x + a, y + r, z + side * r * 0.93], [w * 0.181, w * 0.95, t * 0.42])
      wood(m, first, i, (px, py) => [(py - y) / w, 0.5 + ((px - x - a) / t) * 0.3])
      first = m.vertexCount
      m.box(tint, [x + side * r * 0.93, y + r, z + a], [t * 0.42, w * 0.95, w * 0.181])
      wood(m, first, i + 2, (_x, py, pz) => [(py - y) / w, 0.5 + ((pz - z - a) / t) * 0.3])
    }
    for (const k of sides) {
      m.box(cut, [x + side * r, y + r, z + k * r], [t, w, t])
      m.box(cut, [x, y + r + k * (r - t * 0.5), z + side * r], [w, t, t])
      m.box('#b6895e', [x + side * r, y + r + k * (r - t * 0.5), z], [t, t, w])
    }
    m.box('#cfa670', [x, y + r, z + side * r], [w * 1.14, t, t * 0.8], [0, 0, 0.77])
  }
  for (let i = 0; i < 4; i++)
    m.box('#aa7b51', [x + (i - 1.5) * w * 0.225, y + w - 0.023, z], [w * 0.22, 0.04, w * 0.93])
}
