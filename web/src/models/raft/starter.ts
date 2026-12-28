import * as T from 'three'
import { footprint } from '../../game/catalog'
import { entityScale } from '../../render/scale'

export type ObstacleBox = { cx: number; cz: number; hx: number; hz: number; rim?: boolean }

// Canonical center of any W x D grid footprint anchored at minimum cell (x0, z0):
// 1x1 -> (x0, z0), 2x1 -> (x0 + 0.5, z0), 2x2 (4 tiles) -> (x0 + 0.5, z0 + 0.5).
export function footprintCenter(
  x0: number,
  z0: number,
  width = 1,
  depth = 1,
): readonly [number, number] {
  return [x0 + (width - 1) / 2, z0 + (depth - 1) / 2]
}

// All legacy starter props have been removed; the starter Tier-1 Storage Depot
// is a real 2x2 building in Game.buildings so it shares placement, shadows, and picking.
export const starterShadows: readonly (readonly [number, number, number, number])[] = []
export const starterObstacles: readonly ObstacleBox[] = []

// Half extents up to head height, including the site pegs. The 2×2 plot
// reserves placement space, while its perimeter remains walkable.
export const depotHalf = [0.62, 0.55] as const
const facilityExtents: readonly (readonly [number, number] | undefined)[] = [
  undefined,
  [0.415 * entityScale, 0.415 * entityScale], // purifier
  [0.45 * entityScale, 0.23 * entityScale], // net
  [0.47 * entityScale, 0.375 * entityScale], // workbench
  depotHalf,
  [0.74, 0.31],
  [0.74, 0.31],
  [0.28, 0.28],
  [0.28, 0.28],
  [0.74, 0.31],
  [0.76, 0.29],
  [0.68, 0.64],
]

export function facilityBox(
  kind: number,
  x: number,
  z: number,
  turned = false,
): ObstacleBox | undefined {
  const extents = facilityExtents[kind]
  if (!extents) return undefined
  const [fw, fd] = footprint(kind, turned)
  const [cx, cz] = footprintCenter(x, z, fw, fd)
  return {
    cx,
    cz,
    hx: extents[turned ? 1 : 0],
    hz: extents[turned ? 0 : 1],
    rim: kind === 4 || kind === 11,
  }
}

export function raft() {
  return new T.Group()
}
