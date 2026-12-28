# Trạng thái hiện tại — Thế giới nước vô tận của Vũ

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-28 14:37 (+07)
- **Trạng thái công việc**: `done` · Phiên 131 đã đồng bộ model Lều đôi với bộ chất liệu phiên 114 và đưa chỉ số Dân số (`3/4`) lên thẳng thanh tổng quát trên cùng của HUD chính trên DEV.
- **Nhánh & Commit**: `dev` · game và Info DEV `ae28280` và commit bàn giao. Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261228-143512` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-28-131-tent-hud-population.md](sessions/2026-12-28-131-tent-hud-population.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + PostgreSQL 16); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* cho bè/công trình/nhân vật và chuẩn *Stylized Semi-Realistic* phiên 71 cho bản đồ/môi trường. Bè, kho, kệ, lều đôi và 6 trạm dùng chung atlas procedural `1024×1024` (`construction/timber.ts`: gỗ tàu bạc nắng, dây gai 3 tao, đầu gỗ, nhôm xước, sắt rèn, vỏ tre, gỗ dầm nước, dây lưới, vải buồm dệt khâu mí) với pháp tuyến mượt chọn lọc (`render/geometry.ts`); 21 vật tư và 4 kiện kín dùng chung `props/salvage/material.ts`; HUD vẽ trong **cùng canvas Three.js** theo nét Hải đồ (63 icon SVG, font **Baloo 2 Variable** ≤ `800` + **Signika Variable** ≤ `700`).
- **[Chuẩn mỹ thuật bản đồ](../../AGENTS.md#quy-tắc-bắt-buộc-về-mỹ-thuật-bản-đồ-và-môi-trường)** · Mọi cảnh bản đồ giữ tối thiểu mức bán hiện thực của phiên 71. Xem [ảnh cận](../sea-detail.jpg) và [Rừng Chìm bên phải](../forest-detail.jpg) trước khi làm.

## 2. Hiện đã có gì (v0.1.0 + thi công, Bè Cấp 1, Kho đồ Cấp 1, Lều đôi, Nhân vật 3D, 21 vật tư và trạm sản xuất trên DEV)
- **[Lều đôi & Dân số trên HUD chính](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/quy-mo) (phiên 129–131)** · ID 11, `2×2`, 2 chỗ ngủ dùng chung, `4 ván + 2 dây + 2 vải buồm`, 24 công, hồi mệt +10%, hai cửa đối diện, xoay 90°. Model 3D 9 mốc lắp ráp dùng vải buồm dệt bốn khổ khâu dọc, sạp ván tàu, đà gỗ dầm nước, khung chữ A chằng dây gai 3 tao và bản vẽ `tentPlan.ts`. Thanh tổng quát trên cùng của HUD chính luôn hiện `Dân số / sức chứa` (`3/0`, `3/4`, chạm mở `Thành viên`), còn cửa sổ lều chỉ hiện người đang ngủ bên trong. Thử `python tests/smoke_local.py --housing`.
- **[Tay chân B và đầu](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/ban-tay-ban-chan) (phiên 126–128)** · Đầu 0,70, giữ mặt A. Tay chân liền khối, tiếp giáp cổ tay và mắt cá mềm. Giữ khớp cầm và chuyển trọng số từ mũi về gót rồi lên cẳng chân.
- **[Mặt 3D A](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/net-mat) (phiên 123)** · Mắt bầu dục nhỏ, mày mảnh, nét miệng gọn, không đắp khối mũi và má. Râu Hải ôm hàm không ria. Ảnh 12 biến thể trong Info. Giữ nguyên chân dung SVG.
- **[Tỷ lệ nhân vật](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/ti-le-nhan-vat) (phiên 121)** · So ảnh trước và sau chính diện, góc nghiêng và trên bè. Khớp đầu y = 0,77. Mở chân 0,035 mỗi bên khi đứng. Giữ bước đi và trang phục.
- **[Bè mở rộng trên DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/mo-rong-be) (phiên 119)** · 1.681 ô gồm 25 ô lõi và sàn đặt xây, biên ±40. Giữ JSON 11 và mã `haul` cũ. Kéo chuột phải, Shift + kéo hoặc hai ngón, chọn người trên bè lớn để theo dõi. Thử `python tests/smoke_local.py --expansion` với PostgreSQL tạm.
- **[Nâng cấp đồng bộ model bè, trạm, vật tư và kiện](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/dong-bo-do-hoa) (phiên 113–114)** · Dựng lại 6 trạm thiết bị, kệ kho, phao mạn 18 cạnh, búa/cọc thi công, nhóm vật tư 12–20 và 4 dáng kiện kín; thêm bóng tiếp xúc định hướng dưới trạm, quầng lửa đêm dưới bếp/nồi đang đốt, bọt phao lưới và 15 icon/minh họa HUD đồng bộ. Bè 37 ô bật HUD ở `1280×800` đạt `5,07 ms` trên Intel UHD (`54` lượt vẽ trong Rừng Chìm).
- **[Ảnh trước và sau hiệu chỉnh](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/chat-lieu-be) (phiên 112)** · Mép ẩm theo mặt nạ ô trong `raft/weathering.ts`, mái lệch mối, tỷ lệ đầu 0,875, bóng kho, bọt theo hai trục vật trôi.
- **[Vật trôi & Bè vượt qua vật tư](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/theo-dong) (phiên 109–110)** · Dòng +X, gió ngang, trượt theo cột sàn, ra sau đuôi. `drift.ts` nối mượt qua phản hồi trễ; `approaches` khóa theo ID, báo trước 224 bước, tối đa 12 vị trí nhận lệnh.
- **[Lưới chạm nước](../scoop.png) (phiên 93, 101–103)** · Lưới mạn (`10`, `2×1`) tự quay theo 4 cạnh bè, hai phao theo sóng, mép ngoài 2 ô (`HALF_SPAN = 92`, `OUTER = 200`), giữ vùng nước 2×2, bắt tối đa 4 món rời/liên kết. Hai lưới đối diện giảm 22,7% thời gian bơi.
- **[Dán mã & Bè phát triển thử DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/thu-be) (phiên 98–99)** · Dán mã thay nội dung cũ; bản lưu thử định dạng 11 trên DEV với [mã thử riêng](../accounts.md#mã-thử-rút-gọn-trên-dev). Không tự đặt lại dữ liệu.
- **[Ô dự trữ & Cải tạo bè](../gameplay.md#sửa-bè) (phiên 96–97)** · Kho giữ chỗ cho chồng đầu của nước và khẩu phần (ưu tiên nước). Xây dựng → Sửa bè cho xoay 5/6/9/11, chuyển trạm, tháo thu hồi và lắp kệ kho (+25 ô lên 75 ô). JSON 11 giữ nguyên.
- **[Đo mở bè & vận hành trạm](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/van-hanh) (phiên 94–95)** · `opening.rs` (384 lượt) và `mixed_supply.rs` (576 lượt) kèm biểu đồ trong `web/review/development/{opening,mixed}.ts`.
- **[Info · Phát triển](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien) (phiên 89–92)** · Bắt buộc kiểm tra Info trước khi phân tích/làm việc và ghi kế hoạch/kết quả vào [plans.ts](../../web/review/development/plans.ts). `npm run build:review` xuất `rules.json` từ Rust `handbook`. Vườn bè (`#nong-nghiep`) chỉ là đề xuất.
- **Sản xuất, lọc Xây dựng & điều phối (phiên 81, 87–88, 91)** · 3 thành viên, 4 nghề, 21 vật tư, 4 loại kiện kín (`parcels.rs`, chỉ lấy hàng tại biển), 9 mẫu xây (Kết cấu `0, 4, 11`; Thiết bị `5–10`) và 11 công thức (`1–99` món/lệnh). PostgreSQL schema 1 (`vuswaterworld-dev`), JSON 11.
- **[Màn mở hải trình](../hud.md#màn-mở-hải-trình) & [Ô đăng nhập](../login-code.png) (phiên 83–85)** · Ba lớp SVG `ui/assets/embark/`, nạp đủ 4 WOFF2 trước khi mở tương tác; mặt nạ hình thoi, phiên cookie 30 ngày.
- **[Bè trôi, rẽ nước & 5 vùng biển](../seascapes.jpg) (phiên 62–78)** · `voyage.ts` trôi +X `0,39` ô/bước, `wake.ts` tạo vệt chữ V theo SDF sàn, 5 vùng biển (`2–5` ngày game/vùng) hai lớp phản chiếu/khúc xạ chừa hành lang vớt.
- **[Đạo cụ theo hành động](../avatars.md#đạo-cụ-theo-hành-động) & [Nhân vật DEV](../avatars.md) (phiên 57–60)** · `createAvatar()` chuẩn `1.0m` (2 base nam/nữ, 55 xương, 14 điểm gắn, 22 trang phục, `Idle`/`Walk`/`Build` + `swim.ts`), lưới mềm chỉ hiện dưới nước khi vớt, búa chỉ hiện ở nhịp gõ.
- **[Kho gọn](../raft-timber.jpg) & [HUD DEV tối giản](../hud.md) (phiên 47–56, 67–74)** · Lưới `1 ô = 1.0`, `entityScale = 0.7`, `driftScale = 0.8`. Kho Cấp 1 (`2×2`, 8 mốc lắp, `50` ô, `depotHalf` chừa lối đi `0,38 × 0,45` ô). Chọn bằng hình → chi tiết → ra lệnh; chạm NPC → `ⓘ` mở khung RPG 3D.
- **Để sau** · Nâng cấp Kho Cấp 2+, dân mới, hạng/LV/phân điểm, trang bị cầm tay, Bè Cấp 2→3+, vòng đời tuổi tác & gacha RPG.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- **Dữ liệu thử sau tính năng mới** · Theo yêu cầu chủ game, snapshot rồi dùng [CLI DEV](../dev-admin.md) trên tài khoản thử #1 và giữ lại trạng thái cao nhất dùng được chức năng mới. Tài khoản #1 hiện có 2 lều đôi, 4 chỗ, 3 người (`3/4`), đủ 6 trạm và 2 lưới. Không tự khôi phục đè tiến độ tiếp theo.
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **[Đề xuất 60 FPS](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/hieu-nang-60)** · Tạm gác theo yêu cầu chủ game. Mới đo cục bộ. Thử vẽ mặt nước sau bè giúp đạt 60 FPS ở góc chơi 41×41. Bè nhỏ và toàn cảnh cần tối ưu chi phí điểm ảnh. Giữ nét HUD và thử thiết bị thật trước khi chốt.
- **Tiếp theo** · Đo trên điện thoại thật với nhiều trạm và cư dân trước khi tăng ngân sách. Gác thử 3×3, cầu thang, tải trọng và nhà ở tầng trên thuộc nhánh thiết kế sau. Chưa có tầng trên trong dữ liệu chơi.
- **Để sau** · Nhà gỗ, giường tầng, tuổi, cứu hộ và sinh sản chưa triển khai. Đã chốt phải đủ sức chứa cho số dân sau khi tăng, không phụ thuộc số người đang ngủ.
- **Đang dở**: Chờ duyệt [hướng tách ván đóng đinh](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/sat) và [dự toán Vườn bè](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/go).
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'` (`r < 80`); không kéo WebP HUD cũ vào `web/dist`; không commit `assets/characters/`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps`, `raft/lashings` dưới `y = 0`; giữ `hull.ts` (`edge = 0` tại `±2.50`), `floatReach = 0.187`, `createAvatar()` chuẩn `1.0m`; mọi model vật tư giữ `maxR <= 0.45`, `min.y < 0`, `max.y > 0.04`, `<= 4800` đỉnh, 1 `T.Mesh` & 1 `material` chung; mọi tần số shader dùng `passage`/`waterPassage` giữ bội nguyên trên chu kỳ `256`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu hành trình ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & PostgreSQL → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
