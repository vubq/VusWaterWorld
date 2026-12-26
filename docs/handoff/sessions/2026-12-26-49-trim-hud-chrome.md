# Phiên 2026-12-26-49 · Tinh giản HUD chính (bỏ Nhiệm vụ, Nhật ký, nút camera, dãy NPC & chữ thanh đáy)

- **Trạng thái**: `done`
- **Mốc Git**: `dev` · `632930e` → chưa commit (nối tiếp các phiên 42–48 đang chờ chốt)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-143535` (`https://vuswaterworld-dev.tail52a635.ts.net/`)
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Tinh giản HUD chính theo yêu cầu chủ dự án (áp dụng `game-ui-discipline` và `threejs-game-ui-designer` trong khuôn khổ HUD canvas Hải đồ):
  1. Bỏ phần **Nhiệm vụ** (`goals` / `objective`).
  2. Bỏ phần **Nhật ký** (`log`).
  3. Bỏ cụm nút **xoay và `+` `-`** (`camera-bar`) vì đã thao tác trực tiếp bằng kéo/cuộn/chụm (giữ la bàn góc dưới trái để xem hướng & đặt lại góc nhìn).
  4. Bỏ dãy **icon chân dung NPC** dọc mép trái bên dưới thanh nguyên liệu để sẵn sàng cho dân cư đông về sau (xem NPC qua chạm trực tiếp trên bè → `ⓘ` hoặc bảng **Thành viên**).
  5. Bỏ **chữ thường trực** trên thanh lệnh HUD dưới cùng (chỉ giữ 5 icon lớn sắc nét, vẫn hiện tooltip + phím tắt khi di chuột / nhấn giữ / Tab).

## 2. Đã thực hiện
- **Tinh giản HUD chính**:
  - `web/src/ui/canvas/commandBar.ts`: bỏ toàn bộ nhãn chữ thường trực dưới 5 nút lệnh đáy, thu gọn chiều cao thanh lệnh (`64 px` PC, `56 px` dọc mobile, `50 px` ngang thấp, vùng chạm luôn `≥ 48×50`), giữ nguyên tooltip + phím tắt `B / I / T / R / M`.
  - `web/src/ui/canvas/deck.ts`: bỏ `objective` (`goals`), bỏ `log`, bỏ dãy chân dung `crew0..2`, bỏ `camera-bar` (`rotate / plus / minus`); cân đối lại thanh `cargo` dàn đều hai mép trên màn dọc (`390×844`, `320×640`), hạ ngưỡng `stacked` xuống `dockW + 104` và mở rộng vùng định vị nút `ⓘ` của NPC ra toàn chiều rộng `sw`.
  - `web/src/ui/canvas/controller.ts`, `web/src/ui/canvas/panels.ts`, `web/src/ui/canvas/chartPage.ts`: gỡ tuyến/trang `goals` và `log`, bỏ nhánh xử lý `rotate/plus/minus` ở HUD, giữ nguyên dữ liệu `game.log` trong Rust để tương thích 100% save cũ.
- **Sửa lỗi lệch vị trí vật trôi khi FPS thấp ở tốc độ 3×**:
  - `web/src/scene/drift.ts`: cập nhật `last[i]` từ `dest[i]` của tick trước thay vì `obj.position` bị kẹt bởi bước `dt` kẹp `0.08s`, tránh tích lũy độ trễ `100–200 px` giữa vị trí hiển thị và tọa độ Rust khi máy chậm/SwiftShader chạy tốc độ `3×`.
- **Kiểm thử & tài liệu**:
  - `tests/models.py`: đổi điều kiện chờ HUD sẵn sàng từ `'objective'` sang `'cargo'`.
  - `tests/smoke.py`: thêm khẳng định không còn các phím/vùng `goals`, `log`, `rotate`, `plus`, `minus`, `person0..2` trên màn hình chính; thay bấm nút camera bằng thao tác thực kéo xoay (`drag_turn`), cuộn/chụm thu phóng (`zoom_out`) rồi chạm la bàn `reset`; đặt `timeout=18000` cho bước chờ bơi về bè ở `speed3`.
  - `docs/gameplay.md`: cập nhật mô tả HUD chính gọn mới trên DEV.

## 3. Quyết định & Ràng buộc mới
- Giữ la bàn 32 vạch ở góc dưới trái (`reset`) để người chơi có mốc hướng và 1 chạm về góc mặc định, bỏ hoàn toàn cụm `rotate / + / -` góc dưới phải.
- Giữ nguyên `rotate()`/`zoomStep()` trong `viewport.ts` và bài kiểm thử camera trong `tests/client.test.mjs`, giữ nguyên icon `rotate` cho khung xoay nhân vật 3D trong `character.ts`, giữ nguyên schema JSON 3 và `game.log` trong Rust.

## 4. Kiểm thử & Xác minh
- `npm run check`: PASS (`tsc`, `check-architecture.mjs`, `17/17` JS tests, `22/22` Rust tests, Clippy `-D warnings`).
- `npm run build`: PASS (Vite + Rust release).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: PASS.
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/smoke_local.py`: PASS trọn bộ `7/7` cổng (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, `409`/offline retry, boot recovery).
- Kiểm tra ảnh chụp Playwright độ phân giải cao cả 5 khổ màn hình (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`): mặt biển thoáng rộng, không còn Nhiệm vụ/Nhật ký/nút camera/dãy NPC/chữ đáy, không chồng chéo, mọi nút chính `≥ 44×44`.
- `npm run deploy`: PASS (`Validated 27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-143535`), `http://127.0.0.1:19091/` → `200`, `https://vuswaterworld-dev.tail52a635.ts.net/` → `200`, `git diff --check` sạch.

## 5. Còn dở & Bước tiếp theo
- Chưa commit/push Git (giữ cùng cụm phiên 42–49 trên `dev` chờ chủ dự án duyệt). Chưa thử trên điện thoại vật lý.
