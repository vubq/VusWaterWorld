# Phiên 2026-12-25-02 · Ô ván ghép đơn sơ

- **Trạng thái** `done`
- **Mốc Git** `dev` từ `5298582` → chưa commit
- **Bản dev** `/opt/vuswaterworld-dev/releases/20261225-001338`
- **Tác nhân** Codex

## 1. Mục tiêu
- Xem một ô bè đơn sơ kích thước 1×1 để sau này ghép nhiều ô. Giữ HUD và chức năng.

## 2. Đã thực hiện
- Sửa `web/src/models/raft/plankTile.ts` và `timber.ts` thành bốn ván hơi lệch nhau, hai thanh đỡ dưới, tám đinh. Bỏ dây buộc góc và bóng dây, gỡ file thử nghiệm chưa commit `lashing.ts`.
- Sửa `web/src/scene/raftPreview.ts` bỏ nhân kích thước lên năm lần. `scene/world.ts` tách các ô xanh để xây dựng khỏi chuyển động của ô mẫu. `render/viewport.ts` cho phép zoom 4× riêng khi duyệt ô, kéo góc nhìn về gần mặt biển lúc zoom sát và thu lại khi chọn công trình.
- `web/src/terrain/ocean/waves.ts` lấy cao độ sóng ở bốn vị trí dưới hai thanh gỗ, bù chuyển động ngang. Trong cùng thư mục, `surface.ts` và `water.frag.glsl` co vùng bọt và bóng sát mép bè.
- Thêm kiểm thử trong `tests/client.test.mjs`, cập nhật `docs/handoff/STATE.md`, `INDEX.md` và nhật ký này.

## 3. Quyết định & Ràng buộc mới
- Trên DEV chỉ vẽ một ô. Chưa thay luật mô phỏng nền bè 5×5, vật tư, lưu ván hay model game chính. Tránh buộc dây chéo trên từng ô vì sau này chi tiết này lặp lại ở giữa sàn.
- Dùng `VWW_RAFT_PREVIEW=1 npm run deploy` để giữ mẫu. Lệnh deploy DEV mặc định sẽ hiện lại các model cũ.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt 12 JS và 12 Rust cùng Clippy. `npm run build` đạt ở cả hai cấu hình, có cảnh báo dung lượng gói Three.js.
- Chạy Playwright cục bộ với lưới 3×3 bản sao, hộp giới hạn một ô rộng 0,989 và dài 0,987. Không có cặp nào giao nhau. Đã quan sát cả góc mặc định và zoom gần. Kiểm tra riêng với 10.000 mẫu thời gian cho mỗi mức sóng 1 và 1,22 cho thấy mặt sàn luôn ở trên nước, thanh đỡ tiếp xúc nước.
- `tests/smoke.py` với cờ mẫu và cấu hình thường đều đạt trên DB tạm cho PC 1440×900, điện thoại mô phỏng 390×844 và 844×390. Chưa thử điện thoại thật.
- `VWW_RAFT_PREVIEW=1 npm run deploy` thành công. Đã sao lưu và xác minh 23 ván DEV. Đã so khớp HTML và thử HTTPS DEV qua mạng nội bộ lẫn Funnel công khai trên Chrome PC và mobile mô phỏng, không có lỗi console.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Chờ duyệt mẫu trước khi tích hợp các ô vào sàn.
