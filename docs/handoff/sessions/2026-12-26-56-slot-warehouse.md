# Phiên 2026-12-26-56 · Đổi kho đồ sang hệ ô chứa (50 ô/Kho cấp 1, 99/ô, tràn sang ô kế)

- **Trạng thái**: `done`
- **Mốc Git**: `b1398c7` → commit trên `dev` (chốt gộp phiên 55–56 & push `origin/dev`)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-164041` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Thay đổi cơ chế sức chứa của **Kho đồ** từ gộp một giới hạn chung theo loại sang **hệ thống ô chứa**: mỗi **Kho đồ Cấp 1** mở **`50 ô`** (`2 kho = 100 ô`, `3 kho = 150 ô`...), **mỗi ô chứa tối đa `99` đơn vị** của một loại vật phẩm; khi đầy `99`, số dư tự động tràn sang ô trống kế tiếp.

## 2. Đã thực hiện
- **Mô phỏng Rust & CLI DEV (không đổi schema/JSON lưu ván)**:
  - Sửa [crates/simulation/src/catalog.rs](../../../crates/simulation/src/catalog.rs): đổi `STORAGE_CAPACITY` thành `STORAGE_SLOTS = 50` và `STORAGE_STACK = 99`.
  - Sửa [crates/simulation/src/economy.rs](../../../crates/simulation/src/economy.rs): triển khai `storage_slots()` (`50 × số kho hoàn thành`), `used_slots()` (tổng `ceil(qty / 99)` trên 12 loại), `room_for(k)` và `room_for_after(k, pending)` (tính đúng phần dư trong ô hiện có + số ô trống × 99); cập nhật `restock()` rút hàng từ `drops` theo sức chứa từng ô còn trống.
  - Sửa [crates/simulation/src/tasks.rs](../../../crates/simulation/src/tasks.rs), [lifecycle.rs](../../../crates/simulation/src/lifecycle.rs), [construction.rs](../../../crates/simulation/src/construction.rs), [salvage.rs](../../../crates/simulation/src/salvage.rs): toàn bộ luồng giao hàng, trả chai rỗng, hoàn vật tư hủy xây và chọn/vớt vật trôi đều kiểm tra đúng `room_for` / `room_for_after`.
  - Sửa [crates/dev-admin/src/main.rs](../../../crates/dev-admin/src/main.rs): nâng giới hạn lệnh `give`/`set` lên đúng sức chứa động `qty + room_for(i)` thay vì khóa cứng `99`.
  - Cập nhật [crates/simulation/tests/game.rs](../../../crates/simulation/tests/game.rs): kiểm tra tràn gỗ `150` chiếm `2 ô` (`99 + 51`), kiểm tra đầy `50 ô` đẩy phần dư ra `drops` và xây kho thứ 2 mở lên `100 ô` tự hút `drops` vào ô 51+.
- **Giao diện Kho đồ (`50`/`100` ô chia cột 5×5), bảng thông tin kho & chi tiết ô**:
  - Sửa [web/src/game/catalog.ts](../../../web/src/game/catalog.ts) & [inventory.ts](../../../web/src/game/inventory.ts): thêm `storageSlotsPerDepot = 50`, `storageStackLimit = 99`, `storageSlots(g)` và `depotInventory(g)` tách số lượng từng vật phẩm thành từng chồng tối đa `99`/ô.
  - Sửa [web/src/ui/canvas/panels.ts](../../../web/src/ui/canvas/panels.ts) & [chartPage.ts](../../../web/src/ui/canvas/chartPage.ts): bảng **Kho đồ** (`bag`) hiển thị đủ `50 ô` (1 kho) / `100 ô` (2 kho) trên lưới **5 cột**, phân trang **`5×5 = 25 ô/trang`** trên PC và mobile dọc (`1/2` cho 1 kho, `1/4` cho 2 kho; `4×5 = 20 ô/trang` ở màn ngang thấp), giữ mọi ô chạm ≥ `52×52 px`; huy hiệu tiêu đề hiển thị `đã dùng / tổng ô` (vd `6 / 50 ô`, `6 / 100 ô`).
  - Sửa [web/src/ui/canvas/itemWindow.ts](../../../web/src/ui/canvas/itemWindow.ts): chạm từng ô hiện `Trong ô  n / 99`; nếu vật phẩm trải nhiều ô hiện thêm `Tổng kho  ×total (s ô)`.
  - Sửa [web/src/ui/canvas/depot.ts](../../../web/src/ui/canvas/depot.ts) & [buildPlan.ts](../../../web/src/ui/canvas/buildPlan.ts): cập nhật nhãn sang `+50 ô kho`, `Sức chứa kho · 50 ô` (hoặc `100 ô · 2 kho`), `Đang dùng X/50 ô · 99 / ô` và công thức xây `Kho cấp 1 · +50 ô (99/ô).`.
  - Cập nhật [tests/smoke.py](../../../tests/smoke.py) & [docs/gameplay.md](../../../docs/gameplay.md).

## 3. Quyết định & Ràng buộc mới
- Giữ nguyên định dạng `stock: [u16; 6]` và `extra: [u16; 6]` (JSON 3), chia chồng `99/ô` tất định ở cả Rust và client — tương thích ngược 100% với 27 ván DEV hiện hữu và không cần tăng `format_version`.
- Dùng lưới **5 cột × 5 hàng = 25 ô/trang** cho `bag-grid` vì chia chẵn cho `50` (`2` trang) và `100` (`4` trang), giữ chiều cao bảng gọn vừa mắt và đảm bảo vùng chạm ≥ `52 px` ngay cả ở màn `320×640`.

## 4. Kiểm thử & Xác minh
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, `17/17` `client.test.mjs`, `25/25` Rust tests gồm tràn ô `99+51` & đầy `50 → 100` ô, `cargo clippy --all-targets --locked -- -D warnings`).
- `npm run build`: **PASS**.
- Playwright: `tests/avatars.py` **PASS**, `tests/models.py` **PASS**, `tests/smoke_local.py` **PASS** cả 5 khung hình (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`) gồm lật trang `Kho đồ` (`50 ô`) và kiểm tra vùng chạm ≥44 px.
- Chụp và kiểm tra ảnh thực tế: `bag` `5×5` (`1/2`) trên PC & mobile dọc/ngang, `depot` (`50 ô`), và kịch bản `150 gỗ + 2 kho` xác nhận ô 1 = `99`, ô 2 = `51`, tổng `6 / 100 ô` (`1/4` trang) và chi tiết ô 2 hiện `Trong ô 51 / 99` + `Tổng kho ×150 (2 ô)`.
- `npm run deploy`: **PASS** — backup `/var/backups/vuswaterworld-dev/20261226-164041-607441.sqlite`, `Validated 27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-164041`, `local:200`, `public:200`, `git diff --check` sạch.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Toàn bộ thay đổi phiên 55–56 đã được kiểm thử, triển khai DEV và đẩy lên `origin/dev`.
