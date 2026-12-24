import { Model } from '../../render/geometry'
import { wood, cream, rope } from '../palette'
export function net(m: Model, x: number, z: number) {
  for (let i of [-1, 1]) m.cyl(wood, [x + 0.386 * i, 0.358, z], 0.044, 0.716)
  for (let i = -3; i <= 3; i++) {
    m.rope(cream, [
      [x - 0.375, 0.42 + i * 0.076, z],
      [x, 0.283 + i * 0.066, z + 0.06],
      [x + 0.375, 0.42 + i * 0.076, z],
    ])
    m.rod(
      rope,
      [x + i * 0.105, 0.068, z + 0.033],
      [x + i * 0.105, 0.549 + 0.034 * Math.abs(i), z],
      0.014,
    )
  }
}
