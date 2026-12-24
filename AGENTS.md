# Biển Vô Tận

## Quy ước dự án

- Đọc [docs/world.md](docs/world.md) để nắm bối cảnh Đại Hồng Thủy, bí mật cốt truyện, ranh giới mỹ thuật và định hướng mở rộng trước khi thiết kế tính năng hoặc nội dung mới.
- Giữ phong cách **Stylized 3D Low Poly – Isometric Diorama** kết hợp mặt nước bán hiện thực; giao diện HUD vẽ bằng SVG/code theo nét Hải đồ (giấy kem, gỗ sáng, ít chữ thường trực, ưu tiên icon và chỉ số).
- Tách rõ địa hình, từng nhóm model, VFX, âm thanh và giao diện theo [docs/assets.md](docs/assets.md).
- Các tệp `.glb` đặt trong `assets/inbox/` chỉ tích hợp thủ công vào game khi có yêu cầu cụ thể, không tự động thay thế theo tên tệp.

## Khi cần tạo ảnh mới cho game

- Theo yêu cầu của chủ dự án, hãy đưa prompt chi tiết để người dùng tự tạo ảnh bằng model họ chọn và gửi lại. Chỉ tự gọi công cụ tạo ảnh khi người dùng yêu cầu rõ.
- Ưu tiên gom các hình vào một ảnh dạng lưới (sprite sheet) để dễ cắt. Nếu khác tỷ lệ, yêu cầu nền hoặc độ phân giải khiến chất lượng giảm, chia thành vài ảnh và đưa prompt riêng cho từng ảnh.
- Viết prompt có thể sao chép ngay. Nêu phong cách, màu sắc, ánh sáng, góc nhìn, kích thước ảnh, số hàng và cột, thứ tự từng ô, khoảng trống an toàn, yêu cầu nền và những chi tiết cần tránh. Tham khảo bộ hình và prompt hiện có trong `assets/ui/` khi làm giao diện.
- Khi nhận ảnh, kiểm tra độ rõ ở kích thước dùng trong game, tính nhất quán và khả năng tách hình. Nếu cần tạo lại, chỉ rõ lỗi và đưa prompt đã sửa cho phần chưa đạt. Tận dụng các phần đạt yêu cầu.
- Khi ảnh đạt, tự tách, tối ưu, tích hợp và kiểm thử trong phạm vi công việc đã giao. Không cần hỏi xác nhận lại. Trong lúc chờ ảnh, tiếp tục các phần không phụ thuộc vào ảnh.
