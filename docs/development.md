# Kiến trúc và phát triển

[Trang chính](../README.md) · [Luật chơi](gameplay.md) · [API và bản lưu](api.md) · [Asset](assets.md) · [Lộ trình](roadmap.md)

## Luồng một thao tác

```mermaid
flowchart LR
  Input["Chuột, cảm ứng, phím"] --> Main["main.ts"]
  Clock["Đồng hồ"] --> Session["app/session.ts"]
  Main --> Session
  Session -->|POST| Server["Axum"]
  Server -->|Đọc và ghi theo revision| DB[("SQLite")]
  Server -->|Game.apply| Sim["simulation"]
  Sim -->|Kết quả| Server
  Server -->|Snapshot| Session
  Session -->|sync| Main
  Main --> Scene["Three.js và WebGL2"]
  Main --> HUD["HUD và bảng quản lý"]
  Main --> Sound["Web Audio"]
```

Khi mở trang, [main.ts](../web/src/main.ts) tải trạng thái ban đầu và chuẩn bị các model cần dùng. Client dùng bảng giá do máy chủ trả về. Dựng hình chạy độc lập với tốc độ gửi lệnh.

Khi xây sàn, [placement.ts](../web/src/game/placement.ts) loại các ô đã có công trường. Qua [hàng đợi](../web/src/app/session.ts), `build` đặt công trường và `staff` phân công người. [Rust](../crates/simulation/src/construction.rs) kiểm tra ô, tính đường và trừ vật tư từng bước làm việc. [HUD](../web/src/ui/canvas/worksite.ts) nhận phần trăm, lượng đã dùng và tình trạng thiếu từ dữ liệu ván. [scene/sites.ts](../web/src/scene/sites.ts) chuyển hình theo mốc, [builder.ts](../web/src/scene/builder.ts) nội suy di chuyển và thao tác búa. Khi ô hoàn thành, [scene/construction.ts](../web/src/scene/construction.ts) ghép lại phần sàn, cập nhật giới hạn camera. [world.ts](../web/src/scene/world.ts) đồng bộ đường viền nước và tư thế bè.

## Phân chia trách nhiệm

- `web/src/main.ts` kết nối phiên chơi, cảnh 3D, HUD và sự kiện âm thanh. `game/` chỉ có dữ liệu, mô tả và logic hiển thị. `scene/` ghép địa hình, model và hiệu ứng. `ui/` và `models/` hoạt động độc lập. `scripts/check-architecture.mjs` kiểm tra chiều phụ thuộc khi chạy `npm run check`.
- `crates/simulation/src/` tách nhu cầu và nghề trong `crew.rs`, kho trong `economy.rs`, giá và thông số trong [default.toml](../config/balance/default.toml) qua `balance.rs`, xây dựng trong `construction.rs`, vớt vật phẩm trong `salvage.rs` và sản xuất theo thời gian trong `production.rs`.
- `crates/server/src/main.rs` khởi động dịch vụ, `api.rs` xử lý HTTP và [crates/storage](../crates/storage/) phụ trách SQLite, bao gồm kiểm tra phiên bản khi ghi.

## Phạm vi 0.1

- `crates/simulation` chứa trạng thái, chi phí và luật mô phỏng thuần Rust. Một bước là 3 phút trong thế giới. Một ngày đủ 480 bước kéo dài 8 phút ở tốc độ 1×. Ván bắt đầu lúc 08 giờ. Thanh tiến độ nghề được đặt lại khi đổi việc, kinh nghiệm từng nghề được giữ.
- `crates/server` dùng Axum, Tokio và SQLx với SQLite ở chế độ WAL. GET `/api/world/{id}` trả trạng thái và bảng chi phí. POST nhận `{revision, action}`. Máy chủ chạy luật rồi cập nhật khi phiên bản lưu trùng khớp. HTTP 409 báo xung đột, HTTP 422 báo lệnh không hợp lệ. Một ván mới được ghi ở lệnh thành công đầu tiên.
- `web/src/app/` tách kết nối API, hàng đợi lệnh và đồng hồ. Trình duyệt chủ động yêu cầu bước mới khi tab đang hoạt động. Không dùng cơ chế này làm đồng hồ chung cho nhiều người chơi.
- `web/src/game/types.ts` mô tả hợp đồng dữ liệu. Thứ tự kho là gỗ, dây, kim loại, thức ăn, nước ngọt và tri thức. Mỗi loại tối đa 99. Trước khi thay đổi thứ tự hoặc kiểu của trường đã lưu, cần tăng phiên bản định dạng và chuyển đổi ván cũ.
- `web/src/scene` dựng hình bằng Three.js WebGL2. Các ô sàn dùng chung hình học và vật liệu. Ba nhóm đế kèm đinh, ván và nét vân được cập nhật khi thay đổi bố cục. Bè lấy mẫu sóng tại các ô sàn để tính độ nhô và nghiêng. Nhân vật, công trình, bóng tiếp xúc và ô xem trước đi cùng bè. Camera trực giao giữ hướng nhìn ổn định. Ma trận bóng đổ được lưu theo hệ tọa độ của bè.
- `web/src/terrain/ocean` dùng bốn sóng Gerstner chung cho shader, bè, mưa và vật trôi. Đường viền bè cập nhật khi bố cục đổi. Vệt bọt trôi theo gió rồi tan dần trên lưới 224×224 cập nhật 15 lần mỗi giây. Vớt đồ và xây sàn tạo sóng lan và nước bắn sau khi máy chủ xác nhận.
- Phản chiếu dùng ảnh có cạnh dài 384 px, cập nhật khoảng 8 lần mỗi giây và khi thay đổi góc nhìn. Đàn cá 3D dùng một lệnh vẽ vào lớp dưới nước với cạnh dài 768 px. Shader lấy màu và độ sâu từ lớp này để tính khúc xạ và hấp thụ ánh sáng. Vệt sáng dưới nước được mô phỏng bằng hai lớp hoa văn chuyển động. Cường độ lóe sáng, bọt mảnh và mưa thay đổi theo kích thước hiển thị.
- `web/src/scene/weather.ts` tính mây, mưa và gió theo vùng biển và thời gian. Hiệu ứng chỉ tác động đến hình ảnh, chưa thay đổi sản xuất hay trạng thái sinh tồn. Gió chi phối khói, mưa và vệt bọt. Mưa và gợn nước khi giọt chạm biển dùng chung một lệnh vẽ.
- `web/src/ui` chứa HUD, bảng quản lý và xử lý lựa chọn. [Hình SVG và các hàm vẽ](assets.md#thay-hình-hud) nằm trong `ui/assets/`. Vite nhập icon theo tên tệp. Chân dung dùng trạng thái từng người, còn tiêu đề ghép các biểu tượng trên nền hải đồ. Dữ liệu gameplay lấy từ phản hồi máy chủ. Bảng điều khiển và mô hình dùng chung lệnh.

## Phản hồi trong game

HUD lấy giá, số lượng và công nghệ từ ván do máy chủ trả về. Vòng xanh quanh chân dung thể hiện tiến độ công việc. Cảnh báo xuất hiện khi sức khỏe dưới 35 hoặc độ no hay mức nước dưới 30. Kho báo đỏ khi thức ăn hoặc nước ngọt còn tối đa 5 đơn vị. Mưa dùng chung tín hiệu với hiệu ứng trên biển.

Lượt vẽ HUD trực giao chạy ngay sau cảnh chính, không đi vào phản chiếu hay bóng. Vùng đồ họa có bộ nhớ đệm theo kích thước, DPR và nội dung; nhãn công trường chỉ di chuyển nên không cần tải lại texture. Nút HUD không phải DOM. Ở ngoài canvas chỉ giữ thông báo ngắn cho công cụ đọc màn hình và đường tải lại khẩn cấp nếu không thể khởi động. Điều khiển và JSON ván không đổi; phản hồi vớt, xây, công nghệ chỉ xuất hiện sau khi máy chủ xác nhận. Âm thanh thao tác bật sau tương tác đầu tiên và có thể điều chỉnh trong Cài đặt. Xem [nguồn hiệu ứng và giấy phép](assets.md#nguồn-hiệu-ứng-âm-thanh).

Trên DEV, [controller.ts](../web/src/ui/canvas/controller.ts) tách việc mở bảng khỏi đồng hồ và vòng vẽ. Bảng chặn tương tác với vật thể bên dưới, giữ cụm điều khiển thời gian. [motion.ts](../web/src/ui/canvas/motion.ts) dùng thời gian thực, cập nhật tọa độ và độ mờ của các vùng đã vẽ. [canvasUi.ts](../web/src/render/canvasUi.ts) ghép chúng trong một lượt vẽ, chỉ gửi lại ảnh khi nội dung, kích thước, bố cục atlas hoặc tài nguyên thay đổi. Khi tạm dừng, HUD yêu cầu vẽ thêm đến hết hiệu ứng. Thiết lập giảm chuyển động của hệ điều hành bỏ qua các hiệu ứng này.

[Phân trang](../web/src/ui/canvas/pagination.ts) nhận chiều cao từng hàng sau khi đo chữ và giá vật tư. Các hàng cùng lưới hoặc ghim cùng bản đồ được đo theo hàng ngang. `keepNext` giữ tiêu đề với nội dung tiếp theo nếu đủ chỗ. `breakBefore` bắt đầu một nhóm trên trang mới. Trang dài nhất quyết định vị trí tiêu đề và dung lượng texture dự phòng. Nội dung đổi tại chỗ. [motion.ts](../web/src/ui/canvas/motion.ts) co giãn thân bảng theo trang đang xem trong 175 ms, đưa chân bảng và vùng bấm đi cùng mép dưới. WebGL chỉ thay đổi phần texture được hiển thị trong lúc co giãn. Chế độ giảm chuyển động đổi chiều cao ngay. [chartPage.ts](../web/src/ui/canvas/chartPage.ts) chỉ vẽ, đăng ký vùng bấm và lập thứ tự Tab cho các hàng hiện tại.

## Hiệu năng và giới hạn

Bản release được thử bằng Chrome headless, ANGLE trên Intel UHD Graphics CML GT2. Cảnh mở đầu 1440×900 đạt khoảng 59 FPS trong mẫu đo ngắn với sàn ván ghép, 26 lệnh vẽ và 84.269 tam giác ở một khung hình thường khi trời quang. Các khung hình cập nhật phản chiếu hoặc có mưa, nước bắn cần thêm lệnh vẽ. Chrome mô phỏng chạm ở 390×844 và 844×390 với DPR 2 cũng dùng GPU này. Cần đo riêng trên Android và iOS trước khi xác định cấu hình tối thiểu.

Đọc `document.querySelector('canvas').dataset.stats` khi đang chơi để xem số liệu trong cửa sổ đo gần nhất. Độ phân giải giới hạn ở DPR 2 và khoảng 3,25 triệu điểm ảnh, tự điều chỉnh theo FPS. Cảnh tĩnh khi tạm dừng chỉ vẽ lại khi cần. Vite cảnh báo gói Three.js trên 500 kB. Gói này được tách riêng để lưu đệm và truyền dưới dạng gzip khoảng 145 kB.

Bản đầu có 25 ô gốc, mở rộng trong lưới 11×11. Ba nhân vật làm việc ở các vị trí cố định, tư thế và dụng cụ thay đổi theo việc được giao. Nhu cầu, kỹ năng, lợi thế riêng và sản xuất chạy tự động. Ba vùng biển thay đổi màu nước và lợi tức khi vớt. Hải đồ minh họa ba điểm đến. Chạm vào vùng để xem thông tin, chọn Đi tới để xác nhận tiêu hao tài nguyên. Chưa có mô phỏng đường đi, chở hàng, đảo, chiến đấu hay AI phe đối địch.

## Quy tắc phụ thuộc

[Kiểm tra kiến trúc](../scripts/check-architecture.mjs) đọc cả import kiểu dữ liệu và import động. Các thư mục được dùng nội bộ lẫn nhau trong cùng lớp. Bảng dưới liệt kê các lớp nội bộ khác mà mỗi lớp có thể nhập trực tiếp.

| Lớp | Có thể nhập từ |
| --- | --- |
| `game`, `render` | Không phụ thuộc lớp nội bộ khác |
| `app`, `audio`, `ui` | `game` |
| `terrain`, `vfx`, `input` | `render` |
| `models` | `game`, `render` |
| `scene` | `game`, `render`, `input`, `models`, `terrain`, `vfx` |

`main.ts` là điểm ghép các lớp. Truyền dữ liệu và hàm xử lý qua đây khi UI cần điều khiển cảnh hoặc âm thanh. Quy tắc riêng cho Three.js, Lucide và đường dẫn GLB được định nghĩa trong script trên.

## Thêm tính năng theo từng lớp

| Thay đổi | Nơi sửa và điều cần kiểm tra |
| --- | --- |
| Công trình | Thêm ID ở cuối bảng giá và `build_ticks`, kiểm tra giới hạn loại trong `construction.rs` và kích thước mảng đếm ở `production.rs`. Đồng bộ tên, hình, mô tả, `buildingIds`, `registry.ts` và đủ [hình thái thi công](assets.md#hình-thái-thi-công-bắt-buộc). Kiểm thử vị trí, từng mốc và ván đang xây |
| Nghề hoặc nhu cầu | Sửa `crew.rs`, quy tắc phân công trong `lib.rs`, dữ liệu lưu cũ, thanh tiến độ trong `condition.ts`, bảng thành viên, dụng cụ và hoạt ảnh. Chú ý ID 4 hiện là nghỉ ngơi |
| Công nghệ hoặc vùng biển | Sửa giá và điều kiện mở trong Rust, cập nhật phần thưởng, tên, hải đồ, bảng nghiên cứu, màu nước và thời tiết theo vùng. Kiểm tra lại ván cũ và di chuyển hai chiều |
| Loại lệnh | Cập nhật `Action` ở Rust và TypeScript, `Game::apply`, nơi gửi, phản hồi sau xác nhận, `audio/cues.ts`, tài liệu API và bài thử từ chối lệnh |
| Chỉ thay hình hoặc âm thanh | Theo [quy trình asset](assets.md), giữ nguyên ID và kiểm tra ở kích thước thật. Nếu thay mô hình bè, kiểm tra điểm tiếp xúc với nước và khung chọn |

Giữ các ID đã lưu ổn định. Đồng bộ [luật chơi](gameplay.md) và [API](api.md) khi thay giá, định dạng hoặc thứ tự. Chạy [bộ kiểm thử](testing.md) trên DB tạm trước khi [triển khai](../deploy/README.md).
