# Phiên 2026-12-26-76 · Nâng cấp 12 model vật tư theo chuẩn bản đồ và bè kho

- **Trạng thái**: `done`
- **Mốc Git**: `278784f` → commit trên `dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-231719`

## 1. Mục tiêu
- Nâng cấp toàn bộ 12 model vật tư trôi (`plank`, `cord`, `can`, `ration`, `canteen`, `recorder`, `bamboo`, `empty`, `foam`, `kelp`, `sailcloth`, `pumice`) từ các khối đa giác phẳng, góc cạnh sang bề mặt cong mềm, có chiều sâu vật liệu và dấu vết ngập nước đồng bộ với chuẩn bản đồ bán hiện thực (phiên 71) và chất gỗ có vân của bè/kho cấp 1 (phiên 73–74).
- Giữ nhận diện tức thì khớp 12 icon HUD `salvage-*` ở các mức zoom gần/mặc định/xa trên PC & mobile, cả ngày/đêm/mưa và 5 vùng biển, không phát sinh thêm draw call hay phá vỡ ràng buộc khoảng cách/bóng/lưới vớt.

## 2. Đã thực hiện
- **Atlas vật liệu chung & bộ dựng bề mặt mịn**:
  - Tạo [web/src/models/props/salvage/material.ts](../../../web/src/models/props/salvage/material.ts): sinh 1 atlas procedural `512×512` (10 ô tuyến tính nhân màu đỉnh: thớ gỗ tàu, dây bện, nhôm xước rỉ, giấy bạc nhăn, nhựa/xốp mờ bám muối, vân thực vật/tre, vải buồm dệt, đá bọt xốp, mặt cắt vòng gỗ và góc trắng trung tính) gắn trên 1 `MeshLambertMaterial` dùng chung (`flatShading: false`, `vertexColors: true`, `side: DoubleSide`).
  - Viết lại [web/src/models/props/salvage/shapes.ts](../../../web/src/models/props/salvage/shapes.ts) (`SalvageMesh`): hình học có chỉ mục (`indexed`), hỗ trợ `roundedBox` hàn đỉnh cục bộ từng vỏ để bo mượt và giảm ~6× số đỉnh, `tube` (Frenet), `latheZ`, `ellipsoid`, `shade()` (AO tiếp xúc) và `waterline()` (làm sẫm phần ngập nước).
  - Cập nhật [web/src/models/props/drift.ts](../../../web/src/models/props/drift.ts) sang `SalvageMesh`, giữ `driftScale = 0.8`, 1 `T.Mesh` lưu cache dùng chung giữa mặt biển và lưới vớt.
- **Nâng cấp toàn bộ 12 model vật tư** (`488`–`1.460` tam giác/món, tổng `10.375` tam giác cho cả 12 món, mọi `maxR <= 0.419 <= 0.45`):
  - `plank.ts` (`488` tris): ván gỗ vàng mật ong có vân, mặt cắt vòng gỗ, mắt/vết nứt, hai dải sơn xanh ngọc bong tróc và bu-lông sắt gỉ.
  - `cord.ts` (`1.460` tris): 3 vòng dây gai bện chồng tự nhiên, 2 đai vải viền xanh ngọc và đầu dây quấn tối.
  - `can.ts` (`930` tris): can nhôm bo cạnh, đường hàn gờ, gân X dập nổi, mảng gỉ góc, tay xách ống cong và nắp vòi gỉ đồng.
  - `ration.ts` (`732` tris): túi giấy bạc phồng mềm hai đầu ép răng cưa, đai giấy sáp kem và 3 miếng lương khô vát cạnh.
  - `canteen.ts` (`1.101` / `1.032` tris): bình dã ngoại bo vai (xanh lam đậm + giọt nước nổi + nắp cam có khía + dây gai cho bình đầy; xám lục mờ + nắp tối + vạch rỗng cho bình rỗng).
  - `recorder.ts` (`1.092` tris): vỏ hợp kim cam cứu hộ, nẹp cao su đen, sọc phản quang kem, ô kính lõm lộ 2 cuộn băng từ và khóa vàng.
  - `bamboo.ts` (`780` tris): thân tre uốn nhẹ 4 đốt gờ kép, mặt cắt rỗng lõi và cành 3 lá tre uốn cong có gân.
  - `foam.ts` (`768` tris): phao ngư lôi bo tròn màu đỏ cam, sọc kem-hổ phách, đầu chụp cao su có lỗ và dây neo bện.
  - `kelp.ts` (`716` tris): gốc rong cong, 6 bẹ rong gập gân uốn lượn chuyển màu xanh đậm→ô-liu và 5 túi khí vàng hình lê.
  - `sailcloth.ts` (`776` tris): đoạn cán gỗ có vân, cuộn vải buồm dệt thắt nhẹ dưới hai dây buộc đen, sọc đỏ gạch và vạt vải rủ gợn sóng.
  - `pumice.ts` (`500` tris): dựng trên `IcosahedronGeometry(1, 4)` không cực nhọn (tránh nhăn đỉnh), tạo thùy đá tự nhiên và khắc 9 lỗ khí núi lửa lõm.
- **Kiểm thử, ảnh đối chiếu & tài liệu**:
  - Bổ sung kiểm tra `tests/models.py` xác nhận cả 12 vật tư dùng chung 1 `material` có `map`, `!flatShading`, chỉ mục đỉnh hợp lệ và `position/normal/color/uv` hữu hạn.
  - Xuất lại [docs/materials.png](../../materials.png) (lưới 4×3 có đủ 12 icon SVG HUD sắc nét + model 3D góc 3/4) và cập nhật [docs/assets.md](../../assets.md).

## 3. Quyết định & Ràng buộc mới
- Giữ 1 `CanvasTexture` `512×512` và 1 `MeshLambertMaterial` dùng chung cho toàn bộ 12 vật tư (không tăng draw call, không phát sinh yêu cầu mạng).
- Tối ưu lưới sau vòng dựng đầu (từ `22.999` → `10.375` tam giác cho cả 12 món, atlas từ `1024²` → `512²`) để giữ ổn định FPS trên GPU tích hợp và mobile đồng thời giữ nguyên độ mượt bề mặt.
- Đá bọt dùng icosahedron chia nhỏ (`detail=4`) thay cho lưới kinh-vĩ tuyến để không tạo nếp nhăn cực trên mặt đá.

## 4. Kiểm thử & Xác minh
- `npm run check`: đạt (`tsc`, `check-architecture`, `17/17` `tests/client.test.mjs`, `37/37` Rust + 1 ignored theo cấu hình, `clippy -D warnings`).
- `npm run build`: đạt (`web/dist` sạch, không có WebP HUD; cảnh báo chuẩn của Vite về chunk > 500 kB).
- `tests/avatars.py` (GPU Chrome): đạt (`87484 triangles`, pass poses/weights/outfits/GLB round-trips).
- `tests/models.py` (GPU Chrome): đạt (gồm kiểm tra mới cho 12 model vật tư có atlas chung, smooth shading, chỉ mục hợp lệ và `maxR <= 0.45`).
- `tests/smoke_local.py` (GPU Chrome `DISPLAY=:1 --enable-gpu --use-gl=angle --use-angle=gl`): đạt toàn bộ 7 cổng (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, 409/offline/WebGL recovery, boot retry).
- Đo hiệu năng GPU thực (`ANGLE Mesa Intel UHD Graphics CML GT2`, vùng 0, bản build release):
  - `1440×930`, DPR `1`: `32–33` draw calls, `135.897–139.377` tam giác, `49 FPS` (so với mốc phiên 73: `33` calls, `134.521` tris, `49–52 FPS` — tăng +0 draw call, ~1–3,6% tam giác).
  - `390×844`, DPR `2`: `33–35` draw calls, `142.089–145.569` tam giác, `54 FPS`.
- Đối chiếu trực quan: đã xem [docs/materials.png](../../materials.png) và ảnh trong game thật (Rạn Hồng ban ngày, Vườn Rong 03:00 mưa đêm, mobile `390×844`, ảnh thực 3 NPC + 12 vật tư).
- `git diff --check`: sạch. `npm run deploy`: sao lưu `/var/backups/vuswaterworld-dev/20261226-231719-470426.sqlite`, `Validated 27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-231719`, xác minh `local:200` và `public:200`. Chưa đo trên điện thoại thật.

## 5. Còn dở & Bước tiếp theo
- Đã chốt commit & push lên `origin/dev` (kèm cập nhật `CHANGELOG.md`). Chưa đo trên điện thoại thật. Bước tiếp theo: tinh chỉnh cảm giác bè rẽ nước trôi tiến tới (phiên 77).
