# Trạng thái hiện tại — Thế giới nước vô tận của Vũ

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-28 20:20 (+07)
- **Trạng thái công việc**: `done` · Phiên 133 bỏ xuồng cứu sinh khỏi cơ chế người trôi dạt (chỉ giữ Đảo nổi nhỏ và Mảnh bè trôi) và nâng cấp cả hai model đạt chuẩn phiên 71 (hai lớp nổi/chìm có khúc xạ) và phiên 114 (atlas `timber.ts`) trên DEV.
- **Nhánh & Commit**: `dev` · tính năng + Info DEV `bd3636b` và commit bàn giao. Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261228-201941` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-28-133-castaway-craft-upgrade.md](sessions/2026-12-28-133-castaway-craft-upgrade.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + PostgreSQL 16); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* cho bè/công trình/nhân vật và chuẩn *Stylized Semi-Realistic* phiên 71 cho bản đồ/môi trường (áp dụng cho cả Đảo nổi nhỏ). Bè, kho, kệ, lều đôi, 6 trạm và Mảnh bè trôi dùng chung atlas procedural `1024×1024` (`construction/timber.ts`); 21 vật tư và 4 kiện kín dùng chung `props/salvage/material.ts`; HUD vẽ trong **cùng canvas Three.js** theo nét Hải đồ (icon SVG + chân dung procedural đồng bộ 3D, font **Baloo 2 Variable** ≤ `800` + **Signika Variable** ≤ `700`).
- **[Chuẩn mỹ thuật bản đồ](../../AGENTS.md#quy-tắc-bắt-buộc-về-mỹ-thuật-bản-đồ-và-môi-trường)** · Mọi cảnh bản đồ giữ tối thiểu mức bán hiện thực của phiên 71. Xem [ảnh cận](../sea-detail.jpg) và [Rừng Chìm bên phải](../forest-detail.jpg) trước khi làm.

## 2. Hiện đã có gì (v0.1.0 + các tính năng đã kiểm chứng trên DEV)
- **[Gặp & chiêu mộ người trôi dạt (Gacha)](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/cuu-ho-gacha) (phiên 132–133)** · Luồng `castaway` độc lập 12 ô vật tư, 2 cụm 3D đồng bộ chuẩn đồ họa hiện tại: **Đảo nổi nhỏ** (`kind = 1`, `Surface` + `coastMaterials(4/1)` hai lớp nổi/chìm khúc xạ thềm cát-đá và rễ đước chuẩn phiên 71) và **Mảnh bè trôi** (`kind = 0`, atlas `timber.ts` chuẩn phiên 114 gồm ván tàu, phao 18 cạnh đầu gỗ xẻ, dây gai 3 tao, vải buồm khâu mí và hòm đai sắt). Người trôi dạt vẫy tay theo đúng diện mạo, quay hạng `C/B/A/S` phía máy chủ kèm bảo hiểm chuỗi, tên Latin đa văn hóa, thưởng XP (`+0%..+60%`), 9 đặc điểm thật, trần `24` dân, JSON 12 tương thích ngược 1–11 (tự đổi `kind = 2` cũ sang `0`), bắt buộc đủ sức chứa Lều đôi (`can_add_residents(1)`) để Thu nhận hoặc chọn Bỏ qua. Phân trang tại chỗ cho Thành viên, Người hướng dẫn, Công trường và Trạm sản xuất. Thử `python tests/smoke_local.py --castaway`.
- **[Lều đôi & Dân số trên HUD chính](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/quy-mo) (phiên 129–131)** · ID 11, `2×2`, 2 chỗ ngủ dùng chung, `4 ván + 2 dây + 2 vải buồm`, 24 công, hồi mệt +10%, hai cửa đối diện, xoay 90°. Thanh tổng quát trên cùng của HUD luôn hiện `Dân số / sức chứa` (`3/4`, chạm mở `Thành viên`). Thử `python tests/smoke_local.py --housing`.
- **[Nhân vật 3D (tay chân B, mặt A, đầu 0,70)](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/ban-tay-ban-chan) (phiên 121–128)** · Đầu 0,70, mặt bầu dục tối giản A, tay chân bo mềm B, khớp đầu y = 0,77, 2 base nam/nữ (`createAvatar()` chuẩn `1.0m`), hỗ trợ diện mạo procedural cho dân mới.
- **[Bè mở rộng trên DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/mo-rong-be) (phiên 119)** · 1.681 ô (biên ±40), kéo chuột phải/hai ngón dịch tâm, theo dõi người trên bè lớn. Thử `python tests/smoke_local.py --expansion`.
- **[Đồng bộ model bè, trạm, vật tư và kiện](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/dong-bo-do-hoa) (phiên 112–114)** · 6 trạm thiết bị, kệ kho, phao mạn 18 cạnh, 21 vật tư, 4 kiện kín, bóng tiếp xúc, quầng lửa đêm, bọt phao lưới và 15 icon HUD đồng bộ.
- **[Vật trôi & Lưới đón vật trôi](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/theo-dong) (phiên 93, 101–110)** · Dòng +X, 12 ô thu gom, báo trước `approaches`, lưới 4 cạnh (`10`, `2×1`) bắt tối đa 4 món rời/liên kết.
- **[Ô dự trữ, Cải tạo bè & Sản xuất](../gameplay.md#sửa-bè) (phiên 81–99)** · 4 nghề, 21 vật tư, 9 mẫu xây, 11 công thức (`1–99` món/lệnh), kệ kho (+25 lên 75 ô), ô dự trữ nước/khẩu phần, PostgreSQL schema 1, JSON 12.
- **[Info · Phát triển](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien)** · Bắt buộc kiểm tra Info trước khi làm và ghi kế hoạch/kết quả vào [plans.ts](../../web/review/development/plans.ts).
- **[Màn mở hải trình](../hud.md#màn-mở-hải-trình), [5 vùng biển](../seascapes.jpg) & [Đạo cụ theo hành động](../avatars.md#đạo-cụ-theo-hành-động) (phiên 47–85)** · 3 lớp SVG bình minh, phiên cookie 30 ngày, 5 vùng biển hai lớp phản chiếu/khúc xạ, vệt rẽ nước SDF, lưới mềm/búa tách theo hành động.
- **Để sau** · Nhà gỗ/giường tầng, Kho Cấp 2+, Bè Cấp 2→3+, hệ thuyền, vòng đời tuổi tác/sinh sản, cấp nhân vật riêng, phân điểm tự do, trang bị cầm tay.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- **Dữ liệu thử sau tính năng mới** · Tài khoản DEV #1 (revision `12023`, snapshot `before-craft-133`/`after-craft-133`) giữ nguyên tiến độ chủ game gồm 4 cư dân (`4/4` gồm Minh, An, Hải, Ha-rin), 2 lều đôi, 6 trạm, 2 lưới và đang có **Ngọc (Hạng S · Đảo nổi nhỏ chuẩn 71)** trôi ngoài mạn để xem trực tiếp model đảo mới.
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md).

## 4. Việc đang dở & Ràng buộc quan trọng
- **[Đề xuất 60 FPS](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/hieu-nang-60)** · Tạm gác theo yêu cầu chủ game; chờ thử thiết bị thật trước khi chốt.
- **Đang dở**: Chờ duyệt [hướng tách ván đóng đinh](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/sat) và [dự toán Vườn bè](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/go).
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'`; không kéo WebP HUD cũ vào `web/dist`; không commit `assets/characters/`; giữ nguyên 12 ô vật tư và không công khai trọng số quay hạng trên HUD; giữ đỉnh ván/dây `<= 0.0042`, `hull.ts` (`edge = 0` tại `±2.50`), `floatReach = 0.187`, `createAvatar()` chuẩn `1.0m`; mọi model vật tư giữ `maxR <= 0.45`, `<= 4800` đỉnh; mọi tần số shader `passage`/`waterPassage` giữ bội nguyên trên `256`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu hành trình ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & PostgreSQL → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
