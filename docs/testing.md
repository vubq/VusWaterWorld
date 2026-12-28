# Kiểm thử và xác minh bản build

[Trang chính](../README.md) · [API và dữ liệu](api.md) · [Vận hành dev](../deploy/README.md)

Các lệnh dưới đây chạy từ gốc repo trong Bash. Dùng một DB tạm cho mọi thao tác có ghi dữ liệu. Các bài thử có lệnh **Chơi lại**.

Trong phần đăng nhập của `python tests/smoke_local.py`, thử nhập mới khi đã có mã tự điền, dán trọn mã ngắn hoặc dài có gạch nối, sửa vùng chọn và kiểm tra mặt nạ. Dùng mã thử sinh tại chỗ với sự kiện dán giả lập. Không chép mã tài khoản thật vào clipboard của máy thử. Chỉ được đăng nhập sau khi nhấn nút.

## Mở rộng bè

Sau khi build, chạy `python tests/smoke_local.py --expansion` trong môi trường Playwright. Dùng PostgreSQL tạm kiểm tra đặt công trường qua cạnh cũ, tải lại, kéo camera và WebGL2 với 441 và 1.681 ô. Đối chiếu ảnh toàn cảnh, lúc kéo và góc mặc định. Số FPS là mẫu tại thời điểm đọc trên trình duyệt máy thử. Đo lại trên phần cứng di động trước khi nâng hạn mức. Chạy thêm `python tests/models.py` để kiểm tra mốc lắp và model thay thế.

## [Kiểm tra mục tiêu 60 FPS](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/hieu-nang-60)

Dùng dữ liệu tạm như `tests/expansion.py`. So cùng camera, độ phân giải, thiết bị, số người, trạm, vùng biển, mức zoom, thời tiết và tốc độ. Khóa tỉ lệ điểm ảnh trong từng phép đo. Đo bản gốc, thử một thay đổi, quay lại bản gốc. Với mặt nước, thử `mesh.renderOrder = 1` trên bản sao cục bộ rồi kiểm tra vật che, khe ván, va chạm mặt nước và HUD. Đọc điểm ảnh để so sánh trong lượt riêng, tránh làm chậm lượt đo.

- Ghi khoảng cách các khung bằng đồng hồ trình duyệt, trung vị, phân vị 95 và 99, số khung trên 33 ms. Nếu có `EXT_disjoint_timer_query_webgl2`, đọc bất đồng bộ và bỏ mẫu mất đồng bộ. GPU, CPU và máy chủ có thể chạy chồng thời gian. Tách bước Rust cùng dự báo khỏi lưu DB và truyền mạng.
- Đo nhanh chỉ để chọn hướng. Trước khi công bố đạt ổn định, làm nóng rồi đo 3 lượt 60 giây trên mỗi cấu hình, so bè nhỏ và lớn, nhìn gần, xa, kéo camera, mưa, khu có nhiều cảnh vật, thiết bị di động thật. Ghi nhiệt và mức giảm chất lượng.

## Kiểm tra mã và build

```sh
npm ci
npm run check
npm run build
```

| Lệnh | Nội dung kiểm tra |
| --- | --- |
| `npm run check` | TypeScript, [quy tắc phụ thuộc](../scripts/check-architecture.mjs), [kiểm thử client](../tests/client.test.mjs), kiểm thử Rust và Clippy với cảnh báo là lỗi |
| `node --experimental-strip-types --test tests/client.test.mjs` | Ô xây, đồng hồ, ID model, hàng đợi, âm thanh, sóng và bọt biển, thời tiết, camera, chỉ số nhân vật |
| `node scripts/cargo.mjs test -p simulation --locked` | [Thu hồi, điều phối, xây, 30 ngày sinh tồn, học nghề, hoàn vật tư, 4 ô túi, khóa trang bị, đi biển và tính nhất quán theo tốc độ](../crates/simulation/tests/game.rs) |
| `node scripts/cargo.mjs test -p server --locked` | Kiểm tra mã đăng nhập và cấu hình DEV |
| `npm run build` | Biên dịch web, tạo bản gzip cho JS/CSS, biên dịch Rust release. Chưa chạy thử trình duyệt ở bước này |

HUD dùng cùng bề mặt WebGL với game. Bài smoke thao tác bằng tọa độ canvas và đối chiếu trạng thái máy chủ, không dùng DOM giả cho nút. Khi sửa HUD, kiểm tra 27 icon SVG ở thanh tài nguyên và trong bảng, biểu cảm của cả ba thành viên, các góc khung, kim la bàn khi xoay, tooltip hover/Tab/nhấn giữ ở menu dưới, và hai font `Baloo 2 Variable` + `Signika Variable` với dấu tiếng Việt. Bản build không cần bước đóng gói PNG và không được kéo WebP HUD cũ vào `web/dist/assets/`.

Luồng HUD trên DEV cần thử cả phím tắt, giữ nút kỹ năng khóa, quay lại đúng trang cài đặt, nhận hàng trong kho, góc quay và tình huống mất kết nối ở màn hình ngang. Bài smoke tạo mười công trường trong tài khoản cục bộ 320 px để kiểm tra nhãn khi thu nhỏ, ký hiệu ô, mở đúng công trường và thoát xác nhận bằng Esc. Khi đổi bố cục, thử cả màn hình có lề an toàn, kiểm tra va chạm vùng chạm và kích thước nút chính tối thiểu 44 px.

## Kiểm thử môi trường

`npm run check` kiểm tra định dạng JSON, mã và cấu hình. Trình chạy cô lập kiểm tra thêm PostgreSQL, từ chối sai môi trường, cách ly tài khoản, khôi phục snapshot và chặn ghi phiên bản cũ. Trước khi triển khai, thử đọc và mã hóa lại từng hành trình trên DB khôi phục từ bản sao.

## Kiểm thử trình duyệt

Sau khi build, chạy trình khởi động cô lập. Nó **tự tạo** cụm PostgreSQL rỗng, chỉ có Unix socket trong thư mục tạm và địa chỉ loopback riêng, kiểm tra môi trường local cùng PID đang lắng nghe trước khi cho trình duyệt nhận lệnh. Không trỏ smoke vào DEV, production hoặc ván mở sẵn.

```sh
venv=$(mktemp -d)
python3 -m venv "$venv"
"$venv/bin/pip" install playwright
"$venv/bin/playwright" install chromium
"$venv/bin/python" tests/smoke_local.py
"$venv/bin/python" tests/models.py
```

- [smoke.py](../tests/smoke.py) trong [trình chạy cô lập](../tests/smoke_local.py) thao tác bằng tọa độ thật trên 1440×900, 390×844 và 844×390. Kiểm tra thêm kích thước hẹp 320×640, 667×375, lật trang bằng nút, phím và vuốt ngang, vùng chạm chính ≥44 px, ghi/lưu/tải lại và từ chối phiên cũ. QA dùng vùng vẽ chỉ đọc để tìm nút; mỗi lệnh đi qua sự kiện chuột, bàn phím hoặc cảm ứng, không có DOM thay thế. Test lỗi 409/mất kết nối/WebGL và thử lại. Ảnh kiểm tra opening-*, build-*, compact-* hoặc failure-* ở QA_OUT, mặc định thư mục tạm.
- [models.py](../tests/models.py) tự khởi động Vite trên cổng cục bộ khả dụng, dùng API giả trong bản sao tạm. Test tạo GLB mẫu, kiểm tra model chưa liên kết, model hỏng, dùng chung hình học và số lần tải. Bài thử hiện giả định danh sách liên kết ban đầu rỗng. Khi tích hợp GLB thật lần đầu, cập nhật fixture để tiếp tục kiểm tra độc lập.
- `GAME_URL` chỉ dùng cho smoke. Cả hai script hỗ trợ `CHROME_PATH` và `CHROME_FLAGS`. Mặc định chạy Chromium với SwiftShader. Nếu đã có Chrome tương thích, có thể đặt `CHROME_PATH` tới tệp thực thi và bỏ bước cài Chromium. Để đo GPU trên máy Linux có màn hình đồ họa, có thể dùng `CHROME_FLAGS='--enable-gpu --use-gl=angle --use-angle=gl'` và xác minh GPU thực tế được dùng.

### Thử nhà ở

Sau `npm run build`, chạy `python tests/smoke_local.py --housing` trên PostgreSQL tạm. Kiểm tra đặt lều từ Kết cấu, giữ vật tư khi mới đặt, tải lại lúc xây dở, ngủ, so 3/0, 3/2 và 3/4, kiểm tra ô trống, mở chân dung người ngủ, quay lại lều trên PC và hai hướng điện thoại. `tests/models.py` kiểm tra qua cửa hai hướng, tạm dừng và tải lại. Kiểm thử Rust trong `housing.rs` đo hồi mệt, bảo vệ lối đi, dời và tháo nhà.

### Kiểm tra HUD và thao tác

`loading_screen` trong [smoke.py](../tests/smoke.py) giữ chậm rồi cho tải hoặc chặn bộ chữ tiếng Việt của Baloo 2 trong hai phiên trình duyệt mới. Kiểm tra bốn tệp font được tải trước, không vẽ chữ sớm, không nhận thao tác khi còn tải, chế độ giảm chuyển động và kiểu chữ ngay lần vẽ đầu. Khi sửa [màn mở hải trình](hud.md#màn-mở-hải-trình), giữ phản hồi kiểm tra phiên để so ảnh dọc, ngang rồi cho tải tiếp để thử chuyển vào game.

Đối chiếu [quy chuẩn HUD](hud.md) khi thêm hoặc thay một màn hình. Ghi lại ảnh trước và sau thao tác trên tài khoản thử. Phân biệt tình huống đã chạy tự động với phần quan sát thủ công.

| Thử trên tài khoản cục bộ | Điều kiện đạt |
| --- | --- |
| Nhìn lần đầu ở 320×640, 390×844, 844×390 và 1440×900 | Nhận ra đối tượng bằng hình. Không phải đọc danh sách, không tràn dấu tiếng Việt hoặc che nút. Vùng chạm chính ≥44 × 44 px CSS. |
| Mở Xây dựng → hình sàn → chi tiết → Đặt xây → thoát ngắm | Lưới chỉ hiện hình. Chi tiết mới hiện gỗ, dây và Có / Cần. Chưa chọn ô thì chưa có công trường. Không trừ vật tư. Thiếu gỗ vẫn cho lập kế hoạch, hết vị trí thì khóa lệnh. |
| Mở kho, túi hoặc kiện → chọn món, để thời gian chạy | Chi tiết đúng nguồn, cập nhật số và báo khi món đã chuyển đi. Không bấm xuyên xuống khung cha hoặc biển. Kiểm tra cả khi tốc độ đang bằng 0. |
| Dùng chuột, Tab, Enter, Esc, chạm và nhấn giữ | Gợi ý không tự ra lệnh. Dấu chọn bàn phím nhìn rõ, không xuất hiện viền trình duyệt sau chạm. Đóng chi tiết trả đúng người, tab, trang và ô nếu còn. |
| Lật trang dài sang ngắn, xoay màn hình, thử giảm chuyển động | Đổi nội dung tại chỗ, khung không chớp mất, mép neo và vùng chạm khớp với hình. Không phụ thuộc hover hay màu để hiểu cảnh báo. |
| Kiểm tra chức năng còn khóa | Tab bỏ qua ô khóa. Chạm vào không gửi lệnh hay trừ vật tư. Khi mở tính năng RPG sau này, kiểm tra xem trước, hủy, thiếu điểm, túi đầy, thao tác lặp và phản hồi máy chủ. |

### Kiểm tra chuyến thu gom

- `tests/models.py` gắn model thử vào hai tay của cả ba NPC, kiểm tra trang bị khi đổi việc, thay hoặc tháo đồ dưới nước, giao hàng, nghỉ, gõ búa và chờ vật tư. Thử hủy chuyến ở cùng tick trong lúc tạm dừng. Chạy thêm `tests/avatars.py` để kiểm tra xương, trang phục và clip GLB.
- `tests/models.py` lấy mẫu chuyển động có rig ở hai mạn bè ban đầu và sau khi nối sàn. Kiểm tra vị trí ướt nằm ngoài phao, hai góc lưới tại tay khi xòe và khi túm, chuyển tốc độ, tạm dừng và vớt bằng tay từ sàn. Thử cả bơi việc khác, gọi về tay trắng, tải lại giữa chuyến và giao hàng.
- Trên tài khoản thử, theo dõi NPC ra mạn tay không, lưới hiện khi xuống nước vớt, thu lại trước khi lên bè. Kiểm tra người đi đến kho và giao hàng tay không. Chọn món sát mạn và món xa. Kiểm tra 1× và 3×, gọi về giữa chuyến, túi gần đầy và tải lại ván đang bơi.
- `crates/simulation/tests/game.rs` kiểm tra từng đơn vị, ba lượt vơ liên tiếp, số dư kho, hồi phục dữ liệu, sàn nối dài và sinh tồn 30 ngày.

### Kiểm tra nhân vật

Dùng tài khoản thử cục bộ. Chạm NPC trên bè, xác nhận chỉ hiện nút thông tin. Mở khung và xoay 3D. Thử từ thẻ Thành viên, chuyển đủ bốn tab, chọn ô túi rồi quay lại hai lần. Kiểm tra thời gian vẫn chạy, avatar không cắt tóc, các ô không chồng và HUD giữ tiêu điểm bàn phím. Kiểm tra 5 ô trang bị có khóa, chỉ nút xoay hoạt động. Khi NPC đã giao hàng, mở Túi và chạm thức ăn, nước. Kiểm tra đóng chi tiết bằng chạm ngoài, × và Esc vẫn ở đúng người và tab. Mở Kho, chọn vật phẩm bằng Tab và Enter, nhấn Esc để kiểm tra trả tiêu điểm. Kiểm tra mép dưới Cài đặt đứng yên khi đổi trang trên điện thoại dọc và ngang.

### Kiểm tra trên thiết bị

| Tình huống | Điều cần quan sát |
| --- | --- |
| Lật trang trong Cài đặt | Bấm Tiếp rồi quay lại giữa chừng. Tiêu đề đứng yên, bảng luôn rõ, mép dưới đổi hướng từ chiều cao hiện tại và hai mũi tên bấm được đúng vị trí. Bật giảm chuyển động để kiểm tra chiều cao đổi ngay. |
| PC, màn hình dọc, ngang và màn hình hẹp 320 px | Chữ tiếng Việt (Baloo 2 + Signika) đủ nét, nút không đè nhau trên nhiều kích thước màn hình, bảng dài giữ nguyên hàng khi đổi trang, trang ẩn không có vùng bấm, kéo âm lượng không lật trang, nút đóng còn trong tầm bấm |
| Tooltip menu dưới và khung chi tiết | Rê chuột, bấm Tab hoặc nhấn giữ trên cảm ứng hiện đúng tên nút, nổi trên la bàn/camera và không mở nhầm bảng. Chạm mục trong Kho đồ hoặc Nghiên cứu cập nhật đúng khung chi tiết |
| Chạm, kéo, chụm và xoay màn hình | Kéo hoặc chụm không vớt nhầm. Tâm bè, góc nhìn và vị trí chọn khớp nhau |
| Vật trôi qua khung | `node scripts/cargo.mjs test -p simulation --lib approach_matches` đối chiếu 800 bước. `tests/models.py` thử 3 cỡ màn × 3 mức zoom × 8 góc, di chuyển hai trục, tạm dừng, giữ model và tái sử dụng vị trí. `tests/smoke_local.py` đối chiếu GET/POST, chặn chọn trước khi đến. |
| Khoảng cách vật trôi | `node scripts/cargo.mjs test -p simulation drift_spacing` chạy 4.800 bước qua hai lần mở rộng bè, kiểm tra khi tải lại. `tests/models.py` đo bán kính cả 12 hình, thử hai dãy ván ở sóng mạnh qua 720 khung hình và kiểm tra đổi ID. Trong game, xoay và thu phóng khi hai vật đuổi kịp nhau, chọn ưu tiên và kiểm tra NPC vẫn vớt đúng món. |
| [Vật tư](materials.md) | `node scripts/cargo.mjs test --release -p simulation salvage_balance_sweep -- --ignored --nocapture` chạy 64 thế giới × 30 ngày, kiểm tra sống sót và thu đủ hộp dữ liệu. Kiểm tra `tests/models.py` với đủ 12 ID. Tại kho và túi, đối chiếu model, tên, icon. Uống một bình để kiểm tra bình rỗng, ID 7 không sinh trên biển. |
| Hải lưu | So sánh hai lần chạy `node scripts/cargo.mjs test -p simulation seeded_routes -- --nocapture`. Trong `advanced`, chạy tới gần ranh giới bằng API cục bộ rồi để đồng hồ 3× đưa bè qua khi Vùng biển mở. Kiểm tra tên vùng, các ô khớp `drift_items` của vùng đang đứng (9 ở Biển Lặng, 8 ở Eo Thép), chạm mở chi tiết và đóng về đúng bảng. Không có số chặng, dự báo hoặc tỉ lệ kể cả sau nghiên cứu. |
| Kiểm tra thời gian trong bảng | `live_panel` đối chiếu bước mô phỏng trên máy chủ và ảnh vùng biển ở 3×. Tạm dừng ngay trong bảng, kiểm tra hành trình tạm dừng và giữ người đang chọn. Chuột và cảm ứng không có viền vàng. Tab vẫn có dấu chọn và Enter kích hoạt |
| Đặt sàn, phân người, dừng, tải lại, đổi người | Không trừ khi đặt hoặc phân người. Kho và tiến độ khớp sau khi mở lại. Chỉ sàn hoàn thành mới cho xây tiếp |
| Từng mốc theo [kế hoạch lắp](assets.md#hình-thái-thi-công-bắt-buộc) | Chỉ thấy hình mờ khi ngắm ô. Các phần đã lắp giữ nguyên, phần mới khớp nhịp búa. Tải lại không phát lại hiệu ứng. Búa dừng khi thiếu vật tư. Chạm nhãn % để quản lý. Thử xoay, zoom, màn hình dọc và ngang |
| Cảnh năm vùng biển | `tests/models.py` thử 7 vị trí mỗi vùng, chỉ mục đỉnh, pháp tuyến, UV và cờ phân biệt hai lớp, vùng chừa cho vật trôi khi mở rộng bè một bên, qua ranh giới và tạm dừng. So ảnh góc rộng, mặc định và cận trên PC, điện thoại dọc và ngang. Xoay máy khi mưa và khi đêm xuống. Xem [ảnh gốc cây](forest-detail.jpg), kiểm tra rễ cây không nhấp nhô theo sóng, lá rong có chuyển động, vật tư vẫn dễ thấy. |
| Kho 2×2 cạnh mạn | `tests/models.py` kiểm tra 8 mốc lắp theo 10 ván và 4 dây, vùng cản, cọc thi công, phần nhô của mái ván và lấy mẫu đường đi, kể cả hai kho liền nhau ở hai mạn. Trong game đặt thêm kho ở (1, 0), tải lại giữa chừng và kiểm tra cọc biến mất khi hoàn tất. Chạm kho từ PC và điện thoại, xác nhận mở đúng kho. |
| Hai người tranh một gỗ, hủy công trường | Không âm kho, nơi đặt trước được ưu tiên, nơi còn lại tự tiếp tục khi có vật tư. Hủy không hoàn vật tư |
| Bè gốc và bè mở rộng lệch một bên | Khi thu phóng hết hai phía, không lộ mép mặt nước, đường bọt theo đúng sàn mới |
| Trời mưa, ban đêm, kho cạn, thành viên nghỉ và bị đói | Mặt biển, biểu tượng, chân dung và cảnh báo khớp với trạng thái |
| Tắt âm, đổi âm lượng, tải lại và chế độ giảm chuyển động | Tùy chọn được giữ. Không phát tiếng thao tác khi tắt âm |
| Hai tab cùng tài khoản | Lệnh cũ không ghi đè tiến độ. Tab bị xung đột dừng đồng hồ và đồng bộ lại |

Đo trên điện thoại thật trước khi kết luận về pin, nhiệt độ, độ mượt và âm thanh trên Android hoặc iOS. Ghi GPU, trình duyệt, kích thước, DPR, vùng biển và thời tiết để so sánh các lần đo. Xem [các trường thống kê](development.md#hiệu-năng-và-giới-hạn).

## Xác thực và cơ sở dữ liệu

Cài PostgreSQL 16, bộ công cụ dòng lệnh và `pg_config`. Chạy smoke bằng người dùng thường. Trình chạy tạo thư mục riêng trong /tmp, không lắng nghe TCP, dừng cụm sau thử nghiệm. `accounts` trong [smoke.py](../tests/smoke.py) tạo hai tài khoản tạm, kiểm tra khung không đổi khi chọn, con trỏ ngang, ẩn và hiện mã đúng vị trí, dấu phân nhóm, từ chối mã lạ, chuyển mã cũ, giữ phiên sau reload, đăng xuất, đổi tài khoản khi còn tab cũ và hết hạn. `postgres_account_isolation` kiểm tra CLI trên bảng tạm chỉ tồn tại trong kết nối thử nghiệm.

Để thử khôi phục DEV trên máy triển khai, dùng `sudo /usr/bin/python3 deploy/shared/postgres.py preflight dev /opt/vuswaterworld-dev/current/server`. Lệnh tạo dump rồi kiểm tra trong DB tạm và dọn DB đó. Xem [sao lưu và khôi phục](../deploy/README.md#sao-lưu).

## Lệnh tại trạm trên DEV

Sau `npm run build`, chạy `python tests/smoke_local.py --production` để thử **sản xuất vật tư** trên PostgreSQL dùng một lần ở localhost. Tùy chọn này chỉ chọn bộ kiểm thử [production.py](../tests/production.py), hoàn toàn độc lập máy chủ chính thức. Chạy riêng `python tests/smoke_local.py` cho luồng tổng quát.

- Kiểm thử trình duyệt tạo tài khoản giả lập có hai trạm và vật tư. Dùng con trỏ hoặc chạm chọn trạm 3D, ép tấm, đặt 5 bình, tạm dừng sau bình đầu, tải lại, đổi người, tiếp tục, kiểm đếm và hủy lệnh mới. Thử thêm đặt bàn từ ô mẫu và lắp thật trên PC.
- [Kiểm thử Rust](../crates/simulation/tests/production.rs) dựng trạm từ nguyên liệu gốc, kiểm tra lưu sau từng bước, vỏ trong túi, hao hụt, cạnh lấy nước, chỗ trống của kho và tranh vật tư. Kiểm tra thêm `tests/models.py` và `tests/avatars.py` khi sửa động tác.

## Sổ tay sinh tồn DEV

- [Phát triển](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien) cần đủ lộ trình, kế hoạch và phân tích, tài liệu kỹ thuật, nhật ký. Đối chiếu quyết định gần nhất, trạng thái, phạm vi áp dụng và liên kết theo hai chiều. Thử tải lại URL sâu, quay lại danh mục, gõ không dấu và tìm cùng tên trong luật DEV và thiết kế.
- `tests/review.test.mjs` kiểm tra liên kết, ID, tệp nguồn, phụ thuộc vòng, chỉ mục tìm kiếm và lệnh API. `tests/review.py` kiểm tra từ HUD qua bốn mục Phát triển đến vật tư thật và đề xuất trên ba cỡ màn hình. Không đưa dữ liệu riêng hoặc lệnh quản trị vào trang công khai.

`npm run build:review` kết xuất `web/review/rules.json` từ `crates/simulation/examples/handbook.rs` với cấu hình chuẩn, không dùng DB, thông số riêng, trọng số hay tài khoản. Khi sửa luật, tạo lại tệp này cùng thay đổi và kiểm tra `npm run check`. Dữ liệu đề xuất độc lập trong `catalog.ts`. Test trang Luật chơi chọn ván chằng → bàn tháo, thay số cư dân và xem kiện hàng. Dùng `python tests/smoke_local.py --production` để kiểm tra trạm sản xuất trên DB tạm cục bộ.

Chạy `npm run check`, `npm run build`, `npm run build:review`, rồi `python tests/smoke_local.py --review` trong môi trường Playwright. Test xác nhận local trả 404 và ẩn nút mặc định, sau đó giả lập cờ DEV cùng tệp build để kiểm tra mở tab mới từ HUD, tìm kiếm, mở thùng, tra cứu hai chiều và tính chi phí trên PC, dọc, ngang. Kiểm tra HTTPS riêng sau deploy. Thử lại mô hình cung ứng theo [ghi chú thiết kế](design/so-tay.md).


### Kiểm tra nguồn thực phẩm

`node scripts/cargo.mjs test --release --locked -p simulation --test game salvage_balance_sweep -- --ignored --nocapture` chạy 64 hạt giống trong 30 ngày. Ngày 27/12/2026, với mặc định sau điều chỉnh, cả 64 nhóm giữ ba thành viên và thu đủ hộp cho giải mã. Tồn kho cuối kỳ trung bình lấy phần nguyên còn 85 khẩu phần, 87 bình khi có hòm ngư cụ và chưa dựng lưới. Giá trị thấp nhất ghi nhận mỗi 12 bước là 7 và 7. Đây là kịch bản chỉ thu gom, chưa đo bài toán vừa xây vừa sản xuất cho nhóm đông.

### Lưới mạn

- `python tests/models.py` thử xuống, leo, với đồ và phao theo sóng trên bốn cạnh. Kiểm tra từng cạnh tam giác của chín phần lắp trên hai mạn từ lúc lắp tới bản hoàn thành. Đo khoảng hở với sàn tới cả mép dây chằng phao gỗ và kiểm tra từng mẫu vật tư ở cả bốn vị trí trên lưới. Chỉ dùng model để thử hình học, danh sách đồ có thể mắc vẫn do Rust quyết định.

- Chạy `node scripts/cargo.mjs test -p simulation`. Thử vật dạt ngang, bốn lưới, lượt trôi tự do và phát lại từ bản lưu. `swimmers_clear_each_arm_of_an_asymmetric_raft` đặt bốn nhánh lệch để thử đường về bờ. Chạy lại ba báo cáo khi đổi thuật toán và đối chiếu Info.
- [Đo tiếp xúc](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/cua-luoi). Chạy `node scripts/cargo.mjs test -p simulation --lib scoop::tests` và `python tests/models.py`. Đo geometry sau khi nhân đúng tỉ lệ, lấy bán kính ngang lớn nhất của từng món làm tròn theo cm. Thử sóng phẳng, biên độ thấp và cao theo 60 thời điểm mỗi bên, đo tâm phao và độ ngập của túi lưới. Mép phao ở 200 cm, nửa chiều dài lưới 92 cm. Kiểm tra sát mép và vừa hụt, lưới chồng vùng bắt, giới hạn có người đuổi, dỡ kịp khi vật còn chạm, tải lại với hàng nặng. Khi thay model phải đo lại ba thông số trong `scoop.rs`.
- Để so số lần bắt với số món giao, trong bản sao thử đếm số lần thêm `Catch` thành công bên trong `intercept` cho mỗi cấu hình của `paired_scoop_sweep`. Tách số này khỏi hàng đã giao bằng cách bơi và dỡ lưới. Mẫu cũ tính từ tâm tới 191 cm dùng tọa độ dựng hình trước scale, không dùng làm chuẩn kiểm thử.
- Sau khi build, chạy `python tests/smoke_local.py --scoop` trên PostgreSQL tạm. Thử PC và điện thoại hai hướng, mở mẫu, đón món thứ tư, chạm model và xem món, tải lại. Trên PC đặt thêm lưới vuông góc ở đầu bè, tạm dừng, tải lại, hoàn tất và chạm phao sau khi tải lại.
- `node scripts/cargo.mjs test --release --locked -p simulation paired_scoop_sweep -- --ignored --nocapture` chạy cùng 32 hạt giống, mỗi nhóm ba người trong 5 ngày với 0, 1 và 2 lưới dựng sẵn. [Kết quả và giới hạn](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/hau-can). Kiểm thử Rust riêng cho mạn đối diện, giới hạn chung, hàng quá tải, lưới đầy, đổi người, ngắt và nạp lại, gom ba món một chuyến.

### Đo hướng và tốc độ vật trôi

- Chạy `python tests/models.py` với Chromium. Đồng bộ đồng hồ biển và một vật đi thẳng 0,32 ô/bước bằng phản hồi gộp tối đa ba bước. Tại 1×, 2× và 3× ở 60 khung/giây, so 585 khoảng sau khi khởi động với mức đều. Báo lỗi nếu khung đi dưới 5% hoặc trên 160%, lùi, nhảy khi nhận phản hồi trong lúc dừng hay không theo hướng mới. Tách phép đo này khỏi dao động sóng và kiểm tra khoảng cách có sóng riêng.
- Thử ba món của mô phỏng bè nhiều nhánh đến gần như cùng lúc. Theo dõi chính model qua lúc bắt đầu chọn được. Báo lỗi nếu một bước hình vượt 0,04 ô. Đo tốc độ món hụt khi sóng đã lắng và dùng đồng hồ tăng liên tục. Mốc cũ giữ lại trong Info để đối chiếu.

- Chạy `node scripts/cargo.mjs test -p simulation --lib`. Kiểm tra hành trình mũi → mạn → đuôi, món đi ngoài, vị trí được che, bè lệch và bè kín. Đo riêng từng lưới với hạt 90263, dỡ ngay suốt 4.800 bước. Tọa độ mũi, hai mạn, góc đuôi và gần giữa đuôi lần lượt là (−2,−1), (−1,2), (−1,−2), (2,1), (2,−1).
- Kết quả mới trong Info dùng cùng 32 hạt và thời lượng bên dưới. Bỏ lô đầu, tính một lần mỗi ID gặp mũi khi x ≤ −296, |z| < 296 và khoảng hở ≤ 119 cm. Đếm tiếp ID đã ở sát mạn với |x| ≤ 250, |z| ≥ 296 rồi qua x > 250 trước hết giờ. Khác mốc cũ về ngưỡng và thời điểm chốt, không so hai tỉ lệ trực tiếp. Đối chiếu tọa độ báo đến trong `tests/models.py` mỗi nửa bước ở 72 tổ hợp, không dao động sóng.

#### Mốc lịch sử trước khi đổi đường trôi

[Mốc đo trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/theo-dong) dùng bản `12fe76c`. Mục tiêu là so các phương án, không cố định các con số này thành luật chơi.

- Trong bản sao simulation, tạo 32 bè mặc định với `seed_currents(|| n.wrapping_mul(0x9e3779b9))`, n từ 1 đến 32 kiểu u32. Gọi `prepare` rồi chạy 2.400 lần tăng đồng hồ, `voyage.advance` và `tide`. Không xử lý việc của NPC. Bỏ lô mở đầu. Với mỗi ID đã hết tầm, lấy cạnh đầu tiên thỏa `Hull::gap <= 116` cm từ tâm hàng ô ngoài, ghi lại có đi sát mạn sau đó hay không và vị trí cuối so với mép đuôi x = 250 cm. Đây là vùng tránh bè, không phải phép thử chạm mắt lưới.
- Trước mỗi bước, lấy riêng các hướng tới trong `approaches` còn đúng 6 bước (16.525 đường, gồm cả dự báo sát cuối lần chạy). Dùng `createViewport` góc mặc định, bè có bán kính `hypot(2, 2) + 0.76`. Tính `approach`, gọi `leadIn` từ bước 0 đến 6, chia mỗi bước làm 60 đoạn. Chỉ lấy đoạn có trung điểm chiếu trong khung camera ở y = 0. Chia tốc độ đoạn cho tốc độ báo đến. Lấy đỉnh từng đường rồi trung vị trên những đường có đoạn nhìn thấy. Không tính sóng, điều chỉnh đồng hồ hoặc độ trễ mạng.
- PC 1280 × 800 mặc định có 10.766 đường nhìn thấy, thu xa nhất có 16.525. Màn dọc 390 × 844 mặc định có 7.567. Mẫu thay đổi theo khung nhìn. Khi so trực tiếp hai thiết bị, đối chiếu cùng ID và thời điểm trong phần biển nhìn thấy chung. Tách các đoạn va chạm thật khỏi gia tốc do cách vẽ.

### Đo vận hành trạm cùng thu gom

[So sánh trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/van-hanh) lấy số tổng từ [mixed.json](../web/review/development/mixed.json), hiển thị trung bình theo nhóm. Từ gốc dự án, có thể tạo báo cáo tạm rồi đối chiếu trước khi thay ảnh chụp số liệu đã duyệt.

```bash
result=$(mktemp)
opening=$(mktemp)
VWW_MIXED_REPORT="$result" VWW_OPENING_REPORT="$opening" node scripts/cargo.mjs test -p simulation --release --locked --test mixed_supply -- --include-ignored --nocapture
cmp "$result" web/review/development/mixed.json
cmp "$opening" web/review/development/opening.json
```

- [Kịch bản Rust](../crates/simulation/tests/mixed_supply.rs) ghép 32 hạt giống, 6 cách vận hành, 0–2 lưới, mỗi lượt 5 ngày. Dựng sẵn 5 trạm và dùng kho ban đầu. Tất cả lệnh sản xuất và bước thời gian đều qua `Game::apply`. Dùng hạt giống giống nhau để giữ hải lưu, thời điểm thu gom có thể làm thay đổi chuỗi sinh món.
- Mỗi ngày yêu cầu 6 cá, 6 phần và 9 bình, hai chuỗi lệch nhau 240 bước. Cành cho nhiên liệu, hai biến thể cho phép chẻ ván khi hết cành nhưng giữ lại 4 ván. Chỉ tính khi giao xong. Mỗi bước chờ tính theo trạm chưa có thợ, chưa nạp và chưa đi giao. Một bước có thể thiếu hai đầu vào. `fuelOnly` đếm lúc chỉ thiếu nhiên liệu. `paired` đếm số nhóm giao tổng số phần và bình thấp hơn, bằng hoặc cao hơn khi so với 0 lưới.
- Không tự thay đổi dữ liệu báo cáo khi build. Khi chủ động cập nhật sau thay luật, đối chiếu các con số trong phân tích, bộ kiểm thử và Info. Chạy `npm run build:review`, `npm run check` và `python tests/smoke_local.py --review`. Bài đo không cấp vật tư vào tài khoản hoặc thêm tự động hóa trong game.

### Thử từ bè khởi đầu

- [Mốc giao đầu tiên trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/khoi-dau) dùng [opening.json](../web/review/development/opening.json) từ lệnh trên. [Bài đo Rust](../crates/simulation/tests/mixed_supply/opening.rs) bắt đầu với `Game::default()`, chuẩn bị vật trôi và hải lưu theo thứ tự của máy chủ. Không cấp kho hoặc đặt sẵn trạm mới.
- Có 32 hạt giống × hai thứ tự xây × hai nguồn nhiên liệu × ba lựa chọn số lưới, tổng cộng 384 lượt. Mỗi công trình yêu cầu NPC đến làm, vận chuyển và trả đủ vật tư. Theo dõi số tấm và ống đã giao để tránh đặt lặp khi người xây đang mang linh kiện đi. Chỉ mở lệnh sản xuất khi trạm đã xong. Cả hai chuỗi nhận chỉ tiêu mỗi 480 bước từ lúc bắt đầu, không lệch 240 bước như bài dựng sẵn.
- Mốc `both` lấy thời điểm muộn hơn giữa hai lần giao đầu của từng nhóm. Xếp cả nhóm chưa hoàn tất ở cuối mẫu, lấy thứ hạng 16 và 29 cho ngưỡng 50% và 90%. Trả null nếu mốc vượt thời gian đo. Không dùng thời gian kết thúc thay cho thời điểm giao.
- Đặt ô sàn đầu sau 480 bước. Mỗi 160 bước tiếp theo tính một hạn cho ô tương ứng, tối đa 12 ô sau 5 ngày. `late` đếm từng hạn bị lỡ một lần, kể cả khi theo kịp sau đó. `behind` cộng số ô còn thiếu cuối kỳ so với nhóm cùng hạt giống chỉ dùng cành, chỉ tính chênh lệch dương. Đây là điều kiện thử, không ràng buộc nhịp chơi.

### Kiểm tra ô dự trữ

- Chạy `node scripts/cargo.mjs test -p simulation --test reserves` và `node scripts/cargo.mjs test -p simulation --lib unloading_a_net`. Thử chồng dở, hàng chờ, cạn cả hai, mẻ nước sau tải lại, tháo kho và lưới chỉ dỡ được bình.
- `node scripts/cargo.mjs test --release -p simulation --test reserves -- --ignored --nocapture` chạy 256 lượt. Để so với luật cũ, giải nén `git archive f011471` vào thư mục tạm, chép riêng `crates/simulation/tests/reserves.rs` vào đúng đường dẫn và chạy lại lệnh có `--ignored`. Không đổi nhánh đang làm. Mỗi tình huống có 32 nhóm × 3 người. Mốc giữa là nhóm thứ 16, tính bước đầu kho từng có mỗi món thiếu. Không lấy trung vị riêng trên nhóm thành công. Bước đầu có thể bỏ qua món đã được lấy ngay trong cùng bước.
- [Báo cáo DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/giu-cho) còn ghi biến thể thử riêng đã loại bỏ. Biến thể đó tạm bỏ qua vật liệu gom tự động khi có loại nhu yếu phẩm trống, còn chỗ, được phép gom, chưa có hàng về hay mẻ giữ chỗ. Ngoại lệ là vật đánh dấu, lệnh gom riêng, vật tư thiếu cho công trường và đầu vào trạm đang chạy. Không có cờ bật biến thể trong game.
- Sau khi build, chạy `python tests/smoke_local.py --reserves`, `--scoop`, `--production` và `--review` riêng trên PostgreSQL tạm. Kiểm tra thẻ kho, ô khóa, mở điều phối rồi quay lại không đổi dữ liệu, cảnh báo thiếu ô, liên kết từ kho sang báo cáo và bố cục PC, dọc, ngang.

### Cải tạo và gián đoạn tiếp tế

- `node scripts/cargo.mjs test -p simulation --test refit` chạy lệnh thật, lưu và nạp lại từng bước. Kiểm tra góc bị cô lập, cầu sàn duy nhất, kho cuối, sức chứa sau tháo, trạm có đơn, bàn xoay, đường nước, lưới và chuyển kho có kệ. Có mẫu định dạng 10 đang xây.
- `node scripts/cargo.mjs test --release -p simulation --test interruptions -- --ignored --nocapture` thử 12 điều kiện × 32 hạt giống × tối đa 10 ngày. Từng cặp dùng chung hạt giống. Chỉ thay nguồn và số lượng trong mẫu thử. Bước đầu nước tăng ròng có thể muộn hơn lúc giao nếu cùng bước có người lấy nước. Kho hết bình không đồng nghĩa túi cũng trống. Xem [báo cáo trước khi giữ ô và giả định](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/cai-tao).
- Sau `npm run build`, chạy `python tests/smoke_local.py --refit` với Playwright. Kiểm tra nhấn dấu kho, xem giá kệ, xác nhận, lưu khi đang lắp, nạp lại, hoàn tất, xoay mẫu mới trên PC, màn dọc và ngang. Trên PC còn chuyển kho đã lắp kệ. Chạy thêm `--review` sau `npm run build:review` để kiểm tra từ báo cáo sang công thức kệ.
