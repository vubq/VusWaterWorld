# Phiên 2026-12-25-28 · Làm mềm nhân vật 3D (smooth normals theo góc gãy & tinh chỉnh lưới)

- **Trạng thái**: `done`
- **Mốc Git**: `10ceae2` → chưa commit (chờ người dùng xem trực tiếp trên DEV)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-203345` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Khắc phục cảm giác nhân vật bị “nhiều mặt phẳng cắt, thô cứng” theo phương án Mức 1 (Stylized mượt & sạch), giữ nguyên 1 `SkinnedMesh` / nhân vật và không đụng tới chất vát low-poly của bè và công trình.
- Kiểm thử đầy đủ và deploy bản DEV để chủ dự án xem trực tiếp.

## 2. Đã thực hiện
- **Tách vật liệu & tính smooth normals theo góc gãy (`64°`) tại [sculpt.ts](../../../web/src/models/characters/sculpt.ts)**:
  - Tách riêng `MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })` (`flatShading: false`) cho nhân vật (không sửa vật liệu chung `flatShading: true` ở `geometry.ts`).
  - Theo dõi ranh giới từng khối `add()` (`parts`) và tính pháp tuyến mượt cục bộ trong từng khối với trọng số góc đỉnh (`cornerWeights`) + ngưỡng góc gãy `64°` (`creaseCos`), giúp mặt, tay chân, tóc, mũ chuyển sáng cong mượt nhưng giữ cạnh sắc ở vành mũ, đế giày, khóa thắt lưng, túi áo/quần.
  - Chuyển nắp đầu/cuối `loft()` và `lock()` sang quạt đối xứng quanh tâm để hết lệch bóng ở đỉnh đầu/búi tóc.
  - Chia mượt đường cong `lock()` bằng `CatmullRomCurve3(..., 'centripetal')` (chèn điểm giữa mỗi đoạn, nội suy bán kính tuyến tính) giúp lọn tóc, chân mày, nụ cười, râu, dây quai cong uyển chuyển.
  - Ghi đè `gem()` dùng khối cầu đều `IcosahedronGeometry(0.5, 1)` cho chi tiết nhỏ (`<= 0.1`, mắt/tai/mũi/nút) và `IcosahedronGeometry(0.5, 2)` cho khối lớn (`> 0.1`, búi tóc/lọn xoăn/hạt bím).
- **Tăng nhẹ số cạnh vòng cắt đồng bộ giữa thân và lớp quần áo**:
  - [face.ts](../../../web/src/models/characters/face.ts): đầu `16 → 22`.
  - [body.ts](../../../web/src/models/characters/body.ts): thân `12 → 16`, tay `10 → 14`, bàn tay `8 → 12`, ngón `5 → 8`, chân `9 → 14`, bàn chân/ngón `8 → 12`.
  - [underwear.ts](../../../web/src/models/characters/underwear.ts): hông/áo lót `12 → 16`, ống quần lót `10 → 14`.
  - [hair.ts](../../../web/src/models/characters/hair.ts): vòm tóc `14 → 20`, tóc sau/bob/waves `12 → 16`, chun tóc `8/10 → 12/14`.
  - [tops.ts](../../../web/src/models/characters/wardrobe/tops.ts), [bottoms.ts](../../../web/src/models/characters/wardrobe/bottoms.ts), [footwear.ts](../../../web/src/models/characters/wardrobe/footwear.ts), [hats.ts](../../../web/src/models/characters/wardrobe/hats.ts), [accessories.ts](../../../web/src/models/characters/wardrobe/accessories.ts): đồng bộ số cạnh với thân/tay/chân (`12 → 16`, `10/9 → 14`, mũ `14–18 → 20–24`, la bàn `10 → 16`).
- **Tài liệu**: Cập nhật 1 câu mô tả cơ chế dựng khối mượt tại [docs/avatars.md](../../avatars.md).

## 3. Quyết định & Ràng buộc mới
- Giữ `MeshLambertMaterial` (`flatShading: false`) thay vì `MeshStandardMaterial` để màu da/quần áo hòa ánh nắng ấm cùng bè/công trình và không bị bóng nhựa hay tốn shader trên mobile.
- Smooth normals chạy riêng trong phạm vi từng khối `add()` để không trộn pháp tuyến qua đường tiếp giáp giữa mắt–đầu, cổ áo–cổ, dây đai–quần.
- Đồng bộ số cạnh giữa lớp da và lớp áo/quần (`16` thân, `14` tay/chân) để giữ nguyên khe ôm vai `shoulderCap` và tỷ lệ `dressed / shoulder` trong `tests/avatars.ts`.

## 4. Kiểm thử & Xác minh
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, `12/12` JS tests, `16/16` Rust tests, `cargo clippy --all-targets --locked -- -D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: **PASS**.
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/avatars.py` (+ kiểm tra ảnh render `lineup.webp`, `wardrobe.webp`, `builds-dressed.webp` rồi dọn thư mục tạm `assets/characters/`): **PASS** (`91276 triangles` cho 12 nhân vật lineup; toàn bộ trọng số, khớp vai, bám sàn và vòng GLB đạt).
- `npm run build` & `tests/smoke.py`: **PASS** cả 3 khung hình (`1440×900`: 49 calls / 157.205 tris; `390×844`: 47 calls / 154.981 tris; `844×390`: 49 calls / 157.205 tris).
- `npm run deploy`: **PASS** — backup `/var/backups/vuswaterworld-dev/20261225-203345-163914.sqlite`, kiểm 24 save, release `/opt/vuswaterworld-dev/releases/20261225-203345`.

## 5. Còn dở & Bước tiếp theo
- Đang chờ chủ dự án xem trực tiếp trên DEV và phản hồi (tinh chỉnh thêm nếu cần hoặc commit/push lên `origin/dev`).
