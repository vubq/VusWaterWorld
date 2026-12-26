export const crew = ['Minh', 'An', 'Hải']
export const traits = ['Tháo vát · Xây nhanh hơn', 'Dẻo dai · Lâu khát hơn', 'Tò mò · Học việc nhanh']
export const units = ['Gỗ', 'Dây thừng', 'Kim loại', 'Thức ăn', 'Nước ngọt', 'Tri thức']
export const places = ['Biển Lặng', 'Rừng Chìm', 'Eo Thép', 'Vườn Rong', 'Rạn Hồng']
// IDs 1–3 are retired. Reserve their positions for compatibility with model IDs.
export const structures = ['Sàn bè', '', '', '', 'Kho đồ']
export const techs = ['', '', 'Giải mã tín hiệu']
export const storageSlotsPerDepot = 50
export const storageStackLimit = 99

export function footprint(kind: number): readonly [number, number] {
  return kind === 4 ? [2, 2] : [1, 1]
}
