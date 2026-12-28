import { items } from './materials.ts'

export const crew = ['Minh', 'An', 'Hải']
export const traits = ['Tháo vát · Xây nhanh hơn', 'Dẻo dai · Lâu khát hơn', 'Tò mò · Học việc nhanh']
export const units = items
export const places = ['Biển Lặng', 'Rừng Chìm', 'Eo Thép', 'Vườn Rong', 'Rạn Hồng']
// IDs 1–3 are retired. Reserve their positions for compatibility with model IDs.
export const structures = [
  'Sàn bè',
  '',
  '',
  '',
  'Kho đồ',
  'Bàn ghép tay',
  'Nồi ngưng tụ',
  'Giá câu',
  'Bếp kín',
  'Bàn tháo dỡ',
  'Lưới đón vật trôi',
  'Lều đôi',
]
export const techs = ['', '', 'Giải mã tín hiệu']
export const storageSlotsPerDepot = 50
export const storageStackLimit = (k: number) =>
  k === 15 ? 10 : k === 16 || k === 19 || k === 20 ? 5 : k === 17 || k === 18 ? 20 : 99

export const rotatable = (k: number) => [5, 6, 9, 10, 11].includes(k)
export const hasCell = (list: readonly (readonly number[])[] | undefined, x: number, z: number) =>
  !!list?.some(([a, b]) => a === x && b === z)
export function footprint(kind: number, turned = false): readonly [number, number] {
  if (kind === 11) return [2, 2]
  if (turned && rotatable(kind)) return [1, 2]
  return kind === 4 ? [2, 2] : kind === 5 || kind === 6 || kind === 9 || kind === 10 ? [2, 1] : [1, 1]
}
