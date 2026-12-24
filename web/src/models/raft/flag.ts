import { Model } from '../../render/geometry'
import { red } from '../palette'
export function createFlag() {
  const flag = new Model()
  flag.tri(red, [0, 0, 0], [0.965, -0.081, 0], [0.638, -0.26, 0])
  flag.tri('#df281d', [0, 0, 0], [0.638, -0.26, 0], [0, -0.51, 0])
  flag.tri(red, [0, -0.51, 0], [0.638, -0.26, 0], [0.917, -0.48, 0])
  const banner = flag.mesh()
  banner.position.set(0.126, 2.748, -1.68)
  return banner
}
