import { part, type Assembly } from '../construction/parts'
import { binding, board } from './joinery'

export const rod: Assembly = {
  height: 1.38,
  parts: [
    part('Shoes', 17, [0, 1], (m, x, z) => {
      for (const s of [-1, 1]) board(m, [x + s * 0.214, 0.046, z], [0.16, 0.092, 0.73], 4, '#864127')
    }),
    part('Fork', 36, [0, 1], (m, x, z) => {
      for (const s of [-1, 1]) {
        board(m, [x + s * 0.214, 0.31, z], [0.105, 0.52, 0.128], 6)
        m.rod('#9d5934', [x + s * 0.214, 0.078, z + 0.24], [x + s * 0.214, 0.365, z], 0.04, 7)
      }
      board(m, [x, 0.365, z], [0.68, 0.09, 0.11], 2, '#e7ac62')
    }),
    part('Pole', 53, [0, 2], (m, x, z) => {
      m.rod('#b66c32', [x, 0.18, z + 0.33], [x, 0.99, z - 0.12], 0.052, 9, 0.029)
      m.rod('#e5a94c', [x, 0.99, z - 0.12], [x, 1.29, z - 0.4], 0.03, 9, 0.014)
      m.rod('#80412a', [x - 0.335, 0.495, z], [x + 0.335, 0.495, z], 0.056, 12)
      for (const s of [-1, 1])
        m.rod('#e39846', [x + s * 0.126, 0.495, z], [x + s * 0.17, 0.495, z], 0.14, 14)
    }),
    part('Handline', 84, [1, 1], (m, x, z) => {
      for (let j = -3; j <= 3; j++)
        m.rod(
          j % 2 ? '#bc854e' : '#ffda8e',
          [x + 0.034 * j - 0.019, 0.495, z],
          [x + 0.034 * j + 0.019, 0.495, z],
          0.113,
          16,
        )
      m.rope(
        '#ffdc97',
        [
          [x, 0.56, z + 0.09],
          [x, 0.98, z - 0.12],
          [x, 1.29, z - 0.4],
          [x, 0.74, z - 0.406],
        ],
        0.01,
      )
      m.cyl('#e89041', [x, 0.72, z - 0.406], 0.047, 0.136, 9, 0.024)
      m.cyl('#fff3cb', [x, 0.71, z - 0.406], 0.047, 0.042, 9)
    }),
    part('Knots', 100, [1, 1], (m, x, z) => {
      for (const s of [-1, 1]) binding(m, x + s * 0.217, 0.37, z, 0.058, 0.078)
    }),
  ],
}
