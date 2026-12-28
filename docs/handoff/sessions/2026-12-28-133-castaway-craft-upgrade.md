# Phiên 2026-12-28-133 · Gỡ xuồng cứu sinh và nâng cấp đồ họa Đảo nổi nhỏ (71) & Mảnh bè trôi (114)

- **Trạng thái**: `done`
- **Mốc Git**: `ab0d505` → `bd3636b` (mã nguồn + Info DEV) + commit bàn giao trên `dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261228-201941` (`bd3636b`, `Validated 1 saves (dev)`)
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Theo yêu cầu chủ game: bỏ loại xuồng cứu sinh (`kind = 2`) khỏi cơ chế người trôi dạt (vì game chưa có hệ thuyền), chỉ giữ **Đảo nổi nhỏ** (`kind = 1`) và **Mảnh bè trôi** (`kind = 0`), đồng thời dựng lại cả hai model đạt đúng chuẩn đồ họa hiện tại của game.

## 2. Đã thực hiện
- **Gỡ xuồng cứu sinh, giữ tương thích bản lưu cũ**:
  - [crates/simulation/src/castaway.rs](../../../crates/simulation/src/castaway.rs): hạ `CRAFT_KINDS = 2`, chỉ sinh `0` (mảnh bè trôi) và `1` (đảo nổi nhỏ).
  - [crates/simulation/src/lib.rs](../../../crates/simulation/src/lib.rs): tự chuyển an toàn `kind == 2` ở bản lưu/snapshot DEV cũ sang `kind = 0` trong `upgrade()`.
  - [crates/dev-admin/src/main.rs](../../../crates/dev-admin/src/main.rs) & [web/src/game/crew.ts](../../../web/src/game/crew.ts): chỉ giữ `raft | islet`.
- **Nâng cấp đồng bộ 2 model 3D**:
  - [web/src/models/encounters/castawayCraft.ts](../../../web/src/models/encounters/castawayCraft.ts):
    - **Mảnh bè trôi (`kind = 0`)**: dựng hoàn toàn bằng `Model` + atlas `1024×1024` [timber.ts](../../../web/src/models/construction/timber.ts) chuẩn phiên 114 (`wood`, `driftwood`, `endGrain`, `hemp`, `sailcloth`, `metal`, `iron`, `bambooSkin`): 4 phao gỗ 18 cạnh bo mượt có vết ẩm ngập nước và đầu gỗ xẻ vân đồng tâm, 6 ván tàu so le vát mép buộc dây gai 3 tao, cột cờ tre buộc vải buồm khâu mí phất phơ, hòm đai sắt, cuộn vải buồm, bình nhôm, cuộn dây gai và mái chèo.
    - **Đảo nổi nhỏ (`kind = 1`)**: dựng bằng [Surface](../../../web/src/models/props/seascape/surface.ts) + shader [coastMaterials](../../../web/src/models/props/seascape/material.ts) hai lớp nổi (`scene`) / chìm (`underwater.scene`) chuẩn phiên 71 — tách riêng địa hình cát-đá và thềm cát ngầm khúc xạ bằng `coastMaterials(4)` (hạt cát/đá tự nhiên, đường mực nước ẩm, không sọc vỏ cây, thềm ngầm gọn tan mượt vào nước xanh) và cây đước + rễ chống thả xuống đáy ngầm + tán lá 512×512 backlit gió thổi bằng `coastMaterials(1)`, điểm thêm gỗ dạt, cọc tín hiệu buộc vải buồm và bình nước bằng `timber.ts`.
  - [web/src/scene/castaway.ts](../../../web/src/scene/castaway.ts) & [web/src/scene/world.ts](../../../web/src/scene/world.ts): đồng bộ vị trí/góc nghiêng cả hai lớp `above` và `below` (`underwater.scene`) theo sóng Gerstner cùng `castawayWakeFootprint` cho vệt bọt mặt biển.
- **Info DEV & tài liệu**: cập nhật [plans.ts](../../../web/review/development/plans.ts), [view.ts](../../../web/review/development/view.ts), [history.ts](../../../web/review/development/history.ts), [roadmap.ts](../../../web/review/development/roadmap.ts), [docs/api.md](../../api.md), [docs/hud.md](../../hud.md), [docs/dev-admin.md](../../dev-admin.md), [CHANGELOG.md](../../../CHANGELOG.md); thay mới ảnh WebP `castaway-132-{islet,raft,card,roster}.webp` và xóa `castaway-132-boat.webp`.

## 3. Quyết định & Ràng buộc mới
- Chỉ duy trì 2 dạng gặp người trôi dạt (`0 = Mảnh bè trôi`, `1 = Đảo nổi nhỏ`) cho tới khi game có hệ thuyền chính thức.
- Tắt `castShadow` trên vật trôi ngoài `raft.deck` (giữ AO đỉnh `shade()` và `receiveShadow`) để tránh bóng đơ vì shadow map chỉ bake cho sàn bè.

## 4. Kiểm thử & Xác minh
- `npm run check` (`tsc`, `check-architecture.mjs`, 47/47 bài Node, toàn bộ Rust tests + clippy): **PASS**.
- `npm run build:review` & `npm run build`: **PASS**.
- Playwright WebGL2 cục bộ: `tests/smoke_local.py --castaway` (`1280×800`, `390×844`, `320×640`, `844×390`), `--review` (`1280×800`, `390×844`, `844×390`), `tests/models.py`, `tests/avatars.py`: **PASS 100%**; đã soi trực tiếp ảnh chụp WebGL2 độ phân giải cao của cả hai model mới.
- Deploy DEV (`npm run deploy`): `/opt/vuswaterworld-dev/releases/20261228-201941` (`Validated 1 saves (dev)`, backup `/var/backups/vuswaterworld-dev/20261228-201941-409081.dump`). Xác minh HTTP/2 200 cho `/`, `castaway-132-islet.webp`, `castaway-132-raft.webp`. Tài khoản DEV #1 giữ nguyên 4 cư dân (`4/4` gồm Minh, An, Hải, Ha-rin; snapshot `before-craft-133`), thả thêm **Ngọc (Hạng S · Đảo nổi nhỏ chuẩn 71)** ở revision `12023` (snapshot `after-craft-133`) để chủ game xem trực tiếp model đảo mới.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở.
