// Stable numeric IDs match the Rust stock and cargo arrays. Use the same slug
// for the icon and the opt-in GLB slot. Only append to this list.
export const materials = [
  ['plank', 'Ván tàu', 'Ván gỗ còn vệt sơn. Dùng ghép sàn, dựng trạm và chẻ nhiên liệu.'],
  ['cord', 'Dây dù', 'Dây bện chắc để buộc sàn bè và khung kho.'],
  ['can', 'Can nhôm', 'Can kín còn giữ khí. Ép thành tấm ở bàn ghép hoặc dùng khi giải mã.'],
  ['ration', 'Khẩu phần', 'Đồ ăn đóng gói hoặc cá đã nấu. Mỗi phần hồi 50 độ no.'],
  ['canteen', 'Bình nước', 'Nước ngọt còn niêm. Uống xong giữ lại bình.'],
  ['recorder', 'Hộp dữ liệu', 'Thiết bị nổi lưu tín hiệu trước trận mưa.'],
  ['bamboo', 'Ống tre', 'Đốt tre kín khí. Làm khung đỡ lưới mạn.'],
  ['empty', 'Bình rỗng', 'Bình đã uống hết. Nạp lại ở nồi ngưng tụ.'],
  ['foam', 'Phao xốp', 'Giữ miệng lưới mạn nổi trên mặt nước.'],
  ['kelp', 'Rong bẹ', 'Bẹ rong dài có túi khí giúp nổi trên mặt biển.'],
  ['sailcloth', 'Vải buồm', 'Vải dày quấn quanh cán gãy. Tước thành dây ở bàn tháo dỡ.'],
  ['pumice', 'Đá bọt', 'Đá núi lửa có nhiều lỗ khí, bề mặt nhám.'],
  ['sheet', 'Tấm nhôm', 'Ép 1 can tại bàn ghép. Làm thân nồi hoặc uốn thành ống.'],
  ['coil', 'Ống ngưng', 'Uốn 1 tấm nhôm tại bàn ghép để dẫn hơi trong nồi.'],
  ['fuel', 'Bó nhiên liệu', 'Chẻ ván hoặc tách bó cành. Đun tới 3 bình hoặc nấu tới 2 cá.'],
  ['fish', 'Cá tươi', 'Đặt lệnh ở giá câu. Nấu tại bếp kín với nhiên liệu trước khi ăn.'],
  ['lashed', 'Ván chằng dây', 'Gỗ nổi còn nguyên dây buộc. Tháo lấy 1 ván tàu và 1 dây dù.'],
  ['twig', 'Bó cành khô', 'Cành cây rỗng, nhẹ. Tách và bó lại làm nhiên liệu tại bàn tháo dỡ.'],
  ['mesh', 'Mắt lưới rách', 'Mảnh lưới nổi nhờ nút bấc. Gom 3 mảnh để đan lưới mạn.'],
  ['snag', 'Phao vướng lưới', 'Phao xốp mắc lưới cũ. Bàn tháo dỡ thu 1 mắt lưới và 1 phao.'],
  ['reedbundle', 'Bó tre buộc', 'Các đốt tre kín khí buộc thành bó. Tháo lấy 1 ống tre và 1 dây dù.'],
] as const
export type MaterialKey = (typeof materials)[number][0]
export const icons = materials.map(([key]) => 'salvage-' + key)
export const items: string[] = materials.map(([, name]) => name)
export const descriptions = materials.map(([, , description]) => description)
