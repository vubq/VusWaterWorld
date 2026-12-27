# Phiên 2026-12-27-102 · Khoảng hở lưới mạn

- **Trạng thái**: `done`
- **Mốc Git**: `9cbe528` → `4e2e4c0` và commit bàn giao
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-212428`
- **Tác nhân**: Codex

## 1. Mục tiêu
- Xử lý lưới mạn xuyên sàn và phao gỗ.

## 2. Đã thực hiện
- Kiểm tra Info, ảnh game, vị trí sau thu tỉ lệ của 9 phần và bốn ô hàng. Ghi phương án trong web/review/development/plans.ts.

- Sửa `web/src/models/buildings/scoop.ts` dời neo, nâng cần tre, tính lại mặt lưới và nối hai biên. `web/src/scene/stationWork.ts` đặt bốn vị trí hàng theo độ dốc bằng catchPose. Giữ 9 phần, dùng lại hình học cho mẫu xây và thi công.
- Bổ sung `tests/models.py`, `tests/review.py`, `web/review/handbook.ts`, `web/review/development/{guides,history,plans,roadmap}.ts`, `docs/{assets,testing}.md`, ảnh game `docs/scoop.png`, `CHANGELOG.md`, `docs/handoff/STATE.md` và tạo log phiên.

## 3. Quyết định & Ràng buộc mới
- Giữ tầm bắt, vị trí phao ngoài và công thức. Chỉ chỉnh hình học, điểm đặt hàng.

## 4. Kiểm thử & Xác minh
- Đo qua Vite + Playwright, trước sửa có đỉnh lưới thấp tới −0,172 ô trong vùng mạn và cần tre xuống −0,057 ô.

- `python tests/models.py` tái hiện lỗi trên bản cũ sau khi kiểm tra đúng ma trận cha và hướng hai mạn. Bản mới đạt kiểm tra cạnh tam giác chín phần, cả hai mạn và 21 mẫu vật tư ở 4 vị trí. Không thay danh sách vật liệu được bắt.
- `npm run check` đạt 101 Rust, 36 Node và Clippy. Prettier, `git diff --check`, `npm run build` và `npm run build:review` đạt. Vite còn cảnh báo chunk lớn. Vite đo model riêng không có API. Dùng máy chủ đầy đủ và PostgreSQL tạm cho kiểm thử game.
- `python tests/smoke_local.py --scoop` đạt 1280×800, 390×844 và 844×390. Kiểm tra lưới đầy, mở ô, xây ở mạn đối diện, ngừng, tải lại và hoàn thành trên PC. Đã xem ảnh cả hai mạn. Chưa thử thiết bị di động vật lý.

- `python tests/smoke_local.py --review` đạt trên cùng ba kích thước, gồm nội dung mới và liên kết tới kế hoạch lưới mạn.

- `npm run deploy` xác thực bản lưu DEV, lần thăm dò đầu khi khởi động gặp curl 7, tự thử lại thành công. HTTPS game và Info trùng bản dựng. Playwright kiểm tra mục Khoảng hở với bè và liên kết đi về giữa công trình và kế hoạch trên ba kích thước. Đã cập nhật STATE.md và INDEX.md.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Production giữ nguyên.
