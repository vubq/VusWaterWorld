import { part, type Assembly } from '../construction/parts'
import { board, binding } from './joinery'
export const split: Assembly = {
  height: 0.97,
  parts: [
    part('Runners', 10, [0, 1], (m, x, z) => {
      for (const s of [-1, 1]) board(m, [x + s * 0.634, 0.063, z], [0.16, 0.126, 0.794], 5, '#88492d')
    }),
    part('Braces', 28, [0, 2], (m, x, z) => {
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          m.rod(
            '#b46438',
            [x + s * 0.634, 0.09, z + t * 0.286],
            [x + s * 0.634, 0.541, z - t * 0.218],
            0.082,
            6,
          )
    }),
    part('Slats', 43, [0, 3], (m, x, z) => {
      for (let j = -1; j <= 1; j++)
        board(m, [x, 0.566, z + j * 0.239], [1.83, 0.108, 0.23], 4 + j, j ? '#d48a46' : '#eda65d')
    }),
    part('Wedges', 61, [0, 4], (m, x, z) => {
      for (const s of [-1, 1]) {
        board(m, [x - 0.556, 0.677, z + s * 0.153], [0.425, 0.12, 0.071], 3, '#81442f')
        m.cyl('#713d28', [x + 0.568, 0.73, z + s * 0.216], 0.053, 0.23, 9)
      }
      m.rod('#84432b', [x - 0.59, 0.69, z], [x + 0.1, 0.895, z + 0.06], 0.055, 7, 0.042)
    }),
    part('Lashings', 76, [1, 1], (m, x, z) => {
      for (const s of [-1, 1]) binding(m, x + s * 0.788, 0.558, z, 0.07, 0.365)
    }),
    part('Hank', 94, [1, 2], (m, x, z) => {
      for (let j = 0; j < 4; j++) {
        const y = 0.644 + 0.037 * j
        m.rope(
          j % 2 ? '#d69751' : '#ffe2a9',
          [
            [x + 0.49, y, z - 0.246],
            [x + 0.56, y, z - 0.31],
            [x + 0.64, y, z - 0.246],
            [x + 0.64, y, z + 0.246],
            [x + 0.56, y, z + 0.31],
            [x + 0.49, y, z + 0.246],
          ],
          0.021,
          true,
        )
      }
    }),
  ],
}
