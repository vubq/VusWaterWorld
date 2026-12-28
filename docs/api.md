# API và dữ liệu tài khoản

[Trang chính](../README.md) · [Tài khoản](accounts.md) · [Kiểm thử](testing.md)

## Đăng nhập và tiếp tục hành trình

Máy chủ [Axum](../crates/server/src/main.rs) phục vụ web và API cùng nguồn. Các phản hồi API dùng `Cache-Control: no-store`. Không đưa mã hoặc cookie vào URL và log.

1. `GET /api/session` trả `null` hoặc `{account, binding}`. Tải trang chỉ kiểm tra phiên. Chưa đọc thế giới hay chạy đồng hồ.
2. `POST /api/login` nhận JSON gồm đúng trường `code`. Máy chủ xác minh mã đã cấp, gửi cookie và trả số tài khoản cùng `binding`. Trình duyệt đã có phiên chỉ cần người chơi chọn **Vào game**.
3. `GET /api/world` cần cookie và tiêu đề `X-VWW-Session` bằng `binding`. Phản hồi `Setup` gồm `revision`, `game`, `approaches`, `professions`, `buildable`, `build`, `research`, `recipes`, `drift_items` và `review`. Cờ `review` chỉ bật ở DEV để hiện lối vào sổ thiết kế. Máy chủ kiểm tra vai trò độc lập khi phục vụ tệp tĩnh tại `/test/info/`. Trang chỉ đọc này công khai trên DEV, không gọi API tài khoản. Tài khoản mới bắt đầu ở phiên bản 0, chưa ghi cho đến lệnh đầu tiên.
4. `POST /api/world` dùng cùng tiêu đề và JSON `{"revision":0,"action":{"type":"tick","steps":1}}`. Mỗi lệnh thành công tăng phiên bản một lần và trả `revision`, `game` và `approaches`.
5. `POST /api/logout` cần cookie và tiêu đề phiên. Thu hồi phiên hiện tại, xóa cookie. Đổi mã hoặc khóa tài khoản trong CLI thu hồi mọi phiên của tài khoản.

## Lệnh trên DEV

| JSON | Điều kiện và kết quả |
| --- | --- |
| `{"type":"tick","steps":3}` | Từ 1 đến 12 bước. Mỗi bước là 3 phút trong game. Trình duyệt bù tối đa 3 bước mỗi lần để giữ đoạn trôi vào khung |
| `{"type":"target","slot":0,"id":13,"mode":1}` | Đọc ID thực từ objects[slot]. 1 ưu tiên, 0 tự chọn, −1 bỏ qua. ID đã trôi qua bị từ chối |
| `{"type":"preference","person":0,"skill":4}` | Đặt nghề chính lên Cao. Nếu nghề chính cũ ở mức Cao thì hạ về Vừa. |
| `{"type":"job_priority","person":0,"skill":4,"level":2}` | Mức tự nhận việc 0 tắt, 1 thấp, 2 vừa, 3 cao. ID nghề 0 thu gom, 4 xây dựng, 5 chế tác, 6 bếp nước. |
| `{"type":"collection","item":0,"rule":{"mode":"limit","amount":100}}` | Quy tắc cho loại có thể trôi. `limit` và `reserve` cần `amount` 1–999. `auto`, `stop`, `always` chỉ cần `mode`. Không áp dụng cho bình rỗng. |
| `{"type":"recall","person":0}` | Gọi về giao hàng và nghỉ nhận việc 30 bước |
| `{"type":"shift","person":0,"shift":1}` | 0 linh hoạt, 1 ngày 06–22, 2 đêm 16–08 |
| `{"type":"teach","person":0,"mentor":1}` | Chọn người hướng dẫn hoặc null để ngừng |
| `{"type":"learn","person":0,"skill":4,"branch":1}` | 1 cơ bản, 2 hoặc 3 chuyên sâu. Nâng tiếp cùng nhánh |
| `{"type":"equip","person":0,"gear":75}` | Lệnh tương thích đang khóa. Máy chủ từ chối và giữ nguyên dữ liệu |
| `{"type":"build","kind":0,"x":3,"z":0}` | ID trong buildable. DEV kiểm tra toàn bộ diện tích trong −40 đến 40 ở mỗi trục. Hạn mức 1.681 ô gồm lõi, phần ghép thêm và ô đặt xây. Sàn 0 kề bè, kho 4 trên 2×2, bàn 5, nồi 6, bàn tháo 9 và lưới 10 trên 2×1. Lưới đặt ở cạnh ngoài cùng, chừa 2×2 ô nước. Giá câu 7, bếp 8 trên 1×1. Nồi và giá cần cạnh hở ra biển |
| `{"type":"build_turned","kind":5,"x":2,"z":0}` | Xoay lều 11 để cửa theo trục X, vẫn chiếm 2×2. Đặt trạm 5, 6, 9 hoặc lưới 10 theo trục Z. Lưới neo (x,z) và (x,z+1), hướng ra biển theo dấu x. Lệnh build thường neo (x,z) và (x+1,z), hướng theo dấu z. |
| `{"type":"refit","kind":5,"x":2,"z":0,"mode":"move","to":[1,1],"turned":false}` | Xoay hoặc chuyển công trình. Tháo dùng `mode=dismantle`, kệ kho dùng `mode=upgrade`, cả hai bỏ to và turned. Một lệnh cải tạo mỗi lúc, quản lý bằng lệnh công trường tại đích. |
| `{"type":"produce","x":0,"z":-2,"item":4,"quantity":5,"person":null}` | Chọn đúng gốc trạm đã xây. Số thành phẩm 1–99. Người làm 0–2 hoặc tự chọn |
| `{"type":"assign_production","x":0,"z":-2,"person":1}` | Đổi người. null trả về tự chọn |
| `{"type":"pause_production","x":0,"z":-2,"paused":true}` | true tạm dừng, false tiếp tục |
| `{"type":"cancel_production","x":0,"z":-2}` | Kết thúc lệnh, giữ hàng chưa dùng và thành phẩm |
| `{"type":"staff","x":3,"z":0,"person":1}` | Chỉ định thợ. null để bỏ chỉ định và tạm dừng |
| `{"type":"priority","x":3,"z":0,"priority":2}` | 0 dừng, 1 thường, 2 ưu tiên |
| `{"type":"cancel_build","x":3,"z":0}` | Hủy công trường. Hàng chưa lắp về kho |
| `{"type":"research","tech":2}` | Hé lộ manh mối về trận mưa trong Nghiên cứu |
| `{"type":"recruit_castaway","id":1}` | Thu nhận người trôi dạt đúng ID khi chưa bị bỏ qua, còn chỗ ở trống (Lều đôi) và dân số dưới 24. Tự mở rộng mảng `trust` và `credit` |
| `{"type":"dismiss_castaway","id":1}` | Bỏ qua người trôi dạt đang trong tầm để cụm trôi tự rẽ sóng rời đi |
| `{"type":"restart"}` | Đặt lại toàn bộ `game` của cùng tài khoản, tăng `revision`. Đây là lệnh duy nhất hợp lệ khi cả nhóm đã mất |

Nguồn đối chiếu gồm [kiểu TypeScript](../web/src/game/types.ts), [kiểu và luật Rust](../crates/simulation/src/lib.rs) và [bộ xử lý HTTP](../crates/server/src/api.rs).

## Hợp đồng dữ liệu

| Trường | Dạng và ý nghĩa |
| --- | --- |
| `revision` | Số nguyên phiên bản ghi của tài khoản |
| `game.ticks` | Số bước kể từ 08:00 ngày 1 |
| `game.stock` | 6 số theo thứ tự ván tàu, dây dù, can nhôm, khẩu phần, bình nước, hộp dữ liệu |
| `game.people` | 3–24 thành viên: Minh, An, Hải khởi đầu và người trôi dạt đã thu nhận (kèm `name`, `rank` 0–4, `trait_id` 0–11, `look`, `trust` động theo số dân) |
| `game.castaway` | Tùy chọn. Người trôi dạt đang ngang mạn trên đảo nổi nhỏ (`kind=1`), mảnh bè gỗ (`0`) hoặc xuồng cứu sinh (`2`), gồm `id,x,z,speed,dismissed,name,rank,job,secondary,xp,secondary_xp,trait_id,traits,look` và chỉ số sinh tồn |
| `game.buildings` | Chỉ gồm các công trình đã hoàn thành. Danh sách bộ ba `[kind,x,z]`. Sàn ban đầu là ngầm định. Sàn mở rộng và công trình trên đó là hai phần tử có cùng tọa độ |
| `game.sites` | Công trường theo thứ tự đặt, tối đa một công trường mỗi tọa độ |
| `game.tech` | Ba cờ boolean. Hai ô đầu giữ tương thích, ô 2 là Giải mã tín hiệu |
| `drift_items` | Chỉ có ở GET. Mỗi vùng có một mảng ID vật tư có thể sinh, sắp theo ID. Không truyền trọng số. |
| `game.zone` | 0 Biển Lặng, 1 Rừng Chìm, 2 Eo Thép, 3 Vườn Rong, 4 Rạn Hồng |
| `game.voyage` | `previous` và `next` phục vụ chuyển cảnh, `elapsed` và `duration` tính bằng bước (960–2400 bước mỗi vùng), `state` lưu trạng thái bộ sinh ngẫu nhiên |
| `game.collection` | 21 quy tắc theo ID vật tư. Ô 7 và 12–15 giữ mặc định. Mục tiêu, hàng trong lưới và hàng đang về cùng chiếm hạn mức. |
| `approaches` | GET và POST thành công. Mảng chỉ phục vụ hiển thị. Mỗi phần tử gồm `at, slot, id, item, parcel, x, z, dx, dz`. Điểm vào và vận tốc tính bằng cm và cm/bước. `at` là bước dự kiến tới. Ghép hình theo `id`. Nhiều đợt có thể dùng chung `slot` dự kiến. Khi có vật bị kẹt có thể đổi vị trí hoặc lùi thời điểm. Chỉ nhận lệnh theo `slot` và `id` đang hoạt động trong game.objects. Kiện có `item=null`, chỉ hiện kiểu vỏ. Không cấp quyền chọn sớm, không lưu mảng này vào DB. |
| `game.objects`, `game.drift` | 12 vị trí, ID thay theo vòng trôi. Tọa độ tương đối ×100, tốc độ cơ sở và ưu tiên. Lấy hướng hiển thị từ chênh lệch hai tọa độ liên tiếp cùng ID. Rust tính lại vận tốc từ ID, hạt giống, loại hàng, vị trí và bước mô phỏng. `parcel=0` cho vật rời hoặc liên kết, đúng một đơn vị. `parcel=1..4` là các cỡ kiện, `goods` giữ số hàng còn lại theo ID. Mỗi người chỉ giữ chỗ cho một đơn vị sắp vớt. Trường `equipment` giữ cho bản lưu cũ. Vật xuất hiện khi drift[i] ≤ ticks |
| `game.extra` | [ID 6–20](materials.md) gồm ống tre, bình rỗng, phao xốp, rong bẹ, vải buồm, đá bọt, tấm nhôm, ống ngưng, bó nhiên liệu, cá, ván chằng, bó cành, mắt lưới rách, phao vướng lưới, bó tre buộc |
| `game.scoops` | Mỗi lưới hoàn thành có `x,z,worker,items`. Tối đa bốn `{item,work}`, mỗi món dỡ đủ 300 đơn vị tiến độ (3 công) sẽ vào túi. `Person.net_haul` phân biệt chuyến giao trên sàn. Dỡ tự động theo nghề Thu gom |
| `recipes` | GET cung cấp công thức trạm gồm `station,item,skill,input,batch,work`. Nồi cần thêm một vỏ cho mỗi bình |
| `game.production` | Tối đa một lệnh mỗi gốc trạm. `quantity` tổng đặt, `completed` đã giao. `work,fraction,credit` tính cho mẻ hiện tại. `loaded,supplied,tray` ghi hàng tại trạm. `assigned,worker,delivery` tách người chỉ định, đang làm và đang giao |
| `game.drift_seed` | Hạt giống xáo vật tư độc lập với hải lưu. Giá trị 0 khi chưa khởi tạo |
| `game.gear`, `game.drops` | Dữ liệu trang bị cũ, đã tắt hiệu ứng và mượn đồ. Hàng chờ nhập kho dạng [x,z,hàng] |
| `game.collected` | Số món thu hồi đã giao, giữ nguyên điểm tích lũy cũ |
| `game.log` | Tối đa 20 chuỗi, mới nhất trước |

`Site` có tọa độ, loại, `worker` thực hiện, `assigned` chỉ định, `priority`, đường và mốc tới nơi. `WorkOrder` trải phẳng trong JSON gồm `work,total,cost,supplied,spent,fraction,credit`. Ở đơn vị công n, số vật tư lắp lũy kế bằng `round(sum(cost) × n / total)`. Hàng ở kho, đang mang, đã tập kết và đã dùng được hạch toán riêng.

`Person` có ID ổn định, `job` nghề chính, `priorities` mức tự nhận việc, `xp` và `branches` theo ID nghề. Các ô 1–3 giữ lịch sử. `pos` là ô sàn, `water` dùng đơn vị như vật trôi. `target` giữ chỗ theo slot, `haul` xác định công trường của vật tư trong túi. `cargo` lưu lượng hàng cần giao. `packages` đếm món đã vớt trong chuyến hiện tại, tối đa 3 cho chuyến mới, về 0 khi dỡ hàng. Dữ liệu JSON 3 cũ giữ nguyên hàng trong kho và trên người. Với kiện hỗn hợp còn trôi, `prepare` giữ một đơn vị của loại đầu tiên theo ID, giữ mã vật và ưu tiên. Không cấp phần còn lại vào kho. Để tính bốn ô và tải trọng, cộng `meals`, `bottles` và `empty` lần lượt vào các ID 3, 4 và 7 trước khi chia chồng. Phần cá nhân không được tính là hàng cần giao. `found` của bản lưu cũ chiếm một ô đến khi giao. Xem [kiểu dữ liệu](../web/src/game/types.ts). Các lệnh cũ `collect`, `assign` và `travel` đã gỡ. Máy chủ chọn hạt giống khi ghi lần đầu hoặc chơi lại. Khi `duration = 0`, hải lưu chưa khởi tạo. Chỉ `tick` đẩy bè đi.

Lều đôi có ID 11. Trường tùy chọn `people[].sleeping_in` lưu ô gốc [x,z] khi đang ngủ trong lều. `sleep_credit` lưu 1–9 phần mười của điểm giảm mệt kế tiếp. Khi đọc JSON 11, chấp nhận khóa cũ `home` và chỉ giữ người sống đang nghỉ tại cửa hợp lệ, tối đa hai người mỗi lều. Ghi lại bằng khóa mới. HUD đếm người sống và hai chỗ cho mỗi lều đã hoàn thành, trừ lều đang dời hoặc tháo.

`cold` và `injury` là độ lạnh và thương tích 0–100. HUD dùng `100 - cold` để biểu diễn thân nhiệt. `recovering` đánh dấu nghỉ ngắn, `resting` đánh dấu ngủ hoặc ngoài ca. Máy chủ cập nhật theo bước kể cả khi cửa sổ đang mở.

## Ghi đồng thời và lỗi

[Hàng đợi trình duyệt](../web/src/app/session.ts) gửi tuần tự. Máy chủ kiểm tra phiên bản trước khi áp dụng lệnh. [PostgreSQL](../crates/storage/src/lib.rs) kiểm tra phiên bản cũ một lần nữa trong câu lệnh ghi để tránh hai yêu cầu cùng thắng. Giữa hai tab, chỉ một yêu cầu cùng phiên bản được ghi.

| HTTP | Diễn giải | Cách xử lý |
| --- | --- | --- |
| 400 | JSON hỏng | Kiểm tra cú pháp |
| 401 | Mã, cookie hoặc dấu phiên không hợp lệ | Về màn hình đầu và kiểm tra đăng nhập |
| 429 | Vượt giới hạn đăng nhập | Đợi một phút |
| 409 | Trạng thái đã đổi | Dừng đồng hồ, GET bản mới trước khi quyết định gửi lệnh tiếp |
| 415 | Thiếu hoặc sai kiểu nội dung JSON | Gửi đúng tiêu đề của POST |
| 422 | Dữ liệu không khớp kiểu hoặc vi phạm luật | Đọc nội dung lỗi dạng văn bản. Kiểm tra trường, kho và vị trí |
| 500 | Lỗi đọc, giải mã hoặc ghi dữ liệu | Giữ nguyên DB và kiểm tra máy chủ, dung lượng, quyền đọc ghi và tương thích định dạng |

Client hiện hiển thị nội dung 422. Các phản hồi POST lỗi khác đi qua nhánh tạm dừng và tải lại trạng thái. Lỗi mạng hoặc hết thời hạn 6 giây khi gửi sẽ dừng đồng hồ và yêu cầu tải lại trang. Sau khi mất kết nối, lệnh có thể đã được ghi. Kiểm tra trạng thái mới trước khi thao tác lại.

### Tọa độ mở rộng trên DEV

Giữ nguyên JSON 11 và các cặp tọa độ có dấu. `haul` giữ giá trị cũ 0–120 trong lõi địa chỉ 11×11. Với các ô còn lại, mã tầng gốc là `121 + (x + 40) * 81 + z + 40`. Phải giữ bất biến cách mã hóa khi nâng giới hạn về sau hoặc chuyển đổi rõ ràng trên bản sao. Hiện chỉ có tầng gốc. Tọa độ vật trôi và người bơi dùng centimet.

## PostgreSQL và thay đổi định dạng

[Schema PostgreSQL](../migrations/postgres/) phiên bản 1 có `environment`, `accounts`, `sessions`, `saves` và bảng `dev_snapshots` riêng DEV. Bản lưu có `account_id`, `revision`, `format_version`, `data` và `updated_at`. JSON hiện ở phiên bản 12 (tương thích ngược đầy đủ các bản 1–11; khi đọc bản 11 tự giữ nguyên 3 thành viên khởi đầu, mở rộng `trust` sang vector động và mặc định `castaway=null`). Khi đọc dữ liệu cũ, danh sách tọa độ trạm dọc `turned`, kho có kệ `racks` mặc định rỗng. Công trường cũ có `turned=false`, `change=null`. Đọc bản 9 giữ ID và công thức hiện hành, nối thêm ba ô vật tư, khởi tạo danh sách lưới rỗng và cờ giao từ lưới bằng false. Khi đọc 1 hoặc 2, Rust chuyển hồ sơ, XP, giữ sàn và tiến độ sàn, loại công trình mẫu ID 1–3 và hoàn vật tư. GET không ghi. Dữ liệu thiếu `voyage` giữ nguyên vùng, khởi tạo hải lưu khi đồng hồ chạy. JSON 4 bỏ `leg`, giữ vùng, thời gian đã trôi và hai vùng liền kề, lấy thời lượng dài mới một lần từ trạng thái đã lưu. Khi đọc JSON 1–5, giữ số lượng theo vị trí ID trong kho, hàng đang giao, công trường và túi. Đổi vỏ chai chưa vớt trên biển thành can nhôm kín, giữ ID và lệnh ưu tiên. Khi đọc JSON 1–6, đặt nghề chính mức Cao, nghề khác mức Vừa. Các quy tắc mặc định tự động. Độ lạnh và thương tích khởi tạo bằng 0. Đọc JSON 1–7 mở rộng extra lên 9, hàng trong túi, bãi tạm và chi phí công trường lên 15, dữ liệu nghề lên 7, chưa có lệnh sản xuất. Giữ nguyên 12 vị trí bảng trôi. Đọc JSON 1–8 mở rộng extra thành 12 số, vật tư và quy tắc thành 18, giữ 12 vị trí biển. Công thức được định danh bởi trạm và sản phẩm. `input` là vật tư dùng mỗi mẻ, `unit` là vật tư mỗi món, `byproduct` là sản phẩm phụ. Các trường có thể null. Nồi cũ bổ sung `unit=7`. POST hợp lệ tiếp theo lưu định dạng 11. Máy chủ cũ cần bản sao trước nâng cấp để quay lui. Lệnh kiểm tra DB đọc từng bản lưu, mã hóa rồi giải mã lại và so sánh trong bộ nhớ.

`revision` chỉ theo dõi thứ tự ghi. Ngoại trừ công thức đang chạy, giá và thời lượng đã chốt của công trường, bảng giá, cấu hình cân bằng, camera và tùy chọn âm thanh nằm ngoài JSON. CLI DEV dùng bảng `dev_snapshots`. Không có lệnh quản trị qua HTTP. Xem [quy trình nâng cấp](release.md#thay-đổi-db) và [kiểm tra bản sao](testing.md#xác-thực-và-cơ-sở-dữ-liệu).
