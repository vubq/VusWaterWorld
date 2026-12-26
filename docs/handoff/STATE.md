# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-26 15:45 (+07)
- **Trạng thái công việc**: `done` · Mốc gameplay DEV và quy chuẩn HUD kèm ảnh.
- **Nhánh & Commit**: `dev` · `1ab67aa` gồm phiên 42–53. Tài liệu phiên 54 ở commit tiếp theo trên dev. Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261226-152715` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-26-54-hud-rules.md](sessions/2026-12-26-54-hud-rules.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* (thuần vertex color, màu nắng ấm, nhận diện rõ qua silhouette; bè/công trình giữ nét vát low-poly, nhân vật chuyển sáng mượt theo ngưỡng góc gãy) + mặt nước bán hiện thực; HUD vẽ trong **cùng canvas Three.js** theo chất **gỗ mật ong, đồng, xanh biển đậm, giấy kem và mực nâu `#3d271d`** (27 icon SVG tải sẵn, la bàn 32 vạch `compass.ts`, hải đồ minh họa `chart.svg`), ưu tiên biểu tượng và số, chạm mở chi tiết lồng theo ngữ cảnh; cặp font **Baloo 2 Variable** (max `800`) + **Signika Variable** (max `700`).

## 2. Hiện đã có gì (v0.1.0 + thi công, Bè Cấp 1, Nhân vật 3D, HUD Canvas tối giản & Tỷ lệ ô bè rộng trên DEV)
- DEV có 3 thành viên, hai nghề thu gom và xây dựng, 12 vật trôi, mở rộng sàn, 3 vùng biển, 1 công nghệ giải mã. SQLite schema 2, JSON 3. Chuyển ván 1–2 khi ghi, hoàn vật tư ba công trình mẫu đã gỡ, giữ ô sàn. Rollback cần bản sao trước chuyển.
- `catalog.rs` khai báo nghề và loại có thể xây, `lifecycle.rs` chạy nhu cầu và đồng hồ, `tasks.rs` phân việc, `salvage.rs` chọn mục tiêu, bơi và lấy hàng. Chạm vật để ưu tiên hoặc bỏ qua. Hàng vào kho khi giao. `crewMotion.ts` nội suy di chuyển, `swim.ts` tạo dáng bơi, `drift.ts` giữ vật trôi bám sát tọa độ Rust ở mọi tốc độ/FPS.
- **[Quy chuẩn HUD và thao tác](../hud.md)** · Đọc trước khi thiết kế UI. Dùng ô hình, thanh, ghim và thẻ chân dung. Chạm để xem chi tiết rồi ra lệnh. Khung NPC kiểu RPG. Tránh bảng và danh sách chữ, giữ đường quay lại từng lớp.
- **HUD DEV tối giản (phiên 47–49)** · Màn hình chính chỉ giữ: đồng hồ + tốc độ, thanh 5 tài nguyên, nút Cài đặt, la bàn đặt lại góc nhìn và thanh 5 biểu tượng không chữ dưới đáy (`B/I/T/R/M`, hiện gợi ý khi trỏ/giữ/Tab). Đã bỏ Nhiệm vụ, Nhật ký, nút xoay/`+`/`-` (xoay & thu phóng bằng kéo/cuộn/chụm) và dãy chân dung NPC dọc mép trái. Chạm NPC trên bè → `ⓘ` hoặc mở **Thành viên** để vào khung nhân vật 3D RPG (5 ô trang bị khóa, tab Chỉ số/Túi/Kỹ năng/Sinh hoạt). Esc lùi theo lớp.
- **Kho và túi DEV (phiên 50–51)** · `crew.rs` tính 4 ô, dự trữ cá nhân và vỏ chai xếp chung chồng với hàng cùng loại. `has_cargo` chỉ nhận diện hàng cần giao. Ngừng tạo và sử dụng gear, giữ dữ liệu cũ. `inventorySlots.ts` vẽ ô chung cho kho, túi và kiện trôi. Túi giữ 2×2 hoặc một hàng khi thiếu chiều cao, bỏ khung da. `itemWindow.ts` hiển thị chi tiết trực tiếp trên khung cha và model. Đóng riêng lớp trên cùng. Lật trang neo đáy ở màn dọc hoặc thấp.
- **Thi công trên DEV** · Chỉ mở sàn. Phiên 52–53 dùng lưới hình → chi tiết → Đặt xây → chọn ô. `buildPlan.ts` vẽ mẫu, `detailWindow.ts` dùng chung với vật phẩm. `workCard.ts` thu gọn trên màn hình ngang thấp. Tự chọn thợ hoặc chỉ định, ưu tiên, dừng, hủy, vận chuyển từ kho. `orders.rs` tách vật tư tập kết và đã lắp, công, đóng góp. Không mở nghề vận hành khi chưa duyệt công trình.
- **Tỷ lệ ô bè & Bè Cấp 1 DEV** · Giữ lưới vật lý/sóng `1 ô = 1.0`, scale thực thể thế giới về `entityScale = 0.7` (`web/src/render/scale.ts`, `driftScale = 0.8`, zoom cận tối đa `2.35`), mọi vật thể/công trình căn đúng tâm cụm ô (`footprintCenter`); dẫn đường tránh vật cản 2 lớp. Bè Cấp 1 thuần Low-Poly (`4` ván so le, `8` cụm dây gai `y <= 0.0038`, phao liền thân & dây neo dưới `y = 0`).
- **[Nhân vật DEV](../avatars.md)** · Dựng trực tiếp bằng Three.js (`web/src/models/characters/`, `createAvatar()` chuẩn `1.0m`, `survivor()` nhân `entityScale`): 2 base trưởng thành, 55 xương, 14 điểm gắn, 12 tóc, 4 kiểu râu, 8 màu da, 8 màu tóc, 4 dáng mỗi giới, 6 nét mặt, đổ bóng mượt (`flatShading: false`, góc gãy `64°`, 1 `SkinnedMesh`/người).
- [Trang phục](../avatars.md#trang-phục-cơ-bản) & [Hoạt ảnh](../avatars.md#hoạt-ảnh-idle-walk-và-build) · DEV: 22 món theo 8 vị trí, 2 bộ khởi đầu nam/nữ, hai tay để trống ở mọi nghề; 3 clip `Idle`, `Walk`, `Build` + dáng bơi `swim.ts`. Bản xuất tham khảo nằm ngoài Git (`.gitignore` `assets/characters/`).
- **Thiết kế & Để sau** · Sinh tồn thời gian thực không màn hay lượt ([phạm vi đã chốt](../roadmap.md#các-mốc-đề-xuất)). Để sau: dân mới, hạng/LV/phân điểm, chế đồ/sửa đồ gắn cùng từng công trình được duyệt, Bè Cấp 2→3+, vòng đời tuổi tác & gacha RPG.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở. Đã kiểm tra Chrome và giả lập cảm ứng, chưa thử điện thoại thật.
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'` (`r < 80`); không kéo WebP HUD cũ vào `web/dist`; không commit `assets/characters/`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps`, `raft/lashings` dưới `y = 0`; giữ `hull.ts` (`edge = 0` tại `±2.50`), `floatReach = 0.187`, và `createAvatar()` chuẩn `1.0m`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & SQLite → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
