# Trạng thái hiện tại — Biển Vô Tận

> Tệp này **luôn được ghi đè gọn (≤ 90 dòng)** ở cuối mỗi phiên (hoặc tại checkpoint khi làm dở). AI tiếp quản chỉ cần đọc tệp này trước để nắm toàn cảnh với ít token nhất.

- **Cập nhật lần cuối**: 2026-12-24 23:37 (+07)
- **Trạng thái công việc**: `blocked` (chỉ còn bước xác thực Tailscale của PRODUCTION)
- **Nhánh & Commit**: `dev` là mặc định. Hai dịch vụ chạy `73e91eb` (production, tag v0.1.0). `main` giữ mốc 0c44ad3. Log cuối phiên chỉ cập nhật trên dev.
- **Bản dev công khai**: `/opt/vuswaterworld-dev/releases/20261224-233524` · <https://vuswaterworld-dev.tail52a635.ts.net/> (3 dịch vụ systemd `active`)
- **PRODUCTION**: `/opt/vuswaterworld-production/releases/20261224-233547`, HTTP 127.0.0.1:19092 đạt. Node `vuswaterworld` chờ đăng nhập, chưa xác minh HTTPS.
- **Phiên chi tiết gần nhất**: [2026-12-24-04-environments.md](sessions/2026-12-24-04-environments.md) · [Mục lục các phiên](INDEX.md)

## 1. Dự án là gì & dùng gì
- **Thể loại**: Game web sinh tồn – quản lý cộng đồng trên biển (chơi đơn trên PC & mobile, cảm hứng *Raft + RimWorld*), bối cảnh Đại Hồng Thủy từ chiều không gian khác hòa nhập hành tinh vào thế giới nước vô tận.
- **Stack**: Luật mô phỏng & máy chủ **Rust** (`crates/simulation`, `crates/server`, Axum + SQLx + SQLite WAL); client **TypeScript + Vite + Three.js + WebGL2 + GLSL** (`web/src/`).
- **Mỹ thuật đang chốt**: 3D *Stylized Low Poly – Isometric Diorama* + mặt nước bán hiện thực (sóng Gerstner, bè nổi, bọt động, khúc xạ, thời tiết); HUD vẽ bằng **SVG/TypeScript theo nét Hải đồ** (23 icon trong `web/src/ui/assets/icons/`), ít chữ thường trực; cặp font **Baloo 2 Variable** (`h2`/`h3`, max `800`) + **Signika Variable** (UI/số, max `700`).

## 2. Hiện đã có gì (v0.1.0)
- Vòng lặp sinh tồn hoàn chỉnh: 3 thành viên (Minh, An, Hải) có sức khỏe/đói/khát, 5 việc, kinh nghiệm 5 cấp; vớt 12 vị trí vật trôi; mở rộng bè trong lưới 11×11 với 4 loại công trình; 3 công nghệ; 3 vùng biển (Biển Lặng, Rừng Chìm, Eo Thép); 4 manh mối cốt truyện trong Nhật ký; 9 hiệu ứng âm thanh Web Audio; tự lưu SQLite chống ghi đè bằng `revision`.
- HUD đã tinh giản: menu dưới chỉ icon lớn kèm tooltip hover/Tab/nhấn giữ; nhiệm vụ bỏ tiêu đề; Xây dựng/Thành viên/Hải đồ dùng icon & chỉ số; Kho đồ/Nghiên cứu dùng lưới chọn + khung chi tiết.
- `assets/inbox/` hiện trống (chưa có `.glb` chờ tích hợp).

## 3. Mốc tách môi trường
- Chỉ phát triển, commit, push và deploy mặc định trên dev. Chuyển bản sang production hoặc deploy production khi chủ dự án yêu cầu rõ. Xem [quy trình](../release.md).
- [DEV và PRODUCTION](../environments.md) dùng DB, tài khoản, backup, systemd và node mạng riêng. Giữ 23 ván DEV và khởi tạo production trống. Schema 2, JSON 1, kiểm tra role khi mở DB.
- Cấp vật tư, chỉnh chỉ số và snapshot bằng [CLI DEV](../dev-admin.md). Hiện cả hai dùng thông số chuẩn. Không thêm giao diện admin.
- `npm run check` đạt 11 JS và 12 Rust. Playwright PC và hai chiều điện thoại đạt trên DB tạm. Đã đối chiếu server và web của hai bản, kiểm thử CLI riêng, kiểm tra trình duyệt chỉ đọc trên hai dịch vụ và HTTPS DEV.

## 4. Việc đang dở & Điểm cần lưu ý
- **Chờ chủ máy** đăng nhập Tailscale qua `./deploy/production/login.sh`. Timer thử lại 30 giây. Kiểm tra HTTPS `vuswaterworld.tail52a635.ts.net` và cập nhật hồ sơ máy sau khi xác nhận. Không cần triển khai lại game.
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
