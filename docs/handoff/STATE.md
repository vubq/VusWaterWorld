# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-24 23:35 (+07)
- **Trạng thái công việc**: `in_progress` (tách DEV và PRODUCTION trên dev)
- **Nhánh & Commit**: `dev` (mặc định), `production`, `main` giữ mốc 0c44ad3.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261224-233314` · <https://vuswaterworld-dev.tail52a635.ts.net/> (3 dịch vụ systemd `active`)
- **Phiên chi tiết gần nhất**: [2026-12-24-04-environments.md](sessions/2026-12-24-04-environments.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: 3D *Stylized Low Poly – Isometric Diorama* + mặt nước bán hiện thực (sóng Gerstner, bè nổi, bọt động, khúc xạ, thời tiết); HUD vẽ bằng **SVG/TypeScript theo nét Hải đồ** (23 icon trong `web/src/ui/assets/icons/`), ít chữ thường trực; cặp font **Baloo 2 Variable** (`h2`/`h3`, max `800`) + **Signika Variable** (UI/số, max `700`).

## 2. Hiện đã có gì (v0.1.0)
- Vòng lặp sinh tồn hoàn chỉnh: 3 thành viên (Minh, An, Hải) có sức khỏe/đói/khát, 5 việc, kinh nghiệm 5 cấp; vớt 12 vị trí vật trôi; mở rộng bè trong lưới 11×11 với 4 loại công trình; 3 công nghệ; 3 vùng biển (Biển Lặng, Rừng Chìm, Eo Thép); 4 manh mối cốt truyện trong Nhật ký; 9 hiệu ứng âm thanh Web Audio; tự lưu SQLite chống ghi đè bằng `revision`.
- HUD đã tinh giản: menu dưới chỉ icon lớn kèm tooltip hover/Tab/nhấn giữ; nhiệm vụ bỏ tiêu đề; Xây dựng/Thành viên/Hải đồ dùng icon & chỉ số; Kho đồ/Nghiên cứu dùng lưới chọn + khung chi tiết.
- `assets/inbox/` hiện trống (chưa có `.glb` chờ tích hợp).

## 3. Phiên gần nhất vừa làm gì
- Thiết lập hệ thống log phiên & bàn giao AI ít token dưới `docs/handoff/` (`STATE.md`, `INDEX.md`, `TEMPLATE.md`, `sessions/`) và cập nhật luật đọc ngữ cảnh/ghi log/báo cáo vào [AGENTS.md](../../AGENTS.md).
- Ngay trước đó (`2026-12-24-02`, commit `c7b402f`): hoàn thiện tinh giản HUD, chuyển font sang **Baloo 2 + Signika** (~97.2 KB), bổ sung [docs/world.md](../world.md), deploy dev `20261224-223414` và push lên `origin/main`.

## 4. Việc đang dở & Điểm cần lưu ý
- **Đang dở**: DEV đã nâng cấp và đối chiếu 23 ván. Còn triển khai production lần đầu và xác thực node riêng.
- **Ràng buộc quan trọng**:
  - Không dùng weight > `700` cho Signika hoặc > `800` cho Baloo 2; không kéo WebP HUD cũ vào `web/dist`.
  - File `.glb` trong `assets/inbox/` chỉ tích hợp khi có yêu cầu cụ thể; ảnh ngoài phải đưa prompt lưới cho chủ dự án theo [AGENTS.md](../../AGENTS.md).
  - Giữ ổn định thứ tự ID tài nguyên/công trình/nghề trong Rust & JSON lưu ván (xem [docs/api.md](../api.md)).

## 5. Đọc thêm theo đúng nhu cầu (không đọc tràn lan)
- Bối cảnh, bí mật cốt truyện, ranh giới mỹ thuật → [docs/world.md](../world.md)
- Luật chơi & số liệu cân bằng → [docs/gameplay.md](../gameplay.md)
- Lộ trình các mốc tiếp theo (v0.2+) → [docs/roadmap.md](../roadmap.md)
- Kiến trúc module & quy tắc phụ thuộc → [docs/development.md](../development.md)
- Đường dẫn model, SVG, âm thanh, tích hợp GLB → [docs/assets.md](../assets.md)
- Hợp đồng HTTP API & SQLite → [docs/api.md](../api.md)
- Lệnh kiểm thử & chẩn đoán → [docs/testing.md](../testing.md) · Triển khai dev → [deploy/README.md](../../deploy/README.md)
