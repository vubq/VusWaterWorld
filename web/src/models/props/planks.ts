import { Model } from '../../render/geometry'
import { light, wood, rope } from '../palette'
export function planks(m: Model, bundled: boolean) {
  for (let i = -1; i <= 1; i++) {
    m.box(
      i === 0 ? light : wood,
      [i * 0.147, 0.053, i * 0.085],
      [0.14, 0.107, 0.74 - i * 0.094],
      [0, 0, 0.046 * i],
    )
  }
  if (bundled) for (let i of [-1, 1]) m.box(rope, [0, 0.082, i * 0.182], [0.461, 0.107, 0.064])
}
