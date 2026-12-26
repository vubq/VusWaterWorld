# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-26 10:22 (+07)
- **Trạng thái công việc**: `done` · Đã chốt, commit và push hoạt ảnh thi công tay không `Build` (phiên 40) lên `origin/dev`; đã triển khai DEV.
- **Nhánh & Commit**: `dev` (đồng bộ `origin/dev`, ngay sau `31289a8`). Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261226-102119` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-26-40-bare-handed-build-animation.md](sessions/2026-12-26-40-bare-handed-build-animation.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld + Evil Hunter Tycoon*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* (thuần vertex color, màu nắng ấm, nhận diện rõ qua silhouette; bè/công trình giữ nét vát low-poly, nhân vật chuyển sáng mượt theo ngưỡng góc gãy) + mặt nước bán hiện thực; HUD vẽ trong **cùng canvas Three.js** theo chất **gỗ mật ong, đồng, xanh biển đậm, giấy kem và mực nâu `#3d271d`** (23 icon SVG tải sẵn, la bàn 32 vạch `compass.ts`, hải đồ minh họa `chart.svg`), ưu tiên lưới icon + 1 khung mô tả chi tiết đáy bảng; cặp font **Baloo 2 Variable** (max `800`) + **Signika Variable** (max `700`).

## 2. Hiện đã có gì (v0.1.0 + thi công, Bè Cấp 1, Nhân vật 3D & HUD Canvas trên DEV)
- Vòng lặp sinh tồn đầy đủ: 3 thành viên (Minh, An, Hải), 5 việc, 5 cấp nghề; vớt 12 vị trí vật trôi; mở rộng bè trong lưới 11×11 với 4 công trình; 3 công nghệ; 3 vùng biển; 4 manh mối Nhật ký; 9 hiệu ứng âm thanh; lưu SQLite chống ghi đè `revision` (Schema 2, JSON 2).
- **Thi công trên DEV** · `build` giữ ô, `staff` phân người, `cancel_build` hủy. Mỗi nơi một người, trừ dần vật tư, dừng khi thiếu, giữ nghề cũ. [Quy tắc bắt buộc cho model](../assets.md#hình-thái-thi-công-bắt-buộc) theo từng bộ phận, mốc và lượng vật tư đã dùng riêng cho từng loại. Hình mờ chỉ lúc chọn ô. GLB dùng nhóm tĩnh khai báo thủ công qua `parts`. [Cách chơi](../gameplay.md#phân-công-và-vật-tư).
- Máy chủ đọc JSON 1 và 2, ghi JSON 2 khi lưu tiếp. Bản trước không đọc được JSON 2. Trước khi quay lui phải đối chiếu bản sao [theo quy trình](../release.md).
- **Bè Cấp 1 DEV** · Thuần Low-Poly: `4` làn ván gỗ vớt so le (`0.875–0.995`), `8` cụm dây gai đôi đầm tay lệch nhịp (`y <= 0.0038`, không đinh sắt), đà rộng `0.22` kín khe biên `±0.50`; `raft/floats` liền thân `10` cạnh (góc lõm kín), `raft/floatCaps` `5` vòng gỗ, `raft/lashings` neo chéo dưới `y = 0`.
- **[Nhân vật DEV](../avatars.md)** · Dựng trực tiếp bằng Three.js (`web/src/models/characters/`): hai base trưởng thành mặc đồ lót, 55 xương, 14 điểm gắn, 12 tóc, 4 kiểu râu (+ không râu), 8 màu da, 8 màu tóc, 4 dáng mỗi giới (`slim / balanced / athletic / broad`), 6 nét mặt, chung đường vai `shoulderCap`, đổ bóng mượt (`flatShading: false`, góc gãy `64°`, `lock` Catmull-Rom, cầu đều `IcosahedronGeometry`, 1 `SkinnedMesh`/người).
- [Trang phục](../avatars.md#trang-phục-cơ-bản) & [Hoạt ảnh](../avatars.md#hoạt-ảnh-idle-walk-và-build) · DEV: 22 món theo 8 vị trí, 5 bộ mẫu cũ và 2 bộ khởi đầu nam/nữ (Minh, Hải mặc mẫu nam, An mặc mẫu nữ), hai tay để trống ở mọi nghề; 3 clip `Idle` (6s), `Walk` (0,8s bám sàn, bo góc khi thi công) và `Build` (2,4s thi công tay không — căn đặt, kéo dây trái/phải, ép chặt, cúi thấp cho sàn bè, tự hạ tay chờ khi thiếu vật tư). Bản xuất tham khảo nằm ngoài Git (`.gitignore` `assets/characters/`).
- **HUD Canvas DEV (phiên 34–39)** · 23 SVG sinh tồn, [lật trang](../../web/src/ui/canvas/pagination.ts) bằng nút, vuốt ngang hoặc phím. Tiêu đề đứng yên khi lật trang, thân bảng co giãn theo nội dung trong 175 ms. Thanh lệnh 5 nút tròn, la bàn, cụm camera và các bảng theo vùng an toàn. Bảng giữ đồng hồ và tốc độ. Chỉ Tab có dấu chỉ. [Hiệu ứng HUD](../../web/src/ui/canvas/motion.ts) chạy độc lập với thời gian mô phỏng, tôn trọng giảm chuyển động.
- **Định hướng tương lai (đã ghi chi tiết tài liệu, chưa code)**:
  - Bè Cấp 1 (gỗ vớt buộc dây) → Cấp 2 (trồng cây, xưởng gỗ xẻ ván, chế đinh) → Cấp 3+ (gia cố kim loại).
  - Dân cư mở rộng: cứu vớt / sinh sản nam×nữ, sinh tên đa văn hóa (Việt, Anh, Hàn, Trung... phiên âm chữ cái chuẩn), vòng đời tuổi tác nén "năm biển", gacha chỉ số RPG (`LV, HP, Mana, ATK, DEF, Tốc độ, LUCK`) & tính cách từ người thứ 4, `5` ô trang bị + độ bền + mùa/thân nhiệt, AI tự chủ sinh hoạt.

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở.
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; giữ `ink = '#3d271d'` (`r < 80`) cho kiểm thử `color_bins`; không kéo WebP HUD cũ vào `web/dist`; không commit tệp xuất trong `assets/characters/`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps` & `raft/lashings` dưới `y = 0`; giữ nguyên `hull.ts` (`edge = 0` tại `±2.50`) và `floatReach` (`0.187`).
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, hệ thống NPC tương lai, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & SQLite → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
