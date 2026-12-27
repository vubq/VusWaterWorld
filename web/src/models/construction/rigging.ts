import { Model } from '../../render/geometry'
import { entityScale } from '../../render/scale'
import { driftwood, endGrain, hemp, wood } from './timber'

// Temporary hemp guides and weathered timber survey stakes. On open water the stakes
// ride in carved cork-bark floats; on solid deck they frame the building plot cleanly.
export function rigging(floating: boolean, halfX: number, halfZ: number) {
  const m = new Model()
  const scalePeg = floating ? 0.85 : 0.76
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const x = a * halfX,
        z = b * halfZ
      if (floating) {
        const fl = m.vertexCount
        m.cyl('#6a4a36', [x, -0.165, z], 0.068, 0.242, 12, 0.058)
        driftwood(m, fl, (px, py, pz) => [0.5 + (py + 0.165) * 3, 0.5 + (px - x + pz - z) * 5])
        const band = m.vertexCount
        m.cyl('#b58f65', [x, -0.078, z], 0.066, 0.036, 12)
        hemp(m, band, (px, py, pz) => [Math.atan2(px - x, pz - z) / 6.28 + 0.5, 0.5 + (py + 0.078) * 14])
      }
      const pegH = 0.304 * scalePeg
      const pegR = 0.028 * scalePeg
      const st = m.vertexCount
      m.cyl('#8a6244', [x, 0.062 * scalePeg, z], pegR * 0.92, pegH, 10, pegR * 1.12)
      wood(m, st, (a + b + 4) & 7, (_px, py) => [py / Math.max(0.1, pegH), 0.5])
      const cap = m.vertexCount
      m.cyl('#c59f75', [x, 0.215 * scalePeg, z], pegR * 1.08, 0.008, 10)
      endGrain(m, cap, (px, _y, pz) => [(px - x) / pegR, (pz - z) / pegR])
      for (const y of [0.145 * scalePeg, 0.173 * scalePeg]) {
        const wrap = m.vertexCount
        m.cyl('#cbb084', [x, y, z], pegR * 1.32, 0.019, 10)
        hemp(m, wrap, (px, py, pz) => [Math.atan2(px - x, pz - z) / 6.28 + 0.5, 0.5 + (py - y) * 30])
      }
    }
    for (const axis of [0, 1]) {
      const span = axis ? halfZ : halfX
      const line = (t: number, h: number): [number, number, number] =>
        axis ? [a * halfX, h, t] : [t, h, a * halfZ]
      const midY = 0.074 * scalePeg
      const topY = 0.158 * scalePeg
      const mid = line(0, midY)
      const rp = m.vertexCount
      m.rope('#bfa174', [line(-span, topY), mid, line(span, topY)], 0.0115 * scalePeg, false, 7)
      hemp(m, rp, (px, py, pz) => [(px + pz) * 5, 0.5 + (py - midY) * 12])
      // Faded rust-terracotta cloth marker tag fluttering slightly from the guide line.
      const tag = m.vertexCount
      m.tri(
        '#b85733',
        line(-0.088 * scalePeg, midY + 0.022 * scalePeg),
        line(0.014 * scalePeg, midY + 0.004 * scalePeg),
        line(-0.026 * scalePeg, 0.014),
      )
      m.tri(
        '#9f4728',
        line(0.014 * scalePeg, midY + 0.004 * scalePeg),
        line(-0.088 * scalePeg, midY + 0.022 * scalePeg),
        line(-0.026 * scalePeg, 0.014),
      )
      wood(m, tag, 2, (px, py, pz) => [0.5 + (px + pz), 0.5 + py * 4])
    }
  }
  const mesh = m.mesh()
  mesh.name = 'guides'
  mesh.castShadow = false
  return mesh
}

// Weathered salvaged timber pile awaiting assembly on the free centre of the workbench plot.
export function timberStack() {
  const m = new Model()
  m.scoped([0, 0, 0], entityScale, () => {
    const tones = ['#966c49', '#b58a62', '#a67b54']
    for (let i = 0; i < 3; i++) {
      const angle = i === 2 ? -0.11 : i === 1 ? 0.05 : -0.02
      const first = m.vertexCount
      const y = 0.041 + 0.076 * i
      m.chamferBox(tones[i], [0.015 * i, y, (i - 1) * 0.018], [0.44, 0.072, 0.145], 0.012, [0, angle, 0])
      wood(m, first, i + 2, (px, _py, pz) => [0.5 + px / 0.44, 0.5 + pz / 0.15])
      m.shade(first, (_x, py) => (py < y ? 0.78 : 1))
    }
    for (const x of [-0.118, 0.144]) {
      const tie = m.vertexCount
      m.rope(
        '#c5a87c',
        [
          [x, 0.012, -0.082],
          [x, 0.232, -0.082],
          [x, 0.24, 0],
          [x, 0.232, 0.082],
          [x, 0.012, 0.082],
        ],
        0.014,
        true,
        7,
      )
      hemp(m, tie, (_px, py, pz) => [(py + pz) * 6, 0.5])
    }
  })
  const mesh = m.mesh()
  mesh.castShadow = false
  return mesh
}
