# Phiên 2026-12-25-18 · Tinh chỉnh cuối Bè Cấp 1 (dây gai đầm tay lệch nhịp, ván so le xóa rãnh 1×1, bịt kín khe đà)

- **Trạng thái**: `done`
- **Mốc Git**: `a4b2221` → commit trên `dev` (`Refine Tier-1 salvaged rope-lashed raft, seamless floats, and upgrade roadmap`)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-123245`
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Tinh chỉnh nốt hai chi tiết nhỏ của Bè Cấp 1 sau phiên `2026-12-25-17`:
  1. Dây gai buộc mặt ván mộc mạc/đầm tay hơn (đồng bộ với dây phao mép) và đặt lệch nhịp độc lập từng ván để hết cảm giác 10 vệt song song đều tăm tắp.
  2. Làm dịu 4 đường rãnh dọc chia cột 1×1 bằng cách chia 3 nhóm chiều dài ván so le bám mép trái/phải nhưng vẫn giữ nghiêm trong ranh giới ô `[-0.5, +0.5]`.

## 2. Đã thực hiện
- [plankTile.ts](../../../web/src/models/raft/plankTile.ts), [floor.ts](../../../web/src/models/raft/floor.ts):
  - Chuyển `drawTie` thành **1 cụm buộc dây gai đôi đầm tay tại `localX = 0`** (`hw = 0.0085`, `ox = ±0.009`, rộng `~0.036`, đỉnh `yCrest = 0.0038 <= 0.0042` dưới bóng tiếp xúc `0.005..0.006`, bảng màu gai ấm `#f0ca80`/`#e3b86d`/`#cfa158`/`#c29047`/`#a47235`/`#96652c`).
  - Tạo **`8` instance dây độc lập/ô** (`ties.count = cells.length * 8`, giữ nguyên `1` `InstancedMesh` không thêm draw call): `tieL ∈ [max(-0.42, xLeft + 0.055), -0.295]`, `tieR ∈ [0.295, min(0.42, xRight - 0.055)]`, góc quấn tay nhẹ `±0.055 rad`, tính đúng tọa độ dọc trục ván đã xoay `f.yaw`.
  - Chia ván thành 3 chế độ tự nhiên (`~40%` dài `0.972–0.995`, `~30%` ngắn vừa `0.875–0.945` ép mép trái, `~30%` ngắn vừa ép mép phải; `w ∈ [0.196, 0.222]`, `maxDz <= min(0.004, 0.118 - extZ)` để khóa chặt `boards`/`marks`/`ties` trong `[-0.5, +0.5]`).
  - Nâng nhẹ độ sáng mặt trên đà dọc (`#a86538`) và nẹp ngang (`#b26d3e`); sau khi soi `crop-deck.png` phát hiện pixel nước lọt dưới bếp lửa tại biên ô giữa hai đà `0.19`, đã **nới đà dọc lên rộng `0.22` tại `x = ±0.39`** để phủ kín hoàn toàn `[±0.28, ±0.50]` chạm khít `joists` và ô kề nhau.
- [tests/models.py](../../../tests/models.py): kiểm tra `ties.count === total * 8`, hộp bao theo ma trận từng instance `<= 0.5001` và `max.y <= 0.0042`, xác nhận `tieOffsets.size > 6`.
- [docs/assets.md](../../assets.md): cập nhật thông số Bè Cấp 1 mới.

## 3. Quyết định & Ràng buộc mới
- Giữ nguyên `raft/floats`, `raft/floatCaps`, `raft/lashings` và `floatReach = 0.187` của phiên `2026-12-25-17`.
- Giữ thay đổi chưa commit trên `dev` để chủ dự án duyệt bản DEV trước khi commit/push.

## 4. Kiểm thử & Xác minh
- `npx prettier --write web/src/models/raft/plankTile.ts web/src/models/raft/floor.ts`: sạch.
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, `12/12` JS, `16/16` Rust, Clippy `-D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: **PASS** (`Construction stages, deck layouts, GLB replacement, fallback, shared geometry and request counts passed`).
- `npm run build`: **PASS** (`index-eZSpbkp4.js` `138.05 kB` / gzip `57.69 kB`).
- `tests/smoke.py`: **PASS** (`1440×900` `52` calls / `112,473` tris lúc tương tác; **`390×844` DPR 2 `29` calls / `83,765` tris**; `844×390` DPR 2 `30` calls / `84,877` tris).
- Ảnh chụp Playwright `raft-tier1-v2/` (`1-default.png`, `2-closeup.png`, `4-construction.png`, `5-mobile.png`, `crop-front.png`, `crop-deck-v3.png`, `crop-ext-corner.png`): `0` lỗi console; dây gai dày dặn đồng bộ dây phao và lệch nhịp tự nhiên, rãnh chia cột 1×1 dịu hẳn, hết sạch pixel nước lọt dưới bếp lửa sau khi nới đà `±0.39` rộng `0.22`, bóng tiếp xúc sạch 100%, góc lõm chữ L kín khít.
- `npm run deploy`: **PASS** → `/opt/vuswaterworld-dev/releases/20261225-123245` (backup `/var/backups/vuswaterworld-dev/20261225-123246-125929.sqlite`, xác thực `24` ván dev). `LOCAL OK` và `PUBLIC HTTPS OK` khớp `web/dist/index.html`.

## 5. Còn dở & Bước tiếp theo
- Chủ dự án đã duyệt trực tiếp và yêu cầu commit/push lên `origin/dev`; chờ yêu cầu bước tiếp theo.
