import type { Model, Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { wood, hemp } from '../construction/timber'
import { crate } from '../props/crate'
import { roof, post, end, peak, eave, pitch } from './storageRoof'

const sides = [-1, 1]
const teak = '#684d3b',
  cut = '#c89e70',
  shade = '#352926',
  flax = '#d6bc8e'

function cargo(m: Model, x: number, z: number) {
  const contents = m.vertexCount
  // Stored goods, separate from the structure. An open front and side
  // keep the raised floor, shelf and supplies legible at gameplay zoom.
  for (const s of sides) m.box(shade, [x + s * 0.52, 0.39, z - 0.395], [0.08, 0.5, 0.32])
  m.box('#956843', [x, 0.65, z - 0.39], [1.38, 0.066, 0.37])
  crate(m, x - 0.342, 0.683, z - 0.38, 0.355)
  crate(m, x - 0.37, 0.15, z + 0.277, 0.545)
  for (let i = 0; i < 3; i++)
    m.box(
      i === 1 ? '#be733b' : cut,
      [x + 0.323, 0.73 + 0.088 * i, z - 0.385],
      [0.53, 0.081, 0.28],
      [0, 0.05 * (i - 1), 0],
    )
  m.box(flax, [x + 0.238, 0.81, z - 0.385], [0.052, 0.271, 0.31])
  // A small stave barrel with rope hoops.
  const px = x + 0.323,
    pz = z + 0.248
  for (const s of sides) {
    const first = m.vertexCount
    m.cyl(
      s < 0 ? '#694736' : '#926344',
      [px, 0.472 + s * 0.157, pz],
      s < 0 ? 0.208 : 0.247,
      0.316,
      12,
      s < 0 ? 0.247 : 0.208,
    )
    wood(m, first, 6, (x, y, z) => [(y - 0.155) / 0.635, 0.5 + (x - px - z + pz) * 1.4])
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6
      const point = (r: number, y: number): Point => [
        px + r * Math.sin(angle),
        y,
        pz + r * Math.cos(angle),
      ]
      m.rod('#462731', point(0.247, 0.471), point(0.209, 0.471 + s * 0.313), 0.007, 4)
    }
    for (const dy of [0.176, 0.214])
      m.cyl(dy === 0.176 ? '#ac855b' : flax, [px, 0.472 + s * dy, pz], 0.239, 0.036, 12)
  }
  m.cyl('#c49f75', [px, 0.792, pz], 0.179, 0.02, 12)
  m.cyl(teak, [px + 0.073, 0.808, pz + 0.035], 0.03, 0.015, 7)
  // Shade the back of the shelf and the feet of the crates inside the shed.
  m.shade(
    contents,
    (_x, y, pz) =>
      (0.44 + 0.56 * Math.min(1, (pz - z + 0.65) / 1.12)) * Math.min(1, 0.36 + 1.55 * (y - 0.13)),
  )
  // A spare coil hangs from the supported side rail.
  m.rod(teak, [x + 0.7, 0.84, z - 0.122], [x + 0.83, 0.84, z - 0.122], 0.038, 7)
  for (let j = 0; j < 4; j++) {
    const dx = 0.738 + j * 0.032
    const point = (i: number): Point => {
      const angle = (i * Math.PI) / 6
      const half = 0.104 + 0.02 * j - 0.022 * Math.cos(angle)
      return [
        x + dx + 0.007 * Math.sin(2 * angle + j),
        0.656 + (0.182 + 0.005 * j) * Math.cos(angle),
        z - 0.122 + half * Math.sin(angle),
      ]
    }
    m.rope(
      j % 2 ? flax : '#cd9e6b',
      Array.from({ length: 12 }, (_, i) => point(i)),
      0.019,
      true,
    )
  }
  for (const y of [0.756, 0.782]) {
    m.rope(
      '#e6be8b',
      [
        [x + 0.73, y, z - 0.235],
        [x + 0.845, y, z - 0.255],
        [x + 0.864, y, z - 0.127],
        [x + 0.847, y, z + 0.015],
        [x + 0.73, y, z - 0.02],
      ],
      0.014,
    )
  }
  m.rope(
    flax,
    [
      [x + 0.825, 0.76, z - 0.17],
      [x + 0.858, 0.66, z - 0.2],
      [x + 0.843, 0.42, z - 0.205],
      [x + 0.826, 0.359, z - 0.17],
    ],
    0.014,
  )
}

export const storage: Assembly = {
  height: 1.89,
  parts: [
    part('Skids', 10, [0, 2], (m, x, z) => {
      for (const a of [-0.672, 0, 0.672]) m.box(shade, [x + a, 0.042, z], [0.127, 0.084, 1.446])
      for (const s of sides) m.box(teak, [x, 0.085, z + s * 0.588], [1.66, 0.064, 0.117])
    }),
    part('Pallet', 22, [0, 4], (m, x, z) => {
      const tones = ['#bb855e', '#cf9c6f', '#c28d66', '#dcad7c', '#c29066', '#c89970', '#b4825b']
      tones.forEach((c, i) => {
        const first = m.vertexCount
        const cz = z + (i - 3) * 0.21
        m.box(c, [x, 0.123, cz], [1.69 + (i % 2) * 0.025, 0.066, 0.199])
        wood(m, first, i, (px, _y, pz) => [0.5 + (px - x) / 1.72, 0.5 + (pz - cz) / 0.199])
      })
      for (const s of sides) {
        const first = m.vertexCount
        m.box('#865939', [x, 0.137, z + s * 0.724], [1.72, 0.112, 0.052])
        wood(m, first, 1, (px, y) => [0.5 + (px - x) / 1.72, 0.5 + (y - 0.137) / 0.112])
        m.box(cut, [x, 0.193, z + s * 0.724], [1.72, 0.016, 0.055])
      }
    }),
    part('Posts', 36, [0, 6], (m, x, z) => {
      for (const a of sides)
        for (const b of sides) {
          const px = x + a * post,
            pz = z + b * end
          const first = m.vertexCount
          m.cyl(a === b ? '#906343' : '#724c34', [px, 0.695, pz], 0.072, 1.1, 12, 0.062)
          wood(m, first, 4, (u, y, v) => [(y - 0.145) / 1.1, 0.5 + (u - px - v + pz) * 5])
          m.cyl(shade, [px, 0.235, pz], 0.089, 0.16, 8, 0.08)
          m.cyl(cut, [px, 1.247, pz], 0.064, 0.022, 8)
        }
    }),
    part('Braces', 50, [0, 8], (m, x, z) => {
      for (const [i, c] of ['#805738', '#a5774e', '#885f41', '#af8056'].entries()) {
        const y = 0.3 + i * 0.211
        const span = 1.52 + (i % 2) * 0.036
        const first = m.vertexCount
        m.box(c, [x, y, z - 0.664], [span, 0.195, 0.056])
        wood(m, first, i + 3, (u, h) => [0.5 + (u - x) / span, 0.5 + (h - y) / 0.195])
        if (i < 3) {
          const side = m.vertexCount
          m.box(c, [x - 0.77, y, z], [0.053, 0.195, 1.255])
          wood(m, side, i + 1, (_u, h, v) => [0.5 + (v - z) / 1.255, 0.5 + (h - y) / 0.195])
        }
        m.shade(first, (_u, h) => (h > y ? 0.8 : 1) * (1 - i * 0.05))
      }
      for (const s of sides) {
        const first = m.vertexCount
        m.box('#c59661', [x + s * 0.348, 0.615, z - 0.708], [0.091, 0.999, 0.054], [0, 0, -s * 0.71])
        wood(m, first, 3 + s, (u, h) => {
          const dx = u - x - s * 0.348,
            dy = h - 0.615
          return [
            0.5 + dy * Math.cos(0.71) + s * dx * Math.sin(0.71),
            0.5 + (dx * Math.cos(0.71) - s * dy * Math.sin(0.71)) / 0.091,
          ]
        })
        m.rod(teak, [x + s * post, 0.917, z + end], [x + s * 0.45, eave, z + end], 0.041, 7)
        m.rod(teak, [x + post, 0.929, z + s * end], [x + post, eave, z + s * 0.33], 0.04, 7)
      }
      const rails = m.vertexCount
      m.box('#985732', [x + 0.723, 0.255, z], [0.06, 0.129, 1.22])
      m.box(teak, [x + 0.697, 0.84, z], [0.072, 0.094, 2 * end])
      wood(m, rails, 2, (_u, h, v) => [
        0.5 + (v - z) / (2 * end),
        0.5 + (h < 0.5 ? h - 0.255 : h - 0.84) * 7,
      ])
    }),
    part('Rafters', 64, [0, 10], (m, x, z) => {
      for (const s of sides) {
        m.rod(teak, [x - 0.907, eave, z + s * end], [x + 0.907, eave, z + s * end], 0.068, 8)
        m.rod(teak, [x + s * post, eave, z - 0.677], [x + s * post, eave, z + 0.677], 0.061, 8)
        m.rod('#75523a', [x + s * post, eave, z], [x + s * post, peak, z], 0.045, 7)
        for (const a of [-post, 0, post]) {
          m.rod('#704d34', [x + a, peak, z], [x + a, peak - pitch * 0.765, z + s * 0.765], 0.054, 7)
        }
      }
      m.rod(shade, [x - 1, peak, z], [x + 1, peak, z], 0.074, 9)
      for (const s of sides) m.rod(cut, [x + s, peak, z], [x + s * 1.012, peak, z], 0.052, 9)
    }),
    part('Lashings', 74, [1, 2], (m, x, z) => {
      for (const a of sides)
        for (const b of sides) {
          const px = x + a * post,
            pz = z + b * end
          for (const y of [0.31, 0.344, 1.105, 1.143, 1.181]) {
            const first = m.vertexCount
            m.cyl('#d9bc8a', [px, y, pz], 0.089, 0.035, 12)
            hemp(m, first, (u, h, v) => [0.5 + Math.atan2(u - px, v - pz) / 6.4, 0.5 + (h - y) / 0.035])
          }
          m.rod(flax, [px + 0.085 * a, 1.19, pz], [px + 0.048 * a, 1.086, pz + b * 0.08], 0.015)
          m.rod('#cf9d6a', [px + 0.078 * a, 1.08, pz], [px + 0.044 * a, 1.19, pz + b * 0.08], 0.015)
          if (b < 0) {
            // Visible turns around the brace and backing boards on the closed face.
            for (const y of [0.897, 0.929]) {
              m.rope(
                flax,
                [
                  [px - a * 0.134, y, pz - 0.055],
                  [px - a * 0.123, y, pz - 0.132],
                  [px + a * 0.015, y, pz - 0.117],
                  [px + a * 0.073, y, pz - 0.04],
                  [px + a * 0.064, y, pz + 0.01],
                ],
                0.014,
              )
            }
          }
          for (const y of [0.123, 0.166]) m.box(flax, [px, y, z + b * 0.723], [0.077, 0.034, 0.073])
        }
    }),
    part('Roof', 86, [1, 3], roof),
    part('Racks', 96, [1, 4], cargo),
  ],
}
