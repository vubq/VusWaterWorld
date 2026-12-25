import { wood, cream, rope, iron } from '../palette'
import { part, type Assembly, type Draw } from '../construction/parts'

function meshRows(first: number, last: number): Draw {
  return (m, x, z) => {
    for (let i = first; i <= last; i++)
      m.rope(cream, [
        [x - 0.375, 0.42 + i * 0.076, z],
        [x, 0.283 + i * 0.066, z + 0.06],
        [x + 0.375, 0.42 + i * 0.076, z],
      ])
  }
}

export const net: Assembly = {
  height: 0.82,
  parts: [
    part('Footings', 10, [0, 1], (m, x, z) => {
      for (const i of [-1, 1]) m.box(wood, [x + i * 0.386, 0.04, z], [0.139, 0.08, 0.44])
    }),
    part('LeftPost', 20, [0, 2], (m, x, z) => m.cyl(wood, [x - 0.386, 0.358, z], 0.044, 0.716)),
    part('RightPost', 30, [0, 3], (m, x, z) => m.cyl(wood, [x + 0.386, 0.358, z], 0.044, 0.716)),
    part('Braces', 40, [0, 4], (m, x, z) => {
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          m.rod(wood, [x + i * 0.386, 0.065, z + j * 0.18], [x + i * 0.386, 0.255, z], 0.025, 6)
    }),
    part('Beam', 50, [0, 5], (m, x, z) =>
      m.rod(wood, [x - 0.445, 0.684, z], [x + 0.445, 0.684, z], 0.036),
    ),
    part('Warp', 60, [1, 1], (m, x, z) => {
      for (let i = -3; i <= 3; i++)
        m.rod(rope, [x + i * 0.105, 0.068, z + 0.033], [x + i * 0.105, 0.685, z], 0.013)
      for (const i of [-1, 1]) m.cyl(cream, [x + i * 0.386, 0.644, z], 0.055, 0.058, 8)
    }),
    part('TopNet', 70, [1, 2], meshRows(1, 3)),
    part('BottomNet', 82, [1, 3], meshRows(-3, 0)),
    part('Weights', 95, [2, 1], (m, x, z) => {
      for (let i = -3; i <= 3; i++) m.gem(iron, [x + i * 0.105, 0.07, z + 0.033], [0.052, 0.072, 0.052])
    }),
  ],
}
