import { Model } from '../../render/geometry'
import { wood, light, cream } from '../palette'
export function workbench(m: Model, x: number, z: number) {
  for (let i of [-1, 1])
    for (let j of [-1, 1]) m.box(wood, [x + 0.32 * i, 0.237, z + 0.274 * j], [0.083, 0.474, 0.085])
  m.box(light, [x, 0.47, z], [0.934, 0.129, 0.747])
  m.box(cream, [x, 0.551, z], [0.415, 0.026, 0.504], [0, 0.18, 0])
  m.gem('#a568ff', [x + 0.257, 0.663, z + 0.18], [0.182, 0.213, 0.182])
}
