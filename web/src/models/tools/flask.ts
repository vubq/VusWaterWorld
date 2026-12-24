import { Model } from '../../render/geometry'
import { rope } from '../palette'
export function flask() {
  const flask = new Model()
  flask.cyl('#068ac5', [0, 0, 0.101], 0.072, 0.18, 9)
  flask.cyl('#73dcff', [0, 0.111, 0.101], 0.072, 0.045, 9, 0.04)
  flask.cyl(rope, [0, 0.152, 0.101], 0.041, 0.04)
  return flask.mesh()
}
