import { type Point, Model } from '../../render/geometry'
import { wood, rope, light, red, cream } from '../palette'
export function mast(m: Model) {
  // Signal mast, pulley, and a line of cloth pennants.
  m.cyl(wood, [0.126, 1.407, -1.68], 0.082, 2.814, 9, 0.049)
  for (let i of [0.23, 1.984, 2.723]) m.cyl(rope, [0.126, i, -1.68], 0.083, 0.124)
  m.gem(light, [0.126, 2.846, -1.68], [0.156, 0.156, 0.156])
  m.rod('#7b4026', [0.125, 0.78, -1.68], [0.458, 0, -1.68], 0.047)
  const cord = (v: number): Point => [
    0.126 + 2.274 * v,
    2.066 - 1.52 * v - 0.34 * Math.sin(v * Math.PI),
    -1.68 - 0.72 * v,
  ]
  m.rope('#724530', [cord(0), cord(0.25), cord(0.5), cord(0.75), cord(1)])
  for (let j = 0; j < 6; j++) {
    const t = 0.075 + j * 0.146,
      a = cord(t + 0.05)
    m.tri([red, cream, '#17a8bb', '#ffb920'][j % 4], cord(t), cord(t + 0.108), [
      a[0] + 0.073,
      a[1] - 0.242,
      a[2],
    ])
  }
}
