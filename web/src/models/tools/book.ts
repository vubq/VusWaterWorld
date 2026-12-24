import { Model } from '../../render/geometry'
import { cream } from '../palette'
export function book() {
  const book = new Model()
  for (const i of [-1, 1]) {
    book.box('#9c3419', [-0.125 + 0.092 * i, 0.031, 0.184], [0.21, 0.04, 0.26], [-0.36, 0, 0.26 * i])
    book.box(cream, [-0.125 + 0.092 * i, 0.061, 0.181], [0.197, 0.036, 0.232], [-0.36, 0, 0.26 * i])
  }
  return book.mesh()
}
