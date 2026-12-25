# Phiên 2026-12-25-12 · Bè ván nguyên bản

- **Trạng thái** `done`
- **Mốc Git** `dev` từ `5c65dfd`, chưa commit
- **Bản dev** `/opt/vuswaterworld-dev/releases/20261225-103248`
- **Tác nhân** Codex

## 1. Mục tiêu
- Khôi phục sàn bè theo bản production `73e91eb`, bỏ thang, phao, cọc buộc dây và thanh gỗ sẫm nhô ra. Giữ cơ chế thi công và ván đang chơi.

## 2. Đã thực hiện
- Trong `web/src/models/raft` chỉnh `floor.ts`, `plankTile.ts`, `construction.ts`, `hull.ts`, `starter.ts`, bỏ `perimeter.ts` và `timber.ts` của mẫu bọc mạn. Phiên bản trước còn trong Git.
- Trong `web/src` chỉnh `models/buildings/stages.ts`, `models/construction/rigging.ts`, `scene/{raft,world}.ts` và `terrain/ocean/{surface.ts,foam.glsl,trails.ts,water.frag.glsl}`. Bỏ cần câu gắn sẵn, dây, phao, vòng gợn riêng và phần bù sóng ngoài mạn.
- Cập nhật `tests/models.py`, `docs/{assets,development,gameplay}.md`, `docs/handoff/{STATE,INDEX}.md` và thêm tệp phiên này.

## 3. Quyết định và ràng buộc
- Dùng ba ván mỗi ô, sáu đinh và nét vân theo tọa độ như bản production. Đế liền sâu hơn để sát nước, đầu đinh nằm dưới bóng tiếp xúc. Ba nhóm instancing dùng chung trên mọi bố cục. Giữ tám khóa GLB và mốc vật tư của DEV.
- Xác định thanh sẫm là cần câu cố định nhô khỏi mép bè bên phải. Giữ dụng cụ NPC và dấu quây tạm của công trường. Không sửa Rust, DB hay production.

## 4. Kiểm thử và xác minh
- `npm run check` đạt 12 kiểm thử client, 16 Rust, TypeScript, kiến trúc và Clippy. `npm run build` đạt với cảnh báo kích thước gói Three.js.
- `tests/models.py` đạt sau khi tính cả độ lệch nét vân trong hình học gốc khi kiểm tra. Kiểm tra vị trí, màu từng ván, đinh, các mốc thi công, thay GLB và giải phóng bộ đệm.
- Trên ván thử cục bộ, xây sàn rồi xây máy lọc, dừng và phân lại người bằng chạm ở 320, 390 và 844 px. Thử bố cục 121 ô trong Chrome mô phỏng mobile, xoay, zoom và đặt lại camera đều đạt. Chưa thử điện thoại vật lý.
- `tests/smoke.py` đạt ở 1440×900, 390×844 và 844×390. Mẫu đầu 1440×900 có 26 lệnh vẽ và 72.277 tam giác.
- `npm run deploy` sao lưu và xác thực 24 ván DEV. HTTP nội bộ và HTTPS qua mạng riêng và Funnel công khai đạt ở 1280 và 390 px. Production vẫn là `20261224-233547`.

## 5. Còn dở
- Không còn việc dở.
