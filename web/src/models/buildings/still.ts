import type { Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { board, binding } from './joinery'
import { driftwood, iron, metal } from '../construction/timber'

const ends = [-1, 1]

// Seawater solar/fuel distillation still (2×1, recipe: 3 planks + 2 cords + 2 cans + 1 sheet + 1 coil):
// driftwood deck sleepers, lashed timber cradle, soot-blackened forged firebox hearth with draft
// louvers & glowing ember core, repurposed brushed-alloy boiler drum with weathered marine paint
// remnant & riveted hoops, hammered pressed-aluminum dome hood, smooth helical cooling coil,
// and brushed-alloy distillate receiver canister with bronze spigot tap.
export const still: Assembly = {
  height: 1.26,
  parts: [
    part('Sleepers', 8, [0, 1], (m, x, z) => {
      const start = m.vertexCount
      for (const s of ends)
        m.chamferBox('#4a372d', [x + s * 0.64, 0.048, z], [0.15, 0.096, 0.775], 0.014)
      driftwood(m, start, (px, py, pz) => [0.5 + (pz - z) / 0.78, 0.5 + (px - x + py) * 1.6])
    }),
    part('Platform', 19, [0, 2], (m, x, z) => {
      const tones = ['#9d724e', '#b68b62', '#a57a54']
      for (let i = -1; i <= 1; i++)
        board(m, [x, 0.141, z + i * 0.248], [1.948, 0.102, 0.236], i + 2, tones[i + 1])
    }),
    part('Cradle', 31, [0, 3], (m, x, z) => {
      for (const s of ends)
        board(m, [x + 0.463, 0.236, z + s * 0.212], [0.89, 0.088, 0.09], 1, '#7c5539')
      board(m, [x + 0.523, 0.246, z], [0.086, 0.1, 0.545], 4, '#885f41')
      board(m, [x + 0.135, 0.236, z], [0.082, 0.086, 0.48], 6, '#754f35')
    }),
    part('Lashing', 42, [1, 1], (m, x, z) => {
      for (const s of ends) binding(m, x + s * 0.844, 0.131, z, 0.068, 0.376)
    }),
    part('TieDown', 53, [1, 2], (m, x, z) => {
      for (const s of ends) binding(m, x + 0.104, 0.206, z + s * 0.212, 0.078, 0.062)
    }),
    part('Boiler', 64, [2, 1], (m, x, z) => {
      const a = x - 0.413
      // Soot-blackened firebox skirt with recessed glowing ember slots & forged iron bands.
      const hearth = m.vertexCount
      m.cyl('#343c43', [a, 0.328, z], 0.344, 0.272, 22, 0.306)
      m.cyl('#24292f', [a, 0.205, z], 0.354, 0.032, 22)
      for (let j = 0; j < 12; j++) {
        const t = (j * 2 * Math.PI) / 12
        m.box(
          j % 3 === 0 ? '#7a351c' : '#1b2026',
          [a + 0.324 * Math.sin(t), 0.312, z + 0.324 * Math.cos(t)],
          [0.064, 0.094, 0.022],
          [0, t, 0],
        )
      }
      for (const y of [0.452, 0.902]) m.cyl('#3d464e', [a, y, z], 0.34, 0.034, 24)
      for (const s of ends)
        m.rope(
          '#3a434b',
          [
            [a - 0.086, 0.785, z + 0.306 * s],
            [a - 0.08, 0.696, z + 0.356 * s],
            [a + 0.078, 0.696, z + 0.356 * s],
            [a + 0.086, 0.785, z + 0.306 * s],
          ],
          0.019,
          false,
          8,
        )
      iron(m, hearth, (px, py, pz) => [
        0.5 + Math.atan2(px - a, pz - z) / (Math.PI * 2),
        0.5 + (py - 0.35) * 1.4,
      ])

      // Repurposed salvaged-alloy boiler drum with weathered slate-teal marine paint band & tarnished brass hoops.
      const drum = m.vertexCount
      m.cyl('#8b9ca1', [a, 0.672, z], 0.325, 0.458, 24, 0.316)
      m.cyl('#4a6e72', [a, 0.685, z], 0.328, 0.21, 24, 0.324)
      for (const y of [0.534, 0.846]) m.cyl('#b5894f', [a, y, z], 0.336, 0.03, 24)
      metal(m, drum, (px, py, pz) => [
        0.5 + Math.atan2(px - a, pz - z) / (Math.PI * 2),
        0.5 + (py - 0.67) * 1.6,
      ])
      m.shade(drum, (_px, py) => 0.82 + 0.2 * Math.min(1, (py - 0.44) / 0.46))
    }),
    part('Receiver', 74, [2, 2], (m, x, z) => {
      const a = x + 0.454
      const bands = m.vertexCount
      for (const y of [0.312, 0.682]) m.cyl('#3d4750', [a, y, z], 0.284, 0.036, 20)
      m.rod('#3b454d', [a, 0.468, z], [a, 0.468, z + 0.346], 0.032, 10)
      iron(m, bands, (px, py, pz) => [0.5 + (px - a + pz - z), 0.5 + (py - 0.48)])

      const body = m.vertexCount
      m.cyl('#83979d', [a, 0.48, z], 0.254, 0.398, 20, 0.278)
      m.cyl('#53737a', [a, 0.52, z], 0.268, 0.145, 20, 0.273)
      m.cyl('#b3874e', [a, 0.604, z], 0.281, 0.032, 20)
      m.cyl('#9fb2b5', [a, 0.701, z], 0.262, 0.024, 20)
      m.cyl('#b88a4f', [a, 0.432, z + 0.348], 0.044, 0.088, 12, 0.036)
      m.rod('#8d6839', [a - 0.036, 0.486, z + 0.348], [a + 0.036, 0.486, z + 0.348], 0.014, 8)
      metal(m, body, (px, py, pz) => [
        0.5 + Math.atan2(px - a, pz - z) / (Math.PI * 2),
        0.5 + (py - 0.48) * 1.8,
      ])
    }),
    part('Lid', 85, [12, 1], (m, x, z) => {
      const a = x - 0.413
      const start = m.vertexCount
      m.latheY(
        (t) => (t < 0.25 ? '#9aaab0' : t < 0.8 ? '#bccace' : '#a8b8bc'),
        [a, 0.908, z],
        [
          [0, 0.338],
          [0.028, 0.332],
          [0.068, 0.284],
          [0.108, 0.196],
          [0.134, 0.114],
        ],
        24,
      )
      m.cyl('#556870', [a, 1.068, z], 0.1, 0.062, 16)
      m.cyl('#b78a50', [a, 1.104, z], 0.109, 0.026, 16)
      for (let j = 0; j < 10; j++) {
        const t = (j * Math.PI) / 5
        m.cyl('#cdb894', [a + 0.312 * Math.sin(t), 0.934, z + 0.312 * Math.cos(t)], 0.017, 0.022, 8)
      }
      metal(m, start, (px, py, pz) => [0.5 + (px - a) * 1.4, 0.5 + (pz - z + py - 0.96) * 1.4])
    }),
    part('Condenser', 95, [13, 1], (m, x, z) => {
      const start = m.vertexCount
      const points: Point[] = [
        [x - 0.413, 1.092, z],
        [x - 0.402, 1.204, z],
        [x - 0.285, 1.238, z],
        [x + 0.18, 1.212, z],
      ]
      for (let j = 0; j <= 32; j++) {
        const t = (j * Math.PI) / 5.333
        points.push([x + 0.454 - 0.178 * Math.cos(t), 1.152 - 0.014 * j, z + 0.178 * Math.sin(t)])
      }
      m.rope('#b6c8cb', points, 0.036, false, 10)
      for (const x0 of [-0.265, 0.076])
        m.rod('#b7894f', [x + x0, 1.225, z], [x + x0 + 0.054, 1.224, z], 0.05, 12)
      metal(m, start, (px, py, pz) => [0.5 + (px - x) * 0.65, 0.5 + (py - 0.95 + pz - z) * 1.2])
    }),
  ],
}
