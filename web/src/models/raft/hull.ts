import type { Tile } from '../../game/types'
import type { ModelBatch } from '../library/batch'
import { floatCaps, floats, lashings } from './floats'
import { floor, type Cell } from './floor'

// A manually bound hull covers the starter only. The floor binding covers
// individual extensions. Batch every remaining wooden cell together.
export function hull(batch: ModelBatch, tiles: Tile[]) {
  const cells: Cell[] = []
  batch.add('raft/hull', [0, 0, 0], () => {
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) cells.push([x, z])
  })
  for (const [kind, x, z] of tiles) {
    if (kind === 0) batch.add('raft/floor', [x, 0, z], () => cells.push([x, z]))
  }
  if (cells.length)
    batch.root.add(
      floor(cells, tiles),
      floats(cells, tiles),
      floatCaps(cells, tiles),
      lashings(cells, tiles),
    )
}
