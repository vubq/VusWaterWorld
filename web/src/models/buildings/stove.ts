import { part, type Assembly } from '../construction/parts'
import { board } from './joinery'
import { driftwood, iron, metal } from '../construction/timber'

// Enclosed shipboard galley stove (1×1, recipe: 2 planks + 1 salvaged can):
// dark driftwood skids, heat-darkened timber hearth plinth with metal spark plate,
// riveted oxidized salvaged-drum firebox with recessed arched grate door & glowing
// ember coals inside, dished hammered-metal frying skillet with riveted strap handles,
// and stamped side draft vents plus wind-hooded rear flue collar.
export const stove: Assembly = {
  height: 0.68,
  parts: [
    part('Skids', 17, [0, 1], (m, x, z) => {
      const start = m.vertexCount
      for (const s of [-1, 1])
        m.chamferBox('#4a362c', [x + s * 0.212, 0.054, z], [0.132, 0.108, 0.725], 0.014)
      driftwood(m, start, (px, py, pz) => [0.5 + (pz - z) / 0.73, 0.5 + (px - x + py) * 1.8])
    }),
    part('Plinth', 51, [0, 2], (m, x, z) => {
      const tones = ['#8f6646', '#745038', '#986e4c']
      for (let j = -1; j <= 1; j++)
        board(m, [x, 0.15, z + j * 0.232], [0.82, 0.078, 0.216], 4 + j, tones[j + 1])
      const plate = m.vertexCount
      m.cyl('#31383f', [x, 0.194, z], 0.362, 0.014, 22)
      iron(m, plate, (px, _py, pz) => [0.5 + (px - x) * 1.3, 0.5 + (pz - z) * 1.3])
    }),
    part('Firebox', 84, [2, 1], (m, x, z) => {
      const start = m.vertexCount
      // Salvaged drum firebox with heat-oxidized rust-bronze belly & soot-blackened rims.
      m.latheY(
        (t) => (t < 0.16 ? '#2d333a' : t < 0.55 ? '#6e4533' : t < 0.85 ? '#7d523d' : '#363e46'),
        [x, 0.2, z],
        [
          [0, 0.336],
          [0.036, 0.332],
          [0.05, 0.324],
          [0.18, 0.328],
          [0.31, 0.316],
          [0.348, 0.336],
        ],
        24,
      )
      for (const y of [0.222, 0.522]) m.cyl('#39424b', [x, y, z], 0.34, 0.036, 24)
      // Recessed firebox hatch frame, warm ember hearth interior, and vertical iron grate bars.
      m.chamferBox('#38414a', [x, 0.358, z + 0.308], [0.296, 0.192, 0.054], 0.009)
      iron(m, start, (px, py, pz) => [
        0.5 + Math.atan2(px - x, pz - z) / (Math.PI * 2),
        0.5 + (py - 0.36) * 1.8,
      ])

      // Warm glowing coal bed inside the recessed hearth opening (untextured emissive-warm vertex tint).
      m.box('#1b1920', [x, 0.356, z + 0.336], [0.232, 0.132, 0.016])
      m.box('#9e3e1c', [x, 0.322, z + 0.342], [0.196, 0.046, 0.012])
      m.box('#d86c2c', [x - 0.02, 0.314, z + 0.345], [0.118, 0.024, 0.01])

      const grate = m.vertexCount
      for (let i = -2; i <= 2; i++)
        m.rod('#454e57', [x + i * 0.046, 0.294, z + 0.35], [x + i * 0.046, 0.418, z + 0.35], 0.009, 8)
      iron(m, grate, (px, py) => [0.5 + (px - x) * 4, 0.5 + (py - 0.36) * 4])
    }),
    part('Skillet', 93, [2, 1], (m, x, z) => {
      // Dished hammered-alloy pan rim & seasoned dark cooking bed with riveted strap handles.
      const pan = m.vertexCount
      m.latheY(
        (t) => (t < 0.3 ? '#4c5760' : '#8a9ba0'),
        [x, 0.532, z],
        [
          [0, 0.305],
          [0.032, 0.338],
          [0.088, 0.362],
          [0.104, 0.354],
        ],
        28,
      )
      metal(m, pan, (px, py, pz) => [
        0.5 + Math.atan2(px - x, pz - z) / (Math.PI * 2),
        0.5 + (py - 0.58) * 4,
      ])

      const inner = m.vertexCount
      m.cyl('#2a3037', [x, 0.598, z], 0.326, 0.014, 28)
      for (const s of [-1, 1])
        m.rope(
          '#3e4852',
          [
            [x + s * 0.285, 0.572, z - 0.095],
            [x + s * 0.422, 0.592, z - 0.075],
            [x + s * 0.422, 0.592, z + 0.075],
            [x + s * 0.285, 0.572, z + 0.095],
          ],
          0.02,
          false,
          8,
        )
      iron(m, inner, (px, _py, pz) => [0.5 + (px - x) * 1.2, 0.5 + (pz - z) * 1.2])
    }),
    part('Vents', 100, [2, 1], (m, x, z) => {
      const start = m.vertexCount
      for (const s of [-1, 1])
        for (let j = -1; j <= 1; j++)
          m.chamferBox('#343d46', [x + s * 0.314, 0.39 + j * 0.046, z], [0.026, 0.02, 0.155], 0.005)
      // Short rear smoke flue collar & wind cap tucked behind the pan rim.
      m.cyl('#38414a', [x, 0.515, z - 0.315], 0.048, 0.155, 12)
      m.cyl('#4b5660', [x, 0.605, z - 0.315], 0.068, 0.022, 12, 0.032)
      iron(m, start, (px, py, pz) => [0.5 + (px - x + pz - z) * 1.5, 0.5 + (py - 0.45) * 2])
    }),
  ],
}
