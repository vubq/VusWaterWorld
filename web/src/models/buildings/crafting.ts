import { part, type Assembly } from '../construction/parts'
import { board, binding } from './joinery'
const ends = [-1, 1],
  dark = '#56352a',
  iron = '#40505a',
  steel = '#a9c1c4'
export const crafting: Assembly = {
  height: 1.02,
  parts: [
    part('Feet', 9, [0, 1], (m, x, z) => {
      for (const s of ends) board(m, [x + s * 0.69, 0.055, z], [0.21, 0.11, 0.71], 1, dark)
    }),
    part('Trestles', 21, [0, 2], (m, x, z) => {
      for (const s of ends)
        for (const t of ends) {
          const a = x + 0.69 * s,
            b = z + 0.241 * t
          m.box('#9a5535', [a, 0.31, b], [0.142, 0.49, 0.13])
          m.box('#653525', [a, 0.135, b], [0.157, 0.065, 0.145])
          m.rod('#c6814c', [a, 0.23, b], [x + 0.32 * s, 0.5, b], 0.052, 5)
        }
    }),
    part('Rails', 36, [0, 3], (m, x, z) => {
      for (const s of ends) board(m, [x, 0.474, z + s * 0.242], [1.79, 0.109, 0.103], 2, '#85432a')
      board(m, [x, 0.219, z], [1.57, 0.08, 0.3], 6)
    }),
    part('Worktop', 51, [0, 5], (m, x, z) => {
      for (let i = -1; i <= 1; i++) {
        board(
          m,
          [x, 0.566, z + i * 0.239],
          [1.904 + 0.034 * i, 0.094, 0.231],
          5 + i,
          ['#be7645', '#edb175', '#d88e50'][i + 1],
        )
        for (const s of ends) m.cyl(dark, [x + s * 0.69, 0.614, z + i * 0.239], 0.019, 0.008, 8)
      }
    }),
    part('PressFrame', 64, [0, 6], (m, x, z) => {
      for (const s of ends) {
        board(m, [x - 0.48 + s * 0.265, 0.757, z - 0.083], [0.085, 0.33, 0.18], 2, '#985738')
        board(m, [x + 0.555, 0.671, z + s * 0.174], [0.53, 0.098, 0.074], 6)
      }
      board(m, [x - 0.48, 0.932, z - 0.083], [0.73, 0.092, 0.217], 7, '#bd7540')
    }),
    part('Hitches', 75, [1, 1], (m, x, z) => {
      for (const s of ends) binding(m, x + s * 0.85, 0.523, z, 0.103, 0.361)
    }),
    part('Spool', 85, [1, 2], (m, x, z) => {
      for (let i = 0; i < 4; i++)
        m.cyl(i % 2 ? '#ffe0a8' : '#d5a163', [x + 0.565, 0.636 + i * 0.033, z], 0.131, 0.036, 16)
      for (let i = 0; i < 2; i++)
        m.rope(
          '#f7d39a',
          [
            [x + 0.41, 0.613, z + 0.286],
            [x + 0.43, 0.41, z + 0.406],
            [x + 0.59, 0.32, z + 0.382],
            [x + 0.67, 0.536, z + 0.32],
            [x + 0.54, 0.662, z + 0.15],
          ],
          0.021 + i * 0.005,
        )
    }),
    part('Rollers', 95, [2, 1], (m, x, z) => {
      m.box(iron, [x - 0.48, 0.632, z - 0.024], [0.467, 0.035, 0.61])
      for (let i = 0; i < 2; i++) {
        const y = 0.715 + i * 0.13
        m.rod(i ? steel : '#738d97', [x - 0.766, y, z - 0.083], [x - 0.205, y, z - 0.083], 0.065, 14)
        for (const s of ends)
          m.rod(
            iron,
            [x - 0.48 + s * 0.302, y, z - 0.083],
            [x - 0.48 + s * 0.337, y, z - 0.083],
            0.046,
            10,
          )
      }
      m.rod(iron, [x - 0.829, 0.845, z - 0.083], [x - 0.829, 0.964, z + 0.089], 0.029)
      m.rod('#f8b953', [x - 0.829, 0.964, z + 0.089], [x - 0.963, 0.964, z + 0.089], 0.044)
      for (let i = 0; i < 5; i++)
        m.box(iron, [x - 0.245 + i * 0.088, 0.616, z + 0.326], [0.014, 0.007, i % 2 ? 0.041 : 0.071])
    }),
  ],
}
