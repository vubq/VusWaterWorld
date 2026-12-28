# Kiến trúc và phát triển

[Trang chính](../README.md) · [Luật chơi](gameplay.md) · [API và bản lưu](api.md) · [Asset](assets.md) · [Lộ trình](roadmap.md)

## Info là tài liệu phát triển chính

Kiểm tra [Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien) trước khi phân tích. Cùng đợt thực hiện, cập nhật các mục tương ứng trong [web/review/development](../web/review/development/). Dữ liệu dùng chung có kiểu TypeScript. Mỗi mục có ID bền vững, liên kết, tiêu chí kiểm chứng và đường dẫn đối chiếu khi cần.

- [Kế hoạch & phân tích](../web/review/development/plans.ts) lưu cả công việc chỉ nhằm đánh giá, quyết định của chủ game, căn cứ, đánh đổi, việc chưa duyệt và kết quả. Dùng `tracks` để liên kết hai chiều với [lộ trình](../web/review/development/roadmap.ts). Quan hệ `needs` là thứ tự kỹ thuật.
- [Tài liệu kỹ thuật](../web/review/development/guides.ts) gồm quy chuẩn và danh mục lệnh bao phủ kiểu `Action`. [Nhật ký](../web/review/development/history.ts) ghi mốc thay đổi có ý nghĩa với người đọc. Giữ thông tin vận hành riêng trong kho mã.
- [Tra cứu](../web/review/development/library.ts) lấy danh mục hiện hành từ bản xuất mặc định và TypeScript, tách khỏi thiết kế trong `catalog.ts`. Khi sửa luật, tạo lại `rules.json` bằng `npm run build:review` và đối chiếu lại giải thích ở `handbook.ts`.
- Thử [luồng Info](testing.md#sổ-tay-sinh-tồn-dev) và báo đường dẫn cụ thể. Xem [quy trình trên Info](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/tai-lieu/quy-trinh).

## Luồng một thao tác

```mermaid
flowchart LR
  Input["Chuột, cảm ứng, phím"] --> Main["main.ts"]
  Clock["Đồng hồ"] --> Session["app/session.ts"]
  Main --> Session
  Session -->|POST| Server["Axum"]
  Server -->|Đọc và ghi theo revision| DB[("PostgreSQL")]
  Server -->|Game.apply| Sim["simulation"]
  Sim -->|Kết quả| Server
  Server -->|Snapshot| Session
  Session -->|sync| Main
  Main --> Scene["Three.js và WebGL2"]
  Main --> HUD["HUD và cửa sổ trong game"]
  Main --> Sound["Web Audio"]
```

Khi mở trang, [main.ts](../web/src/main.ts) tải trạng thái ban đầu và chuẩn bị các model cần dùng. Client dùng bảng giá do máy chủ trả về. Dựng hình chạy độc lập với tốc độ gửi lệnh.

Khi xây sàn, [placement.ts](../web/src/game/placement.ts) hiển thị ô hợp lệ. Rust tạo công trường và giữ công thức. NPC đi tới kho lấy hàng, mang tới ô liền kề rồi thi công. Chỉ khi Rust xác nhận hoàn tất, client mới dựng sàn thật.

## Phân chia trách nhiệm

- `web/src/main.ts` kết nối phiên chơi, cảnh 3D, HUD và sự kiện âm thanh. `game/` chỉ có dữ liệu, mô tả và logic hiển thị. `scene/` ghép địa hình, model và hiệu ứng. `ui/` và `models/` hoạt động độc lập. `scripts/check-architecture.mjs` kiểm tra chiều phụ thuộc khi chạy `npm run check`.
- `crates/simulation/src/` tách nghề trong `catalog.rs`, hồ sơ và sức chứa hành trang trong `crew.rs`, nhu cầu và nhịp mô phỏng trong `lifecycle.rs`, chọn việc và giao hàng trong `tasks.rs`, kho trong `economy.rs`. `salvage.rs` điều khiển vật trôi và bơi, `construction.rs` điều khiển công trường. `orders.rs` tính nguyên liệu, công và đóng góp. Giá và thời gian được đọc từ [default.toml](../config/balance/default.toml).
- `crates/server/src/main.rs` khởi động dịch vụ, `api.rs` xử lý HTTP và [crates/storage](../crates/storage/) phụ trách PostgreSQL, bao gồm kiểm tra phiên bản khi ghi.

## Phạm vi 0.1

- `crates/simulation` chứa trạng thái, chi phí và luật mô phỏng thuần Rust. Một bước là 3 phút trong thế giới. Một ngày đủ 480 bước kéo dài 8 phút ở tốc độ 1×. Hành trình bắt đầu lúc 08 giờ. Thanh tiến độ nghề được đặt lại khi đổi việc, kinh nghiệm từng nghề được giữ.
- `crates/server` dùng Axum, Tokio và SQLx với PostgreSQL qua Unix socket. [Đăng nhập bằng mã](accounts.md). GET `/api/world` trả trạng thái và bảng chi phí. POST nhận `{revision, action}`. Máy chủ chạy luật rồi cập nhật khi phiên bản lưu trùng khớp. HTTP 409 báo xung đột, HTTP 422 báo lệnh không hợp lệ. Dữ liệu mới được ghi ở lệnh thành công đầu tiên.
- `web/src/app/` tách kết nối API, hàng đợi lệnh và đồng hồ. Trình duyệt chủ động yêu cầu bước mới khi tab đang hoạt động. Không dùng cơ chế này làm đồng hồ chung cho nhiều người chơi.
- `web/src/game/types.ts` mô tả hợp đồng dữ liệu. Thứ tự [21 vật tư](materials.md) phải khớp giữa `stock`, `extra`, `cargo` và `goods`. Mỗi ô kho chứa 10 cá, 5 ván chằng dây, phao vướng hoặc bó tre, 20 bó cành hoặc mắt lưới hoặc 99 món cùng loại khác. Trước khi thay đổi thứ tự hoặc kiểu của trường đã lưu, cần tăng phiên bản định dạng và chuyển đổi dữ liệu cũ.
- `web/src/scene` dựng hình bằng Three.js WebGL2. Các ô sàn dùng chung hình học và vật liệu. Ba nhóm khung, tấm gỗ có vân và dây buộc được cập nhật khi thay đổi bố cục. Bè lấy mẫu sóng tại các ô sàn để tính độ nhô và nghiêng. Nhân vật, công trình, bóng tiếp xúc và ô xem trước đi cùng bè. Camera trực giao giữ hướng nhìn ổn định. Ma trận bóng đổ được lưu theo hệ tọa độ của bè.
- `web/src/terrain/ocean` dùng bốn sóng Gerstner chung cho shader, bè, mưa và vật trôi. Đường viền bè cập nhật khi bố cục đổi. Vệt bọt trôi theo gió rồi tan dần trên lưới 224×224 cập nhật 15 lần mỗi giây. Vớt đồ và xây sàn tạo sóng lan và nước bắn sau khi máy chủ xác nhận.
- Phản chiếu dùng ảnh có cạnh dài 384 px, cập nhật khoảng 8 lần mỗi giây và khi thay đổi góc nhìn. Đàn cá 3D dùng một lệnh vẽ vào lớp dưới nước với cạnh dài 768 px. Shader lấy màu và độ sâu từ lớp này để tính khúc xạ và hấp thụ ánh sáng. Vệt sáng dưới nước được mô phỏng bằng hai lớp hoa văn chuyển động. Cường độ lóe sáng, bọt mảnh và mưa thay đổi theo kích thước hiển thị.
- [Hải lưu Rust](../crates/simulation/src/voyage.rs) lưu thời gian trong vùng với luồng xorshift32 riêng. Chọn đều một vùng khác và thời lượng 960–2400 bước. Không có bộ đếm chặng. Mỗi bước cập nhật vùng trước khi sinh vật tư mới. `Balance::drift_items` lọc những ID có trọng số dương cho GET. Bảng Vùng biển chỉ nhận ID. Không lưu lịch sử dài dần. [Cảnh biển](../web/src/scene/voyage.ts) giữ hệ tọa độ gắn với bè để đường đi, thao tác chọn và sóng cùng gốc. Dải màu và [cụm cảnh hai lớp](assets.md#cảnh-quan-vùng-biển) trôi cùng chiều +X, 0,39 ô mỗi bước. Dự đoán tối đa 1,5 bước để tránh khựng giữa các phản hồi. [Bọt và sóng](assets.md#chuyển-động-của-bè) đi theo 90% hành trình cộng gió nhẹ. Đây là tốc độ hiển thị, thời gian qua vùng và vật trôi vẫn do Rust quyết định. Mỗi bên có dải gần và xa, mỗi dải dùng lại 10 vị trí. Shader đỉnh tính khoảng cách đến dải gần. Độ sâu khúc xạ bổ sung bọt tại giao tuyến cây, đá và phế tích với nước. Lọc cụm chìm ngoài camera bằng hộp giới hạn cục bộ. Vật tư có tọa độ tương đối riêng trên máy chủ. Shader trộn màu, độ trong và độ gợn theo khoảng cách đến ranh giới. Đổi cặp màu khi cả hai ranh giới ở ngoài tầm nhìn. `passage` lặp theo chu kỳ texture để giữ độ chính xác.
- `web/src/scene/weather.ts` tính mây, mưa và gió theo vùng biển và thời gian. Giữ công thức mây khớp với `crates/simulation/src/wellbeing.rs`. Rust tính nhiễm lạnh theo vùng và thời điểm đầu bước, ngưỡng mưa lớn 0,82. Chỉ phía hiển thị nội suy theo khung hình. Gió chi phối khói, mưa và vệt bọt. Mưa và gợn nước khi giọt chạm biển dùng chung một lệnh vẽ.
- `web/src/ui` chứa HUD, cửa sổ và xử lý lựa chọn. [Hình SVG và các hàm vẽ](assets.md#thay-hình-hud) nằm trong `ui/assets/`. Vite nhập icon theo tên tệp. Chân dung dùng trạng thái từng người, còn tiêu đề ghép các biểu tượng trên nền hải đồ. Dữ liệu gameplay lấy từ phản hồi máy chủ. Bảng điều khiển và mô hình dùng chung lệnh.

## Phản hồi trong game

HUD lấy giá, số lượng và công nghệ từ dữ liệu do máy chủ trả về. Trên DEV, thẻ Thành viên dùng chân dung, cấp nghề, thanh sức khỏe và trạng thái. Tiến độ thi công gắn với ô sàn. Mưa dùng chung tín hiệu với hiệu ứng trên biển.

Lượt vẽ HUD trực giao chạy ngay sau cảnh chính, không đi vào phản chiếu hay bóng. Vùng đồ họa có bộ nhớ đệm theo kích thước, DPR và nội dung; nhãn công trường chỉ di chuyển nên không cần tải lại texture. Nút HUD không phải DOM. Ngoài canvas có [màn mở hải trình](hud.md#màn-mở-hải-trình), thông báo cho công cụ đọc màn hình và nút tải lại khi không thể khởi động. JSON dữ liệu giữ nguyên. Phản hồi vớt, xây, công nghệ chỉ xuất hiện sau khi máy chủ xác nhận. Âm thanh thao tác bật sau tương tác đầu tiên và có thể điều chỉnh trong Cài đặt. Xem [nguồn hiệu ứng và giấy phép](assets.md#nguồn-hiệu-ứng-âm-thanh).

Trên DEV, [controller.ts](../web/src/ui/canvas/controller.ts) tách việc mở bảng khỏi đồng hồ và vòng vẽ. Bảng chặn tương tác với vật thể bên dưới, giữ cụm điều khiển thời gian. [motion.ts](../web/src/ui/canvas/motion.ts) dùng thời gian thực, cập nhật tọa độ và độ mờ của các vùng đã vẽ. [canvasUi.ts](../web/src/render/canvasUi.ts) ghép từng lớp trong một lượt vẽ, chỉ gửi lại ảnh khi nội dung, kích thước, bố cục atlas hoặc tài nguyên thay đổi. Khi tạm dừng, HUD yêu cầu vẽ thêm đến hết hiệu ứng. Thiết lập giảm chuyển động của hệ điều hành bỏ qua các hiệu ứng này.

[Phân trang](../web/src/ui/canvas/pagination.ts) nhận chiều cao từng hàng sau khi đo chữ và giá vật tư. Các ô cùng lưới được đo theo hàng ngang. `keepNext` giữ tiêu đề với nội dung tiếp theo nếu đủ chỗ. `breakBefore` bắt đầu một nhóm trên trang mới. Trang dài nhất quyết định dung lượng texture dự phòng. Nội dung đổi tại chỗ. [motion.ts](../web/src/ui/canvas/motion.ts) co giãn thân bảng theo trang đang xem trong 175 ms, giữ mép dưới cố định ở màn dọc hoặc thấp dưới 480 px và giữ tiêu đề cố định ở màn ngang lớn. Các vùng chạm dịch chuyển theo hình vẽ. WebGL chỉ thay đổi phần texture được hiển thị trong lúc co giãn. Chế độ giảm chuyển động đổi chiều cao ngay. [chartPage.ts](../web/src/ui/canvas/chartPage.ts) chỉ vẽ, đăng ký vùng bấm và lập thứ tự Tab cho các hàng hiện tại.

- [commandBar.ts](../web/src/ui/canvas/commandBar.ts) giữ nhãn, biểu tượng và phím tắt của năm nút chính. [feedback.ts](../web/src/ui/canvas/feedback.ts) hiện gợi ý theo ngữ cảnh và lượng kho tăng ròng ở lần giao hàng. [cargoTiles.ts](../web/src/ui/canvas/cargoTiles.ts) vẽ ô đồ, lệnh thu hồi, chi phí nghiên cứu và bản đồ công trường. Các vùng này dùng cùng tọa độ vẽ và nhận đầu vào.
- [buildPlan.ts](../web/src/ui/canvas/buildPlan.ts) vẽ ô hình và nội dung chi tiết mẫu xây. [detailWindow.ts](../web/src/ui/canvas/detailWindow.ts) quản lý khung, lớp che và vùng tương tác chung với cửa sổ vật phẩm. Lệnh `planN` chỉ mở chi tiết. `placeN` kiểm tra lại mẫu đang xem và vị trí còn trống trước khi chuyển sang ngắm ô. [floorPlan.ts](../web/src/ui/assets/floorPlan.ts) chỉ minh họa sàn bè trên giấy. [workCard.ts](../web/src/ui/canvas/workCard.ts) dùng số đã lắp/cần của công trường, giữ vùng điều phối riêng và chuyển sang hai hàng ở màn ngang thấp.
- [deck.ts](../web/src/ui/canvas/deck.ts) xếp nhãn công trường sau khi biết vị trí các nút. Nhãn ưu tiên ô đang chọn, bỏ nhãn va chạm, vẫn giữ điểm chọn 3D và lưới công trường. [viewport.ts](../web/src/render/viewport.ts) nội suy lệnh camera rời trong 225 ms bằng thời gian thực của vòng vẽ. Kéo hoặc chụm sẽ kết thúc nội suy ngay.
- Tuân theo [quy chuẩn HUD và thao tác](hud.md). Dùng [inventorySlots.ts](../web/src/ui/canvas/inventorySlots.ts) cho ô đồ. Dùng `detailWindow.ts` cho chi tiết có lớp che. Tách khóa chọn đối tượng khỏi khóa thực hiện lệnh, giữ ID đối tượng và nguồn để kiểm tra lại khi xác nhận. Ô trống và nút khóa không được vào thứ tự Tab hay gửi lệnh.
- [itemWindow.ts](../web/src/ui/canvas/itemWindow.ts) đọc lớp trên cùng của `layers` theo nguồn, ID vật tư và số thứ tự chồng cùng loại. Khung cha vẫn cập nhật. `world.ts` vẽ lớp chi tiết trên nhân vật 3D bằng atlas riêng khởi tạo khi cần. Lớp này nhận chạm, phím và Tab, giữ đồng hồ hoạt động. Đóng một lớp phải giữ người, tab, trang và trả tiêu điểm nếu ô vẫn còn.
- Khi thêm vật tư, khai báo khóa, tên và mô tả ở [materials.ts](../web/src/game/materials.ts), thêm icon `salvage-<mã>.svg` và model cùng mã. Giữ sức chứa chồng và tải trọng đồng bộ với `crew.rs` trong [inventory.ts](../web/src/game/inventory.ts) để kho, kiện trôi và túi cá nhân nhận cùng hình. Giá xây, giải mã, di chuyển luôn lấy từ cấu hình dữ liệu. Chỉ gửi lệnh qua luồng phiên chơi hiện có.

## Hiệu năng và giới hạn

Bản release được thử bằng Chrome headless, ANGLE trên Intel UHD Graphics CML GT2. Cảnh mở đầu 1440×900 đạt khoảng 59 FPS trong mẫu đo ngắn với sàn ván ghép, 26 lệnh vẽ và 84.269 tam giác ở một khung hình thường khi trời quang. Các khung hình cập nhật phản chiếu hoặc có mưa, nước bắn cần thêm lệnh vẽ. Chrome mô phỏng chạm ở 390×844 và 844×390 với DPR 2 cũng dùng GPU này. Cần đo riêng trên Android và iOS trước khi xác định cấu hình tối thiểu.

Đọc `document.querySelector('canvas').dataset.stats` khi đang chơi để xem số liệu trong cửa sổ đo gần nhất. Độ phân giải giới hạn ở DPR 2 và khoảng 3,25 triệu điểm ảnh, tự điều chỉnh theo FPS. Cảnh tĩnh khi tạm dừng chỉ vẽ lại khi cần. Vite cảnh báo gói Three.js trên 500 kB. Gói này được tách riêng để lưu đệm và truyền dưới dạng gzip khoảng 145 kB.

DEV có 25 ô gốc và lưới 11×11. Ba người di chuyển theo trạng thái Rust. `crewMotion.ts` nội suy giữa các bước, [boarding.ts](../web/src/scene/boarding.ts) tách hai pha ngang và đứng quanh phao. [actions.ts](../web/src/models/characters/animation/actions.ts) chọn động tác và điều khiển lớp trang bị ở từng tay sau khi hòa tư thế. Xem [cách thêm hoạt ảnh](avatars.md#đạo-cụ-theo-hành-động). `gatheringNet.ts` dựng các mắt lưới hình thoi trong một `InstancedMesh` cho mỗi người. Dây rút chạy giữa `RightGrip` và `LeftGrip` lúc vơ. Chỉ tạo lưới khi NPC đã xuống nước và đang đón vật trôi, vơ món hoặc bơi về với hàng thu gom (`returning` và `packages > 0`). Chỉ bơi, có hàng trong túi hoặc có nghề thu gom đều không đủ để hiện lưới. Lúc leo lên, lưới thu lại theo độ ngập. Độ võng và hướng kéo tính theo tư thế, tải, vị trí vật trên sóng và thời gian mô phỏng. `drift.ts` bám sóng và chọn model theo ID vật tư. Rust quyết định mục tiêu, lượng và giao hàng. Client dựng nhịp vơ từ thay đổi `packages`, `cargo` và mục tiêu trước đó, không phụ thuộc chuỗi mô tả công việc. `colony.ts` phân phối thao tác nhân vật và vật trôi.

### [Kế hoạch vượt biên và lên tầng](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/mo-rong-be) · chưa áp dụng

- Dùng địa chỉ ô `(tầng, x, z)` chung cho hình ngắm, máy chủ và lưu trữ. Cấp mã ổn định cho từng đối tượng. `siteKey` hiện trùng tại (0,6) và (1,−5). Tách ô sàn khỏi tọa độ mặt nước tính theo cm. Thử phân cụm 16×16 với phép chia làm tròn xuống ở phía âm. Chỉ lưu cụm có dữ liệu, thêm chỉ mục ô và lưu tuyến theo phiên bản bố trí. Chọn kho bằng chi phí đường đi kể cả thang.
- Thay biên cố định ở `construction.rs`, `refit.rs`, `scoop.rs`, `salvage.rs`, `current.rs`, `game/placement.ts` và `game/sites.ts`. Chỉ boong sát nước chi phối thủy động, lối bơi và điểm thu gom. Thử sinh vật trôi ở trước mũi, ngoài màn hình, kiểm tra đường trôi đã dự báo khi đang ghép sàn. Tránh quét toàn khung rỗng hoặc khởi tạo lại cả bè sau từng thay đổi.
- `input/picking.ts` cần lọc ô và NPC theo tầng. Kiểm tra phạm vi bóng, bọt và mặt nạ thân bè khi camera rời gốc. Đo bộ nhớ, số lượt vẽ, khung hình và chi phí đường đi theo hình dạng bè, số dân và số tầng. Cần đo cả phản hồi và ghi dữ liệu vì máy chủ còn tuần tự hóa toàn bộ trạng thái.
- Chỉ đổi định dạng 11 khi thực sự triển khai. Dữ liệu trước đây thuộc tầng gốc, giữ nguyên vị trí và tham chiếu. Thử migration trên bản sao, lưu rồi đọc lại. Thử xóa thang duy nhất, tháo điểm đỡ khi trên có nhà, vận chuyển qua thang và hai công trường có chung tọa độ ngang.

### HUD nhân vật trên DEV

- Khi chọn NPC trong cảnh, `world.ts` chiếu vị trí người đang chọn sang tọa độ màn hình. `controller.ts` giữ nút thông tin tại chỗ trong lúc nhấn. `deck.ts` phối hợp nút với HUD thường.
- `character.ts` dựng thẻ đội, khung trang bị và bốn tab. `rpgFrame.ts` đặt vùng chạm và hình vẽ cùng hệ tọa độ. `rpgTabs.ts` phụ trách nội dung và `equipmentArt.ts` vẽ các ô đồ. Năm ô trang bị chỉ hiện hình và khóa, bị loại khỏi thứ tự Tab. `fromTeam` xác định đích quay lại.
- `scene/characterStage.ts` tạo bản xem riêng của `survivor` theo nhu cầu trên cùng renderer. Vùng hiển thị bám theo vị trí khung đã nội suy, không dùng WebGL context thứ hai. Chỉ vẽ người đang mở với trang phục cơ bản. Giữ phụ thuộc một chiều qua hợp đồng `HudFrame`. Chưa có đảo, chiến đấu hoặc AI phe đối địch.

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
| Công trình | Thêm ID mới ở cuối bảng `build` và `build_ticks`. Đăng ký hình thái và vật cản theo [quy chuẩn model](assets.md), tên và icon, rồi đưa ID vào `BUILDABLE` sau khi duyệt. ID 1–3 dành cho dữ liệu cũ. |
| Nghề hoặc nhu cầu | Thêm ID mới và mô tả nghề trong `PROFESSIONS`, khai báo năng khiếu, công cụ, nhánh và tác dụng thật. Hồ sơ tự nới mảng XP và kỹ thuật. HUD đọc tên, icon, kỹ thuật từ GET. Bổ sung cách đánh giá và thực hiện việc ở `tasks.rs`. |
| Vùng biển | Giữ ID cũ. Mở rộng `voyage.rs` và trọng số trong `salvage.rs`, tên trong `catalog.ts`, mô tả trong `panels.ts`, minh họa `regionBanner.ts`, màu nước trong `scene/voyage.ts`, đăng ký biến thể trong `models/props/seascape.ts` và tách model vào `models/props/seascape/`. Kiểm tra chuyển tiếp, tải lại và dữ liệu cũ. |
| Loại lệnh | Cập nhật `Action` ở Rust và TypeScript, `Game::apply`, nơi gửi, phản hồi sau xác nhận, `audio/cues.ts`, tài liệu API và bài thử từ chối lệnh |
| Chỉ thay hình hoặc âm thanh | Theo [quy trình asset](assets.md), giữ nguyên ID và kiểm tra ở kích thước thật. Nếu thay mô hình bè, kiểm tra điểm tiếp xúc với nước và khung chọn |

Giữ các ID đã lưu ổn định. Đồng bộ [luật chơi](gameplay.md) và [API](api.md) khi thay giá, định dạng hoặc thứ tự. Chạy [bộ kiểm thử](testing.md) trên DB tạm trước khi [triển khai](../deploy/README.md).

### Ghép công việc với công trình sau khi duyệt

1. Tách việc **dựng công trình** khỏi việc **vận hành**. Mọi công trình dùng nghề xây dựng lúc thi công. Chỉ thêm nghề khác nếu thao tác vận hành thực sự cần chuyên môn khác.
2. Cho mô-đun của công trình sở hữu lệnh, đầu ra và điều kiện hoạt động. Có thể dùng một [WorkOrder](../crates/simulation/src/orders.rs) cho mỗi đơn vị thành phẩm. `remaining` là số còn cần vận chuyển, `missing` kiểm tra mốc kế, `advance` chỉ được gọi khi có người tại chỗ. Giữ đơn vị công đã hoàn thành khi đổi thợ. Chưa có hàng đợi sản xuất đang chạy.
3. Dùng cơ chế chọn việc để giữ chỗ, giao hàng và trả lại hàng chưa dùng khi hủy. Chỉ cấp đầu ra và XP một lần khi hoàn thành. Không tạo sản lượng theo thời gian chỉ vì đã có model.
4. Kiểm tra công trình dở dang, thiếu đầu vào, mất người giữa chuyến, đổi ca, kho đầy, lệnh trùng, tốc độ 1×/3× và tải lại. Kiểm tra [API](api.md), [thử trên trình duyệt](testing.md) và bản sao DB trước khi phát hành.

[Luật lưới](../crates/simulation/src/scoop.rs) xét vật cắt qua miệng khi dòng cập nhật. Lưới chứa hàng riêng, không tạo lệnh sản xuất. Bộ điều phối chọn việc dỡ theo nghề Thu gom, giữ tiến độ trên món rồi chuyển sang đường giao kho hiện có. Đồng bộ kiểm tra mạn ngoài trong `construction.rs` và `game/placement.ts`.
