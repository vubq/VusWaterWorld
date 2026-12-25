# Phiên 2026-12-26-38 · Chuyển nội dung trong khung HUD

- **Trạng thái**: `done`
- **Mốc Git**: `a88ce33` → chưa commit/push, đang ở `dev` với thay đổi phiên 34–38
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-014643`
- **Tác nhân**: Codex

## 1. Mục tiêu
Giữ khung khi đổi trang, cập nhật nội dung bên trong và co giãn bảng theo chiều cao trang.

## 2. Đã thực hiện
- Tách ba phần của khung trong `web/src/ui/canvas/chartPage.ts`. Cập nhật `paperFrame.ts`, `types.ts` và `web/src/render/canvasUi.ts` để dùng lại texture khi đổi chiều cao phần hiển thị.
- Cập nhật `web/src/ui/canvas/motion.ts` và `input.ts` để đồng bộ mép dưới với vùng bấm, kể cả khi đảo chiều. Bổ sung độ hiện vào dữ liệu QA trong `controller.ts`.
- Thêm kiểm thử vào `tests/client.test.mjs` và `tests/smoke.py`, cập nhật `docs/development.md`, `docs/testing.md`, `docs/handoff/STATE.md`, `docs/handoff/INDEX.md` và tạo nhật ký này. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Chỉ chạy hiệu ứng mở khi đổi cửa sổ. Giữ tiêu đề cố định khi lật trang, co giãn thân bảng trong 175 ms. Tôn trọng lựa chọn giảm chuyển động.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt 15 test client và 16 test Rust. `npm run build` đạt.
- `tests/smoke_local.py` đạt trên Chrome ở 5 khổ, gồm kiểm tra tọa độ và độ hiện của tiêu đề khi lật trang Cài đặt. Kiểm tra thêm 9 khổ từ 320×568 đến 1440×900 với giảm chuyển động và vùng an toàn.
- `npm run deploy` đã sao lưu và xác minh 27 ván DEV. Kiểm tra HTTPS trên Chrome 1366×768 và 390×844 đạt, gồm chuyển trang hai chiều. Mobile dùng giả lập cảm ứng, chưa thử máy thật. Production giữ nguyên.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở.
