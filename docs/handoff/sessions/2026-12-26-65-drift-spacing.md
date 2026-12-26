# Phiên 2026-12-26-65 · Khoảng cách giữa vật trôi

- **Trạng thái**: `done`
- **Mốc Git**: `4970878` + vật tư phiên 64 và thay đổi phiên 65 chưa commit.
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-204908`

## 1. Mục tiêu
- Ngăn vật trôi xuyên qua nhau khi mới xuất hiện, đuổi kịp vật khác hoặc chịu tác động của sóng.

## 2. Đã thực hiện
- `crates/simulation/src/salvage.rs` xét vật đang nổi từ phía xuôi dòng, đặt vật mới sau cùng. Tính khoảng cách dọc dòng từ độ lệch ngang, làm tròn lên theo cm. Vật bị cản tạm đi chậm hơn, giữ tốc độ gốc. Sửa chồng lấn ở cả `prepare` và bước mô phỏng.
- `web/src/scene/drift.ts` giữ khoảng trống sau khi cộng dịch chuyển ngang do sóng. Chia đều hiệu chỉnh cho hai vật, tối đa 5 lượt, dừng sớm khi không còn va chạm. Mã vật đổi thì đặt tại vị trí mới ngay, không nội suy từ vật cũ.
- `crates/simulation/tests/game.rs`, kiểm thử trong `salvage.rs` và `tests/models.py` bao phủ ván cũ, đổi ID, tái xuất hiện, tốc độ khác nhau, mở rộng bè và sóng. Ghi chuẩn tại `docs/materials.md`, `docs/testing.md`. Cập nhật `docs/handoff/STATE.md`, `INDEX.md` và tệp phiên này.

## 3. Quyết định & Ràng buộc mới
- Máy chủ giữ tâm cách nhau 110 cm. Three.js bù khi sóng ép gần hơn 1,04 ô, không đổi chiều cao, kích thước model, bảng sinh hay vật tư NPC. Bán kính model dựng sẵn tối đa 0,45 ô tính từ gốc ở mọi góc. Không đổi định dạng lưu, không reset ván. Giữ nguyên ID vật đang nổi, lệnh ưu tiên và mục tiêu.
- Lượng thu gom có thể giảm do vật sau đi chậm khi đuổi kịp. Giữ nguyên thông số kinh tế để theo dõi khi chơi.

## 4. Kiểm thử & Xác minh
- Tái hiện trước sửa bằng `node scripts/cargo.mjs test -p simulation drift_spacing -- --nocapture`, hai tâm trùng nhau (0 cm). Khi thử lần đầu có trường hợp còn 30 cm do hiệu chỉnh x quá mức. Đã giới hạn bước tiến. Sau sửa đạt tối thiểu 110 cm qua 4.800 bước, hai lần mở rộng, kiểm tra tải lại mỗi 60 bước.
- `tests/models.py` bắt được lỗi sóng ép ngay khung đầu trước khi có bù khoảng cách. Sau sửa đạt 720 khung hình với 12 ván dài, hệ số sóng 1,21, tốc độ thường và thay vật ở 3×. Xem ảnh chụp Chrome cục bộ ở ba góc và độ thu phóng. Dùng dữ liệu thử độc lập, không thay ván DEV.
- `npm run check` đạt TypeScript, kiến trúc, 17 test client, 37 test Rust, Clippy. `node scripts/cargo.mjs fmt --all -- --check`, `git diff --check` và `npm run build` đạt. Cảnh báo chunk Three.js trên 500 kB. `node scripts/cargo.mjs test --release -p simulation salvage_balance_sweep -- --ignored --nocapture` đạt 64 ván × 30 ngày, không mất NPC. Trung bình thu 2.559 món, còn 40 gói ăn và 25 bình nước, mức thấp nhất ghi nhận 4 và 4.
- Kiểm tra `server --check-db` trên bản sao đọc được 27 ván DEV.
- `tests/smoke_local.py` đạt 1440×900, 390×844, 844×390, 320×640, 667×375, khôi phục offline và 409. `npm run deploy` sao lưu và kiểm tra 27 ván. Lần dò đầu khi restart báo curl 7 sau đó đạt, dịch vụ active. Binary và HTML khớp bản build. Chrome đọc HTTPS DEV ở 1280×800, 390×844 và 844×390, đủ 12 vật trôi cách nhau ít nhất 110 cm, 9 ô Biển Lặng.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Chưa commit, chưa đổi production.
