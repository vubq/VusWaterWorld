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
| `node scripts/cargo.mjs test -p simulation --locked` | [Luật vớt, xây, sản xuất, sinh tồn, nghiên cứu, đi biển và tính nhất quán theo tốc độ](../crates/simulation/tests/game.rs) |
| `node scripts/cargo.mjs test -p server --locked` | Đọc lại bản lưu và từ chối ghi phiên bản cũ trên SQLite trong bộ nhớ |
| `npm run build` | Biên dịch web, tạo bản gzip cho JS/CSS, biên dịch Rust release. Chưa chạy thử trình duyệt ở bước này |

Khi sửa HUD, kiểm tra 23 icon SVG ở thanh tài nguyên và trong bảng, biểu cảm của cả ba thành viên, các góc khung, kim la bàn khi xoay, tooltip hover/Tab/nhấn giữ ở menu dưới, và hai font `Baloo 2 Variable` + `Signika Variable` với dấu tiếng Việt. Bản build không cần bước đóng gói PNG và không được kéo WebP HUD cũ vào `web/dist/assets/`.

## Kiểm thử môi trường

`npm run check` thử migration từ schema cũ, từ chối sai môi trường hoặc phiên bản quá mới, cô lập CLI theo ván, snapshot, cấu hình DEV và luật mặc định. Để kiểm tra bản sao DB đã sao lưu, dùng `GAME_ENV=dev target/release/server --check-db /đường/dẫn/bản-sao.sqlite` hoặc thay dev bằng production đúng nguồn DB. Lệnh có thể nâng cấp schema trên bản sao, chỉ dùng file tạm. Xem [quy trình phát hành](release.md).

## Kiểm thử trình duyệt

Khởi động máy chủ từ terminal thứ nhất. Chọn thư mục mới để lần thử này độc lập với các lần trước. Giữ lại giá trị `$run` nếu cần kiểm tra bản sao SQLite.

```sh
run=$(mktemp -d)
export GAME_DB="$run/test.sqlite"
GAME_ADDR=127.0.0.1:3111 ./target/release/server
```

Trong terminal thứ hai, tạo môi trường Python riêng rồi chạy hai bài thử. Dừng máy chủ bằng Ctrl+C khi xong.

```sh
venv=$(mktemp -d)
python3 -m venv "$venv"
"$venv/bin/pip" install playwright
"$venv/bin/playwright" install chromium
export GAME_URL=http://127.0.0.1:3111
"$venv/bin/python" tests/smoke.py
"$venv/bin/python" tests/models.py
```

- [smoke.py](../tests/smoke.py) mở bản release, tạo ván mới cho từng kích thước, kiểm tra HUD, SVG, âm thanh, lưu ván và thao tác. Luồng PC kiểm tra thêm vớt, xây, phiên bản cũ, nghiên cứu, đi biển và chơi lại. Hai luồng cảm ứng mô phỏng 390 × 844 và 844 × 390 ở DPR 2. Ảnh `ocean-1440.png`, `ocean-390.png` và `ocean-844.png` nằm trong thư mục tạm của Python. Nếu lỗi, tìm thêm `ocean-failure.png`.
- [models.py](../tests/models.py) tự khởi động Vite trên cổng cục bộ khả dụng, dùng API giả trong bản sao tạm. Test tạo GLB mẫu, kiểm tra model chưa liên kết, model hỏng, dùng chung hình học và số lần tải. Bài thử hiện giả định danh sách liên kết ban đầu rỗng. Khi tích hợp GLB thật lần đầu, cập nhật fixture để tiếp tục kiểm tra độc lập.
- `GAME_URL` chỉ dùng cho smoke. Cả hai script hỗ trợ `CHROME_PATH` và `CHROME_FLAGS`. Mặc định chạy Chromium với SwiftShader. Nếu đã có Chrome tương thích, có thể đặt `CHROME_PATH` tới tệp thực thi và bỏ bước cài Chromium. Để đo GPU trên máy Linux có màn hình đồ họa, có thể dùng `CHROME_FLAGS='--enable-gpu --use-gl=angle --use-angle=gl'` và xác minh GPU thực tế được dùng.

### Kiểm tra trên thiết bị

| Tình huống | Điều cần quan sát |
| --- | --- |
| PC, màn hình dọc, ngang và màn hình hẹp 320 px | Chữ tiếng Việt (Baloo 2 + Signika) đủ nét, nút không đè nhau trên nhiều kích thước màn hình, bảng dài cuộn được, nút đóng còn trong tầm bấm |
| Tooltip menu dưới và khung chi tiết | Rê chuột, bấm Tab hoặc nhấn giữ trên cảm ứng hiện đúng tên nút, nổi trên la bàn/camera và không mở nhầm bảng. Chạm mục trong Kho đồ hoặc Nghiên cứu cập nhật đúng khung chi tiết |
| Chạm, kéo, chụm và xoay màn hình | Kéo hoặc chụm không vớt nhầm. Tâm bè, góc nhìn và vị trí chọn khớp nhau |
| Đặt sàn, phân người, dừng, tải lại, đổi người | Không trừ khi đặt hoặc phân người. Kho và tiến độ khớp sau khi mở lại. Chỉ sàn hoàn thành mới cho xây tiếp |
| Từng mốc theo [kế hoạch lắp](assets.md#hình-thái-thi-công-bắt-buộc) | Chỉ thấy hình mờ khi ngắm ô. Các phần đã lắp giữ nguyên, phần mới khớp nhịp búa. Tải lại không phát lại hiệu ứng. Búa dừng khi thiếu vật tư. Chạm nhãn % để quản lý. Thử xoay, zoom, màn hình dọc và ngang |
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
