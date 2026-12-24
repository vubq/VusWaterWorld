import { Model } from '../../render/geometry'
import { dark, rope, iron, red, cream } from '../palette'
export function fishingRod(m: Model) {
  // Fishing pole, reel and float
  m.rod(dark, [2, 0.034, -0.5], [3.09, 1.675, -0.531], 0.035, 7, 0.014)
  m.rod(rope, [2, 0.03, -0.5], [2.265, 0.415, -0.5], 0.047)
  m.cyl(iron, [2.274, 0.44, -0.432], 0.103, 0.084, 9, 0.103, [1.57, 0, 0])
  m.rope(
    '#eaffdf',
    [
      [3.09, 1.675, -0.531],
      [3.38, 0.75, -0.481],
      [3.457, -0.258, -0.467],
    ],
    0.007,
  )
  m.cyl(red, [3.457, -0.239, -0.467], 0.046, 0.131)
  m.cyl(cream, [3.457, -0.194, -0.467], 0.047, 0.042)
}
