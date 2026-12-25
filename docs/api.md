# API và dữ liệu ván chơi

[Trang chính](../README.md) · [Kiến trúc](development.md) · [Luật chơi](gameplay.md) · [Kiểm thử](testing.md)

Máy chủ [Axum](../crates/server/src/main.rs) phục vụ cả web và API cùng địa chỉ. Ứng dụng dùng một đường dẫn cho mỗi ván, `/api/world/{id}`. Rust kiểm tra lệnh, tính kết quả và lưu toàn bộ trạng thái. Các ví dụ dưới đây chỉ dành cho máy chủ thử nghiệm cục bộ với dữ liệu riêng.

## Vòng đời một ván

1. [Trình duyệt](../web/src/app/api.ts) tạo mã từ 16 byte ngẫu nhiên, biểu diễn bằng 32 ký tự hex và lưu ở `localStorage["ocean.save"]`. Máy chủ chấp nhận cả chữ hoa và chữ thường, dùng nguyên chuỗi làm khóa.
2. `GET /api/world/{id}` trả JSON `Setup` gồm `revision`, `game`, `build`, `research` và `travel`. Mã hợp lệ chưa tồn tại nhận ván mặc định ở phiên bản 0. GET không ghi hàng mới.
3. `POST /api/world/{id}` nhận JSON `{"revision":0,"action":{"type":"collect","slot":0}}` với `Content-Type: application/json`. Dùng phiên bản lấy từ phản hồi gần nhất.
4. Mỗi POST thành công trả HTTP 200 với `Snapshot` gồm `revision` tăng 1 và toàn bộ `game`. Bảng giá chỉ đi kèm GET. Một lệnh tiến 12 bước cũng chỉ tăng một phiên bản.

Mã ván cho phép đọc và thay đổi ván. Không đưa đường dẫn API thật, bản lưu hoặc log chứa mã vào báo lỗi. Hai khóa `ocean.volume` và `ocean.muted` chỉ lưu tùy chọn âm thanh ở trình duyệt. Đổi địa chỉ web có thể tạo mã khác dù hai địa chỉ dùng chung một máy chủ.

### Ví dụ có thể chạy

Khởi động [máy chủ thử cổng 3111](testing.md#kiểm-thử-trình-duyệt). Chạy trong Bash với `curl` và Python 3. Ví dụ tạo mã mới, vớt ván, sau đó xác nhận phiên bản và số gỗ.

```sh
base=http://127.0.0.1:3111
id=$(python3 -c 'import secrets; print(secrets.token_hex(16))')
url="$base/api/world/$id"
curl -fsS "$url" | python3 -c 'import json,sys; s=json.load(sys.stdin); print(s["revision"],s["game"]["stock"])'
curl -fsS "$url" -H 'Content-Type: application/json' \
  -d '{"revision":0,"action":{"type":"collect","slot":0}}' |
  python3 -c 'import json,sys; s=json.load(sys.stdin); print(s["revision"],s["game"]["stock"])'
```

Kết quả lần lượt là `0 [18, 8, 5, 24, 30, 0]` và `1 [21, 8, 5, 24, 30, 0]`. Gửi lại POST với phiên bản 0 sẽ nhận 409. Dùng phiên bản 1 để vớt lại cùng vị trí ngay lập tức sẽ nhận 422 vì chưa đủ 35 bước.

## Chín loại lệnh

Mỗi ví dụ trong bảng là giá trị của trường `action`. Tất cả chỉ số bắt đầu từ 0.

| JSON | Điều kiện và kết quả |
| --- | --- |
| `{"type":"tick","steps":3}` | Từ 1 đến 12 bước. Mỗi bước là 3 phút trong game |
| `{"type":"collect","slot":0}` | Vị trí 0–11 đã sẵn sàng và còn chỗ nhận ít nhất một tài nguyên |
| `{"type":"assign","person":0,"job":2}` | Người 0–2 còn sống, việc 0–4. Rút khỏi công trường nếu đang xây. Chỉ đổi nghề mới xóa tiến độ nghề cũ |
| `{"type":"build","kind":0,"x":3,"z":0}` | Loại 0–3, tọa độ nguyên từ −5 đến 5, đúng quy tắc đặt ô. Tạo công trường 0%, chưa trừ kho |
| `{"type":"staff","x":3,"z":0,"person":1}` | Phân hoặc thay bằng người còn sống và chưa xây ở nơi khác. Gửi `person: null` để dừng |
| `{"type":"cancel_build","x":3,"z":0}` | Hủy công trường đang có, giữ nguyên lượng đã trừ khỏi kho |
| `{"type":"research","tech":2}` | Công nghệ 0–2 chưa học và đủ chi phí |
| `{"type":"travel","zone":1}` | Vùng 0–2 khác nơi hiện tại, đã học công nghệ 2 và đủ khẩu phần |
| `{"type":"restart"}` | Đặt lại toàn bộ `game` trên cùng mã ván, tăng `revision`. Đây là lệnh duy nhất hợp lệ khi cả nhóm đã mất |

Nguồn đối chiếu gồm [kiểu TypeScript](../web/src/game/types.ts), [kiểu và luật Rust](../crates/simulation/src/lib.rs) và [bộ xử lý HTTP](../crates/server/src/api.rs).

## Hợp đồng dữ liệu

| Trường | Dạng và ý nghĩa |
| --- | --- |
| `revision` | Số nguyên phiên bản ghi của một ván |
| `game.ticks` | Số bước kể từ 08:00 ngày 1 |
| `game.stock` | 6 số theo thứ tự gỗ, dây, kim loại, thức ăn, nước, tri thức |
| `game.people` | 3 người theo thứ tự Minh, An, Hải |
| `game.buildings` | Chỉ gồm các công trình đã hoàn thành. Danh sách bộ ba `[kind,x,z]`. Sàn ban đầu là ngầm định. Sàn mở rộng và công trình trên đó là hai phần tử có cùng tọa độ |
| `game.sites` | Công trường theo thứ tự đặt, tối đa một công trường mỗi tọa độ |
| `game.tech` | 3 cờ boolean cho Lọc nhiều tầng, Lưới đôi, Giải mã tín hiệu |
| `game.zone` | 0 Biển Lặng, 1 Rừng Chìm, 2 Eo Thép |
| `game.drift` | 12 mốc bước tuyệt đối. Vị trí i có thể vớt khi `drift[i] <= ticks`. Loại vật theo `i % 4` là ván, thùng gỗ, bó ván, thùng tròn |
| `game.collected` | Tổng lần vớt thủ công thành công |
| `game.log` | Tối đa 20 chuỗi, mới nhất trước |

Mỗi công trường có `kind,x,z`, chỉ số `worker` hoặc `null`, số bước đã làm `work` trên `total`, hai mảng vật tư `spent` và `cost` cùng thứ tự kho. Giá và số bước được chốt khi đặt. `route` là các điểm `[x,z]` đến ô đứng cạnh công trường, `arrival` là bước đến nơi. Chỉ tiến hành ở bước sau khi đến. Dừng sẽ xóa đường đi, giữ nguyên tiến độ và vật tư đã dùng.

Máy chủ đặt mục tiêu tổng số vật tư đã trừ ở bước làm việc thứ `n` bằng `round(sum(cost) × n / total)`, làm tròn nửa lên. Phân bổ theo thứ tự kho cho đến hết giá từng loại, chỉ trừ phần tăng kể từ bước trước. Thiếu bất kỳ phần nào thì giữ nguyên toàn bộ bước đó và thử lại vào bước sau. Khi `work == total`, công trường chuyển sang `buildings` trong cùng lệnh.

Mỗi `Person` có `health`, `hunger` và `thirst` trên thang 0–100. `job` lần lượt là 0 vớt, 1 câu, 2 lọc, 3 nghiên cứu, 4 nghỉ. `xp` có bốn phần tử cho bốn nghề sản xuất. `progress` là điểm công việc đang làm, được đổi thành phần trăm ở [condition.ts](../web/src/game/condition.ts).

Mỗi giá là một mảng sáu số theo thứ tự kho. `build` chứa bốn giá cho sàn, máy lọc, lưới cá, bàn nghiên cứu. `research` chứa ba giá theo thứ tự công nghệ. `travel` là một giá dùng chung. [default.toml](../config/balance/default.toml) định nghĩa các giá.

## Ghi đồng thời và lỗi

[Hàng đợi trình duyệt](../web/src/app/session.ts) gửi tuần tự. Máy chủ kiểm tra phiên bản trước khi áp dụng lệnh. [SQLite](../crates/storage/src/lib.rs) kiểm tra phiên bản cũ một lần nữa trong câu lệnh ghi để tránh hai yêu cầu cùng thắng. Giữa hai tab, chỉ một yêu cầu cùng phiên bản được ghi.

| HTTP | Diễn giải | Cách xử lý |
| --- | --- | --- |
| 400 | Mã sai định dạng hoặc JSON hỏng | Kiểm tra đường dẫn và cú pháp |
| 409 | Trạng thái đã đổi | Dừng đồng hồ, GET bản mới trước khi quyết định gửi lệnh tiếp |
| 415 | Thiếu hoặc sai kiểu nội dung JSON | Gửi đúng tiêu đề của POST |
| 422 | Dữ liệu không khớp kiểu hoặc vi phạm luật | Đọc nội dung lỗi dạng văn bản. Kiểm tra trường, kho và vị trí |
| 500 | Lỗi đọc, giải mã hoặc ghi dữ liệu | Giữ nguyên DB và kiểm tra máy chủ, dung lượng, quyền đọc ghi và tương thích định dạng |

Client hiện hiển thị nội dung 422. Các phản hồi POST lỗi khác đi qua nhánh tạm dừng và tải lại trạng thái. Lỗi mạng hoặc hết thời hạn 6 giây khi gửi sẽ dừng đồng hồ và yêu cầu tải lại trang. Sau khi mất kết nối, lệnh có thể đã được ghi. Kiểm tra trạng thái mới trước khi thao tác lại.

## SQLite và thay đổi định dạng

[Migration](../migrations/) chạy trong giao dịch SQLite. `PRAGMA user_version` theo dõi schema (hiện 2). Bảng `environment` đánh dấu dev, production hoặc local. Bảng `saves` giữ `id`, `revision`, JSON `data` và `format_version` riêng cho định dạng JSON (hiện 2). Khi đọc ván phiên bản 1, Rust khởi tạo `sites` rỗng và giữ nguyên toàn bộ công trình hoàn thành. GET không sửa dữ liệu. Lần ghi thành công tiếp theo lưu phiên bản 2. Máy chủ cũ không đọc được ván đã ghi phiên bản 2, cần kiểm tra bản sao trước khi quay lui. [storage](../crates/storage/src/lib.rs) từ chối schema mới hơn hoặc định dạng không hỗ trợ.

`revision` chỉ theo dõi thứ tự ghi. Ngoại trừ giá và thời lượng đã chốt của công trường, bảng giá, cấu hình cân bằng, camera và tùy chọn âm thanh nằm ngoài JSON. CLI DEV có thể tạo thêm bảng `dev_snapshots`. Không có lệnh quản trị qua HTTP. Xem [quy trình nâng cấp](release.md#thay-đổi-db) và [kiểm tra bản sao](testing.md#kiểm-tra-bản-sao-sqlite).
