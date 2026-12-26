import * as T from 'three'
import { Model } from '../../render/geometry'
import { driftScale } from '../../render/scale'
import { materials, type MaterialKey } from '../../game/materials'
import { plank } from './salvage/plank'
import { cord } from './salvage/cord'
import { can } from './salvage/can'
import { ration } from './salvage/ration'
import { canteen } from './salvage/canteen'
import { recorder } from './salvage/recorder'
import { bamboo } from './salvage/bamboo'
import { foam } from './salvage/foam'
import { kelp } from './salvage/kelp'
import { sailcloth } from './salvage/sailcloth'
import { pumice } from './salvage/pumice'
import { customModel } from '../library'
import { salvageIds } from '../library/catalog'

const shapesByKey: Record<MaterialKey, (m: Model) => void> = {
  plank,
  cord,
  can,
  ration,
  canteen,
  recorder,
  bamboo,
  empty: (m) => canteen(m, true),
  foam,
  kelp,
  sailcloth,
  pumice,
}

// Resource IDs match inventory.ts. The same geometry travels from sea to mesh basket.
const shapes = new Map<number, T.Mesh>()
export function driftModel(item: number): T.Object3D {
  const id = salvageIds[item]
  const imported = id && customModel(id)
  if (imported) return imported
  let template = shapes.get(item)
  if (!template) {
    const m = new Model()
    m.scoped([0, 0, 0], driftScale, () => shapesByKey[materials[item][0]](m))
    template = m.mesh()
    template.name = id
    template.castShadow = false
    shapes.set(item, template)
  }
  return template.clone()
}
