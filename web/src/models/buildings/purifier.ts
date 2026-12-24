import { Model } from '../../render/geometry'
import { barrel } from '../props/barrel'
export function purifier(m: Model, x: number, z: number) {
  barrel(m, x, 0, z, 0.27, true)
  m.cyl('#479ab7', [x, 0.756, z], 0.162, 0.255, 10, 0.44)
  m.cyl('#8cfcff', [x, 0.889, z], 0.377, 0.014)
}
