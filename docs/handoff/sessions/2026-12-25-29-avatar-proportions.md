# Phiên 2026-12-25-29 · Cân nhẹ tỷ lệ nhân vật

- **Trạng thái**: `done`
- **Mốc Git**: `10ceae2` → chưa commit. Nhánh `dev`.
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-222747` · <https://vuswaterworld-dev.tail52a635.ts.net/> (chủ dự án xác nhận deploy DEV; không chạm production).
- **Tác nhân**: Vếc và các subagent.

## 1. Mục tiêu
Chỉ cân nhẹ tỷ lệ đầu/thân và đường nét vai, hông, tay, chân trên 8 thể hình sẵn có.

## 2. Đã thực hiện
- `web/src/models/characters/appearance.ts`: nắn các tham số vai, hông, bắp tay và bắp chân; giữ eo, bàn tay, chiều cao cấu hình, độ xuôi vai.
- `web/src/models/characters/{rig,sculpt}.ts`: thu cả cụm đầu về 93% quanh điểm nối cổ, đồng bộ cả lưới, tóc, mũ, râu, mắt/hàm và socket. Đường tiếp giáp cổ nội suy theo trọng số.

## 3. Quyết định & ràng buộc
- Áp dụng lúc dựng bind pose, không scale runtime, không đổi tên/thứ tự xương, quan hệ cha con, độ dài chân hay vòng bước.
- Không sửa thiết kế trang phục, palette, khuôn mặt, animation, UI/gameplay, save hay cấu hình deploy.

## 4. Kiểm thử & xác minh
- Dùng bản sao của cây đang làm (đủ 13 tệp sửa + 1 tệp mới từ phiên trước); không dùng ván thật.
- `npm run check`: đạt TypeScript, kiến trúc, 12 JS, 16 Rust và Clippy. `tests/avatars.py`, `tests/models.py`: đạt trong WebGL2/Chromium; bám sàn, khớp vai/đồ, xuất–nhập GLB, 91.276 tam giác cho 12 người, không tăng topology. Máy cần bật rõ ANGLE/SwiftShader cho các bài WebGL.
- So sánh 8 dáng × (không mặc đồ ngoài + 5 bộ) × 4 tư thế; đầu/phụ kiện/socket cùng hệ số 0,93, sai khác đối chiếu <7e-8 đơn vị; không đổi độ cao đế giày. 480 phép dò ở tay áo, quần và giày không có điểm mới vượt đường bao. Ở tổ hợp ngoài đội hình mặc định (áo khoác Hải trên dáng nữ mảnh/cân đối), chênh đường bao có sẵn ở cổ tay tăng khoảng 0,00047 đơn vị; không sửa thiết kế trang phục để bù cho sai khác dưới pixel này.
- `npm run build`: đạt (build client và Rust release). Ảnh trước/sau cùng ánh sáng, camera và pose cho Minh, An, Hải: mặt, mũ, tóc, râu cùng bộ; không thấy lỗi mới ở hai góc kiểm. 55 xương, 14 socket; kiểm 121 pha bước không đổi độ bám sàn so với bản gốc.
- `tests/smoke.py`: đạt cả 3 viewport 1440×900, 390×844 và 844×390 trên Chromium, dùng ván thử mới trên máy chủ tạm, không đụng DEV/production; chưa thử trên iPhone vật lý.

- Deploy DEV 22:27 (+07) bằng web/dist đã kiểm thử, giữ nguyên SHA-256 server và dev-admin cũ; tạo immutable release mới và chuyển liên kết current sau cổng không có ghi mới >90 giây/không có hàng đợi truyền.
- Backup: `/var/backups/vuswaterworld-dev/20261225-222748-114341.sqlite`; SQLite integrity_check và `server --check-db COPY` đạt 25/25 ván trên bản sao. Sau đổi release, cả 25 ván có byte dữ liệu và revision không đổi; không tạo/đăng nhập ván thật. Local HTTP 19091 và HTTPS đối chiếu toàn bộ tài nguyên đã build đều khớp; DEV PID 1444212, NRestarts=0. Production giữ nguyên. Bản cũ `/opt/vuswaterworld-dev/releases/20261225-203345` còn sẵn để rollback liên kết nếu cần.

## 5. Còn dở
Hoàn tất đúng mục cân tỷ lệ trên DEV; chờ chủ dự án xem/chốt. Chưa commit hoặc push, production không đổi.
