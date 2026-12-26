# Phiên 2026-12-26-55 · Xóa đồ cũ trên bè và thêm Kho đồ Cấp 1 (2×2)

- **Trạng thái**: `done`
- **Mốc Git**: `b1398c7` → chưa commit (đang chờ chủ dự án duyệt bản DEV)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-162155` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Xóa toàn bộ vật thể khởi đầu cũ trên bè (`lều`, `luống rau`, `bếp lửa`, thùng/hòm rải sẵn, VFX lửa trại).
- Tạo công trình mới **Kho đồ Cấp 1** (đơn sơ nhất, rộng **4 ô bè · `2×2`**, ID `4`), đặt sẵn 1 kho ở trung tâm bè khi khởi đầu và thêm vào danh mục **Xây dựng** với nguyên liệu hợp lý.
- Khi chạm vào Kho đồ trên bè, hiện bảng thông tin giới thiệu kho, sức chứa, cùng hai nút **Mở kho** (mở bảng kho hiện tại) và **Nâng cấp** (tạm khóa).

## 2. Đã thực hiện
- **Mô phỏng Rust & cân bằng (`2×2` + sức chứa động + migration an toàn)**:
  - Sửa [config/balance/default.toml](../../../config/balance/default.toml): thêm ID `4` (`10 gỗ, 4 dây thừng, 0 kim loại`, `40` đơn vị công).
  - Sửa [crates/simulation/src/catalog.rs](../../../crates/simulation/src/catalog.rs): thêm `STORAGE = 4`, `STARTER_STORAGE = (-1, -1)`, `STORAGE_CAPACITY = 99`, `BUILDABLE = &[FLOOR, STORAGE]`, `footprint()` (`2×2`), `covers()`.
  - Sửa [crates/simulation/src/lib.rs](../../../crates/simulation/src/lib.rs): `Game::default()` khởi tạo `buildings: vec![(4, -1, -1)]`; `Game::upgrade()` tự chèn kho khởi đầu nếu ván cũ chưa có và đẩy NPC đứng trùng vùng `(-1..=0, -1..=0)` về vị trí rảnh `HOME[id]`.
  - Sửa [crates/simulation/src/economy.rs](../../../crates/simulation/src/economy.rs), [construction.rs](../../../crates/simulation/src/construction.rs), [tasks.rs](../../../crates/simulation/src/tasks.rs), [lifecycle.rs](../../../crates/simulation/src/lifecycle.rs): tính sức chứa động `99 × số kho hoàn thành`, kiểm tra chiếm chỗ & đặt công trình `2×2` trên mọi ô sàn trống (bè khởi đầu và sàn mở rộng), tìm đường đứng sát cạnh khối `2×2` (`route_area`, `nearest_store`, `walk_area`), bỏ danh sách ô vật cản cũ của lều/bếp/rau, NPC nghỉ bên cạnh kho gần nhất.
  - Sửa [crates/simulation/tests/game.rs](../../../crates/simulation/tests/game.rs) và [crates/storage/src/lib.rs](../../../crates/storage/src/lib.rs): cập nhật khẳng định kho khởi đầu và bổ sung bài thử `storage_depot_occupies_four_tiles_and_expands_capacity`.
- **Model 3D Kho đồ Cấp 1, dọn đồ cũ & cảnh `2×2`**:
  - Tạo [web/src/models/buildings/storage.ts](../../../web/src/models/buildings/storage.ts): model `2×2` Kho đồ Cấp 1 không đinh, chia **8 mốc lắp** (`Skids`, `Pallet`, `Posts`, `Braces`, `Rafters`, `Lashings`, `Roof`, `Racks`), đà kê, sàn ván vớt, 5 cột buộc dây gai, vách chắn gió `-Z/-X` mở mặt `+Z/+X` hướng camera, mái bạt vá 2 mảng màu bám đúng độ dốc, kệ và thùng/ván/dây xếp bên trong.
  - Sửa [web/src/models/raft/starter.ts](../../../web/src/models/raft/starter.ts) và [web/src/scene/raft.ts](../../../web/src/scene/raft.ts): gỡ toàn bộ vật thể khởi đầu và lửa trại khỏi cảnh (giữ file model cũ tham khảo); đăng ký hộp va chạm `facilityExtents[4] = [0.88, 0.84]` căn đúng `footprintCenter`.
  - Sửa [web/src/game/catalog.ts](../../../web/src/game/catalog.ts), [inventory.ts](../../../web/src/game/inventory.ts), [placement.ts](../../../web/src/game/placement.ts), [web/src/models/library/catalog.ts](../../../web/src/models/library/catalog.ts), [models/buildings/stages.ts](../../../web/src/models/buildings/stages.ts), [registry.ts](../../../web/src/models/buildings/registry.ts), [construction/rigging.ts](../../../web/src/models/construction/rigging.ts): hỗ trợ `footprint(kind)`, `storageCapacity()`, `depotCount()`, cọc/dây quây `2×2` và đặt công trình đa ô.
  - Sửa [web/src/scene/construction.ts](../../../web/src/scene/construction.ts), [sites.ts](../../../web/src/scene/sites.ts), [selection.ts](../../../web/src/scene/selection.ts), [crewMotion.ts](../../../web/src/scene/crewMotion.ts), [world.ts](../../../web/src/scene/world.ts), [web/src/input/picking.ts](../../../web/src/input/picking.ts), [web/src/main.ts](../../../web/src/main.ts): ô chọn tâm `2×2`, vòng sáng & bóng mờ `2×2`, hộp raycast ẩn (0 draw call) trên từng Kho đồ hoàn thành để nhấn mở bảng thông tin, căn hướng thợ xây bám cạnh khối `2×2`, và dời `startClock()` vào `requestAnimationFrame` đầu tiên để tránh bắn tick bù trong lúc biên dịch shader.
- **HUD Hải đồ, minh họa Kho & Bảng thông tin Kho đồ**:
  - Tạo [web/src/ui/assets/storagePlan.ts](../../../web/src/ui/assets/storagePlan.ts): minh họa đẳng giác Kho đồ Cấp 1 (tỉ lệ `140×112` đồng bộ `floorPlan.ts`).
  - Tạo [web/src/ui/canvas/depot.ts](../../../web/src/ui/canvas/depot.ts): bảng thông tin **Kho đồ** (`panel === 'depot'`) neo phải trên PC và neo đáy trên mobile, gồm tiêu đề + huy hiệu `Cấp 1`, hình minh họa & giới thiệu ngắn, thẻ `4 ô bè (2×2)` / `+99 / loại`, khung **Sức chứa kho** theo thời gian thực (`99 / loại`, mở rộng `198 / loại · 2 kho` khi xây thêm, số loại & thanh mức đầy nhất), nút **Mở kho** (mở bảng `bag`) và nút **Nâng cấp** (khóa `disabled`, biểu tượng ổ khóa + `Tạm khóa` + tooltip).
  - Sửa [web/src/ui/canvas/paint.ts](../../../web/src/ui/canvas/paint.ts), [panels.ts](../../../web/src/ui/canvas/panels.ts), [chartPage.ts](../../../web/src/ui/canvas/chartPage.ts), [buildPlan.ts](../../../web/src/ui/canvas/buildPlan.ts), [workCard.ts](../../../web/src/ui/canvas/workCard.ts), [cargoTiles.ts](../../../web/src/ui/canvas/cargoTiles.ts), [itemWindow.ts](../../../web/src/ui/canvas/itemWindow.ts), [deck.ts](../../../web/src/ui/canvas/deck.ts), [controller.ts](../../../web/src/ui/canvas/controller.ts).
- **Kiểm thử & Tài liệu**: cập nhật [tests/client.test.mjs](../../../tests/client.test.mjs), [tests/models.py](../../../tests/models.py), [tests/smoke.py](../../../tests/smoke.py), [tests/animation.ts](../../../tests/animation.ts), [docs/assets.md](../../../docs/assets.md) và [docs/gameplay.md](../../../docs/gameplay.md).

## 3. Quyết định & Ràng buộc mới
- Giữ bè khởi đầu `5×5` (`-2..+2`) để tương thích tuyệt đối `hull.ts` và 27 ván DEV; Kho đồ khởi đầu `2×2` đặt tại `(-1, -1)` (tâm `(-0.5, -0.5)`), chừa lối đi `1` ô phía sau/trái và sân rộng `2` ô phía trước/phải hướng camera.
- Chọn công thức Kho đồ Cấp 1 là `10 gỗ + 4 dây thừng` (`40` công, `0` kim loại) khớp đúng tinh thần gỗ vớt buộc dây chưa có đinh; mỗi Kho hoàn thành tăng `+99 / loại`.
- Dùng vật liệu `MeshBasicMaterial({ visible: false })` cho vùng bấm `pickables` của Kho đồ: raycast chính xác theo khung 3D mà không tốn draw call.
- Chuyển `startClock()` vào `requestAnimationFrame` sau khung đầu tiên trong `main.ts` để không tụt tick trong lúc biên dịch shader và loại lỗi `networkidle` khi tải lại trang.

## 4. Kiểm thử & Xác minh
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, `17/17` `client.test.mjs`, `25/25` `cargo test --workspace --locked`, `cargo clippy --all-targets --locked -- -D warnings`).
- `npm run build`: **PASS** (build Vite + nén brotli/gzip + `server` release; không có WebP HUD cũ).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/avatars.py`: **PASS** (gồm kiểm tra tránh vật cản Kho đồ khởi đầu `2×2`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: **PASS** (đủ 8 mốc lắp, dùng chung geometry và tải lại cho `buildings/storage`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/smoke_local.py`: **PASS** cả 5 khung hình (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`) + phục hồi 409/offline/WebGL/boot, đã kiểm tra bấm Kho đồ 3D → bảng thông tin → nút Nâng cấp khóa → Mở kho sang `bag` và mở chi tiết `plan4`.
- Đã chụp và rà soát ảnh thực tế: cận cảnh mái vá + thùng hàng Kho Cấp 1, lưới Xây dựng, chi tiết `plan4`, chế độ ngắm đặt `2×2` (vòng vàng + bóng mờ), công trường `2×2` ở 50%, và bảng thông tin khi có 2 kho (`198 / loại · 2 kho`) trên PC & mobile.
- `npm run deploy`: **PASS** — sao lưu `/var/backups/vuswaterworld-dev/20261226-162155-511792.sqlite`, `Validated 27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-162155`, `local:200`, `public:200`.
- `git diff --check`: sạch. Chưa kiểm tra trên điện thoại thật.

## 5. Còn dở & Bước tiếp theo
- Đang để chưa commit trên `dev` để chủ dự án xem trực tiếp bản DEV; sau khi duyệt sẽ commit & push `dev` (hoặc tinh chỉnh tiếp theo góp ý).
