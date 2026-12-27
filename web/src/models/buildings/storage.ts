import type { Model, Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { driftwood, endGrain, hemp, wood } from '../construction/timber'
import { crate } from '../props/crate'
import { roof, post, end, peak, eave, pitch } from './storageRoof'

const sides = [-1, 1]
const teak = '#664b39',
  cut = '#c2986b',
  shade = '#312522',
  flax = '#ccb184'

function cargo(m: Model, x: number, z: number) {
  const contents = m.vertexCount
  // Stored goods, separate from the structure. An open front and side
  // keep the raised floor, shelf and supplies legible at gameplay zoom.
  for (const s of sides) {
    const up = m.vertexCount
    m.chamferBox(shade, [x + s * 0.52, 0.39, z - 0.395], [0.08, 0.5, 0.32], 0.01)
    wood(m, up, 1, (_px, py, pz) => [(py - 0.14) / 0.5, 0.5 + (pz - z + 0.395) / 0.32])
  }
  const shelf = m.vertexCount
  m.chamferBox('#926642', [x, 0.65, z - 0.39], [1.38, 0.066, 0.37], 0.011)
  wood(m, shelf, 5, (px, _py, pz) => [0.5 + (px - x) / 1.38, 0.5 + (pz - z + 0.39) / 0.37])
  crate(m, x - 0.342, 0.683, z - 0.38, 0.355)
  crate(m, x - 0.37, 0.15, z + 0.277, 0.545)
  for (let i = 0; i < 3; i++) {
    const st = m.vertexCount
    m.chamferBox(
      i === 1 ? '#b26e3c' : cut,
      [x + 0.323, 0.73 + 0.088 * i, z - 0.385],
      [0.53, 0.08, 0.28],
      0.01,
      [0, 0.05 * (i - 1), 0],
    )
    wood(m, st, i + 2, (px, _py, pz) => [0.5 + (px - x - 0.323) / 0.53, 0.5 + (pz - z + 0.385) / 0.28])
  }
  const strap = m.vertexCount
  m.chamferBox(flax, [x + 0.238, 0.81, z - 0.385], [0.048, 0.272, 0.305], 0.008)
  hemp(m, strap, (_px, py, pz) => [(py + pz - z) * 4, 0.5])

  // A small stave barrel with braided rope hoops.
  const px = x + 0.323,
    pz = z + 0.248
  for (const s of sides) {
    const first = m.vertexCount
    m.cyl(
      s < 0 ? '#694736' : '#8f6244',
      [px, 0.472 + s * 0.157, pz],
      s < 0 ? 0.208 : 0.247,
      0.316,
      16,
      s < 0 ? 0.247 : 0.208,
    )
    wood(m, first, 6, (ux, uy, uz) => [(uy - 0.155) / 0.635, 0.5 + (ux - px - uz + pz) * 1.4])
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6
      const point = (r: number, y: number): Point => [
        px + r * Math.sin(angle),
        y,
        pz + r * Math.cos(angle),
      ]
      const seam = m.vertexCount
      m.rod('#42272c', point(0.247, 0.471), point(0.209, 0.471 + s * 0.313), 0.0065, 6)
      wood(m, seam, 0, (_ux, uy) => [(uy - 0.155) / 0.635, 0.5])
    }
    for (const dy of [0.176, 0.214]) {
      const hoop = m.vertexCount
      m.cyl(dy === 0.176 ? '#a7835b' : flax, [px, 0.472 + s * dy, pz], 0.24, 0.035, 16)
      hemp(m, hoop, (ux, uy, uz) => [
        0.5 + Math.atan2(ux - px, uz - pz) / (Math.PI * 2),
        0.5 + (uy - (0.472 + s * dy)) / 0.035,
      ])
    }
  }
  const lid = m.vertexCount
  m.cyl('#be9970', [px, 0.792, pz], 0.179, 0.02, 16)
  wood(m, lid, 4, (ux, _uy, uz) => [0.5 + (ux - px) / 0.36, 0.5 + (uz - pz) / 0.36])
  const bung = m.vertexCount
  m.cyl(teak, [px + 0.073, 0.808, pz + 0.035], 0.03, 0.015, 10)
  endGrain(m, bung, (ux, _uy, uz) => [(ux - px - 0.073) / 0.03, (uz - pz - 0.035) / 0.03])

  // Shade the back of the shelf and the feet of the crates inside the shed.
  m.shade(
    contents,
    (_x, y, uz) =>
      (0.42 + 0.58 * Math.min(1, (uz - z + 0.65) / 1.12)) * Math.min(1, 0.34 + 1.55 * (y - 0.13)),
  )

  // A spare coil of weathered hemp hangs from a carved peg on the side rail.
  const peg = m.vertexCount
  m.rod(teak, [x + 0.7, 0.84, z - 0.122], [x + 0.83, 0.84, z - 0.122], 0.036, 10)
  wood(m, peg, 3, (ux) => [0.5 + (ux - x - 0.76) / 0.14, 0.5])
  const coilStart = m.vertexCount
  for (let j = 0; j < 4; j++) {
    const dx = 0.738 + j * 0.031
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
      j % 2 ? flax : '#b89468',
      Array.from({ length: 12 }, (_, i) => point(i)),
      0.0185,
      true,
      8,
    )
  }
  for (const y of [0.756, 0.782]) {
    m.rope(
      '#d4b487',
      [
        [x + 0.73, y, z - 0.235],
        [x + 0.845, y, z - 0.255],
        [x + 0.864, y, z - 0.127],
        [x + 0.847, y, z + 0.015],
        [x + 0.73, y, z - 0.02],
      ],
      0.0135,
      false,
      7,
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
    0.0135,
    false,
    7,
  )
  hemp(m, coilStart, (_ux, uy, uz) => [(uy + uz - z) * 5, 0.5])
}

export const storage: Assembly = {
  height: 1.89,
  parts: [
    part('Skids', 10, [0, 2], (m, x, z) => {
      const start = m.vertexCount
      for (const a of [-0.672, 0, 0.672])
        m.chamferBox('#48362e', [x + a, 0.042, z], [0.127, 0.084, 1.446], 0.014)
      for (const s of sides) m.chamferBox(teak, [x, 0.085, z + s * 0.588], [1.66, 0.064, 0.117], 0.012)
      driftwood(m, start, (px, py, pz) => [0.5 + (px - x + pz - z) * 0.45, 0.5 + py * 3])
      m.shade(start, (_px, py) => 0.72 + 0.28 * Math.min(1, py / 0.11))
    }),
    part('Pallet', 22, [0, 4], (m, x, z) => {
      const tones = ['#b7825c', '#c9976b', '#be8a63', '#d4a677', '#bc8b62', '#c3946c', '#b07f59']
      tones.forEach((c, i) => {
        const first = m.vertexCount
        const cz = z + (i - 3) * 0.21
        m.chamferBox(c, [x, 0.123, cz], [1.69 + (i % 2) * 0.025, 0.066, 0.197], 0.011)
        wood(m, first, i, (px, _y, pz) => [0.5 + (px - x) / 1.72, 0.5 + (pz - cz) / 0.197])
      })
      for (const s of sides) {
        const first = m.vertexCount
        m.chamferBox('#835738', [x, 0.137, z + s * 0.724], [1.72, 0.112, 0.052], 0.009)
        m.box(cut, [x, 0.193, z + s * 0.724], [1.71, 0.015, 0.053])
        wood(m, first, 1, (px, y) => [0.5 + (px - x) / 1.72, 0.5 + (y - 0.137) / 0.112])
      }
    }),
    part('Posts', 36, [0, 6], (m, x, z) => {
      for (const a of sides)
        for (const b of sides) {
          const px = x + a * post,
            pz = z + b * end
          const first = m.vertexCount
          m.cyl(a === b ? '#8d6142' : '#704b33', [px, 0.695, pz], 0.072, 1.1, 14, 0.062)
          wood(m, first, 4, (u, y, v) => [(y - 0.145) / 1.1, 0.5 + (u - px - v + pz) * 5])
          const boot = m.vertexCount
          m.cyl(shade, [px, 0.235, pz], 0.088, 0.16, 12, 0.079)
          driftwood(m, boot, (u, y, v) => [(y - 0.155) / 0.16, 0.5 + (u - px + v - pz) * 4])
          const cap = m.vertexCount
          m.cyl(cut, [px, 1.247, pz], 0.063, 0.022, 12)
          endGrain(m, cap, (u, _y, v) => [(u - px) / 0.063, (v - pz) / 0.063])
        }
    }),
    part('Braces', 50, [0, 8], (m, x, z) => {
      for (const [i, c] of ['#7d5537', '#a1744d', '#855c3f', '#aa7c54'].entries()) {
        const y = 0.3 + i * 0.211
        const span = 1.52 + (i % 2) * 0.036
        const first = m.vertexCount
        m.chamferBox(c, [x, y, z - 0.664], [span, 0.193, 0.056], 0.009)
        wood(m, first, i + 3, (u, h) => [0.5 + (u - x) / span, 0.5 + (h - y) / 0.193])
        if (i < 3) {
          const side = m.vertexCount
          m.chamferBox(c, [x - 0.77, y, z], [0.053, 0.193, 1.255], 0.009)
          wood(m, side, i + 1, (_u, h, v) => [0.5 + (v - z) / 1.255, 0.5 + (h - y) / 0.193])
        }
        m.shade(first, (_u, h) => (h > y ? 0.82 : 1) * (1 - i * 0.045))
      }
      for (const s of sides) {
        const first = m.vertexCount
        m.chamferBox('#be915f', [x + s * 0.348, 0.615, z - 0.708], [0.091, 0.999, 0.054], 0.009, [
          0,
          0,
          -s * 0.71,
        ])
        wood(m, first, 3 + s, (u, h) => {
          const dx = u - x - s * 0.348,
            dy = h - 0.615
          return [
            0.5 + dy * Math.cos(0.71) + s * dx * Math.sin(0.71),
            0.5 + (dx * Math.cos(0.71) - s * dy * Math.sin(0.71)) / 0.091,
          ]
        })
        const kneebrace = m.vertexCount
        m.rod(teak, [x + s * post, 0.917, z + end], [x + s * 0.45, eave, z + end], 0.04, 10)
        m.rod(teak, [x + post, 0.929, z + s * end], [x + post, eave, z + s * 0.33], 0.04, 10)
        wood(m, kneebrace, 5, (u, h, v) => [0.5 + (u - x + v - z) * 0.6, 0.5 + (h - 0.92) * 2])
      }
      const rails = m.vertexCount
      m.chamferBox('#925633', [x + 0.723, 0.255, z], [0.06, 0.128, 1.22], 0.009)
      m.chamferBox(teak, [x + 0.697, 0.84, z], [0.072, 0.094, 2 * end], 0.009)
      wood(m, rails, 2, (_u, h, v) => [
        0.5 + (v - z) / (2 * end),
        0.5 + (h < 0.5 ? h - 0.255 : h - 0.84) * 7,
      ])
    }),
    part('Rafters', 64, [0, 10], (m, x, z) => {
      const start = m.vertexCount
      for (const s of sides) {
        m.rod(teak, [x - 0.907, eave, z + s * end], [x + 0.907, eave, z + s * end], 0.066, 12)
        m.rod(teak, [x + s * post, eave, z - 0.677], [x + s * post, eave, z + 0.677], 0.06, 12)
        m.rod('#735039', [x + s * post, eave, z], [x + s * post, peak, z], 0.045, 10)
        for (const a of [-post, 0, post]) {
          m.rod('#6d4b33', [x + a, peak, z], [x + a, peak - pitch * 0.765, z + s * 0.765], 0.052, 10)
        }
      }
      m.rod(shade, [x - 1, peak, z], [x + 1, peak, z], 0.072, 12)
      wood(m, start, 6, (u, h, v) => [0.5 + (u - x) * 0.45, 0.5 + (v - z + h - eave) * 0.6])
      for (const s of sides) {
        const cap = m.vertexCount
        m.rod(cut, [x + s, peak, z], [x + s * 1.012, peak, z], 0.052, 12)
        endGrain(m, cap, (_u, h, v) => [(h - peak) / 0.052, (v - z) / 0.052])
      }
    }),
    part('Lashings', 74, [1, 2], (m, x, z) => {
      for (const a of sides)
        for (const b of sides) {
          const px = x + a * post,
            pz = z + b * end
          for (const y of [0.31, 0.344, 1.105, 1.143, 1.181]) {
            const first = m.vertexCount
            m.cyl('#ceb385', [px, y, pz], 0.089, 0.034, 14)
            hemp(m, first, (u, h, v) => [0.5 + Math.atan2(u - px, v - pz) / 6.4, 0.5 + (h - y) / 0.034])
          }
          const xWrap = m.vertexCount
          m.rod(flax, [px + 0.085 * a, 1.19, pz], [px + 0.048 * a, 1.086, pz + b * 0.08], 0.015, 8)
          m.rod('#c49566', [px + 0.078 * a, 1.08, pz], [px + 0.044 * a, 1.19, pz + b * 0.08], 0.015, 8)
          if (b < 0) {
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
                false,
                7,
              )
            }
          }
          for (const y of [0.123, 0.166])
            m.chamferBox(flax, [px, y, z + b * 0.723], [0.077, 0.034, 0.073], 0.008)
          hemp(m, xWrap, (u, h, v) => [(u - px + h + v - pz) * 6, 0.5])
        }
    }),
    part('Roof', 86, [1, 3], roof),
    part('Racks', 96, [1, 4], cargo),
  ],
}
