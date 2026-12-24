# Biển Vô Tận

Game sinh tồn và quản lý trên biển cho một người chơi. Sau trận đại hồng thủy, Minh, An và Hải cùng sống trên một chiếc bè. Người chơi quyết định cách phân công, sử dụng vật tư và tìm đường đến những vùng biển khác.

![Cảnh chơi trên máy tính](docs/desktop.png)

[Xem bố cục dọc trên điện thoại](docs/mobile.png) · [Kiến trúc và lộ trình](docs/development.md)

## Thư mục model

Mỗi model có tệp riêng trong [web/src/models/](web/src/models/). Xem [danh sách đường dẫn](docs/assets.md) để tìm từng model, địa hình, hiệu ứng và giao diện.

Thả file GLB chờ tích hợp vào [assets/inbox/](assets/inbox/). Game chỉ sử dụng model được liên kết thủ công.

## Bản dev công khai

[Chơi qua HTTPS](https://vuswaterworld-dev.tail52a635.ts.net/) · [Cập nhật và quản lý dịch vụ](deploy/README.md)

## Chạy từ thư mục gốc

Dùng Rust stable có hỗ trợ edition 2024, Node.js 22.12+ và npm. Cần trình biên dịch C cho SQLite. Bản thử nghiệm dùng Rust 1.99.1, Node 26.13 và Chrome có WebGL2.

```sh
npm ci
npm run build
npm start
```

Mở <http://127.0.0.1:3100>. Để chơi trên điện thoại cùng mạng riêng, dùng lệnh dưới đây thay cho `npm start`, sau đó truy cập địa chỉ IP nội bộ của máy tính trên cổng 3100.

```sh
GAME_ADDR=0.0.0.0:3100 npm start
```

Khi phát triển, dừng bản đóng gói và chạy `npm run dev`. Vite phục vụ web trên cổng 5173 và chuyển yêu cầu API tới Rust ở cổng 3100. Chạy lại lệnh sau khi sửa Rust. Nếu bộ nhớ đệm Cargo mặc định chỉ cho đọc, các lệnh npm tự dùng thư mục `.cargo-local`.

## Những phút đầu

1. Chạm ba vật trôi. Kiện hàng có dây và kim loại. Thùng tròn có nước uống và kim loại.
2. Vào **Xây dựng**, chọn **Sàn bè** rồi chạm ô xanh sát mép. Tiếp tục đặt **Máy lọc nước** trên sàn vừa ghép.
3. Chọn chân dung để đổi việc. Nhóm tự ăn uống khi độ no hoặc mức nước còn 60 trở xuống. Khi cạn dự trữ, hãy phân công câu cá và lọc nước.
4. Tích lũy tri thức để **Giải mã tín hiệu**. Mang theo ít nhất hai phần ăn và hai nước rồi mở **Hải đồ**.
5. Xem **Nhật ký** để đọc các manh mối về nguồn gốc trận mưa.

Kéo ngang để xoay, chụm hai ngón hoặc dùng con lăn để thu phóng. Chọn la bàn để đưa góc nhìn về ban đầu. Phím cách bật hoặc tắt tạm dừng. Các phím 1, 2, 3 đổi tốc độ. Esc đóng bảng hoặc hủy đặt công trình. Mở bảng quản lý sẽ tạm dừng đồng hồ.

## Dữ liệu

SQLite mặc định dùng `world.sqlite`. Biến `GAME_DB` cho phép chọn tệp riêng. Mỗi trình duyệt giữ một mã ván trong localStorage theo địa chỉ web, bao gồm cả cổng. Hãy dùng lại cùng địa chỉ để tiếp tục. Xóa dữ liệu trang hoặc đổi thiết bị sẽ mất liên kết với ván. Ván không chạy ngầm khi đóng trang.

Bản chơi đơn dùng mã ván ẩn danh. Bản dev công khai có kho dữ liệu riêng. Mã ván là chìa khóa truy cập. Bản này chưa có đăng nhập, đồng bộ nhiều thiết bị hay bảo vệ chống gian lận. Giữ riêng máy chủ cục bộ chứa các ván cá nhân.

## Kiểm thử

`npm run check` kiểm tra TypeScript, phụ thuộc giữa các module, kiểm thử logic phía máy khách, kiểm thử Rust và Clippy. `npm run build` tạo web, nén tài nguyên và biên dịch máy chủ release.

Để chạy thử trình duyệt, khởi động bản đã build bằng cơ sở dữ liệu riêng.

```sh
GAME_ADDR=127.0.0.1:3111 GAME_DB=/tmp/vww-e2e.sqlite ./target/release/server
```

Trong terminal khác, chạy các lệnh sau. Có thể dùng biến `CHROME_PATH`, `CHROME_FLAGS` và `GAME_URL` để đổi trình duyệt và máy chủ.

```sh
python3 -m venv /tmp/vww-playwright
/tmp/vww-playwright/bin/pip install playwright
/tmp/vww-playwright/bin/playwright install chromium
/tmp/vww-playwright/bin/python tests/smoke.py
/tmp/vww-playwright/bin/python tests/models.py
```
