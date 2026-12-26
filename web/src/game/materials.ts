// Stable numeric IDs match the Rust stock and cargo arrays. Use the same slug
// for the icon and the opt-in GLB slot. Only append to this list.
export const materials = [
  ['plank', 'Ván tàu', 'Ván gỗ còn vệt sơn. Dùng để ghép sàn và dựng kho.'],
  ['cord', 'Dây dù', 'Dây bện chắc để buộc sàn bè và khung kho.'],
  ['can', 'Can nhôm', 'Can kín còn giữ khí. Dùng vỏ nhôm khi giải mã.'],
  ['ration', 'Lương khô', 'Gói kín chống nước. Ăn một gói hồi 50 độ no.'],
  ['canteen', 'Bình nước', 'Nước ngọt còn niêm. Uống xong giữ lại bình.'],
  ['recorder', 'Hộp dữ liệu', 'Thiết bị nổi lưu tín hiệu trước trận mưa.'],
  ['bamboo', 'Ống tre', 'Đốt tre rỗng còn mắt kín, nhẹ và cứng.'],
  ['empty', 'Bình rỗng', 'Bình đã uống hết. Thủy thủ trả lại kho.'],
  ['foam', 'Phao xốp', 'Phao đánh cá bằng xốp, có lỗ luồn dây.'],
  ['kelp', 'Rong bẹ', 'Bẹ rong dài có túi khí giúp nổi trên mặt biển.'],
  ['sailcloth', 'Vải buồm', 'Vải dày còn quấn quanh một đoạn cán gãy.'],
  ['pumice', 'Đá bọt', 'Đá núi lửa có nhiều lỗ khí, bề mặt nhám.'],
] as const
export type MaterialKey = (typeof materials)[number][0]
export const icons = materials.map(([key]) => 'salvage-' + key)
export const items: string[] = materials.map(([, name]) => name)
export const descriptions = materials.map(([, , description]) => description)
