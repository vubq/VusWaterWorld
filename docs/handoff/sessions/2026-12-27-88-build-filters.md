# Phiên 2026-12-27-88 · Nhóm xây dựng và nguồn kim loại

- **Trạng thái**: `done`
- **Mốc Git**: `b8e2948` → chưa commit, giữ thay đổi phiên 86–87
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-104225`

## 1. Mục tiêu
- Lọc mẫu và công trường trong Xây dựng. Theo xác nhận của chủ dự án, chỉ thiết kế và tính cân bằng chuỗi kim loại, chưa tích hợp vào game.

## 2. Đã thực hiện
- Thêm `web/src/game/buildCatalog.ts`, `web/src/ui/canvas/buildFilters.ts`, SVG `plans, shelter, machinery, pennants` trong `web/src/ui/assets/icons/`. Sửa `web/src/ui/canvas/{panels,chartPage,controller,types}.ts` để lọc trong khung đang mở. Cập nhật `tests/client.test.mjs` và `tests/smoke.py`.
- Thêm [phương án](../../design/economy/kim-loai.md), `metal-probe.rs`, `metal-balance.py` trong `docs/design/economy/`. Liên kết từ README tại đó. Cập nhật `docs/{gameplay,hud,materials}.md`, thêm ảnh thật `docs/build-filters.png`, ghi STATE, INDEX và log này. Không xóa tệp.
- Không sửa luật Rust của game, cấu hình cân bằng, dữ liệu thế giới hoặc schema trong phiên này.

## 3. Quyết định & Ràng buộc mới
- Tất cả mặc định. Kết cấu gồm sàn, nhà kho. Thiết bị gồm bàn và nồi. Trang trí trống. Chọn nhóm lọc cả công trường, về trang 1. Trở lại từ chi tiết giữ nhóm. Tab cố định, cao 56 px. Chỉ dùng mẫu server cho phép.
- Đề xuất gắn kim loại vào vật có lý do nổi, một món mỗi lần vớt. Nắn đinh bằng ngàm, tích sắt vụn rèn phôi và cán tấm. Dùng tấm đầu làm tời kéo kiện lấy thép. Giá tời mới và nguồn phôi là phương án thay thế phần tương ứng ở báo cáo 86. Chưa duyệt.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt kiến trúc, TypeScript, 21 bài client, 64 Rust và Clippy. Hai bài Rust bỏ qua theo mặc định. `npm run build` đạt với cảnh báo chunk lớn.
- `python tests/smoke_local.py` trên PostgreSQL tạm và Chrome đạt. Lọc, mục trống, mở/đóng chi tiết và kiểm tra không thay đổi dữ liệu ở 1440×900, 390×844, 844×390. Kiểm tra thêm trang hẹp 320×640, 667×375, 10 công trường, phiên, phông chữ và phục hồi. Điện thoại mô phỏng chạm.
- Chạy `node scripts/cargo.mjs build --release -p simulation --locked`, biên dịch `metal-probe.rs` với rustc, xuất CSV và chạy `python3 docs/design/economy/metal-balance.py` theo [lệnh tái lập](../../design/economy/kim-loai.md#7-chạy-lại-tại-gốc-dự-án). 384 trường hợp nguồn, 9.216 kịch bản từ các bộ số dùng chung, kiểm tra tổng gốc đạt. Mức vừa, hai người vớt, 120 công/ngày, ước tính trung vị ngày 13 có tấm sắt và ngày 16 có thép với giả định chờ cụm một ngày. Ruff đạt.
- `npm run deploy` backup và xác minh 27 dữ liệu trên bản khôi phục DEV, dịch vụ active. Curl thử lại sau khi restart thành công. Kiểm tra HTTPS công khai trùng `web/dist/index.html` và phiên ẩn danh trả null. `git diff --check` sạch. Production giữ nguyên.

## 5. Còn dở & Bước tiếp theo
- Chưa có mẫu trang trí được duyệt. Chờ phản hồi về nhịp tích kim loại. Mốc thời gian trong tài liệu là dự báo ngoại tuyến, chưa thử với logic vận chuyển nhiều đầu ra. Chưa commit hoặc push.
