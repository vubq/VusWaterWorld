import type { Model } from '../../../render/geometry'
import { hoop, tar } from './shapes'
export function cord(m: Model) {
  for (let i = 0; i < 3; i++)
    hoop(m, ['#bb6c25', '#ffb938', '#ffcf57'][i], [0, 0.005 + i * 0.063, 0], 0.19, 0.043, [1, 1.36, 1])
  for (const x of [-0.19, 0.19]) {
    m.box(tar, [x, 0.068, 0], [0.1, 0.232, 0.122])
    for (const z of [-0.036, 0.036]) m.box('#51c0bc', [x, 0.07, z], [0.106, 0.241, 0.028])
  }
  m.rope(
    '#eda32d',
    [
      [0.03, 0.129, 0.258],
      [0.245, 0.108, 0.241],
      [0.262, 0.088, 0.116],
      [0.387, 0.051, 0.061],
    ],
    0.029,
  )
  m.rod(tar, [0.333, 0.062, 0.08], [0.406, 0.044, 0.054], 0.036, 6)
}
