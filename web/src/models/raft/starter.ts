import { ModelBatch } from '../library/batch'
import { hull } from './hull'
import { mast } from './mast'
import { tent } from '../buildings/tent'
import { farm } from '../buildings/farm'
import { fireRing } from '../buildings/fireRing'
import { barrel } from '../props/barrel'
import { crate } from '../props/crate'
import { fishingRod } from '../props/fishingRod'

export function raft() {
  const batch = new ModelBatch()
  batch.add('raft/hull', [0, 0, 0], hull)
  batch.add('buildings/tent', [-1.18, 0, -1.15], tent)
  batch.add('buildings/farm', [1.504, 0, -1.625], (m) => farm(m, 1.504, -1.625))
  batch.add('buildings/fireRing', [0, 0, 0], fireRing)
  const m = batch.geometry
  mast(m)
  barrel(m, -1.964, 0, 1.913)
  crate(m, -1.25, 0, 1.77, 0.628)
  crate(m, -1.91, 0, 1.241, 0.52)
  barrel(m, 0.041, 0, -0.91, 0.237, true)
  barrel(m, 1.943, 0, 0.884, 0.263, true)
  crate(m, 1.86, 0, 1.833, 0.665)

  fishingRod(m)
  return batch.finish()
}
