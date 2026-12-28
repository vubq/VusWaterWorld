import { footprint, hasCell, rotatable } from './catalog.ts'
import type { Tile, Site, Cell, Game } from './types'
export const deckLimit = 40
export const deckBudget = 1681
const starter = (x: number, z: number) => Math.abs(x) <= 2 && Math.abs(z) <= 2
const stride = (deckLimit + 2) * 2 + 1
const cell = (x: number, z: number) => x * stride + z

function markFootprint(occupied: Set<number>, kind: number, x: number, z: number, turned = false) {
  const [fw, fd] = footprint(kind, turned)
  for (let dx = 0; dx < fw; dx++) for (let dz = 0; dz < fd; dz++) occupied.add(cell(x + dx, z + dz))
}

// Visual preview only. The simulation validates every placement before saving.
export function availableCells(
  tiles: Tile[],
  kind: number,
  sites: Site[] = [],
  orient: Cell[] = [],
  turned = false,
  skip?: Tile,
  firstOnly = false,
) {
  if (sites.some((s) => s.kind === 0 && s.change)) return []
  const vertical = (x: number, z: number) =>
    hasCell(orient, x, z) || sites.some((s) => s.x === x && s.z === z && s.turned)

  const floors = new Set<number>(),
    occupied = new Set<number>()
  for (const [k, x, z] of tiles) {
    if (k === 0) floors.add(cell(x, z))
    else if (!skip || k !== skip[0] || x !== skip[1] || z !== skip[2])
      markFootprint(occupied, k, x, z, vertical(x, z))
  }
  for (const site of sites) markFootprint(occupied, site.kind, site.x, site.z, site.turned)
  const floor = (x: number, z: number) => starter(x, z) || floors.has(cell(x, z))
  const deck: Cell[] = []
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) deck.push([x, z])
  for (const [k, x, z] of tiles) if (k === 0) deck.push([x, z])
  if (kind === 0 && deck.length + sites.filter((s) => s.kind === 0).length >= deckBudget) return []
  const [fw, fd] = footprint(kind, turned)
  const waterfront = (k: number) => k === 6 || k === 7 || k === 10
  const reach = deck.reduce((r, [x, z]) => Math.max(r, Math.abs(x), Math.abs(z)), 2) + 1
  // Match the server when a proposed panel would seal a water intake.
  function openWater(x: number, z: number, blocked?: number) {
    const water = (a: number, b: number) =>
      !floor(a, b) && !occupied.has(cell(a, b)) && cell(a, b) !== blocked
    if (!water(x, z)) return false
    const seen = new Set([cell(x, z)])
    const q = [[x, z]]
    while (q.length) {
      const [a, b] = q.pop()!
      if (Math.abs(a) > reach || Math.abs(b) > reach) return true
      for (const [u, v] of [
        [a - 1, b],
        [a + 1, b],
        [a, b - 1],
        [a, b + 1],
      ]) {
        const id = cell(u, v)
        if (!seen.has(id) && water(u, v)) {
          seen.add(id)
          q.push([u, v])
        }
      }
    }
    return false
  }
  const inlets = (k: number, x: number, z: number, blocked?: number, upright = vertical(x, z)) =>
    k === 10
      ? Math.abs(upright ? x : z) >= 2 &&
        [0, 1].every((along) =>
          [1, 2].every((depth) => {
            const step = depth * Math.sign(upright ? x : z)
            const a = x + (upright ? step : along),
              b = z + (upright ? along : step)
            return !floor(a, b) && !occupied.has(cell(a, b)) && cell(a, b) !== blocked
          }),
        )
      : (k === 7
          ? [
              [x - 1, z],
              [x + 1, z],
              [x, z - 1],
              [x, z + 1],
            ]
          : upright
            ? [
                [x, z - 1],
                [x, z + 2],
                [x - 1, z],
                [x + 1, z],
                [x - 1, z + 1],
                [x + 1, z + 1],
              ]
            : [
                [x - 1, z],
                [x + 2, z],
                [x, z - 1],
                [x + 1, z - 1],
                [x, z + 1],
                [x + 1, z + 1],
              ]
        ).some(([a, b]) => openWater(a, b, blocked))
  const planned = [...tiles, ...sites.map(({ kind, x, z }) => [kind, x, z])]
  const housing = kind === 11 || planned.some(([k]) => k === 11)
  const pots = planned.filter(([k]) => waterfront(k))
  // Mirror the post-move flood fill. The source no longer blocks its cells.
  function reachable(x: number, z: number) {
    const clear = (a: number, b: number) =>
      floor(a, b) && !occupied.has(cell(a, b)) && !(a >= x && a < x + fw && b >= z && b < z + fd)
    const open = new Set<number>()
    for (const [a, b] of deck) if (clear(a, b)) open.add(cell(a, b))
    if (!open.size) return false
    const neighbors = (i: number) => [i - stride, i + stride, i - 1, i + 1]
    const queue = [open.values().next().value!]
    const seen = new Set(queue)
    for (const v of queue)
      for (const n of neighbors(v))
        if (open.has(n) && !seen.has(n)) {
          queue.push(n)
          seen.add(n)
        }
    const accessible = (a: number, b: number, w: number, d: number) => {
      for (let i = 0; i < w; i++)
        for (let j = 0; j < d; j++)
          if (neighbors(cell(a + i, b + j)).some((n) => open.has(n))) return true
      return false
    }
    const entrance = (a: number, b: number, upright: boolean) =>
      [0, 1].some((i) =>
        [-1, 2].some((d) => open.has(cell(a + (upright ? d : i), b + (upright ? i : d)))),
      )
    return (
      (kind !== 11 || entrance(x, z, turned)) &&
      open.size === seen.size &&
      accessible(x, z, fw, fd) &&
      planned.every(
        ([k, a, b]) =>
          !k ||
          (skip && skip[0] === k && skip[1] === a && skip[2] === b) ||
          (k === 11
            ? entrance(a, b, vertical(a, b))
            : accessible(a, b, ...footprint(k, vertical(a, b)))),
      )
    )
  }
  const result: [number, number][] = []
  if (kind === 0) {
    const seen = new Set<number>()
    for (const [x, z] of deck)
      for (const [a, b] of [
        [x - 1, z],
        [x + 1, z],
        [x, z - 1],
        [x, z + 1],
      ]) {
        const id = cell(a, b)
        if (
          Math.abs(a) > deckLimit ||
          Math.abs(b) > deckLimit ||
          floor(a, b) ||
          occupied.has(id) ||
          seen.has(id)
        )
          continue
        seen.add(id)
        if (!pots.some(([k, u, v]) => !inlets(k, u, v, id))) {
          result.push([a, b])
          if (firstOnly) return result
        }
      }
    return result.sort(([x, z], [a, b]) => x - a || z - b)
  }
  for (const [x, z] of deck) {
    const rim = turned ? x : z
    if (
      kind === 10 &&
      planned.some(([k, a, b]) => k === 0 && (turned ? a : b) * Math.sign(rim) > Math.abs(rim))
    )
      continue
    let fits = true
    for (let dx = 0; dx < fw && fits; dx++)
      for (let dz = 0; dz < fd && fits; dz++) {
        const cx = x + dx,
          cz = z + dz
        if (
          Math.abs(cx) > deckLimit ||
          Math.abs(cz) > deckLimit ||
          !floor(cx, cz) ||
          occupied.has(cell(cx, cz))
        )
          fits = false
      }
    if (skip && skip[1] === x && skip[2] === z && turned === vertical(x, z)) continue
    if (
      fits &&
      (!waterfront(kind) || inlets(kind, x, z, undefined, turned)) &&
      (!(skip || housing) || reachable(x, z))
    ) {
      result.push([x, z])
      if (firstOnly) return result
    }
  }
  return result
}

export const canAfford = (stock: number[], cost: number[]) => cost.every((n, i) => stock[i] >= n)

export const EDIT = 90
export function orientation(g: Game, kind: number, skip?: Tile) {
  const initial = !!skip && hasCell(g.turned, skip[1], skip[2])
  for (const turned of rotatable(kind) ? [initial, !initial] : [false]) {
    if (availableCells(g.buildings, kind, g.sites, g.turned, turned, skip, true).length) return turned
  }
  return null
}
