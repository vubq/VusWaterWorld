# Phiên 2026-12-26-77 · Đồng bộ chuyển động bè trôi, khóa đáy biển và rẽ nước bám hình SDF

- **Trạng thái**: `done`
- **Mốc Git**: `810911b` → chưa commit (gộp chốt ở phiên 80)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-235253`

## 1. Mục tiêu
- Chốt commit & push phiên 76 (12 model vật tư và atlas chất liệu chung) lên `origin/dev`.
- Khắc phục cảm giác "cây cối rừng chìm và đồ vật trôi ngang qua chiếc bè đứng yên" để người chơi nhìn rõ **chiếc bè đang rẽ nước trôi tiến tới** xuyên qua đáy biển và các vùng cảnh quan — đồng thời bám chính xác mọi hình dạng bè mở rộng (chữ thập, cầu tàu, góc lõm), không tạo bọt ảo ngoài mặt nước trống hay vệt trắng kiểu tàu cao tốc.

## 2. Đã thực hiện
- **Chốt mốc phiên 76**: cập nhật `CHANGELOG.md`, `STATE.md`, `INDEX.md`, commit & push `810911b` lên `origin/dev`.
- **Khóa thế giới đáy biển – rừng cây & đồng bộ tốc độ dòng chảy**:
  - [web/src/scene/voyage.ts](../../../web/src/scene/voyage.ts): hạ vận tốc trượt cảnh từ `0.46` xuống `driftRate = 0.24` ô/bước, bổ sung `waterPassage` (`0.82×` tốc độ hải trình + gợn gió nhẹ) và `headway` biến thiên mượt theo `0× / 1× / 2× / 3×`.
  - [web/src/terrain/ocean/waves.ts](../../../web/src/terrain/ocean/waves.ts), [surface.ts](../../../web/src/terrain/ocean/surface.ts) & [world.ts](../../../web/src/scene/world.ts): chạy `voyage.advance()` trước `sea.advance()`, cộng pha trượt `waterTravel` vào `wavePhases()` để sóng Gerstner 3D, độ nổi bè và đồ trôi ăn khớp cùng một dòng chảy.
  - [web/src/terrain/ocean/water.frag.glsl](../../../web/src/terrain/ocean/water.frag.glsl) & [optics.glsl](../../../web/src/terrain/ocean/optics.glsl): neo toàn bộ `swath`, `shelf`, `flow` và `lightRibbons` (caustics đáy biển) vào `worldP = p - vec2(passage, 0.0)` với các tần số bội nguyên trên chu kỳ `256` (không giật/vỡ mạch); bề mặt `swell`/`chop`/`fine`/`froth` trôi theo `waterP = p - vec2(waterPassage, 0.0)`.
- **Thủy động lực học bám hình thật bằng SDF `hull` (bỏ hẳn bounding box)**:
  - [web/src/terrain/ocean/foam.glsl](../../../web/src/terrain/ocean/foam.glsl): thêm `hullDist(q)` và `raftWake()` dùng trực tiếp texture khoảng cách có dấu `hull` — tính pháp tuyến mép gỗ thật (`bowFace`) để tạo bọt vỗ nhẹ ôm sát từng thanh gỗ đón nước (`-X`), và dò 4 điểm ngược dòng trên `hull` SDF để vẽ dải nước khuấy êm + vệt bọt mỏng **chỉ xuất hiện ngay sau các ô sàn thực sự** (cầu tàu hẹp 1 ô chỉ kéo vệt hẹp 1 ô; khe lõm và vùng nước trống hoàn toàn sạch, không bọt ảo).
  - [web/src/terrain/ocean/water.frag.glsl](../../../web/src/terrain/ocean/water.frag.glsl): giảm nhẹ gợn lăn tăn (`chopCalm`) và thêm ánh nước sục khí nhẹ phía sau thân bè (`raftHydro.z`) đúng chất bè gỗ nặng thay vì vệt trắng gắt như xuồng máy.
  - [web/src/terrain/ocean/trails.ts](../../../web/src/terrain/ocean/trails.ts): tính `bowFace` từng điểm viền `rim` trực tiếp từ gradient SDF `hull`, đẩy bọt lưu vết trôi xuôi `+X` nhẹ theo `headway`.
  - [web/src/scene/wildlife.ts](../../../web/src/scene/wildlife.ts): chuyển 3 đàn cá từ quay vòng quanh `(0, 0)` sang bơi tự nhiên theo hành lang thế giới (`passage + swimX * t`, mũi cá theo hướng vận tốc).
  - [web/src/models/props/seascape/material.ts](../../../web/src/models/props/seascape/material.ts): thêm độ nghiêng nhẹ xuôi dòng thế giới `+X` cho ngọn rong ở Vườn Rong (`HABITAT == 3`).
- **Kiểm thử**: bổ sung kiểm tra `wavePhases(..., travel)` trong [tests/client.test.mjs](../../../tests/client.test.mjs).

## 3. Quyết định & Ràng buộc mới
- **Cấm dùng bounding box cho sóng/bọt quanh bè**: người chơi có thể xây bè chữ thập, chữ L, cầu tàu hẹp; mọi hiệu ứng rẽ nước phải đọc trực tiếp từ texture SDF `hull` để không bao giờ vẽ bọt lơ lửng trên mặt nước trống.
- Giữ nguyên 100% luật mô phỏng, cân bằng và định dạng lưu ván Rust; giữ gốc tọa độ bè ở `(0, 0)`; mọi tần số shader dùng `passage`/`waterPassage` giữ bội nguyên trên chu kỳ `256`.

## 4. Kiểm thử & Xác minh
- `npm run check`: đạt (`tsc`, `check-architecture`, `17/17` `tests/client.test.mjs`, `37/37` Rust + 1 ignored, `clippy -D warnings`).
- `npm run build`: đạt (`web/dist` sạch, không có WebP HUD).
- `tests/avatars.py` & `tests/models.py` (GPU Chrome): đạt (`87484 triangles`, pass ranh giới vùng, tạm dừng, 12 vật tư, lối đi và thi công).
- `tests/smoke_local.py` (GPU Chrome `DISPLAY=:1 --enable-gpu --use-gl=angle --use-angle=gl`): đạt đủ 7 cổng (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, 409/offline/WebGL recovery, boot retry).
- Hiệu năng GPU thực (`ANGLE Mesa Intel UHD Graphics CML GT2`, bản build release sau tối ưu 4-tap SDF):
  - `1440×930`, DPR `1`: `33` draw calls, `139.377` tris, `41 FPS`.
  - `390×844`, DPR `2`: `33–34` draw calls, `142.089–145.569` tris, `47 FPS`.
- Đối chiếu ảnh: kiểm tra ảnh bè chữ thập mở rộng 2 cầu tàu trong Rừng Chìm trên mobile `390×844` và PC `1440×900` (tái dựng đúng bố cục ảnh điện thoại của chủ dự án) cùng bè vuông 5×5 trời mưa & nắng — xác nhận không còn bọt ảo ở khe trống, vệt nước khuấy bám sát đúng từng đoạn gỗ.
- `git diff --check`: sạch. `npm run deploy` DEV: sao lưu `/var/backups/vuswaterworld-dev/20261226-235253-458244.sqlite`, `Validated 27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-235253`, xác minh `local:200` và `public:200`. Chưa đo lại trên điện thoại thật sau bản sửa SDF.

## 5. Còn dở & Bước tiếp theo
- Đã tiếp nối tinh chỉnh tăng tốc độ/rẽ nước ở phiên 78, vật tư trôi qua mạn ở phiên 79 và gộp chốt Git ở phiên 80.
