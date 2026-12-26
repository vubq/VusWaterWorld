# API và dữ liệu ván chơi

[Trang chính](../README.md) · [Kiến trúc](development.md) · [Luật chơi](gameplay.md) · [Kiểm thử](testing.md)

Máy chủ [Axum](../crates/server/src/main.rs) phục vụ cả web và API cùng địa chỉ. Ứng dụng dùng một đường dẫn cho mỗi ván, `/api/world/{id}`. Rust kiểm tra lệnh, tính kết quả và lưu toàn bộ trạng thái. Các ví dụ dưới đây chỉ dành cho máy chủ thử nghiệm cục bộ với dữ liệu riêng.

## Vòng đời một ván

1. [Trình duyệt](../web/src/app/api.ts) tạo mã từ 16 byte ngẫu nhiên, biểu diễn bằng 32 ký tự hex và lưu ở `localStorage["ocean.save"]`. Máy chủ chấp nhận cả chữ hoa và chữ thường, dùng nguyên chuỗi làm khóa.
2. `GET /api/world/{id}` trả JSON `Setup` gồm `revision`, `game`, `professions`, `buildable`, `build`, `research` và `drift_items`. Mã hợp lệ chưa tồn tại nhận ván mặc định ở phiên bản 0. GET không ghi hàng mới.
3. `POST /api/world/{id}` nhận JSON `{"revision":0,"action":{"type":"tick","steps":1}}` với `Content-Type: application/json`. Dùng phiên bản lấy từ phản hồi gần nhất.
4. Mỗi POST thành công trả HTTP 200 với `Snapshot` gồm `revision` tăng 1 và toàn bộ `game`. Bảng giá chỉ đi kèm GET. Một lệnh tiến 12 bước cũng chỉ tăng một phiên bản.

Mã ván cho phép đọc và thay đổi ván. Không đưa đường dẫn API thật, bản lưu hoặc log chứa mã vào báo lỗi. Hai khóa `ocean.volume` và `ocean.muted` chỉ lưu tùy chọn âm thanh ở trình duyệt. Đổi địa chỉ web có thể tạo mã khác dù hai địa chỉ dùng chung một máy chủ.

### Ví dụ có thể chạy

Khởi động [máy chủ thử cổng 3111](testing.md#kiểm-thử-trình-duyệt). Chạy trong Bash với `curl` và Python 3. Ví dụ tạo mã mới, chạy một bước, sau đó xác nhận phiên bản và số gỗ.

```sh
base=http://127.0.0.1:3111
id=$(python3 -c 'import secrets; print(secrets.token_hex(16))')
url="$base/api/world/$id"
curl -fsS "$url" | python3 -c 'import json,sys; s=json.load(sys.stdin); print(s["revision"],s["game"]["stock"])'
curl -fsS "$url" -H 'Content-Type: application/json' \
  -d '{"revision":0,"action":{"type":"tick","steps":1}}' |
  python3 -c 'import json,sys; s=json.load(sys.stdin); print(s["revision"],s["game"]["stock"])'
```

Kết quả lần lượt là `0 [8, 3, 1, 8, 10, 0]` và `1 [8, 3, 1, 8, 10, 0]` với cấu hình mặc định. Gửi lại POST với phiên bản 0 sẽ nhận 409.

## Lệnh trên DEV

| JSON | Điều kiện và kết quả |
| --- | --- |
| `{"type":"tick","steps":3}` | Từ 1 đến 12 bước. Mỗi bước là 3 phút trong game |
| `{"type":"target","slot":0,"id":13,"mode":1}` | Đọc ID thực từ objects[slot]. 1 ưu tiên, 0 tự chọn, −1 bỏ qua. ID đã trôi qua bị từ chối |
| `{"type":"preference","person":0,"skill":4}` | Đặt nghề chính lên Cao. Nếu nghề chính cũ ở mức Cao thì hạ về Vừa. |
| `{"type":"job_priority","person":0,"skill":4,"level":2}` | Mức tự nhận việc 0 tắt, 1 thấp, 2 vừa, 3 cao. ID nghề 0 thu gom, 4 xây dựng. |
| `{"type":"collection","item":0,"rule":{"mode":"limit","amount":100}}` | Quy tắc cho loại có thể trôi. `limit` và `reserve` cần `amount` 1–999. `auto`, `stop`, `always` chỉ cần `mode`. Không áp dụng cho bình rỗng. |
| `{"type":"recall","person":0}` | Gọi về giao hàng và nghỉ nhận việc 30 bước |
| `{"type":"shift","person":0,"shift":1}` | 0 linh hoạt, 1 ngày 06–22, 2 đêm 16–08 |
| `{"type":"teach","person":0,"mentor":1}` | Chọn người hướng dẫn hoặc null để ngừng |
| `{"type":"learn","person":0,"skill":4,"branch":1}` | 1 cơ bản, 2 hoặc 3 chuyên sâu. Nâng tiếp cùng nhánh |
| `{"type":"equip","person":0,"gear":75}` | Lệnh tương thích đang khóa. Máy chủ từ chối và giữ nguyên ván |
| `{"type":"build","kind":0,"x":3,"z":0}` | ID trong buildable. Chỉ sàn, tọa độ −5 đến 5, ô nước kề bè. Tự chọn thợ |
| `{"type":"staff","x":3,"z":0,"person":1}` | Chỉ định thợ. null để bỏ chỉ định và tạm dừng |
| `{"type":"priority","x":3,"z":0,"priority":2}` | 0 dừng, 1 thường, 2 ưu tiên |
| `{"type":"cancel_build","x":3,"z":0}` | Hủy công trường. Hàng chưa lắp về kho |
| `{"type":"research","tech":2}` | Hé lộ manh mối về trận mưa trong Nghiên cứu |
| `{"type":"restart"}` | Đặt lại toàn bộ `game` trên cùng mã ván, tăng `revision`. Đây là lệnh duy nhất hợp lệ khi cả nhóm đã mất |

Nguồn đối chiếu gồm [kiểu TypeScript](../web/src/game/types.ts), [kiểu và luật Rust](../crates/simulation/src/lib.rs) và [bộ xử lý HTTP](../crates/server/src/api.rs).

## Hợp đồng dữ liệu

| Trường | Dạng và ý nghĩa |
| --- | --- |
| `revision` | Số nguyên phiên bản ghi của một ván |
| `game.ticks` | Số bước kể từ 08:00 ngày 1 |
| `game.stock` | 6 số theo thứ tự ván tàu, dây dù, can nhôm, lương khô, bình nước, hộp dữ liệu |
| `game.people` | 3 người theo thứ tự Minh, An, Hải |
| `game.buildings` | Chỉ gồm các công trình đã hoàn thành. Danh sách bộ ba `[kind,x,z]`. Sàn ban đầu là ngầm định. Sàn mở rộng và công trình trên đó là hai phần tử có cùng tọa độ |
| `game.sites` | Công trường theo thứ tự đặt, tối đa một công trường mỗi tọa độ |
| `game.tech` | Ba cờ boolean. Hai ô đầu giữ tương thích, ô 2 là Giải mã tín hiệu |
| `drift_items` | Chỉ có ở GET. Mỗi vùng có một mảng ID vật tư có thể sinh, sắp theo ID. Không truyền trọng số. |
| `game.zone` | 0 Biển Lặng, 1 Rừng Chìm, 2 Eo Thép, 3 Vườn Rong, 4 Rạn Hồng |
| `game.voyage` | `previous` và `next` phục vụ chuyển cảnh, `elapsed` và `duration` tính bằng bước (960–2400 bước mỗi vùng), `state` lưu trạng thái bộ sinh ngẫu nhiên |
| `game.collection` | 12 quy tắc theo ID vật tư. Ô 7 giữ mặc định. Mục tiêu và hàng đang về cùng chiếm hạn mức. |
| `game.objects`, `game.drift` | 12 vị trí, ID thay theo vòng trôi. Tọa độ tương đối ×100, tốc độ và ưu tiên. Mỗi vật đang nổi có đúng một phần tử `goods` bằng 1, các phần tử còn lại bằng 0. Trường `equipment` giữ cho ván cũ. Vật xuất hiện khi drift[i] ≤ ticks |
| `game.extra` | [ID 6–11](materials.md) gồm ống tre, bình rỗng, phao xốp, rong bẹ, vải buồm, đá bọt |
| `game.drift_seed` | Hạt giống xáo vật tư độc lập với hải lưu. Giá trị 0 khi chưa khởi tạo |
| `game.gear`, `game.drops` | Dữ liệu trang bị cũ, đã tắt hiệu ứng và mượn đồ. Hàng chờ nhập kho dạng [x,z,hàng] |
| `game.collected` | Số món thu hồi đã giao, giữ nguyên điểm tích lũy cũ |
| `game.log` | Tối đa 20 chuỗi, mới nhất trước |

`Site` có tọa độ, loại, `worker` thực hiện, `assigned` chỉ định, `priority`, đường và mốc tới nơi. `WorkOrder` trải phẳng trong JSON gồm `work,total,cost,supplied,spent,fraction,credit`. Ở đơn vị công n, số vật tư lắp lũy kế bằng `round(sum(cost) × n / total)`. Hàng ở kho, đang mang, đã tập kết và đã dùng được hạch toán riêng.

`Person` có ID ổn định, `job` nghề chính, `priorities` mức tự nhận việc, `xp` và `branches` theo ID nghề. Các ô 1–3 giữ lịch sử. `pos` là ô sàn, `water` dùng đơn vị như vật trôi. `target` giữ chỗ theo slot, `haul` xác định công trường của vật tư trong túi. `cargo` lưu lượng hàng cần giao. `packages` đếm món đã vớt trong chuyến hiện tại, tối đa 3 cho chuyến mới, về 0 khi dỡ hàng. Ván JSON 3 cũ giữ nguyên hàng trong kho và trên người. Với kiện hỗn hợp còn trôi, `prepare` giữ một đơn vị của loại đầu tiên theo ID, giữ mã vật và ưu tiên. Không cấp phần còn lại vào kho. Để tính bốn ô và tải trọng, cộng `meals`, `bottles` và `empty` lần lượt vào các ID 3, 4 và 7 trước khi chia chồng. Phần cá nhân không được tính là hàng cần giao. `found` của ván cũ chiếm một ô đến khi giao. Xem [kiểu dữ liệu](../web/src/game/types.ts). Các lệnh cũ `collect`, `assign` và `travel` đã gỡ. Máy chủ chọn hạt giống khi ghi lần đầu hoặc chơi lại. Khi `duration = 0`, hải lưu chưa khởi tạo. Chỉ `tick` đẩy bè đi.

`cold` và `injury` là độ lạnh và thương tích 0–100. HUD dùng `100 - cold` để biểu diễn thân nhiệt. `recovering` đánh dấu nghỉ ngắn, `resting` đánh dấu ngủ hoặc ngoài ca. Máy chủ cập nhật theo bước kể cả khi cửa sổ đang mở.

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

[Migration](../migrations/) chạy trong giao dịch SQLite. `PRAGMA user_version` theo dõi schema (hiện 2). Bảng `environment` đánh dấu dev, production hoặc local. Bảng `saves` giữ `id`, `revision`, JSON `data` và `format_version` JSON (DEV hiện 7). Khi đọc 1 hoặc 2, Rust chuyển hồ sơ, XP, giữ sàn và tiến độ sàn, loại công trình mẫu ID 1–3 và hoàn vật tư. GET không ghi. Ván thiếu `voyage` giữ nguyên vùng, khởi tạo hải lưu khi đồng hồ chạy. JSON 4 bỏ `leg`, giữ vùng, thời gian đã trôi và hai vùng liền kề, lấy thời lượng dài mới một lần từ trạng thái đã lưu. Khi đọc JSON 1–5, giữ số lượng theo vị trí ID trong kho, hàng đang giao, công trường và túi. Đổi vỏ chai chưa vớt trên biển thành can nhôm kín, giữ ID và lệnh ưu tiên. Khi đọc JSON 1–6, đặt nghề chính mức Cao, nghề khác mức Vừa. Các quy tắc mặc định tự động. Độ lạnh và thương tích khởi tạo bằng 0. POST hợp lệ tiếp theo lưu định dạng 7. Máy chủ cũ cần bản sao trước nâng cấp để quay lui. Lệnh kiểm tra DB đọc từng ván, mã hóa rồi giải mã lại và so sánh trong bộ nhớ.

`revision` chỉ theo dõi thứ tự ghi. Ngoại trừ giá và thời lượng đã chốt của công trường, bảng giá, cấu hình cân bằng, camera và tùy chọn âm thanh nằm ngoài JSON. CLI DEV có thể tạo thêm bảng `dev_snapshots`. Không có lệnh quản trị qua HTTP. Xem [quy trình nâng cấp](release.md#thay-đổi-db) và [kiểm tra bản sao](testing.md#kiểm-tra-bản-sao-sqlite).
