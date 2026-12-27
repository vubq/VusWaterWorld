import { mesh, snag } from './salvage/mesh'
import { reedbundle } from './salvage/reedbundle'
import { fish } from './salvage/fish'
import { lashed } from './salvage/lashed'
import { twig } from './salvage/twig'
import { sheet, coil, fuel } from './salvage/crafted'
import * as T from 'three'
import { driftScale } from '../../render/scale'
import { materials, type MaterialKey } from '../../game/materials'
import { SalvageMesh } from './salvage/shapes'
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

const shapesByKey: Record<MaterialKey, (m: SalvageMesh) => void> = {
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
  sheet,
  coil,
  fuel,
  fish,
  lashed,
  twig,
  mesh,
  snag,
  reedbundle,
}

// Resource IDs match inventory.ts. The same geometry travels from sea to mesh basket.
const shapes = new Map<number, T.Mesh>()
export function driftModel(item: number): T.Object3D {
  const id = salvageIds[item]
  const imported = id && customModel(id)
  if (imported) return imported
  let template = shapes.get(item)
  if (!template) {
    const m = new SalvageMesh()
    shapesByKey[materials[item][0]](m)
    m.scale(driftScale)
    template = m.mesh()
    template.name = id
    template.castShadow = false
    shapes.set(item, template)
  }
  return template.clone()
}
