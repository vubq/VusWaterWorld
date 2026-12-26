# Phiên 2026-12-26-68 · Mái ván cho kho cấp 1

- **Trạng thái**: `done`
- **Mốc Git**: `5219c53` → chưa commit (gồm thay đổi phiên 67)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-212418`

## 1. Mục tiêu
- Mái kho cấp 1 phải nhìn ra vật liệu của công thức hiện tại. Giữ dáng nhà kho đơn sơ, bỏ bạt và hình trang trí.

## 2. Đã thực hiện
- `web/src/models/buildings/storage.ts` giữ khung, lợp hai mái bằng từng tấm ván có cạnh vát và vân gỗ, nẹp nóc, dây chằng xuống cột. Dùng màu gỗ cho thùng hàng. Giữ tám phần lắp và bốn ô đặt.
- `web/src/ui/assets/storagePlan.ts` và `web/src/ui/canvas/depot.ts` đồng bộ minh họa, mô tả trong khung xây dựng và kho.
- `tests/models.py` kiểm tra các mốc vật tư và giới hạn mái, phần thân trong vùng cản.
- Cập nhật `AGENTS.md`, `docs/assets.md`, `docs/materials.md`, `docs/testing.md`, thay ảnh `docs/depot.jpg` bằng ảnh chụp game. Cập nhật `docs/handoff/STATE.md`, `INDEX.md` và tạo nhật ký này.

## 3. Quyết định & Ràng buộc mới
- Chủ dự án xác nhận cần khớp loại vật liệu, giữ 10 ván tàu, 4 dây dù, 40 công và 50 ô chứa. Loại bỏ phương án thử thùng có nắp trước khi triển khai. Không sửa mô phỏng, lưu ván hay đường đi của phiên 67.
- Khi thiết kế công trình, đối chiếu vật liệu nhìn thấy với công thức và cấp của công trình, đồng bộ model và hình trong HUD.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt 17 kiểm thử client và 37 kiểm thử Rust, 1 bỏ qua theo cấu hình, Clippy đạt. `npm run build` đạt, Vite cảnh báo gói lớn hơn 500 kB. `tests/models.py` đạt.
- Chrome trên máy chủ cục bộ với SQLite riêng, xem ba góc và xây thêm kho sát mạn ở (1, 0). Tải lại ở 0, 5, 10, 18, 22, 28, 33, 36, 39 và 40 công. Xác nhận 8 hình thái, hoàn thành sau 66 bước và gỡ cọc.
- `tests/smoke_local.py` đạt ở 1440×900, 390×844, 844×390, 320×640, 667×375 và các ca phục hồi. Đã xem hình kho trong menu và chi tiết.
- `npm run deploy` sao lưu và xác thực 27 ván DEV. Lần dò cổng đầu khi khởi động lại chưa kết nối được, sau đó dịch vụ active. `cmp` khớp tệp server và HTML, đã thử bấm kho qua HTTPS DEV trên Chrome 1280×800, 390×844 và 844×390, cả ba mở đúng khung và có nút mở kho. Không thay đổi production.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở.
