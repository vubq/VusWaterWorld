# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-26 22:46 (+07)
- **Trạng thái công việc**: `done` · Đã chốt commit & push phiên 73–74 (vân gỗ bè, mái kho chồng mí và bảng màu mới) lên `origin/dev`.
- **Nhánh & Commit**: `dev` · đã push sau `3695fb4` (gồm phiên 73–75). Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261226-223938` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-26-75-raft-timber-git.md](sessions/2026-12-26-75-raft-timber-git.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* (bè và kho thử vân gỗ sinh bằng code trên nền vertex color, người dùng vertex color, môi trường dùng bề mặt cong và vật liệu theo vùng, màu nắng ấm, nhận diện rõ qua silhouette; bè/công trình giữ nét vát low-poly, nhân vật chuyển sáng mượt theo ngưỡng góc gãy) + mặt nước bán hiện thực; HUD vẽ trong **cùng canvas Three.js** theo chất **gỗ mật ong, đồng, xanh biển đậm, giấy kem và mực nâu `#3d271d`** (40 icon SVG tải sẵn, la bàn 32 vạch `compass.ts`, minh họa vùng `regionBanner.ts`, minh họa `floorPlan.ts` & `storagePlan.ts`), ưu tiên biểu tượng và số, chạm mở chi tiết lồng theo ngữ cảnh; cặp font **Baloo 2 Variable** (max `800`) + **Signika Variable** (max `700`).
- **[Chuẩn mỹ thuật bản đồ](../../AGENTS.md#quy-tắc-bắt-buộc-về-mỹ-thuật-bản-đồ-và-môi-trường)** · Mọi cảnh bản đồ giữ tối thiểu mức bán hiện thực của phiên 71. Xem [ảnh cận](../sea-detail.jpg) và [Rừng Chìm bên phải](../forest-detail.jpg) trước khi làm.

## 2. Hiện đã có gì (v0.1.0 + thi công, Bè Cấp 1, Kho đồ Cấp 1 hệ ô chứa, Nhân vật 3D & HUD Canvas tối giản trên DEV)
- DEV có 3 thành viên, hai nghề thu gom và xây dựng, 12 vật trôi, **Sàn bè** (`1×1`) và **Kho đồ Cấp 1** (`2×2`), 5 vùng biển, 1 công nghệ giải mã. SQLite schema 2, JSON 6. `Game::upgrade()` tự bổ sung kho khởi đầu cho ván cũ (`Validated 27 saves (dev)`).
- **Vật trôi DEV (phiên 65)** · `salvage.rs` giữ khoảng cách tâm 110 cm theo dòng, `scene/drift.ts` tách sau sóng, không nội suy qua ID mới. Giữ bán kính model ≤0,45 ô. Đã thử 4.800 bước Rust và 720 khung sóng lớn.
- **[Vật tư sau lũ](../materials.md) (phiên 64)** · 11 món trôi, 1 bình rỗng sau uống. `materials.ts`, `props/salvage/` và 12 SVG `salvage-*` dùng chung mã với CLI. `drift_tables` theo vùng, xáo mỗi 100 lần sinh, chờ 48 bước sau vớt. `drift_seed` riêng. Sàn 4 ván + 1 dây, giải mã 2 ván + 1 can + 3 hộp. Mọi đề xuất mới phải nêu công thức, nguồn và chuỗi chế tạo (AGENTS.md). Chưa có sản xuất.
- **[Vùng biển DEV](../seascapes.jpg) (phiên 62–63, 70–71)** · `simulation/src/voyage.rs` lưu thời gian ngẫu nhiên 2–5 ngày game (960–2400 bước), chọn đều vùng khác, có thể trở lại ngay. `scene/voyage.ts`, `models/props/seascape/` và shader nước chuyển vùng tại chỗ. [Cảnh hai lớp](../assets.md#cảnh-quan-vùng-biển) theo tọa độ thế giới, tái sử dụng cụm, phản chiếu, khúc xạ, chừa luồng vớt. [Bề mặt môi trường](../sea-detail.jpg) tại `seascape/surface.ts`, `material.ts`. Không số chặng, dự báo hay chọn đích. Phím M → Vùng biển → ô vật liệu → chi tiết. GET `drift_items` chỉ gửi ID, không tần suất. Giải mã tín hiệu hé lộ nguồn gốc mưa. Khi đọc JSON 4 giữ vùng và thời gian đã trôi.
- **[Đạo cụ theo hành động](../avatars.md#đạo-cụ-theo-hành-động) (phiên 60)** · `animation/actions.ts` điều khiển từng tay, `setHandEquipment` dành cho trang bị sau này. `deckWork.ts` và `cargo.ts` quản lý thao tác và vật tư, `hammering.ts` chỉ hiện búa ở nhịp gõ lúc đang thi công. Trang bị gameplay vẫn khóa.
- **Thu gom DEV (phiên 57–60, 64)** · `salvage.rs` dùng 12 vị trí, mỗi vật một đơn vị, 11 loại trôi, tối đa 3 món/chuyến, vơ được khi sát mạn hoặc bơi. `boarding.ts` giữ chân ngoài phao khi đổi độ cao, `animation/boarding.ts` điều khiển tay chống, `net.ts` điều khiển hai góc lưới, `gatheringNet.ts` chỉ dựng lưới khi xuống nước vớt đồ. `props/drift.ts` chọn model theo ID, dùng chung với đồ trong lưới. Vật hỗn hợp cũ trên biển giữ 1 đơn vị, kho và túi giữ số lượng theo ID.
- **[Kho gọn](../raft-timber.jpg) (phiên 67–68, 73)** · `storage.ts` giữ 8 phần lắp và 4 ô đặt, mái ván hai hàng chồng mí chằng dây đôi, không hình vẽ. `depotHalf` tại `models/raft/starter.ts` dùng chung cho vùng cản, cọc quây và vùng bấm. Dải đi mỗi bên 0,38 ô theo X và 0,45 ô theo Z. `scene/builder.ts` và `crewMotion.ts` cho NPC lách mép kể cả lên xuống bè. Chưa thêm lan can.
- **Kho đồ Cấp 1 hệ ô chứa & dọn đồ khởi đầu (phiên 55–56)** · Đã gỡ lều, luống rau, bếp lửa và thùng cũ khỏi bè `5×5`. Mọi ván mới khởi đầu với **1 Kho đồ Cấp 1** (`id = 4`, `4 ô bè 2×2` tại `(-1, -1)`, tâm `(-0.5, -0.5)`). Thêm Kho đồ vào **Xây dựng** (`10 ván tàu + 4 dây dù`, `40` công, `8` mốc lắp không đinh trong `storage.ts`, cọc/dây & vòng ngắm `2×2`). Mỗi kho cấp 1 mở **`50 ô` chứa** (`2 kho = 100 ô`), **mỗi ô tối đa `99`** đơn vị và tự tràn sang ô trống tiếp theo. Chạm Kho đồ trên bè mở bảng thông tin (`depot.ts`: giới thiệu, số ô đang dùng/tổng ô, **Mở kho** và **Nâng cấp** tạm khóa); bảng **Kho đồ** (`bag`) dùng lưới **5 cột × 5 hàng (`25 ô/trang`)** với phân trang `1/2`, `1/4`...
- **[Quy chuẩn HUD và thao tác](../hud.md)** · Đọc trước khi thiết kế UI. Dùng ô hình, thanh, ghim và thẻ chân dung. Chạm để xem chi tiết rồi ra lệnh. Khung NPC kiểu RPG. Tránh bảng và danh sách chữ, giữ đường quay lại từng lớp.
- **HUD DEV tối giản (phiên 47–56)** · Màn hình chính chỉ giữ: đồng hồ + tốc độ, thanh 5 tài nguyên, nút Cài đặt, la bàn đặt lại góc nhìn và thanh 5 biểu tượng không chữ dưới đáy (`B/I/T/R/M`, hiện gợi ý khi trỏ/giữ/Tab). Chạm NPC → `ⓘ` hoặc mở **Thành viên** để vào khung nhân vật 3D RPG (5 ô trang bị khóa, tab Chỉ số/Túi/Kỹ năng/Sinh hoạt). Esc lùi theo lớp; lật trang neo đáy ở màn dọc/thấp.
- **Kho, túi & thi công DEV (phiên 50–56)** · `crew.rs` tính 4 ô túi chung hàng và khẩu phần. `inventorySlots.ts` vẽ ô lõm chung cho kho, túi và vật trôi; `itemWindow.ts` hiển thị `Trong ô n / 99` + tổng kho nếu trải nhiều ô. `buildPlan.ts` + `detailWindow.ts` xem mẫu trước khi **Đặt xây**; `workCard.ts` quản lý công trường, ưu tiên, dừng, hủy.
- **Tỷ lệ ô bè & Bè Cấp 1 DEV** · Giữ lưới vật lý/sóng `1 ô = 1.0`, scale thực thể `entityScale = 0.7` (`driftScale = 0.8`, zoom tối đa `2.35`), mọi công trình căn đúng `footprintCenter`, dẫn đường tránh vật cản 2 lớp (kể cả khối `2×2`). Bè Cấp 1 dùng atlas trong `construction/timber.ts` và 3 lượt vẽ sàn (`4` ván so le, `8` cụm dây gai `y <= 0.0038`, phao liền thân & dây neo dưới `y = 0`).
- **[Nhân vật DEV](../avatars.md)** · Dựng bằng Three.js (`createAvatar()` chuẩn `1.0m`, `survivor()` nhân `entityScale`): 2 base nam/nữ, 55 xương, 14 điểm gắn, 22 món trang phục, 2 bộ khởi đầu, lưới chỉ trong hoạt ảnh vớt dưới nước; 3 clip `Idle`, `Walk`, `Build` + dáng bơi `swim.ts`. Bản xuất tham khảo nằm ngoài Git (`.gitignore` `assets/characters/`).
- **Thiết kế & Để sau** · Sinh tồn thời gian thực không màn/lượt ([phạm vi](../roadmap.md#các-mốc-đề-xuất)). Để sau: nâng cấp Kho Cấp 2+, dân mới, hạng/LV/phân điểm, chế/sửa đồ gắn công trình mới, Bè Cấp 2→3+, vòng đời tuổi tác & gacha RPG.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở. Bản DEV (`/opt/vuswaterworld-dev/releases/20261226-223938`) đã chốt trên `origin/dev`. Chưa đo trên điện thoại thật.
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'` (`r < 80`); không kéo WebP HUD cũ vào `web/dist`; không commit `assets/characters/`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps`, `raft/lashings` dưới `y = 0`; giữ `hull.ts` (`edge = 0` tại `±2.50`), `floatReach = 0.187`, và `createAvatar()` chuẩn `1.0m`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & SQLite → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
