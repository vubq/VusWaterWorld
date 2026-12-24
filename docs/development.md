# Kiến trúc và hướng phát triển

## Phân chia trách nhiệm

[Danh sách đường dẫn model](assets.md) · [Thư mục nhận file](../assets/inbox/)

- `web/src/main.ts` kết nối phiên chơi, cảnh 3D, HUD và sự kiện âm thanh. `game/` chỉ có dữ liệu, mô tả và logic hiển thị. `scene/` ghép địa hình, model và hiệu ứng. `ui/` và `models/` hoạt động độc lập. `scripts/check-architecture.mjs` kiểm tra chiều phụ thuộc khi chạy `npm run check`.
- `crates/simulation/src/` tách nhu cầu và nghề trong `crew.rs`, kho và chi phí trong `economy.rs`, xây dựng trong `construction.rs`, vớt vật phẩm trong `salvage.rs` và sản xuất theo thời gian trong `production.rs`.
- `crates/server/src/main.rs` khởi động dịch vụ, `api.rs` xử lý HTTP và `storage.rs` phụ trách SQLite, bao gồm kiểm tra phiên bản khi ghi.

## Phạm vi 0.1

- `crates/simulation` chứa trạng thái, chi phí và luật mô phỏng thuần Rust. Một bước là 3 phút trong thế giới. Một ngày đủ 480 bước kéo dài 8 phút ở tốc độ 1×. Ván bắt đầu lúc 08 giờ. Thanh tiến độ nghề được đặt lại khi đổi việc, kinh nghiệm từng nghề được giữ.
- `crates/server` dùng Axum, Tokio và SQLx với SQLite ở chế độ WAL. GET `/api/world/{id}` trả trạng thái và bảng chi phí. POST nhận `{revision, action}`. Máy chủ chạy luật rồi cập nhật khi phiên bản lưu trùng khớp. HTTP 409 báo xung đột, HTTP 422 báo lệnh không hợp lệ. Một ván mới được ghi ở lệnh thành công đầu tiên.
- `web/src/app/` tách kết nối API, hàng đợi lệnh và đồng hồ. Trình duyệt chủ động yêu cầu bước mới khi tab đang hoạt động. Không dùng cơ chế này làm đồng hồ chung cho nhiều người chơi.
- `web/src/game/types.ts` mô tả hợp đồng dữ liệu. Thứ tự kho là gỗ, dây, kim loại, thức ăn, nước ngọt và tri thức. Mỗi loại tối đa 99. Trước khi thay đổi thứ tự hoặc kiểu của trường đã lưu, cần bổ sung phiên bản định dạng và chuyển đổi ván cũ.
- `web/src/scene` dựng hình bằng Three.js WebGL2. Các mô hình có bảng màu theo đỉnh, sàn mở rộng gộp theo lần xây. Mặt biển và ánh lấp lánh trên sóng dùng shader GLSL riêng. Khói và bóng tiếp xúc dùng instancing. Cảnh dùng camera trực giao. Bóng đổ cập nhật khi đổi bố cục hoặc mất thành viên.
- `web/src/ui` chứa hình minh họa SVG, HUD, bảng quản lý và xử lý lựa chọn. Dữ liệu gameplay lấy từ phản hồi máy chủ. Bảng điều khiển và mô hình dùng chung lệnh.

## Hiệu năng và giới hạn

Bản release được thử bằng Chrome headless, ANGLE trên Intel UHD Graphics CML GT2. Cảnh mở đầu 1440×900 đạt khoảng 60 FPS trong mẫu đo ngắn, 38 lệnh vẽ và 62.204 tam giác ở một khung hình. Chrome mô phỏng chạm ở 390×844 và 844×390 với DPR 2 cũng dùng GPU này. Cần đo riêng trên Android và iOS trước khi xác định cấu hình tối thiểu.

Đọc `document.querySelector('canvas').dataset.stats` khi đang chơi để xem số liệu trong cửa sổ đo gần nhất. Độ phân giải giới hạn ở DPR 2 và khoảng 3,25 triệu điểm ảnh, tự điều chỉnh theo FPS. Cảnh tĩnh khi tạm dừng chỉ vẽ lại khi cần. Vite cảnh báo gói Three.js trên 500 kB. Gói này được tách riêng để lưu đệm và truyền dưới dạng gzip khoảng 145 kB.

Bản đầu có 25 ô gốc, mở rộng trong lưới 11×11. Ba nhân vật làm việc ở các vị trí cố định, tư thế và dụng cụ thay đổi theo việc được giao. Nhu cầu, kỹ năng, lợi thế riêng và sản xuất chạy tự động. Ba vùng biển thay đổi màu nước và lợi tức khi vớt. Hải đồ đang dùng danh sách điểm đến. Chưa có mô phỏng đường đi, chở hàng, đảo, chiến đấu hay AI phe đối địch.

## Các mốc tiếp theo đề xuất

1. **Đời sống trên bè.** Cho phép tháo dỡ và di dời công trình. Thêm đường đi giữa các ô, công việc có ưu tiên, đặt chỗ làm, giấc ngủ, tinh thần và quan hệ giữa người sống sót. Kiểm tra việc nhả chỗ khi công việc bị gián đoạn.
2. **Thế giới sau mưa.** Sinh các khu biển từ hạt giống cố định. Lưu vùng đã khám phá, thêm sương mù, thời tiết, đảo nổi, khai thác tái tạo vô hạn theo thời gian và tuyến vận chuyển. Mở dần bí ẩn về chiều không gian nước qua nhật ký.
3. **Các phe sống sót.** Cho phe AI dùng lại luật sản xuất và tiêu thụ của người chơi. Mô phỏng thưa hơn cho các phe ở xa. Thêm thương lượng, trao đổi, tranh chấp điểm khai thác và bảo vệ tuyến tiếp tế.
4. **Sinh vật biến dị.** Thiết kế hệ thống sát thương, công sự và cứu hộ trước khi thêm thủy quái, trùm và các chuyến thám hiểm qua khe nứt.

Nếu mở rộng sang thế giới dùng chung, hãy đo tải ghi và tranh chấp dữ liệu, tách đồng hồ mô phỏng khỏi trình duyệt, bổ sung xác thực và phân quyền trước khi mở máy chủ công cộng.
