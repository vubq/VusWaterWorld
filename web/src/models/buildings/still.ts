import type { Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { board, binding } from './joinery'
const ends = [-1, 1],
  iron = '#3d4b51',
  brass = '#efad5a',
  silver = '#c1d9d8'
export const still: Assembly = {
  height: 1.26,
  parts: [
    part('Sleepers', 8, [0, 1], (m, x, z) => {
      for (const s of ends) board(m, [x + s * 0.64, 0.05, z], [0.146, 0.1, 0.773], 4, '#673e30')
    }),
    part('Platform', 19, [0, 2], (m, x, z) => {
      for (let i = -1; i <= 1; i++)
        board(m, [x, 0.143, z + i * 0.25], [1.952, 0.105, 0.241], i + 2, i ? '#bc7445' : '#d59150')
    }),
    part('Cradle', 31, [0, 3], (m, x, z) => {
      for (const s of ends) board(m, [x + 0.463, 0.238, z + s * 0.21], [0.9, 0.09, 0.092], 1, '#8f5333')
      board(m, [x + 0.523, 0.248, z], [0.084, 0.104, 0.55], 4)
    }),
    part('Lashing', 42, [1, 1], (m, x, z) => {
      for (const s of ends) binding(m, x + s * 0.844, 0.131, z, 0.069, 0.38)
    }),
    part('TieDown', 53, [1, 2], (m, x, z) => {
      for (const s of ends) binding(m, x + 0.104, 0.206, z + s * 0.212, 0.08, 0.062)
    }),
    part('Boiler', 64, [2, 1], (m, x, z) => {
      const a = x - 0.413
      m.cyl(iron, [a, 0.331, z], 0.342, 0.276, 20, 0.298)
      for (let j = 0; j < 14; j++) {
        const t = (j * 2 * Math.PI) / 14
        m.box(
          '#1e2830',
          [a + 0.323 * Math.sin(t), 0.319, z + 0.323 * Math.cos(t)],
          [0.069, 0.102, 0.023],
          [0, t, 0],
        )
      }
      m.cyl('#338584', [a, 0.672, z], 0.326, 0.464, 24, 0.316)
      for (const y of [0.449, 0.53, 0.849, 0.904])
        m.cyl(y === 0.53 || y === 0.849 ? brass : iron, [a, y, z], 0.34, 0.034, 24)
      for (const s of ends)
        m.rope(
          iron,
          [
            [a - 0.087, 0.785, z + 0.307 * s],
            [a - 0.081, 0.696, z + 0.36 * s],
            [a + 0.077, 0.696, z + 0.36 * s],
            [a + 0.087, 0.785, z + 0.307 * s],
          ],
          0.02,
        )
    }),
    part('Receiver', 74, [2, 2], (m, x, z) => {
      const a = x + 0.454
      m.cyl('#507e8b', [a, 0.477, z], 0.252, 0.4, 18, 0.281)
      for (const y of [0.312, 0.605, 0.68])
        m.cyl(y === 0.605 ? brass : iron, [a, y, z], 0.285, 0.038, 18)
      m.cyl('#62cacc', [a, 0.702, z], 0.261, 0.023, 18)
      m.rod(iron, [a, 0.47, z], [a, 0.47, z + 0.351], 0.035)
      m.cyl(brass, [a, 0.431, z + 0.35], 0.048, 0.091)
    }),
    part('Lid', 85, [12, 1], (m, x, z) => {
      const a = x - 0.413
      m.cyl(silver, [a, 0.977, z], 0.34, 0.138, 24, 0.118)
      m.cyl('#476572', [a, 1.069, z], 0.102, 0.065, 16)
      m.cyl(brass, [a, 1.105, z], 0.111, 0.028, 16)
      for (let j = 0; j < 10; j++) {
        const t = (j * Math.PI) / 5
        m.cyl('#f9d69c', [a + 0.309 * Math.sin(t), 0.94, z + 0.309 * Math.cos(t)], 0.018, 0.023, 6)
      }
    }),
    part('Condenser', 95, [13, 1], (m, x, z) => {
      const points: Point[] = [
        [x - 0.413, 1.09, z],
        [x - 0.403, 1.206, z],
        [x - 0.285, 1.239, z],
        [x + 0.18, 1.213, z],
      ]
      for (let j = 0; j <= 30; j++) {
        const t = (j * Math.PI) / 5
        points.push([x + 0.454 - 0.18 * Math.cos(t), 1.152 - 0.0148 * j, z + 0.18 * Math.sin(t)])
      }
      m.rope(silver, points, 0.038)
      for (const x0 of [-0.263, 0.078])
        m.rod(brass, [x + x0, 1.226, z], [x + x0 + 0.054, 1.225, z], 0.052, 10)
    }),
  ],
}
