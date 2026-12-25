# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-25 10:40 (+07)
- **Trạng thái công việc**: `done` · Đã chốt mốc bè ba ván và viền gỗ nổi trên `dev`.
- **Nhánh & Commit**: `dev` (mốc bè ba ván ngay sau `5c65dfd`, đồng bộ `origin/dev`). Production giữ `73e91eb` (`v0.1.0`). `main` giữ mốc `0c44ad3`.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261225-103753` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547` · <https://vuswaterworld.tail52a635.ts.net/> (`127.0.0.1:19092`, giữ nguyên `v0.1.0`).
- **Phiên chi tiết gần nhất**: [2026-12-25-14-raft-git.md](sessions/2026-12-25-14-raft-git.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: 3D *Stylized Low Poly – Isometric Diorama* + mặt nước bán hiện thực; HUD vẽ bằng **SVG/TypeScript theo nét Hải đồ** (23 icon), ít chữ thường trực; cặp font **Baloo 2 Variable** (max `800`) + **Signika Variable** (max `700`).

## 2. Hiện đã có gì (v0.1.0 + thi công và sàn ván nguyên bản trên DEV)
- Vòng lặp sinh tồn đầy đủ: 3 thành viên (Minh, An, Hải), 5 việc, 5 cấp nghề; vớt 12 vị trí vật trôi; mở rộng bè trong lưới 11×11 với 4 công trình; 3 công nghệ; 3 vùng biển; 4 manh mối Nhật ký; 9 hiệu ứng âm thanh; lưu SQLite chống ghi đè `revision` (Schema 2, JSON 2).
- **Thi công trên DEV** · `build` giữ ô, `staff` phân người, `cancel_build` hủy. Mỗi nơi một người, trừ dần vật tư, dừng khi thiếu, giữ nghề cũ. [Quy tắc bắt buộc cho model](../assets.md#hình-thái-thi-công-bắt-buộc) theo từng bộ phận, mốc và lượng vật tư đã dùng riêng cho từng loại. Hình mờ chỉ lúc chọn ô. GLB dùng nhóm tĩnh khai báo thủ công qua `parts`. [Cách chơi](../gameplay.md#phân-công-và-vật-tư).
- Máy chủ đọc JSON 1 và 2, ghi JSON 2 khi lưu tiếp. Bản trước không đọc được JSON 2. Trước khi quay lui phải đối chiếu bản sao [theo quy trình](../release.md).
- **Bè DEV** · Sàn kiểu production `73e91eb` với ba ván và sáu đinh mỗi ô. Mỗi cạnh tiếp nước có một thanh gỗ nổi với hai đai nhỏ trong `models/raft/floats.ts`. Khi ghép sàn, gỗ và bọt theo mép mới. Không gắn thang, phao cứu sinh, cọc mạn, cột cờ hoặc cần câu cố định. Xem [mẫu sàn](../assets.md#sàn-ván-nguyên-bản-trên-dev).

## 3. Môi trường & Vận hành
- Chỉ phát triển, commit, push và deploy mặc định trên `dev` (`npm run deploy`). Không tự merge/deploy production khi chưa có yêu cầu rõ (xem [quy trình](../release.md)).
- [DEV và PRODUCTION](../environments.md) tách độc lập DB, tài khoản, backup, systemd và node Funnel; DEV dùng [CLI DEV](../dev-admin.md) để cấp vật tư/chỉnh trạng thái test.

## 4. Việc đang dở & Ràng buộc quan trọng
- **Đang dở**: Không còn việc dở.
- **Ràng buộc**:
  - Giữ weight Signika ≤ `700`, Baloo 2 ≤ `800`; không kéo WebP HUD cũ vào `web/dist`; đỉnh ván & đầu đinh `<= 0.0042`; giữ nguyên `hull.ts` (`edge = 0` tại `±2.50`).
  - File `.glb` trong `assets/inbox/` chỉ tích hợp thủ công khi có yêu cầu; ảnh mới đưa prompt lưới theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván ([docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md) · Lộ trình → [docs/roadmap.md](../roadmap.md)
- Kiến trúc & phụ thuộc → [docs/development.md](../development.md) · Asset & GLB → [docs/assets.md](../assets.md)
- API & SQLite → [docs/api.md](../api.md) · Kiểm thử → [docs/testing.md](../testing.md) · Triển khai → [deploy/README.md](../../deploy/README.md)
