import { part, type Assembly } from '../construction/parts'
import { board, binding } from './joinery'
import { driftwood, endGrain, hemp, iron, metal, wood } from '../construction/timber'

const ends = [-1, 1]

// Hand-built salvaged joinery & sheet-metal forming workbench (2×1):
// driftwood skids, mortised A-frame trestles with angled knee braces, lower tool shelf,
// weathered 3-plank worktop with hardwood bench-dog stops, heavy timber screw-press gantry,
// wooden spindle rope reel wound with braided hemp, and brushed aluminum sheet-bending rollers.
export const crafting: Assembly = {
  height: 1.02,
  parts: [
    part('Feet', 9, [0, 1], (m, x, z) => {
      const start = m.vertexCount
      for (const s of ends) {
        m.chamferBox('#4f392e', [x + s * 0.69, 0.052, z], [0.215, 0.104, 0.72], 0.016)
        for (const t of ends)
          m.chamferBox('#3c2b24', [x + s * 0.69, 0.022, z + t * 0.275], [0.23, 0.044, 0.14], 0.008)
      }
      driftwood(m, start, (px, py, pz) => [0.5 + (pz - z) / 0.74, 0.5 + (px - x + py) * 1.4])
    }),
    part('Trestles', 21, [0, 2], (m, x, z) => {
      const start = m.vertexCount
      for (const s of ends)
        for (const t of ends) {
          const a = x + 0.69 * s,
            b = z + 0.241 * t
          m.chamferBox('#7c563b', [a, 0.312, b], [0.136, 0.485, 0.126], 0.014, [t * -0.04, 0, 0])
          m.chamferBox('#543a2b', [a, 0.128, b], [0.156, 0.058, 0.146], 0.01)
          m.rod('#946a49', [a, 0.21, b], [x + 0.31 * s, 0.505, b], 0.046, 10, 0.04)
        }
      for (const s of ends) {
        m.chamferBox('#6a4832', [x + 0.69 * s, 0.26, z], [0.095, 0.082, 0.46], 0.012)
      }
      wood(m, start, 2, (px, py, pz) => [0.5 + py * 1.6, 0.5 + (px - x + pz - z) * 0.8])
      m.shade(start, (_px, py) => 0.74 + 0.26 * Math.min(1, py / 0.48))
    }),
    part('Rails', 36, [0, 3], (m, x, z) => {
      for (const s of ends) board(m, [x, 0.476, z + s * 0.242], [1.79, 0.105, 0.098], 2 + s, '#775138')
      board(m, [x - 0.04, 0.222, z - 0.072], [1.34, 0.064, 0.142], 5, '#8e6646')
      board(m, [x + 0.03, 0.222, z + 0.076], [1.32, 0.064, 0.138], 6, '#9c724f')
    }),
    part('Worktop', 51, [0, 5], (m, x, z) => {
      const tones = ['#a87d56', '#c1966d', '#b2875f']
      for (let i = -1; i <= 1; i++) {
        board(
          m,
          [x + i * 0.012, 0.566, z + i * 0.238],
          [1.9 + 0.028 * i, 0.092, 0.228],
          5 + i,
          tones[i + 1],
        )
        for (const s of ends) {
          const peg = m.vertexCount
          m.cyl('#53392a', [x + s * 0.69, 0.614, z + i * 0.238], 0.018, 0.01, 10)
          endGrain(m, peg, (px, _y, pz) => [(px - (x + s * 0.69)) * 45, (pz - (z + i * 0.238)) * 45])
        }
      }
      // Raised hardwood bench dogs & planing stop bar on the worktop.
      const dogs = m.vertexCount
      m.chamferBox('#6d4b34', [x + 0.16, 0.625, z - 0.21], [0.055, 0.038, 0.19], 0.007)
      m.chamferBox('#7c563c', [x + 0.18, 0.622, z + 0.22], [0.16, 0.032, 0.052], 0.007)
      wood(m, dogs, 1, (px, _py, pz) => [0.5 + (px - x), 0.5 + (pz - z)])
    }),
    part('PressFrame', 64, [0, 6], (m, x, z) => {
      for (const s of ends) {
        board(m, [x - 0.48 + s * 0.272, 0.76, z - 0.082], [0.092, 0.336, 0.175], 2, '#7d563b')
        board(m, [x + 0.555, 0.67, z + s * 0.176], [0.52, 0.094, 0.074], 6, '#885f42')
      }
      board(m, [x - 0.48, 0.935, z - 0.082], [0.74, 0.094, 0.212], 7, '#9e734e')
      // Central timber compression screw & cross T-bar handle on top of the press beam.
      const screw = m.vertexCount
      m.cyl('#684630', [x - 0.48, 0.94, z - 0.082], 0.034, 0.17, 12)
      m.rod('#8a6042', [x - 0.61, 1.015, z - 0.082], [x - 0.35, 1.015, z - 0.082], 0.022, 10)
      wood(m, screw, 4, (px, py) => [0.5 + (px - x + 0.48) * 3, 0.5 + (py - 0.94) * 4])
    }),
    part('Hitches', 75, [1, 1], (m, x, z) => {
      for (const s of ends) binding(m, x + s * 0.848, 0.523, z, 0.103, 0.358)
    }),
    part('Spool', 85, [1, 2], (m, x, z) => {
      // Turned wooden reel flanges + multi-layer wound braided hemp spool & trailing tail.
      const hub = m.vertexCount
      m.cyl('#6e4b34', [x + 0.565, 0.692, z], 0.148, 0.02, 16)
      m.cyl('#7a553c', [x + 0.565, 0.624, z], 0.148, 0.02, 16)
      m.cyl('#523828', [x + 0.565, 0.72, z], 0.032, 0.048, 12)
      wood(m, hub, 3, (px, _py, pz) => [0.5 + (px - x - 0.565) * 3, 0.5 + (pz - z) * 3])

      const cordage = m.vertexCount
      for (let i = 0; i < 3; i++) {
        m.cyl(
          i === 1 ? '#cbb085' : '#b4966b',
          [x + 0.565, 0.642 + i * 0.021, z],
          0.128 - (i % 2) * 0.005,
          0.022,
          18,
        )
      }
      for (let i = 0; i < 2; i++)
        m.rope(
          i ? '#c7ab80' : '#ad8e64',
          [
            [x + 0.435, 0.635, z + 0.115],
            [x + 0.415, 0.585, z + 0.31],
            [x + 0.455, 0.41, z + 0.39],
            [x + 0.605, 0.335, z + 0.375],
            [x + 0.665, 0.545, z + 0.305],
            [x + 0.59, 0.655, z + 0.13],
          ],
          0.0185 + i * 0.003,
          false,
          8,
        )
      hemp(m, cordage, (px, py, pz) => [
        Math.atan2(px - x - 0.565, pz - z) / (Math.PI * 2) + py * 3,
        0.5 + (py - 0.5) * 2,
      ])
    }),
    part('Rollers', 95, [2, 1], (m, x, z) => {
      // Forged iron anvil/forming bed plate + dual brushed salvaged-aluminum rollers + hand crank.
      const bed = m.vertexCount
      m.chamferBox('#3e4952', [x - 0.48, 0.629, z - 0.022], [0.475, 0.036, 0.605], 0.008)
      for (const s of ends)
        for (const y of [0.715, 0.845])
          m.cyl('#353f48', [x - 0.48 + s * 0.315, y, z - 0.082], 0.048, 0.042, 14, 0.048, [
            0,
            0,
            Math.PI / 2,
          ])
      m.rod('#3b454e', [x - 0.828, 0.845, z - 0.082], [x - 0.828, 0.962, z + 0.086], 0.024, 10)
      for (let i = 0; i < 5; i++)
        m.box('#2e373f', [x - 0.245 + i * 0.088, 0.616, z + 0.324], [0.013, 0.008, i % 2 ? 0.042 : 0.07])
      iron(m, bed, (px, py, pz) => [0.5 + (px - x + 0.48) * 1.6, 0.5 + (pz - z + py) * 1.4])

      const rolls = m.vertexCount
      for (let i = 0; i < 2; i++) {
        const y = 0.715 + i * 0.13
        m.rod(i ? '#b8c8cb' : '#8da0a6', [x - 0.764, y, z - 0.082], [x - 0.204, y, z - 0.082], 0.062, 18)
        for (const gx of [-0.63, -0.48, -0.33])
          m.cyl('#71838a', [x + gx, y, z - 0.082], 0.065, 0.016, 16, 0.065, [0, 0, Math.PI / 2])
      }
      metal(m, rolls, (px, py, pz) => [0.5 + (px - x + 0.48) * 1.6, 0.5 + (py - 0.78 + pz - z) * 3])

      const grip = m.vertexCount
      m.rod('#9c7049', [x - 0.828, 0.962, z + 0.086], [x - 0.964, 0.962, z + 0.086], 0.036, 12, 0.031)
      wood(m, grip, 4, (px) => [0.5 + (px - x + 0.89) * 6, 0.5])
    }),
  ],
}
