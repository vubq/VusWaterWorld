import { wood, light, rope, iron } from '../palette'
import { part, type Assembly } from '../construction/parts'

export const purifier: Assembly = {
  height: 1.02,
  parts: [
    part('Skids', 10, [0, 1], (m, x, z) => {
      for (const i of [-1, 1]) m.box(wood, [x + i * 0.186, 0.033, z], [0.094, 0.066, 0.65])
    }),
    part('Deck', 20, [0, 2], (m, x, z) => {
      for (const i of [-1, 0, 1]) m.box(light, [x, 0.09, z + 0.192 * i], [0.58, 0.054, 0.183])
    }),
    part('Cradle', 30, [0, 3], (m, x, z) => {
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          m.box(wood, [x + 0.219 * i, 0.237, z + 0.222 * j], [0.071, 0.246, 0.069])
    }),
    part('LowerTank', 40, [0, 4], (m, x, z) => m.cyl('#187da0', [x, 0.251, z], 0.244, 0.27, 12, 0.272)),
    part('UpperTank', 50, [0, 6], (m, x, z) => m.cyl('#2194b6', [x, 0.519, z], 0.272, 0.267, 12, 0.245)),
    part('Lashings', 60, [1, 1], (m, x, z) => {
      for (const y of [0.201, 0.241]) m.cyl(rope, [x, y, z], 0.27, 0.028, 12)
    }),
    part('Filter', 70, [1, 2], (m, x, z) => {
      m.cyl('#194064', [x, 0.637, z], 0.263, 0.051, 12)
      m.cyl('#bb9765', [x, 0.674, z], 0.14, 0.055, 10)
    }),
    part('Spout', 80, [2, 1], (m, x, z) => {
      m.cyl('#194064', [x, 0.386, z], 0.278, 0.05, 12)
      m.rod(iron, [x, 0.31, z + 0.235], [x, 0.31, z + 0.376], 0.033)
      m.cyl(iron, [x, 0.285, z + 0.376], 0.036, 0.081, 8)
      m.box('#f8bc44', [x, 0.365, z + 0.336], [0.111, 0.034, 0.035])
    }),
    part('Funnel', 90, [2, 2], (m, x, z) => {
      m.cyl('#479ab7', [x, 0.785, z], 0.158, 0.18, 12, 0.399)
      m.cyl('#194064', [x, 0.873, z], 0.414, 0.037, 12)
    }),
    part('Water', 100, [2, 3], (m, x, z) => m.cyl('#8cfcff', [x, 0.892, z], 0.376, 0.013, 12)),
  ],
}
