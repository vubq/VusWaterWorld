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
]
export const techs = ['', '', 'Giải mã tín hiệu']
export const storageSlotsPerDepot = 50
export const storageStackLimit = (k: number) => (k === 15 ? 10 : k === 16 ? 5 : k === 17 ? 20 : 99)

export function footprint(kind: number): readonly [number, number] {
  return kind === 4 ? [2, 2] : kind === 5 || kind === 6 || kind === 9 ? [2, 1] : [1, 1]
}
