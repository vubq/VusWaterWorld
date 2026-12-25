import { ModelBatch } from '../library/batch'
import { buildingIds } from '../library/catalog'
import { hull } from '../raft/hull'
import { plans } from './stages'
import { assemble } from '../construction/parts'
import type { Tile } from '../../game/types'

export function deckModels(tiles: Tile[]) {
  const batch = new ModelBatch()
  hull(batch, tiles)
  for (const [kind, x, z] of tiles) {
    const id = buildingIds[kind]
    if (id === 'raft/floor') continue
    batch.add(id, [x, 0, z], (model) => assemble(plans[id], model, x, z))
  }
  batch.finish()
  return batch
}
