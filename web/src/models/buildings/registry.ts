import { ModelBatch } from '../library/batch'
import { buildingIds } from '../library/catalog'
import { hull } from '../raft/hull'
import { purifier } from './purifier'
import { net } from './net'
import { workbench } from './workbench'
import type { Tile } from '../../game/types'

const draw = {
  'buildings/purifier': purifier,
  'buildings/net': net,
  'buildings/workbench': workbench,
}
export function deckModels(tiles: Tile[]) {
  const batch = new ModelBatch()
  hull(batch, tiles)
  for (const [kind, x, z] of tiles) {
    const id = buildingIds[kind]
    if (id === 'raft/floor') continue
    batch.add(id, [x, 0, z], (model) => draw[id](model, x, z))
  }
  batch.finish()
  return batch
}
