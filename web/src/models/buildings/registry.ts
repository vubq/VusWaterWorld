import { ModelBatch } from '../library/batch'
import { buildingIds } from '../library/catalog'
import { floor } from '../raft/floor'
import { purifier } from './purifier'
import { net } from './net'
import { workbench } from './workbench'
import type { Tile } from '../../game/types'

const draw = {
  'raft/floor': floor,
  'buildings/purifier': purifier,
  'buildings/net': net,
  'buildings/workbench': workbench,
}
export function extensions(tiles: Tile[]) {
  const batch = new ModelBatch()
  for (const [kind, x, z] of tiles) {
    const id = buildingIds[kind]
    batch.add(id, [x, 0, z], (model) => draw[id](model, x, z))
  }
  batch.finish()
  return batch
}
