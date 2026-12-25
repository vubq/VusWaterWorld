# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-25 12:34 (+07)
- **Trạng thái công việc**: `done` · Đã hoàn tất, deploy DEV và commit/push mốc Bè Cấp 1 (gỗ vớt so le buộc dây gai, phao liền thân, đà kín khe, lộ trình nâng cấp bè) lên `origin/dev`.
- **Nhánh & Commit**: `dev` (ngay sau `a4b2221`, đã đồng bộ `origin/dev`). Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261225-123245` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-25-18-tier1-raft-polish.md](sessions/2026-12-25-18-tier1-raft-polish.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: *High-Craft Stylized Low-Poly Diorama* (thuần vertex color, vát mép sạch, màu nắng ấm, nhận diện rõ qua silhouette) + mặt nước bán hiện thực; HUD vẽ bằng **SVG/TypeScript theo nét Hải đồ** (23 icon), ít chữ thường trực; cặp font **Baloo 2 Variable** (max `800`) + **Signika Variable** (max `700`).

## 2. Hiện đã có gì (v0.1.0 + thi công & Bè Cấp 1 trên DEV)
- Vòng lặp sinh tồn đầy đủ: 3 thành viên (Minh, An, Hải), 5 việc, 5 cấp nghề; vớt 12 vị trí vật trôi; mở rộng bè trong lưới 11×11 với 4 công trình; 3 công nghệ; 3 vùng biển; 4 manh mối Nhật ký; 9 hiệu ứng âm thanh; lưu SQLite chống ghi đè `revision` (Schema 2, JSON 2).
- **Thi công trên DEV** · `build` giữ ô, `staff` phân người, `cancel_build` hủy. Mỗi nơi một người, trừ dần vật tư, dừng khi thiếu, giữ nghề cũ. [Quy tắc bắt buộc cho model](../assets.md#hình-thái-thi-công-bắt-buộc) theo từng bộ phận, mốc và lượng vật tư đã dùng riêng cho từng loại. Hình mờ chỉ lúc chọn ô. GLB dùng nhóm tĩnh khai báo thủ công qua `parts`. [Cách chơi](../gameplay.md#phân-công-và-vật-tư).
- Máy chủ đọc JSON 1 và 2, ghi JSON 2 khi lưu tiếp. Bản trước không đọc được JSON 2. Trước khi quay lui phải đối chiếu bản sao [theo quy trình](../release.md).
- **Bè Cấp 1 DEV (`20261225-123245`)** · Thuần Low-Poly (mobile `390×844` DPR 2: `29` calls / `83.8k` tris): `4` làn ván gỗ vớt chia 3 chế độ dài/bám mép (`0.875–0.995`), `8` cụm dây gai đôi đầm tay lệch nhịp độc lập (`y <= 0.0038`, không đinh sắt, khớp `4 gỗ + 1 dây`), đà dọc rộng `0.22` tại `±0.39` bịt kín biên `±0.50` hết hở nước. `raft/floats` liền thân `10` cạnh (góc lõm kín `0.5 - inset`), `raft/floatCaps` `5` vòng gỗ góc ngoài, `raft/lashings` `1` cụm `3` tao + dây neo chéo dưới `y = 0`.
- **Định hướng tương lai (đã ghi tài liệu, chưa code)**: Bè Cấp 1 (gỗ vớt buộc dây) → Cấp 2 (trồng cây, xưởng gỗ xẻ ván, chế đinh) → Cấp 3+ (gia cố/bọc kim loại).

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở; mốc Bè Cấp 1 (phiên `17` + `18`) đã đồng bộ `origin/dev` và DEV. Chờ yêu cầu tiếp theo từ chủ dự án (gợi ý: nâng cấp đồ vật/vật trôi hoặc 6 công trình).
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; không kéo WebP HUD cũ vào `web/dist`; đỉnh ván & dây buộc sàn `<= 0.0042`; `raft/floats`, `raft/floatCaps` & `raft/lashings` nằm dưới `y = 0`; giữ nguyên `hull.ts` (`edge = 0` tại `±2.50`) và `floatReach` (`0.187`).
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & SQLite → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
