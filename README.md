# Thế giới nước vô tận của Vũ

Game sinh tồn và quản lý cộng đồng trên biển dành cho một người chơi. Sau trận đại hồng thủy, Minh, An và Hải sống trên một chiếc bè. Bạn phân công từng người, vớt vật tư, mở rộng bè, nghiên cứu và khám phá các vùng biển dọc đường.

**[Chơi bản chính thức](https://vuswaterworld.tail52a635.ts.net/)** · **[Chơi bản dev công khai](https://vuswaterworld-dev.tail52a635.ts.net/)** · [Hướng dẫn chơi](docs/gameplay.md) · [Lộ trình](docs/roadmap.md)

**[Info · Tài liệu phát triển chính](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien)** · [Kế hoạch & phân tích](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach) · [Tài liệu kỹ thuật](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/tai-lieu) · [Nhật ký](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/nhat-ky)

Mở **Cài đặt → Sổ tay sinh tồn → Phát triển** trên DEV. AI và người phát triển kiểm tra Info trước khi làm và cập nhật ngay cả với yêu cầu chỉ phân tích hoặc lập kế hoạch. Xem [quy trình cập nhật](docs/development.md#info-là-tài-liệu-phát-triển-chính).

![Bè và giao diện Thế giới nước vô tận của Vũ trên PC](docs/desktop.png)

Ảnh bản DEV · [Điện thoại](docs/mobile.png) · [Thành viên](docs/team.png) · [Nhân vật](docs/character.png) · [Kỹ năng](docs/skills.png) · [Mẫu xây](docs/build.png) → [Chi tiết sàn](docs/plan.png)

**Nhánh phát triển mặc định là `dev`.** Xem [DEV và PRODUCTION](docs/environments.md), [CLI cấp tài nguyên thử nghiệm](docs/dev-admin.md) và [quy trình phát hành](docs/release.md). Chỉ chuyển phiên bản và deploy production khi có yêu cầu cụ thể.

## Tài liệu dự án

| Bạn muốn | Đọc |
| --- | --- |
| Đọc bối cảnh Đại Hồng Thủy, cốt truyện, phe phái và định hướng mỹ thuật | [Bối cảnh, thế giới và định hướng thiết kế](docs/world.md) |
| Hiểu cách sinh tồn, tra giá xây dựng, nghề và công nghệ | [Luật chơi và cân bằng](docs/gameplay.md) |
| Phân biệt tính năng hiện có và kế hoạch dài hạn | [Tầm nhìn, cốt truyện và lộ trình](docs/roadmap.md) |
| Thiết kế HUD, ô chọn, cửa sổ chi tiết, trang bị và cây kỹ năng RPG | [Quy chuẩn HUD và thao tác](docs/hud.md) |
| Tìm chỗ sửa luật Rust, TypeScript, WebGL2 hay HUD | [Kiến trúc và phát triển](docs/development.md) |
| Đọc hợp đồng HTTP, dữ liệu tài khoản và cách xử lý xung đột | [API và PostgreSQL](docs/api.md) |
| Xem từng vật tư, nguồn thu và cách đề xuất công thức | [Model, icon và chuỗi chế tạo](docs/materials.md) |
| Thay model GLB, icon, chân dung, khung, VFX hoặc âm thanh | [Thư mục tài nguyên và quy trình tích hợp](docs/assets.md) |
| Kiểm tra mã, chạy Playwright và thử đọc bản sao DB | [Kiểm thử và chẩn đoán](docs/testing.md) |
| Cài dịch vụ và kiểm tra domain | [Vận hành máy chủ](deploy/README.md) |
| Xem các mốc đã đưa lên Git | [Lịch sử thay đổi](CHANGELOG.md) |
| Tiếp quản ngữ cảnh nhanh và xem nhật ký chi tiết từng phiên | [Trạng thái hiện tại](docs/handoff/STATE.md) · [Mục lục phiên](docs/handoff/INDEX.md) |

## Chơi lần đầu trên DEV

1. Chạm một vật trôi để xem và đánh dấu ưu tiên. NPC vớt bằng tay sát mạn hoặc bơi ra giăng lưới, mỗi lần lấy một món, tối đa ba món mỗi chuyến rồi mang về kho.
2. Mở **Xây dựng → Sàn bè → Đặt xây**, chọn ô xanh. Có thể chọn thợ hoặc để nhóm tự phân công. Chạm NPC rồi chọn **ⓘ**, hoặc mở **Thành viên** và chọn một thẻ. Chọn **Túi** để xem bốn ô hành trang. Chạm món đồ để mở chi tiết. Năm ô trang bị quanh nhân vật đang khóa.
3. Qua **Cài đặt → Sổ tay sinh tồn** trên DEV, tra [luật đang chơi](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#gameplay), dự toán dự trữ và xem riêng các phương án mở rộng. Đặt giá câu ở mạn, bếp trên sàn và bàn tháo dỡ. Giao người câu, làm nhiên liệu rồi nấu. Kiện trôi cho phép lấy nhiều món bên trong, bỏ vỏ ở biển.
4. Bè tự trôi qua từng vùng ngẫu nhiên trong 2–5 ngày game. Mở **Vùng biển** (M), chạm hình vật tư để xem tên và công dụng.

Kéo ngang để xoay, chụm hai ngón hoặc lăn chuột để thu phóng. Chạm la bàn để đặt lại góc nhìn. Phím cách tạm dừng hoặc tiếp tục, phím 1–3 đổi tốc độ, Esc đóng bảng hoặc hủy xây. Trên DEV, đồng hồ tiếp tục chạy khi mở bảng quản lý. Dùng nút tạm dừng cạnh đồng hồ nếu cần thời gian suy nghĩ. Bảng dài có nút lật trang ở chân bảng. Bạn cũng có thể vuốt ngang hoặc nhấn ← và →. Chỉnh âm lượng trong **Cài đặt**.

**[Đăng nhập bằng mã](docs/accounts.md)** · Chủ game cấp mã riêng. Mỗi tài khoản giữ một hành trình trên PostgreSQL. Mở lại trang rồi chọn **Vào game** để tiếp tục. Nếu trình duyệt cũ đã điền sẵn mã, có thể bấm Đăng nhập để tiếp tục.

## Chạy dự án

Dùng Node.js từ 22.12, npm, Rust stable hỗ trợ edition 2024, PostgreSQL 16 với pg_config và psql và trình duyệt WebGL2. Cài thành phần Clippy cho `npm run check`. Môi trường đã thử dùng Rust 1.99.1, Node.js 26.13 và Chrome trên Linux.

Chạy các lệnh từ gốc repo. Vite tự đưa các hình SVG của giao diện vào bản build.

```sh
npm ci
scripts/local-postgres.sh start
scripts/local-postgres.sh create
npm run build
npm start
```

Giữ mã local in một lần khi tạo tài khoản. Các lần sau chỉ cần `start` nếu PostgreSQL đã dừng. Dừng bằng `scripts/local-postgres.sh stop`. Mở <http://127.0.0.1:3100>. Rust phục vụ cả web lẫn API. Sau khi sửa frontend, build lại trước khi chạy bản đóng gói. Để thử điện thoại cùng mạng riêng, thay lệnh cuối bằng `GAME_ADDR=0.0.0.0:3100 npm start` và truy cập địa chỉ IP nội bộ của máy tính trên cổng 3100.

### Khi phát triển

Dừng bản đóng gói trước khi dùng chung cổng. Chạy `npm run dev` sau khi cài phụ thuộc. Vite thường mở ở <http://127.0.0.1:5173>, lắng nghe trên mọi giao diện mạng và chuyển API tới Rust tại `127.0.0.1:3100`. Xem URL thực tế ở terminal. Vite cập nhật giao diện khi sửa web. Khởi động lại lệnh sau khi sửa Rust.

| Biến | Mặc định | Phạm vi |
| --- | --- | --- |
| `GAME_ADDR` | `127.0.0.1:3100` | Địa chỉ lắng nghe của Rust. Khi đổi cổng ở chế độ dev, đổi cả [proxy Vite](web/vite.config.ts) |
| `GAME_PG_SOCKET` | `~/.local/share/vuswaterworld-local` | Thư mục socket PostgreSQL riêng của local |

Nếu cache Cargo mặc định chỉ cho đọc, [trình gọi Cargo](scripts/cargo.mjs) có thể chuyển sang `.cargo-local`. Chạy `npm run check` và xem [hướng dẫn kiểm thử](docs/testing.md) trước khi đưa bản mới lên dev. Push Git và triển khai là hai thao tác riêng.

## Sơ đồ thư mục

| Đường dẫn | Nội dung |
| --- | --- |
| [crates/simulation](crates/simulation/) | Trạng thái và luật mô phỏng thuần Rust |
| [crates/server](crates/server/) | Axum, API và web tĩnh |
| [crates/storage](crates/storage/) · [migrations](migrations/) | PostgreSQL, phiên bản JSON và kiểm soát ghi đồng thời |
| [crates/dev-admin](crates/dev-admin/) · [config](config/) | CLI riêng cho DEV và cấu hình cân bằng |
| [web/src](web/src/) | TypeScript, Three.js, WebGL2, tương tác, giao diện và âm thanh |
| [web/src/ui/assets](web/src/ui/assets/) | Icon, chân dung, minh họa, la bàn và khung HUD vẽ bằng SVG và TypeScript |
| [assets/ui](assets/ui/) | Bộ ảnh PNG cũ và [prompt tham khảo](assets/ui/prompts.md) |
| [assets/inbox](assets/inbox/) | GLB chờ yêu cầu tích hợp thủ công. Đặt file ở đây không tự thay model |
| [scripts](scripts/) · [tests](tests/) | Build, đóng gói hình, kiểm tra kiến trúc và thử game |
| [deploy](deploy/) · [docs](docs/) | Triển khai dev, tài liệu và ảnh chụp |

Quy trình phối hợp khi cần tạo ảnh mới nằm trong [AGENTS.md](AGENTS.md). Xem [nguồn và giấy phép hiệu ứng âm thanh](docs/assets.md#nguồn-hiệu-ứng-âm-thanh) khi đóng gói hoặc phân phối.
