# Kiểm thử và xác minh bản build

[Trang chính](../README.md) · [API và dữ liệu](api.md) · [Vận hành dev](../deploy/README.md)

Các lệnh dưới đây chạy từ gốc repo trong Bash. Dùng một DB tạm cho mọi thao tác có ghi dữ liệu. Các bài thử có lệnh **Chơi lại**.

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
| `node scripts/cargo.mjs test -p server --locked` | Đọc lại bản lưu và từ chối ghi phiên bản cũ trên SQLite trong bộ nhớ |
| `npm run build` | Biên dịch web, tạo bản gzip cho JS/CSS, biên dịch Rust release. Chưa chạy thử trình duyệt ở bước này |

HUD dùng cùng bề mặt WebGL với game. Bài smoke thao tác bằng tọa độ canvas và đối chiếu trạng thái máy chủ, không dùng DOM giả cho nút. Khi sửa HUD, kiểm tra 27 icon SVG ở thanh tài nguyên và trong bảng, biểu cảm của cả ba thành viên, các góc khung, kim la bàn khi xoay, tooltip hover/Tab/nhấn giữ ở menu dưới, và hai font `Baloo 2 Variable` + `Signika Variable` với dấu tiếng Việt. Bản build không cần bước đóng gói PNG và không được kéo WebP HUD cũ vào `web/dist/assets/`.

Luồng HUD trên DEV cần thử cả phím tắt, giữ nút kỹ năng khóa, quay lại đúng trang cài đặt, nhận hàng trong kho, góc quay và tình huống mất kết nối ở màn hình ngang. Bài smoke tạo mười công trường trong ván cục bộ 320 px để kiểm tra nhãn khi thu nhỏ, ký hiệu ô, mở đúng công trường và thoát xác nhận bằng Esc. Khi đổi bố cục, thử cả màn hình có lề an toàn, kiểm tra va chạm vùng chạm và kích thước nút chính tối thiểu 44 px.

## Kiểm thử môi trường

`npm run check` thử migration từ schema cũ, từ chối sai môi trường hoặc phiên bản quá mới, cô lập CLI theo ván, snapshot, cấu hình DEV và luật mặc định. Để kiểm tra bản sao DB đã sao lưu, dùng `GAME_ENV=dev target/release/server --check-db /đường/dẫn/bản-sao.sqlite` hoặc thay dev bằng production đúng nguồn DB. Lệnh có thể nâng cấp schema trên bản sao, chỉ dùng file tạm. Xem [quy trình phát hành](release.md).

## Kiểm thử trình duyệt

Sau khi build, chạy trình khởi động cô lập. Nó **tự tạo** SQLite rỗng và địa chỉ loopback riêng, kiểm tra môi trường local cùng PID đang lắng nghe trước khi cho trình duyệt nhận lệnh. Không trỏ smoke vào DEV, production hoặc ván mở sẵn.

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

### Kiểm tra HUD và thao tác

`loading_screen` trong [smoke.py](../tests/smoke.py) giữ chậm rồi cho tải hoặc chặn bộ chữ tiếng Việt của Baloo 2 trong hai phiên trình duyệt mới. Kiểm tra bốn tệp font được tải trước, không vẽ chữ sớm, không nhận thao tác khi còn tải, chế độ giảm chuyển động và kiểu chữ ngay lần vẽ đầu. Khi sửa [màn mở hải trình](hud.md#màn-mở-hải-trình), giữ phản hồi đọc ván để so ảnh dọc, ngang rồi cho tải tiếp để thử chuyển vào game.

Đối chiếu [quy chuẩn HUD](hud.md) khi thêm hoặc thay một màn hình. Ghi lại ảnh trước và sau thao tác trên ván thử. Phân biệt tình huống đã chạy tự động với phần quan sát thủ công.

| Thử trên ván cục bộ | Điều kiện đạt |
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
- Trên ván thử, theo dõi NPC ra mạn tay không, lưới hiện khi xuống nước vớt, thu lại trước khi lên bè. Kiểm tra người đi đến kho và giao hàng tay không. Chọn món sát mạn và món xa. Kiểm tra 1× và 3×, gọi về giữa chuyến, túi gần đầy và tải lại ván đang bơi.
- `crates/simulation/tests/game.rs` kiểm tra từng đơn vị, ba lượt vơ liên tiếp, số dư kho, hồi phục ván, sàn nối dài và sinh tồn 30 ngày.

### Kiểm tra nhân vật

Dùng ván thử cục bộ. Chạm NPC trên bè, xác nhận chỉ hiện nút thông tin. Mở khung và xoay 3D. Thử từ thẻ Thành viên, chuyển đủ bốn tab, chọn ô túi rồi quay lại hai lần. Kiểm tra thời gian vẫn chạy, avatar không cắt tóc, các ô không chồng và HUD giữ tiêu điểm bàn phím. Kiểm tra 5 ô trang bị có khóa, chỉ nút xoay hoạt động. Khi NPC đã giao hàng, mở Túi và chạm thức ăn, nước. Kiểm tra đóng chi tiết bằng chạm ngoài, × và Esc vẫn ở đúng người và tab. Mở Kho, chọn vật phẩm bằng Tab và Enter, nhấn Esc để kiểm tra trả tiêu điểm. Kiểm tra mép dưới Cài đặt đứng yên khi đổi trang trên điện thoại dọc và ngang.

### Kiểm tra trên thiết bị

| Tình huống | Điều cần quan sát |
| --- | --- |
| Lật trang trong Cài đặt | Bấm Tiếp rồi quay lại giữa chừng. Tiêu đề đứng yên, bảng luôn rõ, mép dưới đổi hướng từ chiều cao hiện tại và hai mũi tên bấm được đúng vị trí. Bật giảm chuyển động để kiểm tra chiều cao đổi ngay. |
| PC, màn hình dọc, ngang và màn hình hẹp 320 px | Chữ tiếng Việt (Baloo 2 + Signika) đủ nét, nút không đè nhau trên nhiều kích thước màn hình, bảng dài giữ nguyên hàng khi đổi trang, trang ẩn không có vùng bấm, kéo âm lượng không lật trang, nút đóng còn trong tầm bấm |
| Tooltip menu dưới và khung chi tiết | Rê chuột, bấm Tab hoặc nhấn giữ trên cảm ứng hiện đúng tên nút, nổi trên la bàn/camera và không mở nhầm bảng. Chạm mục trong Kho đồ hoặc Nghiên cứu cập nhật đúng khung chi tiết |
| Chạm, kéo, chụm và xoay màn hình | Kéo hoặc chụm không vớt nhầm. Tâm bè, góc nhìn và vị trí chọn khớp nhau |
| Khoảng cách vật trôi | `node scripts/cargo.mjs test -p simulation drift_spacing` chạy 4.800 bước qua hai lần mở rộng bè, kiểm tra khi tải lại. `tests/models.py` đo bán kính cả 12 hình, thử hai dãy ván ở sóng mạnh qua 720 khung hình và kiểm tra đổi ID. Trong game, xoay và thu phóng khi hai vật đuổi kịp nhau, chọn ưu tiên và kiểm tra NPC vẫn vớt đúng món. |
| [Vật tư](materials.md) | `node scripts/cargo.mjs test --release -p simulation salvage_balance_sweep -- --ignored --nocapture` chạy 64 ván × 30 ngày, kiểm tra sống sót và thu đủ hộp dữ liệu. Kiểm tra `tests/models.py` với đủ 12 ID. Tại kho và túi, đối chiếu model, tên, icon. Uống một bình để kiểm tra bình rỗng, ID 7 không sinh trên biển. |
| Hải lưu | So sánh hai lần chạy `node scripts/cargo.mjs test -p simulation seeded_routes -- --nocapture`. Trong `advanced`, chạy tới gần ranh giới bằng API cục bộ rồi để đồng hồ 3× đưa bè qua khi Vùng biển mở. Kiểm tra tên vùng, các ô khớp `drift_items` của vùng đang đứng (9 ở Biển Lặng, 8 ở Eo Thép), chạm mở chi tiết và đóng về đúng bảng. Không có số chặng, dự báo hoặc tỉ lệ kể cả sau nghiên cứu. |
| Kiểm tra thời gian trong bảng | `live_panel` đối chiếu bước mô phỏng trên máy chủ và ảnh vùng biển ở 3×. Tạm dừng ngay trong bảng, kiểm tra ván đứng yên và giữ người đang chọn. Chuột và cảm ứng không có viền vàng. Tab vẫn có dấu chọn và Enter kích hoạt |
| Đặt sàn, phân người, dừng, tải lại, đổi người | Không trừ khi đặt hoặc phân người. Kho và tiến độ khớp sau khi mở lại. Chỉ sàn hoàn thành mới cho xây tiếp |
| Từng mốc theo [kế hoạch lắp](assets.md#hình-thái-thi-công-bắt-buộc) | Chỉ thấy hình mờ khi ngắm ô. Các phần đã lắp giữ nguyên, phần mới khớp nhịp búa. Tải lại không phát lại hiệu ứng. Búa dừng khi thiếu vật tư. Chạm nhãn % để quản lý. Thử xoay, zoom, màn hình dọc và ngang |
| Cảnh năm vùng biển | `tests/models.py` thử 7 vị trí mỗi vùng, chỉ mục đỉnh, pháp tuyến, UV và cờ phân biệt hai lớp, vùng chừa cho vật trôi khi mở rộng bè một bên, qua ranh giới và tạm dừng. So ảnh góc rộng, mặc định và cận trên PC, điện thoại dọc và ngang. Xoay máy khi mưa và khi đêm xuống. Xem [ảnh gốc cây](forest-detail.jpg), kiểm tra rễ cây không nhấp nhô theo sóng, lá rong có chuyển động, vật tư vẫn dễ thấy. |
| Kho 2×2 cạnh mạn | `tests/models.py` kiểm tra 8 mốc lắp theo 10 ván và 4 dây, vùng cản, cọc thi công, phần nhô của mái ván và lấy mẫu đường đi, kể cả hai kho liền nhau ở hai mạn. Trong game đặt thêm kho ở (1, 0), tải lại giữa chừng và kiểm tra cọc biến mất khi hoàn tất. Chạm kho từ PC và điện thoại, xác nhận mở đúng kho. |
| Hai người tranh một gỗ, hủy công trường | Không âm kho, nơi đặt trước được ưu tiên, nơi còn lại tự tiếp tục khi có vật tư. Hủy không hoàn vật tư |
| Bè gốc và bè mở rộng lệch một bên | Khi thu phóng hết hai phía, không lộ mép mặt nước, đường bọt theo đúng sàn mới |
| Trời mưa, ban đêm, kho cạn, thành viên nghỉ và bị đói | Mặt biển, biểu tượng, chân dung và cảnh báo khớp với trạng thái |
| Tắt âm, đổi âm lượng, tải lại và chế độ giảm chuyển động | Tùy chọn được giữ. Không phát tiếng thao tác khi tắt âm |
| Hai tab cùng ván | Lệnh cũ không ghi đè tiến độ. Tab bị xung đột dừng đồng hồ và đồng bộ lại |

Đo trên điện thoại thật trước khi kết luận về pin, nhiệt độ, độ mượt và âm thanh trên Android hoặc iOS. Ghi GPU, trình duyệt, kích thước, DPR, vùng biển và thời tiết để so sánh các lần đo. Xem [các trường thống kê](development.md#hiệu-năng-và-giới-hạn).

## Kiểm tra bản sao SQLite

Dùng sau khi thử trên DB tạm đã có ít nhất một lệnh thành công. Tại terminal thứ nhất, dừng server, giữ `GAME_DB` và `run` của ví dụ trên. Đoạn sau mở nguồn ở chế độ chỉ đọc, dùng SQLite backup để lấy một bản nhất quán và tạo tệp mới riêng biệt. Không chép riêng tệp chính của một DB đang dùng WAL.

```sh
python3 - "$GAME_DB" "$run/copy.sqlite" <<'PY'
from pathlib import Path
import json, sqlite3, sys

source, target = map(Path, sys.argv[1:])
target.touch(mode=0o600, exist_ok=False)
src = sqlite3.connect(source.resolve().as_uri() + "?mode=ro", uri=True)
dst = sqlite3.connect(target)
try:
    src.backup(dst)
    assert dst.execute("PRAGMA integrity_check").fetchall() == [("ok",)]
    count = 0
    for revision, data in dst.execute("SELECT revision, data FROM saves"):
        game = json.loads(data)
        assert revision >= 1 and len(game["stock"]) == 6
        count += 1
    print("Số ván đọc được", count)
finally:
    src.close()
    dst.close()
PY
```

Để kiểm tra đọc bằng đúng phiên bản Rust, chạy lại `GAME_ADDR=127.0.0.1:3111 GAME_DB="$run/copy.sqlite" ./target/release/server`. Dùng đúng mã của ván thử cũ với GET trong [ví dụ API](api.md#ví-dụ-có-thể-chạy) và so sánh phiên bản, số bước, kho. Một mã mới chỉ nhận trạng thái mặc định. Kiểm tra JSON đơn thuần chưa xác nhận Rust đọc được mọi trường. Giữ tệp thử và các bản sao ngoài Git.

## Chẩn đoán nhanh

| Triệu chứng | Kiểm tra |
| --- | --- |
| Trang gốc trả 404 | Chạy từ gốc dự án, kiểm tra `web/dist/index.html`, quyền đọc và quyền đi qua thư mục của tài khoản chạy server |
| Vite mở được nhưng API lỗi | Kiểm tra Rust trên `127.0.0.1:3100` và đích proxy trong [vite.config.ts](../web/vite.config.ts) |
| Trống cảnh 3D | Kiểm tra WebGL2, lỗi console và trạng thái GET đầu tiên |
| Bản lưu trông như mới | Đối chiếu địa chỉ, cổng, trình duyệt và đường dẫn DB trước khi chơi tiếp |
| Thiếu hình HUD | Kiểm tra tên tệp SVG, khóa trong `art()` hoặc `scenes.ts`, kích thước và `viewBox` |
| FPS thấp ở chế độ headless | Xác định trình duyệt đang dùng GPU hay SwiftShader trước khi kết luận có hồi quy |
