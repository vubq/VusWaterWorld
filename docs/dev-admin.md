# Thử nghiệm trên DEV

CLI chạy trên máy chủ qua [admin.sh](../deploy/dev/admin.sh), dùng đúng tài khoản và thư mục dữ liệu của dịch vụ DEV. Không có API quản trị hay nút đặc biệt trong game. PRODUCTION không cài binary này.

## Chọn tài khoản

1. Mở đúng [DEV](https://vuswaterworld-dev.tail52a635.ts.net/), chơi ít nhất một bước để tạo bản lưu rồi tạm dừng. Đóng các tab DEV khác.
2. Xem số tài khoản cạnh Đăng xuất trên màn hình đầu. Dùng số này tại lời nhắc trong terminal. Xem [quản lý mã](accounts.md).
3. Chạy `npm run dev:admin -- show` tại gốc repo. Kiểm tra kho và số bước trước khi chỉnh. CLI từ chối số lạ. Mỗi lần chạy chọn đúng một tài khoản, có thể truyền số qua stdin từ công cụ cục bộ.
4. Sau khi chỉnh, tải lại tab DEV. Nếu tài khoản vừa bị ghi đồng thời, tạm dừng và xem lại trước khi thử lại. Lệnh thành công tăng `revision` nên tab cũ không thể ghi đè.

## Ví dụ

```sh
npm run dev:admin -- snapshot create before-build
npm run dev:admin -- give plank 90
npm run dev:admin -- set can 50
npm run dev:admin -- take ration 3
npm run dev:admin -- give bamboo 12
npm run dev:admin -- unlock signal
npm run dev:admin -- person minh thirst 15
npm run dev:admin -- castaway spawn islet S
npm run dev:admin -- castaway clear
npm run dev:admin -- time set-day 100
npm run dev:admin -- snapshot restore before-build
```

- Kho có [21 mã vật tư](materials.md) theo thứ tự `plank cord can ration canteen recorder bamboo empty foam kelp sailcloth pumice sheet coil fuel fish lashed twig mesh snag reedbundle`. `give` cộng tới sức chứa còn lại, `take` trừ tới 0, `set` đặt chính xác trong giới hạn kho. Mỗi ô tối đa 99 món, riêng cá 10, ván chằng 5, bó cành 20. Không có mã vỏ kiện.
- `unlock signal` giải mã tín hiệu. Hai nâng cấp máy cũ đã gỡ.
- `person` nhận `minh an hai` hoặc chỉ số số nguyên (`0..23`), chỉ số `health hunger thirst` và giá trị 0–100. Sức khỏe 0 là qua đời.
- `castaway spawn [raft|islet] [C|B|A|S]` thả ngay một người trôi dạt mới (mảnh bè nhỏ hoặc đảo nổi nhỏ) sát mạn bè để thử chiêu mộ/bỏ qua trên DEV; `castaway clear` xóa người trôi dạt hiện tại nếu cần.
- `time set-day` đặt 08:00 ngày 1–100000, giữ thời gian chờ vật trôi còn lại. Đây là chỉnh đồng hồ trực tiếp, bỏ qua sản lượng, tiêu hao và sự kiện giữa hai mốc.
- Snapshot lưu trong bảng `dev_snapshots` riêng từng tài khoản. Tên 1–48 ký tự ASCII gồm chữ, số, gạch dưới hoặc gạch ngang. Trùng tên sẽ báo lỗi. Restore thay nội dung tài khoản hiện tại và tăng phiên bản. Snapshot phục vụ thử nghiệm, vẫn cần backup DB.

## Chuẩn bị tài khoản thử sau khi thêm tính năng

Chủ game cho phép chuẩn bị tài khoản thử DEV #1 sau từng tính năng. Giữ trạng thái phát triển cao nhất đã thử thành công, gồm các cơ chế trước và tính năng mới sẵn dùng. Chỉ thay phần dữ liệu cần để thử. Tạo snapshot riêng trước khi chỉnh, dùng `preview-stage` trên bản sao trong bộ nhớ, sau đó `stage` và `show` để xác minh. Giữ bản đã chuẩn bị, lưu thêm snapshot khi đã kiểm tra.

Ví dụ cho bè khởi đầu có kho trung tâm và hai vị trí trống.

```sh
npm run dev:admin -- snapshot create before-housing
npm run dev:admin -- preview-stage tent:1:-2:z tent:-2:1:x sleep:0
npm run dev:admin -- stage tent:1:-2:z tent:-2:1:x sleep:0
npm run dev:admin -- show
```

Mỗi lệnh chỉ ghi một lần khi toàn bộ bước hợp lệ và bản lưu đọc lại được. Cần hoàn tất các lệnh xây và sản xuất trước. `floor:x:z` ghép sàn, `move:x:z:x2:z2` dời bàn hoặc bếp trống, `tent:x:z:x` và `tent:x:z:z` đặt lều có cửa theo trục X và Z. CLI gọi luật kiểm tra vị trí của game rồi cấp ngay công trình hoàn chỉnh trên dữ liệu thử, không tốn vật tư. `sleep:0` đặt mệt mỏi của người đầu thành 98 và chạy mô phỏng bình thường tối đa 60 bước đến khi người đó thực sự vào lều. Nếu chỉ ngủ trên sàn thì không ghi thay đổi. Trong lúc này mọi người vẫn làm việc và tiêu dùng bình thường. Chưa có công cụ tương tự trên production.

## Tăng tốc tạm thời

Thay đổi này ảnh hưởng **tất cả tài khoản DEV** và khởi động lại dịch vụ DEV. Tải lại trang để nhận giá mới. Kiểm tra file đang áp dụng ở `/etc/vuswaterworld-dev/balance.toml` trước khi thay. Dữ liệu kiếm được trong lúc thử vẫn ở trong tài khoản sau khi reset cấu hình.

```sh
npm run dev:balance -- config/examples/dev-overrides.toml
npm run dev:balance -- reset
```

Mỗi lệnh thay toàn bộ file ghi đè. Trường thiếu dùng [giá trị chuẩn](../config/balance/default.toml). File mẫu đặt `respawn_ticks` từ 48 xuống 5 (chu kỳ mỗi vị trí giảm từ 56 xuống mức sàn 52 bước, không ép hàng tới sớm khi còn đầy), kéo dài chu kỳ nhu cầu từ 20 lên 100 bước và tăng tốc bơi đón vật lên 5 lần.

`build_ticks` nhận một giá trị 10–4800 cho mỗi dòng giá xây. Sàn ID 0 và Kho ID 4 đang mở. Giá và thời lượng đã chốt của công trường dở giữ nguyên. `respawn_ticks` và `needs_interval` nhận 1–4800. `work_speed` giữ bốn số 1–20, hiện chỉ dùng ô 0. Bảng `drift_tables` có 5 hàng theo vùng và 12 cột theo ID món. Mỗi hàng tổng 100, các ID 0–5 phải dương, ID 7 bằng 0. Bỏ khóa `loot` cũ nếu từng cấu hình riêng. Lượt đầu ở Biển Lặng dùng các món khởi đầu. Thay cả mảng khi chỉnh. Cấu hình này chỉ dùng cho DEV.
