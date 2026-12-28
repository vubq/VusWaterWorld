import { hairTones, skinTones } from './appearance.ts'
import { crew } from './catalog.ts'
import type { Castaway, Look, Person } from './types.ts'

export const MAX_CREW = 24

export const skinToneList = [
  skinTones.pearl,
  skinTones.sand,
  skinTones.peach,
  skinTones.honey,
  skinTones.bronze,
  skinTones.umber,
  skinTones.cocoa,
  skinTones.ebony,
] as const

export const hairToneList = [
  hairTones.ink,
  hairTones.walnut,
  hairTones.espresso,
  hairTones.copper,
  hairTones.amber,
  hairTones.flax,
  hairTones.ash,
  hairTones.silver,
] as const

export const nauticalShirts = [
  '#158c8b',
  '#dc5537',
  '#f4ae35',
  '#356e8f',
  '#4e8a62',
  '#8c5346',
  '#c97a40',
  '#4c5d78',
] as const

export const traitCatalog: readonly [string, string][] = [
  ['Tháo vát', 'Xây dựng +5%'],
  ['Dẻo dai', 'Lâu khát hơn'],
  ['Tò mò', 'Kinh nghiệm +10%'],
  ['Quen sóng', 'Bơi ít lạnh hơn'],
  ['Khéo tay', 'Chế tác +10%'],
  ['Khỏe vai', 'Sức mang +4'],
  ['Lâu đói', 'Tiêu hao no chậm'],
  ['Bền bỉ', 'Ít mệt khi làm'],
  ['Mát tay', 'Bếp nước +10%'],
  ['Thợ mộc', 'Xây dựng +10%'],
  ['Mắt tinh', 'Thu gom +10%'],
  ['Tinh thần thép', 'Hồi sức nhanh hơn'],
]

export interface RankMeta {
  code: '' | 'C' | 'B' | 'A' | 'S'
  label: string
  badge: string
  rim: string
  text: string
  xpBonus: number
}

const rankTable: readonly RankMeta[] = [
  { code: '', label: 'Khởi đầu', badge: '#1d6d66', rim: '#deb565', text: '#fff9e8', xpBonus: 0 },
  { code: 'C', label: 'Hạng C', badge: '#5c6e6e', rim: '#ccb993', text: '#fff9e8', xpBonus: 0 },
  { code: 'B', label: 'Hạng B', badge: '#227a6b', rim: '#8ce0bf', text: '#fff9e8', xpBonus: 15 },
  { code: 'A', label: 'Hạng A', badge: '#275b96', rim: '#93c8ff', text: '#fff9e8', xpBonus: 35 },
  { code: 'S', label: 'Hạng S', badge: '#c46a18', rim: '#ffe278', text: '#fff9e8', xpBonus: 60 },
]

export function rankInfo(rank = 0): RankMeta {
  return rankTable[rank] ?? rankTable[0]
}

const craftTable = [
  { title: 'Mảnh bè trôi', icon: 'floor' },
  { title: 'Đảo nổi nhỏ', icon: 'region' },
  { title: 'Xuồng cứu sinh', icon: 'hook' },
] as const

export function craftInfo(kind: number) {
  return craftTable[kind] ?? craftTable[0]
}

export function personName(p: Pick<Person, 'id' | 'name'> | undefined) {
  if (!p) return 'Thủy thủ'
  return p.name || crew[p.id] || 'Thủy thủ ' + (p.id + 1)
}

export function traitDetail(traitId: number): readonly [string, string] {
  return traitCatalog[traitId] ?? traitCatalog[0]
}

export function personTrait(p: Pick<Person, 'id' | 'trait_id'>): readonly [string, string] {
  const id = p.id < 3 ? p.id : (p.trait_id ?? 0)
  return traitDetail(id)
}

export function personXpBonus(p: Pick<Person, 'id' | 'rank'>) {
  if (p.id === 2) return 10
  return rankInfo(p.rank ?? 0).xpBonus
}

export function personCapacity(p: Pick<Person, 'id' | 'trait_id' | 'traits'>) {
  const traitId = p.id < 3 ? p.id : (p.trait_id ?? 0)
  return p.traits[0] * 2 + 14 + (traitId === 5 ? 4 : 0)
}

export function castawayCapacity(c: Pick<Castaway, 'trait_id' | 'traits'>) {
  return c.traits[0] * 2 + 14 + (c.trait_id === 5 ? 4 : 0)
}

export function lookKey(look: Look) {
  return [
    look.sex,
    look.skin,
    look.hair,
    look.style,
    look.face,
    look.beard,
    look.build,
    look.shirt,
  ].join('-')
}

export function xpLevel(xp: number) {
  return Math.floor((Math.sqrt(1 + 0.4 * xp) - 1) / 2)
}
