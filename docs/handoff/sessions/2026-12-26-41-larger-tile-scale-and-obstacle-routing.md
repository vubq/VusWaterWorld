# Phiên 2026-12-26-41 · Mở rộng tỷ lệ 1 ô bè & dẫn đường tránh công trình/vật cản

- **Trạng thái**: `done`
- **Mốc Git**: `6aa8aab` → commit trên `dev` (đã đẩy `origin/dev`)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-114605` (`https://vuswaterworld-dev.tail52a635.ts.net/`)
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Mở rộng cảm giác diện tích mỗi ô sàn bè (`~1,43×` mỗi cạnh / `~2×` diện tích so với nhân vật và công trình) để công trình đặt gọn trong ô, còn khoảng hở rõ ràng xung quanh, giữ nguyên tỷ lệ giữa người và công trình cũng như tương thích hoàn toàn hệ thống nước/sóng/lưu ván.
- Đảm bảo nhân vật di chuyển và thi công **không đi xuyên** công trình đã xây, công trường khác hay đồ vật khởi đầu trên bè; bố trí lại gọn nhẹ cụm vật thể khởi đầu để mở thông hành lang trung tâm.

## 2. Đã thực hiện
- **Tỷ lệ thực thể thống nhất (`entityScale = 0.7`, `driftScale = 0.8`)**:
  - Tạo mới `web/src/render/scale.ts` (nguồn sự thật chung hợp lệ theo DAG `scripts/check-architecture.mjs`).
  - Bổ sung `Model.scoped(origin, scale, draw)` trong `web/src/render/geometry.ts` để scale đồng đều hình học quanh neo mặt sàn `[x, 0, z]` không làm lệch cao độ `y = 0`.
  - Áp dụng `entityScale` cho công trình đặt & các mốc thi công (`web/src/models/construction/parts.ts`, `web/src/models/buildings/stages.ts`, `web/src/models/construction/rigging.ts`, `web/src/scene/sites.ts`, `web/src/scene/world.ts`), nhân vật trên bè (`web/src/models/characters/survivor.ts` — giữ nguyên `createAvatar()` ở chuẩn `1.0m` cho GLB/Blender), lửa trại & khói (`web/src/vfx/fire.ts`), vòng chọn (`web/src/scene/selection.ts`), điểm chạm (`web/src/input/picking.ts`) và vật trôi nổi (`web/src/models/props/drift.ts`, `driftScale = 0.8`).
  - Nới mức zoom cận cảnh tối đa lên `2.35` trong `web/src/render/viewport.ts` (giữ nguyên khung hình mặc định PC & mobile).
- **Sắp gọn đồ vật khởi đầu đúng tâm cụm ô & dùng chung dữ liệu bóng/va chạm**:
  - Cho phép truyền tọa độ neo vào `tent()` (`web/src/models/buildings/tent.ts`).
  - Thêm helper chuẩn `footprintCenter(x0, z0, width = 1, depth = 1)` trong `web/src/models/raft/starter.ts` và căn giữa tuyệt đối toàn bộ vật thể khởi đầu theo đúng số ô chiếm: lều `2×2` (4 ô) tại `(-1.5, -1.5)`, luống rau `2×1` (2 ô) tại `(1.5, -2.0)`, bếp lửa `1×1` tại `(0, 0)`, 6 thùng/hòm `1×1` tại tâm các ô `(-2, 1)`, `(-2, 2)`, `(-1, 2)`, `(2, -1)`, `(2, 1)`, `(2, 2)`; xuất chung `starterShadows`, `starterObstacles` và `facilityBox(kind, x, z)` cho `web/src/scene/raft.ts` và `web/src/scene/builder.ts`.
  - Ghi nhận quy ước căn giữa cụm ô `W×D` và tỷ lệ `entityScale = 0.7` vào `docs/assets.md`.
- **Dẫn đường tránh vật cản hai lớp (Rust + Client)**:
  - `crates/simulation/src/construction.rs`: nâng cấp `Game::route()` sang tìm đường có trọng số (`BinaryHeap<Reverse<(u16, Cell)>>`): ô trống = `1`, ô kho góc mép = `8`, ô có công trình / công trường khác / lều / vườn / bếp = `50`. Luôn vòng qua đường thoáng nếu có, đồng thời vẫn tiếp cận được mọi ô mở rộng kể cả cầu nối 1 ô (không soft-lock).
  - `web/src/scene/builder.ts`: thêm `avoidObstacles()` bỏ bước giật lùi về tâm ô xuất phát, chỉnh cự ly đứng thi công (`0.24` với sàn bè trên nước, `0.40` với công trình trên sàn để tay chạm mép mà không đè cọc/công trình), đẩy vị trí đứng ra ngoài hộp va chạm và lách mượt sát mép ván quanh công trình trên cầu 1 ô (`onDeck` đảm bảo chân không bước ra nước).
- **Kiểm thử bổ sung**:
  - `crates/simulation/tests/game.rs`: thêm `routes_avoid_facilities_sites_and_props`.
  - `tests/animation.ts` & `tests/avatars.ts`: thêm `checkObstacleAvoidance()` kiểm tra đường lách quanh Máy lọc nước trên cầu 1 ô và cự ly đứng cạnh Bàn nghiên cứu không xuyên bất kỳ vật cản nào.

## 3. Quyết định & Ràng buộc mới
- Giữ đơn vị lưới sàn `1 ô = 1.0` trong Rust, SDF bọt sóng (`hull.ts`), nổi/sóng (`waves.ts`), phao (`floats.ts`) và ván sàn (`plankTile.ts`); scale toàn bộ thực thể thế giới về `entityScale = 0.7` (`1 ô ≈ 1,43×` cạnh / `~2×` diện tích). Giữ `createAvatar()` ở chuẩn `1.0m` nên mọi kiểm thử hình học, xuất GLB/Blender, 27 ván lưu DEV và tọa độ `projected_cell` đều tương thích nguyên vẹn.
- Mọi công trình đặt trên sàn (`purifier`, `net`, `workbench`) giờ chừa `≥ 0.17–0.27` khoảng hở mỗi bên trong chính ô của mình; khe giữa 2 công trình kề nhau rộng `≥ 0.34` (lớn hơn bề ngang vai nhân vật `~0.27`).

## 4. Kiểm thử & Xác minh
- `npm run check`: PASS (`tsc`, `check-architecture.mjs`, `16/16` JS tests, `17/17` Rust tests gồm `routes_avoid_facilities_sites_and_props`, `clippy -D warnings`).
- `npm run build`: PASS (Vite + Rust release server).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/avatars.py`: PASS (`87484` triangles, gồm `checkRoutes` + `checkObstacleAvoidance`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: PASS.
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/smoke_local.py`: PASS trọn bộ `7/7` cổng (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, `409`/offline retry, boot recovery).
- Kiểm tra ảnh chụp Playwright (`1440×900`, `390×844`, zoom cận cảnh 3 công trình `Máy lọc nước` / `Lưới cá` / `Bàn nghiên cứu`, cảnh Hải lách giữa Máy lọc nước & Bàn nghiên cứu và An thi công bên ngoài khung cọc): khoảng hở thoáng rõ, không xuyên vật thể.
- `npm run deploy`: PASS (`Validated 27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-114605`), kiểm tra `http://127.0.0.1:19091/` → `200`, `https://vuswaterworld-dev.tail52a635.ts.net/` → `200`; chạy lại `tests/smoke_local.py` sau chỉnh căn giữa đạt `7/7` cổng.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở.
