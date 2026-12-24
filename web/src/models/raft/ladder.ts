import { Model } from '../../render/geometry'
import { wood, light } from '../palette'
export function ladder(m: Model) {
  for (let i of [-1, 1])
    m.rod(wood, [-0.095 + i * 0.286, 0.106, 2.45], [-0.095 + i * 0.286, -0.456, 2.932], 0.05)
  for (let j = 0; j < 4; j++)
    m.box(light, [-0.095, 0.102 - j * 0.138, 2.48 + j * 0.115], [0.727, 0.071, 0.12], [0.26, 0, 0])
}
