import * as T from 'three'
import { footprint } from '../../game/catalog'
import { entityScale } from '../../render/scale'

export type ObstacleBox = { cx: number; cz: number; hx: number; hz: number }

// Canonical center of any W x D grid footprint anchored at minimum cell (x0, z0):
// 1x1 -> (x0, z0), 2x1 -> (x0 + 0.5, z0), 2x2 (4 tiles) -> (x0 + 0.5, z0 + 0.5).
export function footprintCenter(x0: number, z0: number, width = 1, depth = 1): readonly [number, number] {
  return [x0 + (width - 1) / 2, z0 + (depth - 1) / 2]
}

// All legacy starter props have been removed; the starter Tier-1 Storage Depot
// is a real 2x2 building in Game.buildings so it shares placement, shadows, and picking.
export const starterShadows: readonly (readonly [number, number, number, number])[] = []
export const starterObstacles: readonly ObstacleBox[] = []

const facilityExtents: readonly (readonly [number, number] | undefined)[] = [
  undefined,
  [0.415 * entityScale, 0.415 * entityScale], // purifier
  [0.45 * entityScale, 0.23 * entityScale], // net
  [0.47 * entityScale, 0.375 * entityScale], // workbench
  [0.88, 0.84], // storage (2x2 Tier-1 depot, world tile half-extents)
]

export function facilityBox(kind: number, x: number, z: number): ObstacleBox | undefined {
  const extents = facilityExtents[kind]
  if (!extents) return undefined
  const [fw, fd] = footprint(kind)
  const [cx, cz] = footprintCenter(x, z, fw, fd)
  return { cx, cz, hx: extents[0], hz: extents[1] }
}

export function raft() {
  return new T.Group()
}
