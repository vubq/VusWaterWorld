import { ModelBatch } from '../library/batch'
import { buildingIds } from '../library/catalog'
import { footprint } from '../../game/catalog'
import { hull } from '../raft/hull'
import { footprintCenter } from '../raft/starter'
import { plans } from './stages'
import { assemble } from '../construction/parts'
import type { Tile } from '../../game/types'

export function deckModels(tiles: Tile[]) {
  const batch = new ModelBatch()
  hull(batch, tiles)
  for (const [kind, x, z] of tiles) {
    const id = buildingIds[kind]
    if (id === 'raft/floor') continue
    const [fw, fd] = footprint(kind)
    const [cx, cz] = footprintCenter(x, z, fw, fd)
    batch.add(id, [cx, 0, cz], (model) => assemble(plans[id], model, cx, cz))
  }
  batch.finish()
  return batch
}
