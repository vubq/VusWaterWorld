import type { Tile, Site } from './types'
const limit = 5
const starter = (x: number, z: number) => Math.abs(x) <= 2 && Math.abs(z) <= 2
const stride = (limit + 1) * 2 + 1
const cell = (x: number, z: number) => x * stride + z
const footprint = (kind: number): readonly [number, number] => (kind === 4 ? [2, 2] : [1, 1])

function markFootprint(occupied: Set<number>, kind: number, x: number, z: number) {
  const [fw, fd] = footprint(kind)
  for (let dx = 0; dx < fw; dx++)
    for (let dz = 0; dz < fd; dz++) occupied.add(cell(x + dx, z + dz))
}

// Visual preview only. The simulation validates every placement before saving.
export function availableCells(tiles: Tile[], kind: number, sites: Site[] = []) {
  const floors = new Set<number>(),
    occupied = new Set<number>()
  for (const [k, x, z] of tiles) {
    if (k === 0) floors.add(cell(x, z))
    else markFootprint(occupied, k, x, z)
  }
  for (const site of sites) markFootprint(occupied, site.kind, site.x, site.z)
  const floor = (x: number, z: number) => starter(x, z) || floors.has(cell(x, z))
  const [fw, fd] = footprint(kind)
  const result: [number, number][] = []
  for (let x = -limit; x <= limit; x++)
    for (let z = -limit; z <= limit; z++) {
      if (kind === 0) {
        if (occupied.has(cell(x, z))) continue
        if (!floor(x, z) && (floor(x - 1, z) || floor(x + 1, z) || floor(x, z - 1) || floor(x, z + 1)))
          result.push([x, z])
        continue
      }
      let fits = true
      for (let dx = 0; dx < fw && fits; dx++)
        for (let dz = 0; dz < fd && fits; dz++) {
          const cx = x + dx,
            cz = z + dz
          if (Math.abs(cx) > limit || Math.abs(cz) > limit || !floor(cx, cz) || occupied.has(cell(cx, cz)))
            fits = false
        }
      if (fits) result.push([x, z])
    }
  return result
}

export const canAfford = (stock: number[], cost: number[]) => cost.every((n, i) => stock[i] >= n)
