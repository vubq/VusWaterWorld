import { Model } from '../../render/geometry'
import { wood, cream, red, iron } from '../palette'
export function pole() {
  const pole = new Model()
  pole.rod(wood, [-0.045, -0.106, -0.046], [0.428, 0.697, 0.79], 0.021, 6, 0.009)
  pole.rod(cream, [0.428, 0.697, 0.79], [0.428, 0.169, 0.79], 0.005, 4)
  pole.cyl(red, [0.428, 0.171, 0.79], 0.021, 0.075)
  pole.cyl(iron, [0.075, 0.087, 0.125], 0.046, 0.052, 8, 0.046, [0, 0, 1.57])
  return pole.mesh()
}
