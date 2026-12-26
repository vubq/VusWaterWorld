import { ModelBatch } from '../library/batch'
import { entityScale } from '../../render/scale'
import { tent } from '../buildings/tent'
import { farm } from '../buildings/farm'
import { fireRing } from '../buildings/fireRing'
import { barrel } from '../props/barrel'
import { crate } from '../props/crate'

export type ObstacleBox = { cx: number; cz: number; hx: number; hz: number }

// Canonical center of any W x D grid footprint anchored at minimum cell (x0, z0):
// 1x1 -> (x0, z0), 2x1 -> (x0 + 0.5, z0), 2x2 (4 tiles) -> (x0 + 0.5, z0 + 0.5).
export function footprintCenter(x0: number, z0: number, width = 1, depth = 1): readonly [number, number] {
  return [x0 + (width - 1) / 2, z0 + (depth - 1) / 2]
}

const tentAt = footprintCenter(-2, -2, 2, 2) // 2x2: (-2..=-1, -2..=-1) -> (-1.5, -1.5)
const farmAt = footprintCenter(1, -2, 2, 1) // 2x1: (1..=2, -2) -> (1.5, -2.0)
const farmBarrelAt = footprintCenter(2, -1) // 1x1: (2, -1)
const swBarrelAt = footprintCenter(-2, 2) // 1x1: (-2, 2)
const swCrateLargeAt = footprintCenter(-1, 2) // 1x1: (-1, 2)
const swCrateSmallAt = footprintCenter(-2, 1) // 1x1: (-2, 1)
const seBarrelAt = footprintCenter(2, 1) // 1x1: (2, 1)
const seCrateAt = footprintCenter(2, 2) // 1x1: (2, 2)

export const starterShadows: readonly (readonly [number, number, number, number])[] = [
  [0, 0.005, 0, 1.48 * entityScale],
  [farmBarrelAt[0], 0.006, farmBarrelAt[1], 0.81 * entityScale],
  [seBarrelAt[0], 0.006, seBarrelAt[1], 0.94 * entityScale],
  [swBarrelAt[0], 0.006, swBarrelAt[1], 0.88 * entityScale],
  [swCrateLargeAt[0], 0.006, swCrateLargeAt[1], 1.28 * entityScale],
  [swCrateSmallAt[0], 0.006, swCrateSmallAt[1], 1.06 * entityScale],
  [seCrateAt[0], 0.006, seCrateAt[1], 1.28 * entityScale],
]

// Exact deck-plane footprints of every starter prop (at entityScale) so routes
// and standing poses keep clear physical margin around all 3D geometry.
export const starterObstacles: readonly ObstacleBox[] = [
  { cx: tentAt[0], cz: tentAt[1], hx: 0.96 * entityScale, hz: 0.91 * entityScale },
  { cx: farmAt[0], cz: farmAt[1], hx: 0.75 * entityScale, hz: 0.49 * entityScale },
  { cx: 0, cz: 0, hx: 0.51 * entityScale, hz: 0.51 * entityScale },
  { cx: farmBarrelAt[0], cz: farmBarrelAt[1], hx: 0.25 * entityScale, hz: 0.25 * entityScale },
  { cx: swBarrelAt[0], cz: swBarrelAt[1], hx: 0.27 * entityScale, hz: 0.27 * entityScale },
  { cx: swCrateLargeAt[0], cz: swCrateLargeAt[1], hx: 0.32 * entityScale, hz: 0.32 * entityScale },
  { cx: swCrateSmallAt[0], cz: swCrateSmallAt[1], hx: 0.27 * entityScale, hz: 0.27 * entityScale },
  { cx: seBarrelAt[0], cz: seBarrelAt[1], hx: 0.27 * entityScale, hz: 0.27 * entityScale },
  { cx: seCrateAt[0], cz: seCrateAt[1], hx: 0.34 * entityScale, hz: 0.34 * entityScale },
]

const facilityExtents: readonly (readonly [number, number] | undefined)[] = [
  undefined,
  [0.415 * entityScale, 0.415 * entityScale], // purifier (funnel radius 0.414)
  [0.45 * entityScale, 0.23 * entityScale], // net (0.89 x 0.44)
  [0.47 * entityScale, 0.375 * entityScale], // workbench (0.934 x 0.74)
]

export function facilityBox(kind: number, x: number, z: number): ObstacleBox | undefined {
  const extents = facilityExtents[kind]
  if (!extents) return undefined
  return { cx: x, cz: z, hx: extents[0], hz: extents[1] }
}

export function raft() {
  const batch = new ModelBatch()
  batch.add('buildings/tent', [tentAt[0], 0, tentAt[1]], (m) =>
    m.scoped([tentAt[0], 0, tentAt[1]], entityScale, () => tent(m, tentAt[0], tentAt[1])),
  )
  batch.add('buildings/farm', [farmAt[0], 0, farmAt[1]], (m) =>
    m.scoped([farmAt[0], 0, farmAt[1]], entityScale, () => farm(m, farmAt[0], farmAt[1])),
  )
  batch.add('buildings/fireRing', [0, 0, 0], (m) =>
    m.scoped([0, 0, 0], entityScale, () => fireRing(m)),
  )
  const m = batch.geometry
  m.scoped([swBarrelAt[0], 0, swBarrelAt[1]], entityScale, () => barrel(m, swBarrelAt[0], 0, swBarrelAt[1]))
  m.scoped([swCrateLargeAt[0], 0, swCrateLargeAt[1]], entityScale, () =>
    crate(m, swCrateLargeAt[0], 0, swCrateLargeAt[1], 0.628),
  )
  m.scoped([swCrateSmallAt[0], 0, swCrateSmallAt[1]], entityScale, () =>
    crate(m, swCrateSmallAt[0], 0, swCrateSmallAt[1], 0.52),
  )
  m.scoped([farmBarrelAt[0], 0, farmBarrelAt[1]], entityScale, () =>
    barrel(m, farmBarrelAt[0], 0, farmBarrelAt[1], 0.237, true),
  )
  m.scoped([seBarrelAt[0], 0, seBarrelAt[1]], entityScale, () =>
    barrel(m, seBarrelAt[0], 0, seBarrelAt[1], 0.263, true),
  )
  m.scoped([seCrateAt[0], 0, seCrateAt[1]], entityScale, () =>
    crate(m, seCrateAt[0], 0, seCrateAt[1], 0.665),
  )

  return batch.finish()
}
