import { Model } from '../../render/geometry'
import { wood } from '../palette'
export function hook() {
  const hook = new Model()
  hook.rod(wood, [0, -0.14, 0], [0.12, 0.26, 0.19], 0.024)
  hook.rope(
    '#768798',
    [
      [0.12, 0.26, 0.19],
      [0.155, 0.32, 0.22],
      [0.195, 0.28, 0.232],
      [0.19, 0.219, 0.235],
    ],
    0.022,
  )
  return hook.mesh()
}
