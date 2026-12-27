import { ModelBatch } from '../library/batch'
import { buildingIds } from '../library/catalog'
import { rack, rackStage } from './rack'
import { segment } from './stages'
import { footprint, hasCell } from '../../game/catalog'
import { hull } from '../raft/hull'
import { footprintCenter } from '../raft/starter'
import { plans } from './stages'
import { assemble } from '../construction/parts'
import type { Tile, Cell, Site } from '../../game/types'

export function deckModels(
  tiles: Tile[],
  orient: Cell[] = [],
  racks: Cell[] = [],
  pending: Site[] = [],
) {
  const batch = new ModelBatch()
  hull(batch, tiles)
  for (const [kind, x, z] of tiles) {
    const id = buildingIds[kind]
    if (id === 'raft/floor') continue
    const job = pending.find((s) => s.change?.from[0] === x && s.change?.from[1] === z)
    if (job && job.change?.mode !== 'upgrade') continue
    const turned = hasCell(orient, x, z)
    const [fw, fd] = footprint(kind, turned)
    const [cx, cz] = footprintCenter(x, z, fw, fd)
    // Each net has its own pair of float heights. Share its GPU geometry.
    if (turned || kind === 10) {
      const model = segment(kind, 0, plans[id].parts.length, x, z, turned)
      model.position.set(cx, 0, cz)
      if (turned) model.rotation.y = -Math.PI / 2
      batch.root.add(model)
      continue
    }
    if (kind === 4) {
      const count = job ? rackStage(job) : hasCell(racks, x, z) ? rack.parts.length : 0
      if (count) assemble(rack, batch.geometry, cx, cz, count)
    }
    batch.add(id, [cx, 0, cz], (model) => assemble(plans[id], model, cx, cz))
  }
  batch.finish()
  return batch
}
