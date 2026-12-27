import { footprint } from './catalog.ts'
import type { Tile, Site } from './types'
const limit = 5
const starter = (x: number, z: number) => Math.abs(x) <= 2 && Math.abs(z) <= 2
const stride = (limit + 1) * 2 + 1
const cell = (x: number, z: number) => x * stride + z

function markFootprint(occupied: Set<number>, kind: number, x: number, z: number) {
  const [fw, fd] = footprint(kind)
  for (let dx = 0; dx < fw; dx++) for (let dz = 0; dz < fd; dz++) occupied.add(cell(x + dx, z + dz))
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
  const waterfront = (k: number) => k === 6 || k === 7 || k === 10
  const inlets = (k: number, x: number, z: number, blocked?: number) =>
    k === 10
      ? Math.abs(z) >= 2 &&
        [x, x + 1].every((a) => {
          const b = z + Math.sign(z)
          return !floor(a, b) && !occupied.has(cell(a, b)) && cell(a, b) !== blocked
        })
      : (k === 7
          ? [
              [x - 1, z],
              [x + 1, z],
              [x, z - 1],
              [x, z + 1],
            ]
          : [
              [x - 1, z],
              [x + 2, z],
              [x, z - 1],
              [x + 1, z - 1],
              [x, z + 1],
              [x + 1, z + 1],
            ]
        ).some(([a, b]) => !floor(a, b) && !occupied.has(cell(a, b)) && cell(a, b) !== blocked)
  const planned = [...tiles, ...sites.map(({ kind, x, z }) => [kind, x, z])]
  const pots = planned.filter(([k]) => waterfront(k))
  const result: [number, number][] = []
  for (let x = -limit; x <= limit; x++)
    for (let z = -limit; z <= limit; z++) {
      if (kind === 0) {
        if (occupied.has(cell(x, z)) || pots.some(([k, a, b]) => !inlets(k, a, b, cell(x, z)))) continue
        if (!floor(x, z) && (floor(x - 1, z) || floor(x + 1, z) || floor(x, z - 1) || floor(x, z + 1)))
          result.push([x, z])
        continue
      }
      if (kind === 10 && planned.some(([k, , a]) => k === 0 && a * Math.sign(z) > Math.abs(z))) continue
      let fits = true
      for (let dx = 0; dx < fw && fits; dx++)
        for (let dz = 0; dz < fd && fits; dz++) {
          const cx = x + dx,
            cz = z + dz
          if (
            Math.abs(cx) > limit ||
            Math.abs(cz) > limit ||
            !floor(cx, cz) ||
            occupied.has(cell(cx, cz))
          )
            fits = false
        }
      if (fits && (!waterfront(kind) || inlets(kind, x, z))) result.push([x, z])
    }
  return result
}

export const canAfford = (stock: number[], cost: number[]) => cost.every((n, i) => stock[i] >= n)
