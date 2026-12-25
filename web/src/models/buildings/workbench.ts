import { wood, light, cream, iron, rope, dark } from '../palette'
import { part, type Assembly } from '../construction/parts'

export const workbench: Assembly = {
  height: 0.85,
  parts: [
    part('Feet', 10, [0, 1], (m, x, z) => {
      for (const i of [-1, 1]) m.box(wood, [x + i * 0.32, 0.031, z], [0.117, 0.062, 0.686])
    }),
    part('Legs', 20, [0, 3], (m, x, z) => {
      for (const i of [-1, 1])
        for (const j of [-1, 1]) m.box(wood, [x + i * 0.32, 0.245, z + j * 0.274], [0.083, 0.415, 0.085])
    }),
    part('Rails', 35, [0, 5], (m, x, z) => {
      for (const i of [-1, 1]) m.box(dark, [x, 0.392, z + i * 0.274], [0.73, 0.095, 0.052])
    }),
    part('BackBoards', 50, [0, 7], (m, x, z) => {
      for (const i of [-1, 0]) m.box(light, [x, 0.474, z + i * 0.25], [0.934, 0.106, 0.242])
    }),
    part('FrontBoard', 55, [0, 8], (m, x, z) =>
      m.box('#dfa050', [x, 0.474, z + 0.25], [0.934, 0.106, 0.242]),
    ),
    part('Shelf', 70, [1, 2], (m, x, z) => {
      m.box(wood, [x, 0.141, z], [0.65, 0.055, 0.526])
      for (const i of [-1, 1])
        for (const j of [-1, 1]) m.box(rope, [x + i * 0.32, 0.143, z + j * 0.274], [0.098, 0.053, 0.097])
    }),
    part('Fittings', 80, [2, 1], (m, x, z) => {
      for (const i of [-1, 1])
        for (const j of [-1, 1]) m.cyl(iron, [x + i * 0.32, 0.53, z + j * 0.274], 0.019, 0.008, 6)
      m.box(iron, [x - 0.29, 0.555, z - 0.225], [0.201, 0.054, 0.09])
    }),
    part('Tools', 90, [2, 3], (m, x, z) => {
      m.box(cream, [x, 0.54, z], [0.415, 0.026, 0.504], [0, 0.18, 0])
      m.cyl(iron, [x + 0.27, 0.55, z + 0.18], 0.114, 0.047, 8)
    }),
    part('Crystal', 100, [2, 4], (m, x, z) =>
      m.gem('#a568ff', [x + 0.27, 0.666, z + 0.18], [0.182, 0.213, 0.182]),
    ),
  ],
}
