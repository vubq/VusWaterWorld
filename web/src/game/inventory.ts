import { storageSlotsPerDepot, storageStackLimit, units } from './catalog'
import type { Game, Person } from './types'

export function depotCount(g: Game) {
  let count = 0
  for (const [k] of g.buildings) if (k === 4) count++
  return count
}

export function storageSlots(g: Game) {
  return Math.max(1, depotCount(g)) * storageSlotsPerDepot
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
export const items = [...units, 'Nước thô', 'Chai rỗng', 'Lõi lọc', 'Xơ', 'Vải', 'Cá tươi']
export const icons = [
  'wood',
  'rope',
  'metal',
  'food',
  'water',
  'science',
  'water',
  'bottle',
  'bench',
  'fiber',
  'cloth',
  'fish',
]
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
    g.people.reduce((n, p) => (p.haul != null ? n + p.cargo[k] : n), 0)
  )
}

export const descriptions = [
  'Ghép ván thành sàn bè.',
  'Buộc các tấm ván trên bè.',
  'Dùng để giải mã tín hiệu.',
  'Tự ăn khi độ no còn 55 hoặc thấp hơn.',
  'Tự uống khi mức nước còn 68 hoặc thấp hơn.',
  'Dùng để mở khóa công nghệ.',
  'Nước chưa qua xử lý.',
  'Được mang về kho sau khi uống.',
  'Vật tư lọc nước dự trữ.',
  'Sợi thu được từ các kiện trôi.',
  'Vải thu hồi trên biển.',
  'Nguyên liệu thực phẩm.',
]

export const pocketSize = 4

// Match Person::quantity, stack and weight. Personal supplies stay with the
// carrier on delivery, but take space in the very same stacks as salvage.
export function inventory(p: Person) {
  const counts = [...p.cargo]
  counts[3] += p.meals
  counts[4] += p.bottles
  counts[7] += p.empty
  const caps = [p.branches[4] === 5 ? 8 : p.branches[4] === 3 ? 6 : 4, 2, 3, 3, 2, 1, 3, 4, 4, 4, 4, 3]
  const stacks: { item: number; n: number; index: number }[] = []
  let weight = 0
  counts.forEach((n, item) => {
    weight += n * (item === 0 || item === 4 ? 2 : item === 2 ? 3 : 1)
    for (let index = 0; index * caps[item] < n; index++) {
      stacks.push({ item, index, n: Math.min(caps[item], n - index * caps[item]) })
    }
  })
  // A legacy save may still have an undelivered gear item.
  if (p.found != null) {
    stacks.push({ item: -1, n: 1, index: 0 })
    weight += 2
  }
  return { stacks, counts, caps, weight, limit: p.traits[0] * 2 + 6 + pocketSize * 2 }
}
