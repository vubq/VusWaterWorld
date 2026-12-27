import { part, type Assembly } from '../construction/parts'
import { binding, board } from './joinery'
import { bambooSkin, driftwood, endGrain, hemp, iron, wood } from '../construction/timber'

// Deck-edge stationary fishing rig (1×1, recipe: 2 planks + 1 cord):
// driftwood deck shoes, mortised A-frame rail stanchion with notched crossbar,
// curved multi-node tapered coastal bamboo rod with hand-carved wooden line reel,
// taut braided hemp handline, weathered cork-and-terracotta float, and lead sinker.
export const rod: Assembly = {
  height: 1.38,
  parts: [
    part('Shoes', 17, [0, 1], (m, x, z) => {
      const start = m.vertexCount
      for (const s of [-1, 1])
        m.chamferBox('#523c2f', [x + s * 0.214, 0.046, z], [0.156, 0.092, 0.725], 0.014)
      m.chamferBox('#654938', [x, 0.048, z + 0.24], [0.32, 0.068, 0.125], 0.011)
      driftwood(m, start, (px, py, pz) => [0.5 + (pz - z) / 0.74, 0.5 + (px - x + py) * 1.8])
    }),
    part('Fork', 36, [0, 1], (m, x, z) => {
      for (const s of [-1, 1]) {
        board(m, [x + s * 0.214, 0.308, z - 0.02], [0.102, 0.515, 0.122], 6, '#7f583d')
        const start = m.vertexCount
        m.rod('#8d6445', [x + s * 0.214, 0.082, z + 0.245], [x + s * 0.214, 0.375, z - 0.01], 0.038, 10)
        m.rod('#724f36', [x + s * 0.214, 0.082, z - 0.255], [x + s * 0.214, 0.285, z - 0.02], 0.032, 10)
        wood(m, start, 3, (px, py, pz) => [0.5 + py * 1.6, 0.5 + (px - x + pz - z) * 1.4])
      }
      board(m, [x, 0.366, z - 0.02], [0.66, 0.086, 0.106], 2, '#a77d56')
    }),
    part('Pole', 53, [0, 2], (m, x, z) => {
      // Curved 3-segment tapered bamboo culm rod with node rings & carved hardwood butt/reel axle.
      const butt = m.vertexCount
      m.rod('#6d4a33', [x, 0.155, z + 0.335], [x, 0.39, z + 0.21], 0.056, 12, 0.048)
      m.rod('#6e4b34', [x - 0.33, 0.495, z - 0.02], [x + 0.33, 0.495, z - 0.02], 0.044, 12)
      for (const s of [-1, 1]) {
        m.cyl('#8b6243', [x + s * 0.148, 0.495, z - 0.02], 0.132, 0.034, 16, 0.132, [0, 0, Math.PI / 2])
      }
      m.rod('#835b3e', [x + 0.27, 0.495, z - 0.02], [x + 0.27, 0.59, z + 0.05], 0.018, 8)
      wood(m, butt, 5, (px, py, pz) => [0.5 + (px - x) * 1.5, 0.5 + (py + pz - z) * 1.4])

      const cap = m.vertexCount
      m.rod('#bfa075', [x, 0.145, z + 0.341], [x, 0.156, z + 0.335], 0.054, 12)
      endGrain(m, cap, (px, py) => [(px - x) / 0.054, (py - 0.15) / 0.054])

      const segs = [
        [0.39, 0.21, 0.046],
        [0.72, 0.03, 0.036],
        [1.03, -0.17, 0.025],
        [1.29, -0.4, 0.014],
      ] as const
      const cane = m.vertexCount
      for (let i = 0; i < segs.length - 1; i++) {
        const a = segs[i],
          b = segs[i + 1]
        m.rod('#9c9658', [x, a[0], z + a[1]], [x, b[0], z + b[1]], a[2], 12, b[2])
        if (i < 2) {
          const ny = b[0],
            nz = z + b[1]
          m.rod('#6b6838', [x, ny - 0.012, nz + 0.008], [x, ny + 0.012, nz - 0.008], b[2] * 1.18, 12)
        }
      }
      bambooSkin(m, cane, (_px, py, pz) => [0.5 + (py - 0.38) * 0.9, 0.5 + (pz - z) * 1.2])
    }),
    part('Handline', 84, [1, 1], (m, x, z) => {
      const lineStart = m.vertexCount
      for (let j = -2; j <= 2; j++) {
        m.cyl(
          j % 2 ? '#a98b61' : '#c9ae83',
          [x + 0.044 * j, 0.495, z - 0.02],
          0.108 - Math.abs(j) * 0.003,
          0.042,
          16,
          0.108 - Math.abs(j) * 0.003,
          [0, 0, Math.PI / 2],
        )
      }
      m.rope(
        '#c4a87d',
        [
          [x, 0.56, z + 0.06],
          [x, 0.73, z + 0.02],
          [x, 1.03, z - 0.175],
          [x, 1.285, z - 0.402],
          [x, 0.73, z - 0.406],
        ],
        0.0085,
        false,
        7,
      )
      hemp(m, lineStart, (px, py, pz) => [(px - x + py + pz - z) * 7, 0.5])

      // Contoured lathed spindle bobber float & dark iron line sinker.
      const bobber = m.vertexCount
      m.latheY(
        (t) => (t < 0.28 || t > 0.78 ? '#b54d32' : '#ded0ae'),
        [x, 0.64, z - 0.406],
        [
          [0, 0.012],
          [0.032, 0.042],
          [0.072, 0.048],
          [0.112, 0.038],
          [0.142, 0.011],
        ],
        14,
      )
      wood(m, bobber, 1, (px, py) => [0.5 + (py - 0.64) * 5, 0.5 + (px - x) * 10])

      const sinker = m.vertexCount
      m.cyl('#3c464f', [x, 0.605, z - 0.406], 0.016, 0.036, 10, 0.01)
      iron(m, sinker, (_px, py) => [0.5, 0.5 + (py - 0.6) * 10])
    }),
    part('Knots', 100, [1, 1], (m, x, z) => {
      for (const s of [-1, 1]) binding(m, x + s * 0.217, 0.368, z - 0.02, 0.056, 0.076)
    }),
  ],
}
