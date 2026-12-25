# Phiên 2026-12-25-17 · Ghi nhận lộ trình nâng cấp bè & nâng cấp đồ họa Bè Cấp 1 (gỗ vớt buộc dây, phao liền thân)

- **Trạng thái**: `done`
- **Mốc Git**: `a4b2221` + thay đổi chưa commit trên nhánh `dev` (chờ chủ dự án duyệt trực tiếp trên DEV)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-114929`
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Ghi chú hệ thống nâng cấp cấp độ bè (Cấp 1 → Cấp 2 → Cấp 3+) và định hướng mỹ thuật *High-Craft Stylized Low-Poly Diorama* vào tài liệu thiết kế (chưa phát triển code gameplay).
- Làm lại đồ họa **Bè Cấp 1** cho hợp lý với bối cảnh sinh tồn ban đầu: ghép từ ván gỗ vớt không đều lệch tự nhiên, buộc bằng dây gai (bỏ hoàn toàn đinh sắt, khớp công thức `4 gỗ + 1 dây + 0 kim loại`), và sửa dứt điểm hai điểm yếu của gỗ phao ngoài mép (vết chia đốt `1m` và đai dây dày chưa ăn vào đà bè).

## 2. Đã thực hiện
- [docs/world.md](../../world.md), [docs/roadmap.md](../../roadmap.md):
  - Ghi nhận lộ trình nâng cấp cấp độ bè (chưa triển khai code gameplay): **Cấp 1** (gỗ vớt lệch buộc dây, không đinh) → **Cấp 2** (trồng cây lấy gỗ đẹp, xưởng gỗ xẻ ván chuẩn, chế tạo đinh) → **Cấp 3+** (gia cố/bọc kim loại chịu bão và chiến đấu).
  - Bổ sung cụm chuẩn *High-Craft Stylized Low-Poly Diorama* trong định hướng mỹ thuật.
- [plankTile.ts](../../../web/src/models/raft/plankTile.ts), [floor.ts](../../../web/src/models/raft/floor.ts), [construction.ts](../../../web/src/models/raft/construction.ts):
  - Đổi sàn `raft/floor` sang `4` `InstancedMesh` (`frames`, `boards`, `marks`, `ties`), mỗi ô gồm `4` làn ván gỗ vớt (`rows = [0, 1, 2, 3]`, `laneCenters = [-0.375, -0.125, 0.125, 0.375]`) với biến thiên tất định (`len ∈ [0.905, 0.988]`, `w ∈ [0.194, 0.224]`, lệch X/Z an toàn, `yaw ±1°`, `dy ∈ [-0.004, 0]`, `flip`).
  - Ván vát mép `8` mặt bất đối xứng nhẹ (mặt `+Y` xuất đầu tiên với màu gốc để khớp màu thi công và `InstancedMesh`); cụm vân `2` thanh nằm dưới `y = 0`.
  - **Bỏ hoàn toàn đinh sắt**; thay bằng dây gai đôi mảnh (`drawTie`, đỉnh `<= 0.0036 <= 0.0042` để nằm dưới bóng tiếp xúc `0.005..0.006`) ôm mép vát từng tấm ván thả xuống đà dọc (`±0.375`).
  - Giữ nguyên `8` khóa bộ phận GLB (`PortLog`, `StarboardLog`, `Joists`, `PlanksA..D`, `Fasteners`) cùng các mốc và chi phí của `floorPlan`.
- [floats.ts](../../../web/src/models/raft/floats.ts), [hull.ts](../../../web/src/models/raft/hull.ts):
  - Tách `raft/floats` thành thân trụ `10` cạnh thẳng **liền mạch `[-0.5, +0.5]`** (hết sạch vết thắt chia đốt `1m`), màu hổ phách sáng ấm (`#ce7e43`/`#bc6d36`/`#9a5427`).
  - Tách `raft/floatCaps` (`1` `InstancedMesh` không scale, `capLen = 0.032`) chỉ gắn ở đầu mút lộ thực sự với mặt cắt `5` vòng gỗ.
  - Sửa góc lõm `!alongX && diagonal` dùng `0.5 - inset` (khớp vào tâm thanh `X`, xóa kín kẽ hở tam giác trắng khi ghép chữ L).
  - Rút `raft/lashings` xuống `1` cụm dây gai `3` tao chính giữa mỗi cạnh lộ (`x = 0`, không scale, `max.y <= -0.012 < 0`) kèm `2` dây neo chéo trên và `2` dây giằng dưới ăn vào dưới sàn/đà bè.
- [tests/models.py](../../../tests/models.py), [docs/assets.md](../../assets.md), [docs/gameplay.md](../../gameplay.md): cập nhật kiểm tra `4` mesh sàn, biến thiên ván gỗ vớt, hộp bao theo instance, `raft/floatCaps` (kiểm tra hộp bao theo ma trận thế giới), `disposed === 7`, cô lập GLB `=== 19` và tài liệu mô tả Bè Cấp 1.

## 3. Quyết định & Ràng buộc mới
- Giữ `floorPlan` và `floatReach` (`0.187`) tương thích hoàn toàn với Rust (`4 gỗ + 1 dây + 0 kim loại`), GLB override và shader sóng/bọt nước.
- Giữ các thay đổi chưa commit trên `dev` để chủ dự án duyệt trực tiếp bản DEV trước khi commit/push.

## 4. Kiểm thử & Xác minh
- `npx prettier --write` trên 5 file `web/src/models/raft/*.ts`: sạch.
- `npm run check`: **PASS** (`tsc -p web`, `scripts/check-architecture.mjs`, `12/12` test JS, `16/16` test Rust, `cargo clippy --all-targets --locked -- -D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: **PASS** (`Construction stages, deck layouts, GLB replacement, fallback, shared geometry and request counts passed`).
- `npm run build`: **PASS** (`index-loJdxtaO.js` `137.34 kB` / gzip `57.38 kB`, server release sạch).
- `tests/smoke.py` chạy độc lập trên server tạm: **PASS** (`1440×900` `52` calls / `112,473` tris trong lúc tương tác; `390×844` DPR 2 `50` calls / `110,249` tris; `844×390` DPR 1.7 `30` calls / `84,877` tris).
- Ảnh chụp Playwright + crop 4× (`1-default.png`, `2-closeup.png`, `3-ext-lshape-v2.png`, `4-construction.png`, `5-mobile.png`, `crop-front.png`, `crop-deck.png`, `crop-ext-corner-v2.png`): `0` lỗi console; ván lệch tự nhiên buộc dây gai rõ nét, không còn đinh sắt hay xung đột bóng tiếp xúc, phao liền mạch không chia đốt, góc lõm chữ L kín hoàn toàn sau sửa `0.5 - inset`, thi công `70%` → `95%` tách bạch giữa lên ván và buộc dây.
- `npm run deploy`: **PASS** → `/opt/vuswaterworld-dev/releases/20261225-114929` (backup `/var/backups/vuswaterworld-dev/20261225-114929-896799.sqlite`, xác thực `24` ván dev). `LOCAL OK` và `PUBLIC HTTPS OK` khớp `web/dist/index.html`.

## 5. Còn dở & Bước tiếp theo
- Chờ chủ dự án xem và phản hồi bản Bè Cấp 1 trên DEV (`https://vuswaterworld-dev.tail52a635.ts.net/`). Nếu ưng ý thì commit/push lên `origin/dev`, sau đó nâng cấp cùng chuẩn *High-Craft Stylized Low-Poly Diorama* cho đồ vật/vật trôi (`barrel`, `crate`, `planks`, `drift`) và 6 công trình.
