# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-26 12:06 (+07)
- **Trạng thái công việc**: `done` · Đã chốt, commit và push mở rộng tỷ lệ ô bè (`entityScale = 0.7`, diện tích ô `~2×`), căn giữa vật thể/công trình đúng tâm cụm ô (`1×1`, `2×1`, `2×2`...) và dẫn đường tránh vật cản 2 lớp (Rust + Client) lên `origin/dev`; đã triển khai DEV.
- **Nhánh & Commit**: `dev` (đồng bộ `origin/dev`, ngay sau `6aa8aab`). Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261226-114605` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-26-41-larger-tile-scale-and-obstacle-routing.md](sessions/2026-12-26-41-larger-tile-scale-and-obstacle-routing.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* (thuần vertex color, màu nắng ấm, nhận diện rõ qua silhouette; bè/công trình giữ nét vát low-poly, nhân vật chuyển sáng mượt theo ngưỡng góc gãy) + mặt nước bán hiện thực; HUD vẽ trong **cùng canvas Three.js** theo chất **gỗ mật ong, đồng, xanh biển đậm, giấy kem và mực nâu `#3d271d`** (23 icon SVG tải sẵn, la bàn 32 vạch `compass.ts`, hải đồ minh họa `chart.svg`), ưu tiên lưới icon + 1 khung mô tả chi tiết đáy bảng; cặp font **Baloo 2 Variable** (max `800`) + **Signika Variable** (max `700`).

## 2. Hiện đã có gì (v0.1.0 + thi công, Bè Cấp 1, Nhân vật 3D, HUD Canvas & Tỷ lệ ô bè rộng trên DEV)
- Vòng lặp sinh tồn đầy đủ: 3 thành viên (Minh, An, Hải), 5 việc, 5 cấp nghề; vớt 12 vị trí vật trôi; mở rộng bè trong lưới 11×11 với 4 công trình; 3 công nghệ; 3 vùng biển; 4 manh mối Nhật ký; 9 hiệu ứng âm thanh; lưu SQLite chống ghi đè `revision` (Schema 2, JSON 2).
- **Thi công & Dẫn đường trên DEV** · `build` giữ ô, `staff` phân người, `cancel_build` hủy; trừ dần vật tư, dừng khi thiếu, giữ nghề cũ. Rust `Game::route()` dùng tìm đường trọng số vòng qua công trình, công trường khác và vật cản khởi đầu; `builder.ts` đẩy vị trí đứng và lách mượt trên mép ván không xuyên vật thể (kể cả cầu 1 ô). [Quy tắc model thi công](../assets.md#hình-thái-thi-công-bắt-buộc).
- **Tỷ lệ ô bè & Bè Cấp 1 DEV** · Giữ lưới vật lý/sóng `1 ô = 1.0`, scale thực thể thế giới về `entityScale = 0.7` (`web/src/render/scale.ts`, `driftScale = 0.8`, zoom cận tối đa `2.35`) nên 1 ô rộng `~1,43×` cạnh (`~2×` diện tích), mỗi công trình chừa khoảng hở `≥ 0.17–0.27` mỗi bên; bè khởi đầu gọn hành lang trung tâm `(0, -1)` (thùng nước xanh đặt cạnh vườn rau). Bè Cấp 1 thuần Low-Poly (`4` ván so le, `8` cụm dây gai `y <= 0.0038`, phao liền thân & dây neo dưới `y = 0`).
- **[Nhân vật DEV](../avatars.md)** · Dựng trực tiếp bằng Three.js (`web/src/models/characters/`, `createAvatar()` giữ chuẩn `1.0m` cho GLB/Blender, `survivor()` nhân `entityScale`): 2 base trưởng thành, 55 xương, 14 điểm gắn, 12 tóc, 4 kiểu râu, 8 màu da, 8 màu tóc, 4 dáng mỗi giới, 6 nét mặt, đổ bóng mượt (`flatShading: false`, góc gãy `64°`, 1 `SkinnedMesh`/người).
- [Trang phục](../avatars.md#trang-phục-cơ-bản) & [Hoạt ảnh](../avatars.md#hoạt-ảnh-idle-walk-và-build) · DEV: 22 món theo 8 vị trí, 2 bộ khởi đầu nam/nữ, hai tay để trống ở mọi nghề; 3 clip `Idle` (6s), `Walk` (0,8s bám sàn) và `Build` (2,4s thi công tay không, cúi thấp cho sàn bè, hạ tay chờ khi thiếu vật tư). Bản xuất tham khảo nằm ngoài Git (`.gitignore` `assets/characters/`).
- **HUD Canvas DEV (phiên 34–39)** · 23 SVG sinh tồn, [lật trang](../../web/src/ui/canvas/pagination.ts) bằng nút/vuốt/phím, giữ tiêu đề, co giãn thân bảng 175 ms, giữ thời gian khi mở bảng, chỉ Tab có dấu chỉ.
- **Định hướng tương lai (đã ghi chi tiết tài liệu, chưa code)**:
  - Bè Cấp 1 (gỗ vớt buộc dây) → Cấp 2 (trồng cây, xưởng gỗ xẻ ván, chế đinh) → Cấp 3+ (gia cố kim loại).
  - Dân cư mở rộng: cứu vớt / sinh sản nam×nữ, sinh tên đa văn hóa phiên âm chữ cái chuẩn, vòng đời tuổi tác, gacha chỉ số RPG & tính cách từ người thứ 4, `5` ô trang bị + độ bền + mùa/thân nhiệt, AI tự chủ sinh hoạt.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở.
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'` (`r < 80`); không kéo WebP HUD cũ vào `web/dist`; không commit `assets/characters/`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps`, `raft/lashings` dưới `y = 0`; giữ `hull.ts` (`edge = 0` tại `±2.50`), `floatReach = 0.187`, và `createAvatar()` chuẩn `1.0m`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & SQLite → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
