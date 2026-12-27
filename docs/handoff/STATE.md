# Trạng thái hiện tại — Thế giới nước vô tận của Vũ

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-27 15:51 (+07)
- **Trạng thái công việc**: `done` · Phiên 93, lưới mạn trên DEV.
- **Nhánh & Commit**: `dev` · `9923c43` đã push. Phiên 93 chưa commit. Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261227-155040` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-27-93-scoop.md](sessions/2026-12-27-93-scoop.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + PostgreSQL 16); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* cho bè/kho/nhân vật và chuẩn *Stylized Semi-Realistic* phiên 71 cho bản đồ/môi trường. Bè và kho dùng vân gỗ procedural (`construction/timber.ts`), 21 vật tư dùng atlas procedural chung (`props/salvage/material.ts`, smooth-shaded, vệt ẩm mép nước), mặt nước bán hiện thực có sóng mũi & đuôi rẽ nước chữ V; HUD vẽ trong **cùng canvas Three.js** theo nét Hải đồ (gỗ mật ong, đồng, xanh biển đậm, giấy kem, mực `#3d271d`, 62 icon SVG, font **Baloo 2 Variable** ≤ `800` + **Signika Variable** ≤ `700`).
- **[Chuẩn mỹ thuật bản đồ](../../AGENTS.md#quy-tắc-bắt-buộc-về-mỹ-thuật-bản-đồ-và-môi-trường)** · Mọi cảnh bản đồ giữ tối thiểu mức bán hiện thực của phiên 71. Xem [ảnh cận](../sea-detail.jpg) và [Rừng Chìm bên phải](../forest-detail.jpg) trước khi làm.

## 2. Hiện đã có gì (v0.1.0 + thi công, Bè Cấp 1, Kho đồ Cấp 1, Nhân vật 3D, 21 vật tư và trạm sản xuất trên DEV)
- **[Lưới mạn](../scoop.png) (phiên 93)** · 21 vật tư, 8 mẫu xây và 11 công thức. ID 18–20 là mắt lưới, phao vướng và bó tre. Hòm ngư cụ (4) lấy hàng tại chỗ. Lưới (10) giữ 4 món nhẹ, NPC Thu gom dỡ 3 công/món, tối đa 3 món/chuyến. [Kết quả đo](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/hau-can) · Hai lưới giảm 21,8% thời gian bơi, giảm 6,3% hàng giao trong phép thử chỉ thu gom.
- **[Info · Phát triển](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien) (phiên 92)** · Bắt buộc kiểm tra Info trước khi phân tích/lên kế hoạch/làm việc. Ghi cả phân tích và kế hoạch vào [plans.ts](../../web/review/development/plans.ts), đồng bộ lộ trình, quy chuẩn, luật chơi và nhật ký cùng đợt. Xem [quy trình](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/tai-lieu/quy-trinh) và [AGENTS](../../AGENTS.md).
- **[Luật chơi DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#gameplay) (phiên 91)** · Cài đặt → Sổ tay sinh tồn. `web/review/handbook.ts` và `provisions.ts`, chạy `npm run build:review` tạo `rules.json` từ ví dụ Rust `handbook`. Cấu hình mặc định không chứa trọng số. Tính nhu cầu theo người và ngày, các tab thiết kế không tự áp vào game.
- **Sản xuất và thu gom (phiên 91)** · Giá câu sát mạn (7), Bếp kín (8), Bàn tháo dỡ (9). Thêm cá (15), ván chằng (16), bó cành (17). Khẩu phần giữ ID 3. `parcels.rs` sinh bốn loại kiện, giữ số dư, chỉ lấy hàng trong. 8 ván, 3 dây, 1 can, 18 phần, 25 bình khi bắt đầu. 64 nhóm thử 30 ngày chỉ thu gom đều sống, trung bình còn 85 phần và 87 bình khi đo lại ở phiên 93. Chưa cân bằng dân số lớn.
- **[Vườn bè](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#nong-nghiep) (phiên 90)** · `web/review/farm.ts`, `farmArt.ts`, `farmBudget.ts`. 15 cây, 9 trạm, 6 kiện mới, nạp đất một lần, tính củi và gỗ theo số bồn, mưa và cấp nồi. Chỉ là đề xuất.
- **[Sổ tay DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/) (phiên 89)** · Cài đặt → Sổ tay sinh tồn. Đề xuất riêng trong `web/review/`, [nguồn và cân bằng](../design/so-tay.md). Chỉ lấy hàng từ kiện tại biển. Giữ phần dư khi đổi người. Danh mục dài hạn độc lập với luật đang chơi.
- DEV có 3 thành viên, bốn nghề thu gom, xây dựng, chế tác và bếp nước, tối đa 12 vật trôi, **Sàn bè** (`1×1`), **Kho đồ Cấp 1** (`2×2`), Bàn ghép tay, Nồi ngưng tụ, Bàn tháo dỡ và Lưới đón vật trôi (2×1), Giá câu, Bếp kín (1×1), 5 vùng biển, 1 công nghệ giải mã. PostgreSQL schema 1, JSON 10. `Game::upgrade()` tự bổ sung kho khởi đầu cho dữ liệu cũ (`Validated 27 saves (dev)`).
- **[Lọc Xây dựng](../build-filters.png) (phiên 88)** · `game/buildCatalog.ts` nhóm 0 và 4 vào Kết cấu, 5–10 vào Thiết bị. `ui/canvas/buildFilters.ts` giữ tab trên các trang, lọc cả công trường, Trang trí đang trống.
- **[Chế tác và ngưng tụ](../gameplay.md#tự-làm-nước-uống) (phiên 87)** · `simulation/src/production.rs`, `ui/canvas/production.ts`, `models/buildings/{crafting,still}.ts`. Mỗi trạm sản xuất 1 lệnh 1–99 món. Dùng ID 12–14 cho tấm, ống, bó, giữ 12 ô bảng trôi. Bàn ép 2 tấm, uốn 1, chẻ nhiên liệu. Nồi cạnh biển dùng 1 bó và 1–3 vỏ mỗi mẻ. [Ảnh HUD](../water-order.png).
- **[Ô đăng nhập](../login-code.png) (phiên 85)** · `ui/canvas/codeField.ts` vẽ mặt nạ hình thoi và con trỏ ngang theo ô nhập gốc. Không có nút sao chép, khung không đổi khi chạm.
- **[Tài khoản](../accounts.md) (phiên 84)** · PostgreSQL `vuswaterworld-dev`, Unix socket peer, JSONB 10, 27 tài khoản cũ đã đối chiếu. Chủ game cấp mã qua `npm run dev:account -- create`. Không ghi mã vào log. Phiên cookie 30 ngày. Mở lại trang → Vào game. CLI vật tư dùng số tài khoản. [Backup PostgreSQL](../../deploy/README.md#sao-lưu), không dùng bản SQLite cũ cho DEV. Production vẫn ở SQLite.
- **[Màn mở hải trình](../hud.md#màn-mở-hải-trình) (phiên 83)** · Ba lớp SVG tại `ui/assets/embark/`. Nạp trước đủ bốn tệp WOFF2, giữ font hệ thống hết phiên nếu lỗi hoặc quá 6,5 giây. Mở tương tác sau `world.firstFrame`.
- **Điều phối & sinh hoạt (phiên 81)** · [Luật DEV](../gameplay.md#điều-phối-và-dự-trữ). `policy.rs` giữ mức tự nhận từng nghề và 5 chế độ thu gom theo vật tư, tính cả mục tiêu lẫn hàng đang về. `wellbeing.rs` xử lý ca, ngủ, hồi sức, nhiễm lạnh theo mưa và thương tích. `orderWindow.ts` mở từ Kỹ năng/Sinh hoạt hoặc Kho đồ. Khi đọc dữ liệu cũ, ưu tiên Cao cho nghề chính, Vừa cho nghề khác. Mặc định tự động gom.
- **[Bè trôi và rẽ nước](../assets.md#chuyển-động-của-bè) (phiên 77–78)** · `scene/voyage.ts` cho cảnh trôi +X 0,39 ô/bước, dòng mặt 90% cộng gió, dự đoán tối đa 1,5 bước. Sóng 3D, đáy biển, đàn cá và rong đồng bộ chuyến đi. `terrain/ocean/wake.ts` tạo vệt sau bè theo SDF khi đổi sàn. `foam.glsl` nhấn đầu đón nước −X, `detail.ts` thêm bọt qua mạn. Giữ giới hạn sàn và hành lang vớt.
- **[12 model vật tư mới](../materials.png) (phiên 76, `810911b`)** · `props/salvage/material.ts` sinh 1 atlas procedural `512×512` dùng chung 1 `MeshLambertMaterial` (`flatShading: false`), `shapes.ts` dựng lưới indexed bo mượt + AO + vệt ẩm đáy nước (`488`–`1.460` tris/món, `maxR <= 0.419`), khớp 12 icon HUD `salvage-*`.
- **Vật trôi & vật tư sau lũ (phiên 64–65, 79)** · Tốc độ +X 30–34 cm/bước, mất sau khi vượt mép sau sàn 1,5 ô. Đồ lỡ nhường chỗ sau 6 bước, đồ vớt sau 48 bước. ID mới xuất hiện phía trước. NPC đón theo vận tốc và giữ đồ đã vớt khi mất mục tiêu. 16 loại trôi, 4 loại kiện, 1 bình rỗng sau uống. `salvage.rs` giữ khoảng cách tâm 110 cm, `scene/drift.ts` tách sau sóng, giữ bán kính model ≤0,45 ô. Sàn 4 ván + 1 dây, kho 10 ván + 4 dây, giải mã 2 ván + 1 can + 3 hộp.
- **[Vùng biển DEV](../seascapes.jpg) (phiên 62–63, 70–71)** · `voyage.rs` 2–5 ngày game (960–2400 bước), cảnh hai lớp phản chiếu/khúc xạ chừa luồng vớt. Phím M → Vùng biển → ô vật liệu → chi tiết.
- **[Đạo cụ theo hành động](../avatars.md#đạo-cụ-theo-hành-động) & Thu gom (phiên 57–60)** · `animation/actions.ts` điều khiển từng tay, `setHandEquipment` cho trang bị tương lai, `gatheringNet.ts` chỉ hiện lưới khi xuống nước vớt đồ, `hammering.ts` chỉ hiện búa ở nhịp gõ khi thi công. Tối đa 3 món/chuyến.
- **[Kho gọn & hệ ô chứa](../raft-timber.jpg) (phiên 55–56, 67–68, 73–74)** · Khởi đầu với 1 Kho đồ Cấp 1 (`id = 4`, `2×2` tại `(-1, -1)`), mái ván hai hàng chồng mí chằng dây đôi, 8 mốc lắp, `50 ô/kho`, `99/ô` (cá 10, ván chằng, phao vướng và bó tre 5, bó cành và mắt lưới 20) tự tràn sang ô trống, bảng Kho lưới 5×5 phân trang. `depotHalf` chừa lối đi mép 0,38 ô theo X và 0,45 ô theo Z.
- **[Quy chuẩn HUD](../hud.md) & HUD DEV tối giản (phiên 47–56)** · Chọn bằng hình → chi tiết → ra lệnh. Màn hình chính chỉ giữ đồng hồ + tốc độ, thanh 5 tài nguyên, Cài đặt, la bàn và 5 biểu tượng đáy (`B/I/T/R/M`). Chạm NPC → `ⓘ` hoặc **Thành viên** mở khung RPG 3D (5 ô trang bị khóa, 4 tab).
- **Tỷ lệ ô bè & Bè Cấp 1 (phiên 73–74)** · Lưới `1 ô = 1.0`, `entityScale = 0.7`, `driftScale = 0.8`. Bè dùng atlas `construction/timber.ts`, 3 lượt vẽ sàn (`4` ván so le vàng mật ong, `8` cụm dây kem `y <= 0.0038`, phao gỗ liền thân & dây neo dưới `y = 0`).
- **[Nhân vật DEV](../avatars.md)** · `createAvatar()` chuẩn `1.0m`: 2 base nam/nữ, 55 xương, 14 điểm gắn, 22 món trang phục, 3 clip `Idle`/`Walk`/`Build` + `swim.ts`. Bản xuất nằm ngoài Git (`assets/characters/`).
- **Để sau** · Nâng cấp Kho Cấp 2+, dân mới, hạng/LV/phân điểm, chế/sửa đồ gắn công trình mới, Bè Cấp 2→3+, vòng đời tuổi tác & gacha RPG.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở. Đề xuất đo thời gian vận hành trạm khi dùng lưới trước khi cân lại nguồn ăn uống. Tời, máy và bảo trì chưa duyệt.
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'` (`r < 80`); không kéo WebP HUD cũ vào `web/dist`; không commit `assets/characters/`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps`, `raft/lashings` dưới `y = 0`; giữ `hull.ts` (`edge = 0` tại `±2.50`), `floatReach = 0.187`, `createAvatar()` chuẩn `1.0m`; mọi model vật tư giữ `maxR <= 0.45`, `min.y < 0`, `max.y > 0.04`, 1 `T.Mesh` & 1 `material` chung; mọi tần số shader dùng `passage`/`waterPassage` giữ bội nguyên trên chu kỳ `256`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu hành trình ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & PostgreSQL → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
