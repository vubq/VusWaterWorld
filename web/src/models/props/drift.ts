import { Model } from '../../render/geometry'
import { driftScale } from '../../render/scale'
import { barrel } from './barrel'
import { crate } from './crate'
import { planks } from './planks'
export function driftModel(kind: number) {
  const m = new Model()
  m.scoped([0, 0, 0], driftScale, () => {
    if (kind === 0 || kind === 2) planks(m, kind === 2)
    if (kind === 1) crate(m, 0, -0.144, 0, 0.462)
    if (kind === 3) barrel(m, 0, -0.236, 0, 0.231)
  })
  const mesh = m.mesh()
  mesh.castShadow = false
  return mesh
}
