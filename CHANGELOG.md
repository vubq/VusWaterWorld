# Lịch sử Biển Vô Tận

Các mốc dưới đây cùng thuộc phiên bản workspace Rust 0.1.0. Ngày ghi theo lịch dự án. Xem [lộ trình](docs/roadmap.md) cho các tính năng chưa triển khai.

## 2026-12-24 · Giao diện hàng hải và âm thanh

- Thêm khung gỗ chín phần, nền nút, biểu tượng, chân dung theo trạng thái và minh họa tiêu đề. Tách nguồn PNG và bản WebP dùng trên web, thêm lệnh `npm run pack:ui`.
- Cập nhật thanh tài nguyên, cảnh báo, phân công, kho đồ, xây dựng, nghiên cứu, nhiệm vụ, nhật ký, hải đồ và bố cục cảm ứng.
- Thêm phản hồi khi chọn nhân vật, vớt đồ, xây sàn và nghiên cứu. Thêm chín hiệu ứng âm thanh, chỉnh âm lượng và lưu tùy chọn theo trình duyệt.
- Bổ sung kiểm thử giao diện, lưu ván, âm thanh và kiểm tra các hình ghép. Sửa quyền đọc web tĩnh khi phát hành bằng tài khoản có umask hạn chế.
- Giữ nguyên luật Rust và định dạng ván của mốc biển. Bổ sung [tài liệu toàn dự án](README.md#tài-liệu-dự-án) và [quy trình nhận ảnh](AGENTS.md).

## 2026-12-24 · Mặt biển và thời tiết · `98ae4ef`

- Nâng cấp sóng, bọt nước, phản chiếu, khúc xạ, độ nổi của bè, thời tiết và tương tác nước khi thu phóng.
- Bổ sung kiểm thử độ ổn định của bè, camera và hiệu ứng trên biển.

## 2026-12-24 · Ván sinh tồn đầu tiên · `87cac56`

- Thiết lập game web chơi đơn với Rust, SQLite, Three.js và WebGL2. Tách model khỏi địa hình, hỗ trợ liên kết GLB thủ công.
- Có ba thành viên, hệ thống nhu cầu và nghề, thu thập, mở rộng bè, nghiên cứu, di chuyển giữa các vùng và lưu ván.
