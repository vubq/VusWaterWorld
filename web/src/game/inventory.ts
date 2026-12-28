import { personCapacity } from './crew.ts'
import { siteKey } from './sites.ts'
import { hasCell, storageSlotsPerDepot, storageStackLimit as limitFor } from './catalog'
import type { Game, Person } from './types'

export function depotCount(g: Game) {
  let count = 0
  for (const [k] of g.buildings) if (k === 4) count++
  return count
}

export function storageSlots(g: Game) {
  return Math.max(1, depotCount(g)) * storageSlotsPerDepot + (g.racks?.length ?? 0) * 25
}

export const provisions = [4, 3] as const
export const occupiedSlots = (counts: number[]) =>
  counts.reduce((n, v, k) => n + Math.ceil(v / limitFor(k)), 0)

// Read-only forecast. Match the Rust reservations without counting a tray
// and its delivery twice, or treating an unfinished shelf as extra capacity.
export function depotPlan(g: Game) {
  let capacity = storageSlots(g)
  const counts = [...g.stock, ...g.extra]
  const teardown = g.sites.find((s) => s.change?.mode === 'dismantle')
  if (teardown?.change) {
    if (teardown.kind === 4)
      capacity -= storageSlotsPerDepot + (hasCell(g.racks, teardown.x, teardown.z) ? 25 : 0)
    teardown.change.refund.forEach((n, k) => (counts[k] += n))
  }
  for (const order of g.production) {
    if (
      order.loaded ||
      order.delivery !== null ||
      (order.worker !== null && g.people[order.worker].haul === siteKey(order))
    ) {
      const size = Math.min(order.recipe.batch, order.quantity - order.completed)
      counts[order.recipe.item] += size
      if (order.recipe.byproduct != null) counts[order.recipe.byproduct] += size
    }
  }
  const free = Math.max(0, capacity - occupiedSlots(counts))
  const missing = provisions.filter((k) => !counts[k])
  const protectedItems = missing.slice(0, free)
  const blocked = missing.slice(free)
  const canStore = (k: number) =>
    counts[k] % limitFor(k) !== 0 || free > missing.length || protectedItems.some((i) => i === k)
  return { counts, capacity, protectedItems, blocked, canStore }
}

export interface DepotStack {
  item: number
  index: number
  n: number
}

// Match Rust slot-based warehouse accounting: each depot adds 50 slots and every
// slot holds up to 99 units of one resource before spilling into the next slot.
export function depotInventory(g: Game) {
  const counts = [...g.stock, ...g.extra]
  const stacks: DepotStack[] = []
  counts.forEach((total, item) => {
    const storageStackLimit = limitFor(item)
    for (let index = 0; index * storageStackLimit < total; index++) {
      stacks.push({
        item,
        index,
        n: Math.min(storageStackLimit, total - index * storageStackLimit),
      })
    }
  })
  return {
    stacks,
    counts,
    used: stacks.length,
    total: storageSlots(g),
  }
}
export { items, icons, descriptions } from './materials'
export const equipment = [
  'Móc kéo',
  'Búa mộc',
  'Túi đai',
  'Ba lô vải',
  'Ba lô gia cố',
  'Mũ vải',
  'Áo khoác',
  'Ủng',
]

export function committed(g: Game, k: number) {
  return (
    g.sites.reduce((n, a) => n + (a.supplied[k] ?? 0), 0) +
    (g.production ?? []).reduce((n, o) => n + o.supplied[k], 0) +
    g.people.reduce((n, p) => (p.haul != null ? n + p.cargo[k] : n), 0)
  )
}

export const pocketSize = 4

// Match Person::quantity, stack and weight. Personal supplies stay with the
// carrier on delivery, but take space in the very same stacks as salvage.
export function inventory(p: Person) {
  const counts = [...p.cargo]
  counts[3] += p.meals
  counts[4] += p.bottles
  counts[7] += p.empty
  const caps = [
    p.branches[4] === 5 ? 8 : p.branches[4] === 3 ? 6 : 4,
    2,
    3,
    3,
    2,
    1,
    3,
    4,
    4,
    4,
    4,
    3,
    4,
    3,
    3,
    3,
    2,
    4,
    4,
    2,
    2,
  ]
  const stacks: { item: number; n: number; index: number }[] = []
  let weight = 0
  counts.forEach((n, item) => {
    weight +=
      n *
      (item === 0 || item === 4 || item === 6
        ? 2
        : item === 2 || item === 16 || item === 19 || item === 20
          ? 3
          : 1)
    for (let index = 0; index * caps[item] < n; index++) {
      stacks.push({ item, index, n: Math.min(caps[item], n - index * caps[item]) })
    }
  })
  // A legacy save may still have an undelivered gear item.
  if (p.found != null) {
    stacks.push({ item: -1, n: 1, index: 0 })
    weight += 2
  }
  return { stacks, counts, caps, weight, limit: personCapacity(p) }
}
