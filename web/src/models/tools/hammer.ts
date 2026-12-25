import { Model } from '../../render/geometry'

export function hammer() {
  const m = new Model()
  m.rod('#8a4a28', [0, -0.09, 0], [0, 0.32, 0.07], 0.028, 7)
  m.box('#364552', [0, 0.28, 0.07], [0.093, 0.091, 0.225])
  m.box('#9dabb1', [0, 0.28, 0.179], [0.102, 0.1, 0.026])
  return m.mesh()
}
