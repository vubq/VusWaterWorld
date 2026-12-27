import { part, type Assembly } from '../construction/parts'
import { board, binding } from './joinery'
import { driftwood, endGrain, hemp, wood } from '../construction/timber'

// Shipwright's dismantling & splitting bench (2×1, recipe: 4 planks + 2 cords):
// heavy driftwood runners, mortised X-braced timber legs, scarred 3-plank splitting
// deck, hardwood clamp cheeks with splitting wedges & prying lever bar, structural
// hemp lashings, and a draped multi-coil hank of reclaimed hemp cordage on timber pegs.
export const split: Assembly = {
  height: 0.97,
  parts: [
    part('Runners', 10, [0, 1], (m, x, z) => {
      const start = m.vertexCount
      for (const s of [-1, 1])
        m.chamferBox('#4f3a2e', [x + s * 0.634, 0.06, z], [0.162, 0.12, 0.792], 0.016)
      driftwood(m, start, (px, py, pz) => [0.5 + (pz - z) / 0.8, 0.5 + (px - x + py) * 1.5])
    }),
    part('Braces', 28, [0, 2], (m, x, z) => {
      const start = m.vertexCount
      for (const s of [-1, 1]) {
        for (const t of [-1, 1])
          m.rod(
            t < 0 ? '#7e573b' : '#8d6445',
            [x + s * 0.634, 0.088, z + t * 0.286],
            [x + s * 0.634, 0.542, z - t * 0.218],
            0.068,
            10,
            0.062,
          )
        m.cyl('#5b3e2c', [x + s * 0.634, 0.315, z + 0.034], 0.034, 0.165, 10, 0.034, [0, 0, Math.PI / 2])
      }
      m.rod('#6d4b34', [x - 0.634, 0.26, z], [x + 0.634, 0.26, z], 0.044, 10)
      wood(m, start, 3, (px, py, pz) => [0.5 + py * 1.6, 0.5 + (px - x + pz - z) * 0.9])
      m.shade(start, (_px, py) => 0.74 + 0.26 * Math.min(1, py / 0.48))
    }),
    part('Slats', 43, [0, 3], (m, x, z) => {
      const tones = ['#a47953', '#bd9268', '#ae835c']
      for (let j = -1; j <= 1; j++)
        board(m, [x, 0.566, z + j * 0.239], [1.83, 0.104, 0.224], 4 + j, tones[j + 1])
    }),
    part('Wedges', 61, [0, 4], (m, x, z) => {
      // Hardwood clamping jaws, twin pegged holdfast posts, splitting wedge & tapered pry lever.
      for (const s of [-1, 1]) {
        board(m, [x - 0.556, 0.674, z + s * 0.154], [0.43, 0.116, 0.074], 3, '#724d35')
        const peg = m.vertexCount
        m.cyl('#65442e', [x + 0.568, 0.728, z + s * 0.216], 0.05, 0.228, 12, 0.045)
        wood(m, peg, 1, (_px, py, pz) => [(py - 0.61) / 0.23, 0.5 + (pz - z) * 3])
        const cap = m.vertexCount
        m.cyl('#b89167', [x + 0.568, 0.844, z + s * 0.216], 0.044, 0.01, 12)
        endGrain(m, cap, (px, _py, pz) => [(px - x - 0.568) / 0.044, (pz - z - s * 0.216) / 0.044])
      }
      const lever = m.vertexCount
      m.chamferBox('#5c3e2b', [x - 0.36, 0.652, z], [0.16, 0.068, 0.12], 0.01, [0, 0, -0.26])
      m.rod('#7b5439', [x - 0.59, 0.688, z], [x + 0.105, 0.896, z + 0.058], 0.052, 12, 0.038)
      wood(m, lever, 6, (px, py) => [0.5 + (px - x) * 1.1, 0.5 + (py - 0.68) * 3])
    }),
    part('Lashings', 76, [1, 1], (m, x, z) => {
      for (const s of [-1, 1]) binding(m, x + s * 0.788, 0.558, z, 0.07, 0.362)
    }),
    part('Hank', 94, [1, 2], (m, x, z) => {
      const start = m.vertexCount
      const tones = ['#b2946a', '#cbb085', '#a5865d', '#c3a67b']
      for (let j = 0; j < 4; j++) {
        const y = 0.642 + 0.035 * j
        const dr = (j % 2) * 0.008
        m.rope(
          tones[j],
          [
            [x + 0.492 - dr, y, z - 0.244],
            [x + 0.565, y - 0.006, z - 0.308],
            [x + 0.642 + dr, y, z - 0.244],
            [x + 0.642 + dr, y, z + 0.244],
            [x + 0.565, y - 0.006, z + 0.308],
            [x + 0.492 - dr, y, z + 0.244],
          ],
          0.0195,
          true,
          8,
        )
      }
      // Cross cinch tying the hank together over the bench side.
      m.rope(
        '#9c7d55',
        [
          [x + 0.61, 0.625, z + 0.02],
          [x + 0.672, 0.71, z + 0.04],
          [x + 0.655, 0.79, z],
          [x + 0.61, 0.76, z - 0.03],
        ],
        0.014,
        false,
        7,
      )
      hemp(m, start, (px, py, pz) => [(px - x + py + pz - z) * 5.2, 0.5 + (py - 0.7) * 4])
    }),
  ],
}
