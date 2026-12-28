# Phiên 2026-12-28-132 · Nghiên cứu và triển khai cơ chế gặp và chiêu mộ người trôi dạt (Gacha)

- **Trạng thái**: `done`
- **Mốc Git**: `9ae0020` → `aefc4a4` (tính năng + Info DEV) + commit bàn giao trên `dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261228-180230` (`aefc4a4`, `Validated 1 saves (dev)`)
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Nghiên cứu, thiết kế và triển khai hoàn chỉnh cơ chế thêm dân kiểu gacha theo đúng yêu cầu chủ game: giống vật tư trôi đến, xuất hiện 1 hòn đảo nổi nhỏ, 1 mảnh bè gỗ nhỏ hoặc 1 xuồng cứu sinh chở người sống sót trôi ngang mạn bè, cho phép chạm xem hồ sơ 3D + hạng `C/B/A/S` + chỉ số/đặc điểm thực và chọn **Thu nhận** (khi đủ sức chứa lều đôi) hoặc **Bỏ qua**.
- Nâng cấp mô phỏng Rust, lưu trữ PostgreSQL (`FORMAT = 12`, tương thích ngược bản 1–11), cảnh 3D và Canvas HUD Hải đồ để hỗ trợ mở rộng nhiều cư dân (`MAX_CREW = 24`) với phân trang tại chỗ mượt mà trên PC và mobile.

## 2. Đã thực hiện
- **Mô phỏng Rust & lưu trữ**:
  - Tạo [crates/simulation/src/castaway.rs](../../../crates/simulation/src/castaway.rs): luồng `castaway` độc lập 12 ô vật tư, 3 kiểu cụm trôi (`0 = Mảnh bè trôi`, `1 = Đảo nổi nhỏ`, `2 = Xuồng cứu sinh`), quay hạng `C/B/A/S` bằng trọng số máy chủ (`castaway_weights = [52, 30, 14, 4]` trong [config/balance/default.toml](../../../config/balance/default.toml)) kèm bảo hiểm chuỗi 5 lượt C/B → chắc chắn `>= A`, bộ tên Latin đa văn hóa không trùng, `Look` diện mạo 3D, `recruit_castaway` (bắt buộc `can_add_residents(1)`), `dismiss_castaway` và `spawn_castaway_now`.
  - Cập nhật [crates/simulation/src/crew.rs](../../../crates/simulation/src/crew.rs), [lib.rs](../../../crates/simulation/src/lib.rs), [lifecycle.rs](../../../crates/simulation/src/lifecycle.rs), [wellbeing.rs](../../../crates/simulation/src/wellbeing.rs), [balance.rs](../../../crates/simulation/src/balance.rs): trần `MAX_CREW = 24`, `trust: Vec<u16>`, `name`, `rank`, `trait_id`, `look`, thưởng XP theo hạng (`+0% / +15% / +35% / +60%`) và 9 đặc điểm mới có hiệu lực thật lên lạnh khi bơi, đói, mệt, hồi thể lực, sức mang và tốc độ nghề.
  - Cập nhật [crates/storage/src/lib.rs](../../../crates/storage/src/lib.rs) lên `FORMAT = 12` (kiểm thử nâng cấp bản 11→12) và [crates/dev-admin/src/main.rs](../../../crates/dev-admin/src/main.rs) thêm `castaway spawn [raft|islet|boat] [C|B|A|S]`, `castaway clear`, và chọn `person` theo chỉ số số nguyên.
- **Đồ họa 3D & cảnh biển**:
  - Tạo [web/src/models/encounters/castawayCraft.ts](../../../web/src/models/encounters/castawayCraft.ts): dựng 3 cụm trôi 3D gồm **Mảnh bè trôi** (6 thân gỗ buộc dây gai, cờ vải buồm rách phất phơ, hòm & mái chèo), **Đảo nổi nhỏ** (cồn cát-đá bán hiện thực chuẩn phiên 71 liền phần ngập nước, tảng đá rêu và bụi cây ven biển tán lá mảnh alpha), và **Xuồng cứu sinh** (thân hai mũi bo cong, sọc cam cứu hộ, ghế gỗ, dây cuộn và đèn bão).
  - Tạo [web/src/scene/castaway.ts](../../../web/src/scene/castaway.ts) và cập nhật [raft.ts](../../../web/src/scene/raft.ts), [characterStage.ts](../../../web/src/scene/characterStage.ts), [world.ts](../../../web/src/scene/world.ts), [picking.ts](../../../web/src/input/picking.ts), [survivor.ts](../../../web/src/models/characters/survivor.ts), [appearance.ts](../../../web/src/models/characters/appearance.ts), [motion.ts](../../../web/src/models/characters/motion.ts): nhân vật 3D vẫy tay đúng diện mạo trên cụm trôi, bọt sóng riêng qua `ocean(... extraFloats)`, chạm chọn trực tiếp 3D và sinh/hủy actor động trên bè khi số dân tăng/giảm.
- **Canvas HUD Hải đồ & phân trang nhiều dân**:
  - Tạo [web/src/game/crew.ts](../../../web/src/game/crew.ts) và [web/src/ui/canvas/castaway.ts](../../../web/src/ui/canvas/castaway.ts); cập nhật [portrait.ts](../../../web/src/ui/assets/portrait.ts), [paint.ts](../../../web/src/ui/canvas/paint.ts), [deck.ts](../../../web/src/ui/canvas/deck.ts), [controller.ts](../../../web/src/ui/canvas/controller.ts), [character.ts](../../../web/src/ui/canvas/character.ts), [rpgTabs.ts](../../../web/src/ui/canvas/rpgTabs.ts), [workCard.ts](../../../web/src/ui/canvas/workCard.ts), [production.ts](../../../web/src/ui/canvas/production.ts), [housing.ts](../../../web/src/ui/canvas/housing.ts), [colony.ts](../../../web/src/ui/canvas/colony.ts), [orderWindow.ts](../../../web/src/ui/canvas/orderWindow.ts), [worksite.ts](../../../web/src/ui/canvas/worksite.ts), [itemWindow.ts](../../../web/src/ui/canvas/itemWindow.ts), [rpgFrame.ts](../../../web/src/ui/canvas/rpgFrame.ts), [motion.ts](../../../web/src/ui/canvas/motion.ts), [inventory.ts](../../../web/src/game/inventory.ts), [cues.ts](../../../web/src/audio/cues.ts), [canvasUi.ts](../../../web/src/render/canvasUi.ts), [main.ts](../../../web/src/main.ts).
  - Thêm chân dung SVG procedural đồng bộ 3D, ghim Hải đồ nổi + thẻ góc phải khi thu phóng xa/gần, Thẻ chiêu mộ có nhân vật 3D xoay được, huy hiệu hạng `C/B/A/S` và phân trang tại chỗ (`>= 44×44 px`) cho Thành viên, Người hướng dẫn, Công trường và Trạm sản xuất.
- **Info DEV & tài liệu**:
  - Ghi phân tích, phương án/đánh đổi và kết quả kiểm chứng kèm 5 ảnh WebP (`web/review/public/art/castaway-132-*.webp`) tại [plans.ts](../../../web/review/development/plans.ts) (`cuu-ho-gacha`), [view.ts](../../../web/review/development/view.ts), [history.ts](../../../web/review/development/history.ts), [roadmap.ts](../../../web/review/development/roadmap.ts), [guides.ts](../../../web/review/development/guides.ts); cập nhật [docs/api.md](../../api.md), [docs/hud.md](../../hud.md), [docs/dev-admin.md](../../dev-admin.md), [CHANGELOG.md](../../../CHANGELOG.md).

## 3. Quyết định & Ràng buộc mới
- Luồng người trôi dạt tách hoàn toàn khỏi 12 ô vật tư và `drift_seed` để giữ nguyên cân bằng thu gom và lưới mạn.
- Chiêu mộ không thu phí vật tư triệu hồi, ràng buộc bằng `can_add_residents(1)` (đủ sức chứa Lều đôi) và áp lực nuôi sống thực tế; trọng số quay hạng giữ kín hoàn toàn ở máy chủ.
- Định dạng bản lưu nâng lên JSON `12`, giữ tương thích ngược đầy đủ từ `1..=11`.

## 4. Kiểm thử & Xác minh
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, 47/47 bài Node, toàn bộ unit/integration Rust + clippy `-D warnings`).
- `tests/models.py` & `tests/avatars.py`: **PASS**.
- Playwright WebGL2 cục bộ (PostgreSQL tạm):
  - `tests/smoke_local.py --castaway`: **PASS** (`1280×800`, `390×844`, `320×640`, `844×390`).
  - `tests/smoke_local.py --housing`, `--production`, `--review`, `--refit`, `--reserves`, `--scoop`, `--expansion`: **PASS** tất cả kích thước màn hình.
  - `tests/smoke_local.py` mặc định: **PASS** toàn bộ 10 cổng (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`).
- Deploy DEV `npm run deploy`: thành công tới `/opt/vuswaterworld-dev/releases/20261228-180230` (`Validated 1 saves (dev)`), backup `/var/backups/vuswaterworld-dev/20261228-180230-431883.dump`; xác minh HTTP/2 200 cho `/`, `/test/info/`, và các ảnh `castaway-132-*.webp`. Production giữ nguyên `/opt/vuswaterworld-production/releases/20261224-233547`.
- **Tài khoản DEV #1**: tạo snapshot `before-castaway-132` (revision `11840`), dùng `castaway spawn islet A` thả **Ha-rin** (Hạng A, Đảo nổi nhỏ, `pos=(-180,1691)`) sát mạn bè khi đang có `3/4` chỗ ở Lều đôi (revision `11841`), lưu snapshot `after-castaway-132` để chủ game mở thử ngay.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở trong phạm vi phiên này. Các hạng mục để sau theo lộ trình: nhà gỗ/giường tầng, vòng đời tuổi tác/sinh sản, cấp nhân vật riêng, phân điểm tự do và mở khóa trang bị cầm tay.
