import type { Tile, Site } from './types'
const limit = 5
const starter = (x: number, z: number) => Math.abs(x) <= 2 && Math.abs(z) <= 2
const stride = (limit + 1) * 2 + 1
const cell = (x: number, z: number) => x * stride + z

// Visual preview only. The simulation validates every placement before saving.
export function availableCells(tiles: Tile[], kind: number, sites: Site[] = []) {
  const floors = new Set<number>(),
    occupied = new Set<number>()
  for (const [k, x, z] of tiles) (k === 0 ? floors : occupied).add(cell(x, z))
  for (const site of sites) occupied.add(cell(site.x, site.z))
  const floor = (x: number, z: number) => starter(x, z) || floors.has(cell(x, z))
  const result: [number, number][] = []
  for (let x = -limit; x <= limit; x++)
    for (let z = -limit; z <= limit; z++) {
      if (occupied.has(cell(x, z))) continue
      const placeable =
        kind === 0
          ? !floor(x, z) && (floor(x - 1, z) || floor(x + 1, z) || floor(x, z - 1) || floor(x, z + 1))
          : floors.has(cell(x, z))
      if (placeable) result.push([x, z])
    }
  return result
}

export const canAfford = (stock: number[], cost: number[]) => cost.every((n, i) => stock[i] >= n)
