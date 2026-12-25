# Phiên 2026-12-25-31 · Dáng đứng thả lỏng cho Minh, An, Hải

- **Trạng thái**: `done`
- **Mốc Git**: `10ceae2` → chưa commit
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-230814` (web mới, giữ nguyên binary backend).

## 1. Mục tiêu
- Bỏ cảm giác đứng nghiêm; nhiều biến thể tự nhiên, có khoảng lặng và khác nhịp giữa người.
## 2. Đã thực hiện
- Thêm `web/src/models/characters/animation/standing.ts`, tích hợp tại `motion.ts`. Giữ clip GLB hữu hạn bằng `tests/animation.ts`; kiểm tra lịch trong `tests/client.test.mjs`. Cập nhật `docs/avatars.md`, STATE, INDEX và nhật ký này.
## 3. Quyết định & ràng buộc
- Tạo hoạt ảnh theo ID và thời gian hiển thị, độc lập FPS, không rút số của máy chủ, không ghi save. Bốn động tác chia lượt, tối đa một động tác nổi bật; bàn chân do IK cũ giữ trên sàn. Không đổi rig, trang phục, Walk, Build, Rest hay tệp xuất ngoài Git.
## 4. Kiểm thử & xác minh
- `npm run check` và `npm run build`: TypeScript, ranh giới module, JS 13/13, Rust 16/16 và Clippy đạt. Gói JS đã kiểm thử: `index-0MVTm8ov.js`, SHA-256 `f5fe6e711d8c7794a355ef5b1826b024ca9be959fe81abc5ccfe390d76bae0a3`.
- `tests/avatars.py`, `tests/models.py`: rig và trang phục, hai clip GLB, mô hình thay thế đều đạt. Không mở nội dung ván thật để kiểm tra. Hai lượt khởi động smoke đầu chọn nhầm GAME_ENV=dev, đã mở SQLite DEV và kiểm tra schema/môi trường trước khi lỗi cổng đang bận, không nhận lượt chơi nào. Backup trước đó và header hiện tại cùng schema v2 nên không có migration; luồng này không ghi dòng save. Dịch vụ thật không restart. Chạy lại bằng GAME_ENV=local, cổng riêng và SQLite giả lập.
- So sánh rig đầy đủ: 8 thể hình × 121 mẫu/mode cho đi, xây, nghỉ khớp bản cũ; hơn 1,19 triệu mẫu đế chân khi đứng lệch dưới 3×10⁻¹⁶ đơn vị. Không phát hiện tam giác tay xuyên áo/quần trong 110 tư thế chọn ở cực trị. Đã mở nhẹ cánh tay ở idle sau khi phát hiện ngón cái cấn quần trên bản thử đầu.
- Kiểm tra trình diễn riêng: build WebGL desktop và mobile giả lập, so Minh/An/Hải với bản cũ. Tám thời điểm và hai góc, bốn pha đi so từng pixel không đổi. Browser smoke local đạt 1440×900, 390×844 và 844×390. Một giờ hiển thị: 830 động tác / 3 người, 0 lần lặp liền và 2,28% thời gian cả ba cùng có cử chỉ đặc biệt. Không kiểm thử trên điện thoại vật lý, không thay bộ GLB của người dùng.
- Phát hành DEV theo yêu cầu chủ dự án: `/opt/vuswaterworld-dev/releases/20261225-230814` ở 2026-12-25 23:08 (+07). Người chơi đồng ý ngắt DEV ngắn để tải lại; dừng dịch vụ trước khi lấy snapshot đã commit, xác minh 25 ván trên bản sao riêng rồi mới đổi link release. Lần đầu dừng backend làm tắt Funnel do phụ thuộc systemd; HTTP nội bộ đạt nhưng HTTPS không đạt nên tự quay lui web. Sau khi khôi phục HTTPS cũ, thực hiện lại và khởi động đúng dịch vụ Funnel DEV. Kết quả cuối: 13/13 nội dung tệp HTTP, 13/13 HTTPS, 25/25 save với digest tổng trùng snapshot, binary server/dev-admin giữ nguyên; PID mới 1503560, NRestarts=0. Không đụng cấu hình mạng chung hoặc DB production, release/assets/process production không đổi.
## 5. Còn dở
- Chờ chủ dự án xem DEV. Chưa commit/push; không còn việc dở trong phạm vi đã yêu cầu.
