import type { Game, Person } from './types'
import { hasCell } from './catalog.ts'

export const tentKind = 11
export const bedsPerTent = 2
export function unavailable(g: Game, x: number, z: number) {
  return g.sites.some((s) => s.kind === tentKind && s.change?.from[0] === x && s.change.from[1] === z)
}

// Only hide a sleeper at the entrance recorded by the simulation.
export function doorway(g: Game, p: Person) {
  if (!p.sleeping_in || !p.resting || !p.health || p.swimming || p.returning) return
  const [x, z] = p.sleeping_in
  if (unavailable(g, x, z) || !g.buildings.some(([k, u, v]) => k === tentKind && x === u && z === v))
    return
  const turned = hasCell(g.turned, x, z)
  const offset = turned ? p.pos[0] - x : p.pos[1] - z
  const across = turned ? p.pos[1] - z : p.pos[0] - x
  if ((offset !== -1 && offset !== 2) || (across !== 0 && across !== 1)) return
  const side = offset === -1 ? -0.5 : 0.5
  return { x: x + 0.5 + (turned ? side : 0), z: z + 0.5 + (turned ? 0 : side) }
}

export function sleepingAt(g: Game, p: Person, x: number, z: number) {
  return p?.sleeping_in?.[0] === x && p.sleeping_in[1] === z && !!doorway(g, p)
}

export function housing(g: Game) {
  const capacity = g.buildings.reduce(
    (n, [k, x, z]) => n + (k === tentKind && !unavailable(g, x, z) ? bedsPerTent : 0),
    0,
  )
  const residents = g.people.filter((p) => p.health > 0).length
  return { capacity, residents, free: Math.max(0, capacity - residents) }
}
