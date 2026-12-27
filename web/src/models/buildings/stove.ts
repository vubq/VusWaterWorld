import { part, type Assembly } from '../construction/parts'
import { board } from './joinery'
const rim = '#485363'
export const stove: Assembly = {
  height: 0.68,
  parts: [
    part('Skids', 17, [0, 1], (m, x, z) => {
      for (const s of [-1, 1]) board(m, [x + s * 0.206, 0.057, z], [0.13, 0.114, 0.72], 2, '#723a27')
    }),
    part('Plinth', 51, [0, 2], (m, x, z) => {
      for (let j = -1; j <= 1; j++)
        board(m, [x, 0.153, z + j * 0.233], [0.82, 0.08, 0.22], 4 + j, j ? '#b06436' : '#d8944c')
    }),
    part('Firebox', 84, [2, 1], (m, x, z) => {
      m.cyl('#a5502c', [x, 0.371, z], 0.328, 0.357, 24, 0.31)
      for (const y of [0.222, 0.52]) m.cyl(rim, [x, y, z], 0.338, 0.039, 24)
      m.box(rim, [x, 0.363, z + 0.31], [0.305, 0.197, 0.055])
      m.box('#282538', [x, 0.36, z + 0.34], [0.238, 0.136, 0.018])
      for (let i = -2; i <= 2; i++)
        m.box('#9d7959', [x + i * 0.048, 0.36, z + 0.352], [0.018, 0.127, 0.014])
    }),
    part('Skillet', 93, [2, 1], (m, x, z) => {
      m.cyl('#94afb6', [x, 0.577, z], 0.359, 0.105, 28, 0.294)
      m.cyl('#38414d', [x, 0.63, z], 0.324, 0.01, 28)
      for (const s of [-1, 1])
        m.rope(
          rim,
          [
            [x + s * 0.28, 0.56, z - 0.1],
            [x + s * 0.423, 0.58, z - 0.08],
            [x + s * 0.423, 0.58, z + 0.08],
            [x + s * 0.28, 0.56, z + 0.1],
          ],
          0.023,
        )
    }),
    part('Vents', 100, [2, 1], (m, x, z) => {
      for (const s of [-1, 1])
        for (let j = -1; j <= 1; j++)
          m.box(rim, [x + s * 0.311, 0.391 + j * 0.047, z], [0.023, 0.021, 0.16])
    }),
  ],
}
