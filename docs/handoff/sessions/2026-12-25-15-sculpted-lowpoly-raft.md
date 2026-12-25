# Phiên 2026-12-25-15 · Nâng cấp đồ họa Low-Poly chỉn chu cho bè ghép

- **Trạng thái**: `done`
- **Mốc Git**: `87dcdc3` + thay đổi chưa commit trên `dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-105716`
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Nâng cấp độ chỉn chu, hình khối và màu sắc của bè ghép trên nền `87dcdc3` theo đúng phong cách **Stylized Low Poly – Isometric Diorama** (không dùng texture tả thực), giữ đồng bộ nhân vật/công trình/HUD Hải đồ, tương thích thi công `8` bộ phận và khóa GLB, đồng thời khắc phục lỗi đai buộc co/dãn méo và khe hở nối thân gỗ.

## 2. Đã thực hiện
- [plankTile.ts](../../../web/src/models/raft/plankTile.ts):
  - Đổi bảng `7` màu sang tông gỗ mật ong / tuyết tùng ấm tươi (`#d38a46`..`#f2bf7c`), chỉnh hash `finish(x, z, row)` để giảm tụ mảng sáng/tối vuông `1×1m`.
  - Dựng ván vát mép `8` mặt (`x ∈ [-0.497, 0.497]`, `z ± 0.156`, bỏ mặt đáy ẩn), giữ nguyên màu gốc cho mặt phẳng trên cùng để khớp kiểm tra `InstancedMesh` với mẫu thi công, các mặt vát/thành khe dùng hệ số tối `<= 1.0`.
  - Nâng cấp cụm vân gỗ (`mark`) thành `3` thanh đối xứng quanh `z + 0.083` (`y <= 0.0020`).
  - Nâng cấp `runner` hai tầng (`PortLog`, `StarboardLog`), phần giữa `joists` kèm `2` nẹp ngang (`z = ±0.24`), và `6` đinh thuyền sắt/đồng hai tông (đệm `#5b4c45` + mũ `#9c928a`, `max.y = 0.0038 <= 0.0042`).
- [floats.ts](../../../web/src/models/raft/floats.ts) & [hull.ts](../../../web/src/models/raft/hull.ts):
  - Bỏ hai đai vàng ra khỏi mẫu gỗ scale để hết co/dãn méo; dựng thân gỗ `10` cạnh tô bóng theo hướng mặt (trên sáng, bụng ướt sẫm), `4` gờ vỏ dọc nổi, đầu vát rìu và mặt cắt `5` vòng gỗ.
  - Nối khít thân gỗ trên cạnh thẳng (`end()` trả `0.5` thay vì `0.493`).
  - Bổ sung `lashings(cells, tiles)` (`raft/lashings`, `2` `InstancedMesh` **không scale**): `edgeLashings` đặt `2` mộng đà gỗ tối (`x = ±0.265`, gọn trong cạnh rút ngắn góc lõm `0.327`), đai cổ tối và dây gai vàng `2` vòng ôm từ mép ván xuống bụng thân gỗ (`top <= 0.0035`); `cornerKnots` đặt trụ chốt góc bát giác (`0.561, 0.561`) đối xứng `X = Z`, chốt sắt đỉnh, `2` vòng dây ngang và dây chéo chữ X. Cả hai đều bỏ qua sàn GLB.
- [tests/models.py](../../../tests/models.py): bổ sung kiểm tra `raft/lashings` (`2` `InstancedMesh`, dùng chung hình học, `edgeLashings.count === logs.count`, `cornerKnots.count > 0`, `disposed === 6`, không gắn dây lên ô GLB `raft/floor`).
- [docs/assets.md](../../../docs/assets.md): cập nhật mô tả sàn ván low-poly nâng cấp trên DEV.

## 3. Quyết định & Ràng buộc mới
- Giữ thuần **vertex-colored Low Poly (`MeshLambertMaterial`)** cho bè ghép để đồng bộ tuyệt đối với nhân vật, lều, thùng, luống rau và giữ nhẹ (`~96.7k` tam giác steady-state).
- Giữ nguyên `floorPlan` `8` phần thi công, `overhang = floatReach` (`0.187`), và ràng buộc `max.y <= 0.0042` cho mọi đỉnh mặt sàn/đinh/dây.

## 4. Kiểm thử & Xác minh
- `npx prettier --write web/src/models/raft/plankTile.ts web/src/models/raft/floor.ts web/src/models/raft/floats.ts web/src/models/raft/hull.ts`: sạch.
- `npm run check`: **PASS** (`tsc -p web`, `scripts/check-architecture.mjs`, `12/12` test JS, `16/16` test Rust, `cargo clippy --all-targets --locked -- -D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: **PASS** (`Construction stages, deck layouts, GLB replacement, fallback, shared geometry and request counts passed`).
- Ảnh chụp Playwright + 3 ảnh cắt 4× (`1-default.png`, `2-closeup.png`, `3-rotated.png`, `4-ext-lshape.png` gồm ô thi công dở `50%` tại `(3, 2)`, `5-mobile.png`, `crop-front.png`, `crop-right.png`, `crop-ext-corner.png`): `0` lỗi/cảnh báo console; `22` calls / `96.7k` tam giác steady-state desktop; ván vát mép sạch ấm, đinh sắt/đồng rõ nét, dây buộc không méo ở cả góc lõm chữ L lẫn góc lồi.
- `npm run deploy`: **PASS** → `/opt/vuswaterworld-dev/releases/20261225-105716` (backup `/var/backups/vuswaterworld-dev/20261225-105716-779032.sqlite`, xác thực `24` ván dev). `http://127.0.0.1:19091/` (`LOCAL OK`) và `https://vuswaterworld-dev.tail52a635.ts.net/` (`PUBLIC HTTPS OK`) khớp `web/dist/index.html`.
- `tests/smoke.py` trên server tạm (`1440×900`, `390×844` DPR 2, `844×390` DPR 2): **PASS** (`SMOKE OK`).

## 5. Còn dở & Bước tiếp theo
- Chờ chủ dự án duyệt bản bè low-poly nâng cấp trên DEV trước khi commit/push trên `dev` và chuyển sang nâng cấp nhóm model tiếp theo (thùng gỗ, thùng nước, vật trôi hoặc công trình).
