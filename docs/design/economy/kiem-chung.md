# Bằng chứng, giả định và cách tái lập

[Báo cáo](README.md) · [Danh mục định lượng](danh-muc.md) · [Sổ tính](Kinh-te-be.xlsx)

## 1. Rust hiện tại, chưa có sản xuất

Mốc đo là `b8e2948` trên dev, dùng [giá chuẩn](../../../config/balance/default.toml), không ghi đè ngoài Git. Chạy [bài kiểm tra có sẵn](../../../crates/simulation/tests/game.rs) và [chương trình đo riêng](probe.rs) chỉ liên kết thư viện Rust. Không kết nối máy chủ, không đọc tài khoản. Mỗi cấu hình ghép cùng 64 hạt giống theo thứ tự i = 1…64. Mỗi hạt dùng `i × 0x9e3779b9` quay vòng 32 bit. Cùng hạt không đảm bảo gặp đúng vật tư cùng thời điểm vì chính sách ảnh hưởng tốc độ nhường chỗ.

- 640 lượt, tối đa 60 ngày mỗi lượt. Từ trạng thái mặc định, không đặt công trình, không học nghề thủ công, không mua bán hay giải mã. Cấu hình chỉ thay quyền tự nhận thu gom và quy tắc lấy hàng. Tắt thu gom vẫn giữ nhu cầu và tiêu thụ của người đó. Không giao việc khác thay thế. Vì vậy kết quả dành cho so sánh chính sách, chưa bao gồm đi lại, mệt và chi phí của dây chuyền mới.
- Mỗi lần gọi Rust tiến 12 bước. Quan sát kho cuối ngày 1, 2, 3, 5, 10, 20, 30, 45, 60. Ghi thời điểm đầu tiên thấy đầy kho, mất người hoặc đủ nguyên liệu ở độ phân giải 12 bước. Nếu tất cả qua đời, giữ nguyên trạng thái cuối để tính đến mốc báo cáo. Chỉ số mất người đếm số lượt có ít nhất một người qua đời. Không dùng số trung bình tồn kho để suy ra mọi người đều đủ ăn.
- **Tự động** giữ quy tắc gốc. **Giới hạn** dùng chức năng có sẵn, lần lượt 64 gỗ, 32 dây, 12 can, 18 lương khô, 24 nước, 6 hộp, 8 tre, bỏ qua vỏ do uống, 4 xốp, 8 rong, 12 vải, 4 đá bọt. **Dự trữ** giữ các giới hạn trên, riêng thức ăn và nước chuyển thành ưu tiên dưới 18/24. Dự trữ vẫn cho phép lấy thêm sau ngưỡng. Các mức này là kịch bản thí nghiệm, chưa thay mặc định.
- “An + Hải” tắt thu gom cho Minh. Khi ghi một tên, chỉ người đó tự nhận thu gom. An ít khát hơn, các nhân vật có thiên hướng khác nhau. Không thể kết luận một người giỏi hơn người khác từ thiết kế thử này.
- Đối chứng `salvage_balance_sweep` 64 × 30 ngày cho 0 lượt mất người, tồn thấp nhất quan sát được 3 thức ăn và 6 nước. Trung bình làm tròn xuống 2.666 món thu hồi, còn 50 thức ăn và 37 nước. Mốc đủ ba hộp đầu từ 132 đến 828 bước. Đây là đủ hộp, chưa chắc đủ trọn chi phí giải mã.

### Mất người và dung lượng

| Ai vớt · chính sách | Mất tới ngày 10 | Ngày 30 | Ngày 60 | Đầy tới ngày 60 | Đã thu TB ngày 60 | Ô TB ngày 60 | Ăn / nước TB ngày 60 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cả ba · tự động | 0 | 0 | 0 | 64 | 5129.9 | 50 | 98.2 / 77.5 |
| An + Hải · tự động | 0 | 0 | 0 | 0 | 4395.9 | 47.2 | 23.3 / 11.5 |
| An · tự động | 0 | 25 | 55 | 0 | 2414.7 | 27.8 | 11.6 / 10.0 |
| Không ai thu gom | 64 | 64 | 64 | 0 | 0 | 4 | 0 / 0 |
| Cả ba · giới hạn | 0 | 0 | 0 | 0 | 1013.1 | 16 | 16.7 / 22.7 |
| Cả ba · dự trữ | 0 | 0 | 0 | 0 | 1611.4 | 21.9 | 310.8 / 326.4 |
| An · giới hạn | 0 | 0 | 0 | 0 | 1011.0 | 16 | 15.6 / 21.3 |
| An · dự trữ | 0 | 0 | 0 | 0 | 1269.3 | 18 | 155.7 / 139.2 |
| Hải · tự động | 0 | 43 | 59 | 0 | 2348.0 | 27 | 11.3 / 10.8 |
| Minh · tự động | 3 | 38 | 61 | 0 | 2364.4 | 27.3 | 12.4 / 11.8 |

Số lượt trên 64 cho từng cột mất người và đầy kho. Hàng trong túi, đang giao hoặc trên sàn nằm ngoài số ô kho. Ngày 60, một nhóm mất người có thể còn nhiều nước do còn ít miệng ăn. Không xếp hạng theo riêng cột cuối. Ngày 60 cũng chưa chứng minh tự chủ vô hạn.

### Thời gian tích đủ vật tư

Nếu không dùng nguyên liệu cho việc khác, sau bao lâu kho chung có thể trả cả gói? Các số dưới đây chỉ là **tồn kho giả định đủ**. Chưa trừ hàng, chưa dựng trạm, chưa tính vỏ hay nhiên liệu vận hành. Cột phân vị 90 lấy phần tử thứ 58 của 64 kết quả tăng dần. Xem đầy đủ trong trang Mốc tích lũy, số 0 trong dữ liệu gốc là chưa gặp.

| Nhóm | Mục tiêu | Đủ sau 1 ngày /64 | 2 ngày | 3 ngày | Trung vị (bước) | P90 (bước) |
| --- | --- | --- | --- | --- | --- | --- |
| Cả ba · tự động | Giàn riêng | 64 | 64 | 64 | 84 | 144 |
| Cả ba · tự động | Bàn + giàn | 64 | 64 | 64 | 108 | 240 |
| Cả ba · tự động | Bàn + nồi | 60 | 64 | 64 | 312 | 468 |
| Cả ba · tự động | Bàn + bếp + giá câu | 60 | 64 | 64 | 312 | 468 |
| Cả ba · tự động | Tự chủ khi tạnh | 0 | 63 | 64 | 624 | 780 |
| Cả ba · tự động | Đủ năm trạm | 0 | 61 | 64 | 678 | 876 |
| An + Hải · tự động | Giàn riêng | 64 | 64 | 64 | 102 | 228 |
| An + Hải · tự động | Bàn + giàn | 64 | 64 | 64 | 144 | 276 |
| An + Hải · tự động | Bàn + nồi | 52 | 64 | 64 | 330 | 564 |
| An + Hải · tự động | Bàn + bếp + giá câu | 52 | 64 | 64 | 330 | 564 |
| An + Hải · tự động | Tự chủ khi tạnh | 0 | 56 | 64 | 672 | 996 |
| An + Hải · tự động | Đủ năm trạm | 0 | 46 | 64 | 798 | 1116 |
| An · giới hạn | Giàn riêng | 57 | 63 | 64 | 204 | 504 |
| An · giới hạn | Bàn + giàn | 55 | 63 | 64 | 258 | 516 |
| An · giới hạn | Bàn + nồi | 12 | 46 | 63 | 696 | 1092 |
| An · giới hạn | Bàn + bếp + giá câu | 12 | 46 | 63 | 696 | 1092 |
| An · giới hạn | Tự chủ khi tạnh | 0 | 5 | 27 | 1494 | 2052 |
| An · giới hạn | Đủ năm trạm | 0 | 2 | 16 | 1716 | 2304 |

Tính theo thời gian thực chuẩn 1×, một bước ứng với một giây và một ngày là 8 phút. Đủ cả năm trạm ở bước 678 tương đương phút 11 giây 18 của thời gian đang chạy. Không cộng máy móc 178 công vào số này để dự báo chính xác. Có thể xây trong lúc thu gom, nhưng người đi xây cũng rời việc vớt.

### Những gì đang chiếm kho ngày 30

| Món | Trung bình đơn vị | Trung bình ô thực dùng | Vấn đề cần xử lý |
| --- | --- | --- | --- |
| Ván tàu | 794.2 | 8.5 | Sàn và kho chưa đủ tạo nhu cầu khi không xây. Thêm nhiên liệu theo lệnh. |
| Dây dù | 374.9 | 4.08 | Đặt hạn mức và nhu cầu kết cấu. |
| Can nhôm | 179.7 | 2.33 | Can dùng một lần làm bầu hoặc ép tấm. |
| Lương khô | 50.4 | 1 | Đặt giới hạn và giữ phần dự trữ khô. |
| Bình nước | 37.1 | 1 | Duy trì dự phòng, ưu tiên hộp kín cho đi xa. |
| Hộp dữ liệu | 84.5 | 1.05 | Giải mã một lần chỉ tiêu 3. Cần giới hạn sau khi đủ. |
| Ống tre | 174.5 | 2.17 | Chỉ tự gom thêm nếu có kế hoạch nghề cá. |
| Bình rỗng | 244.4 | 3 | Thay vì gom đầy kho, tái dùng làm bình. |
| Phao xốp | 116.7 | 1.72 | Ưu tiên thiết bị nổi hoặc ngừng gom. |
| Rong bẹ | 150.7 | 2 | Chưa cho hỏng khi chưa mở phơi hoặc ủ sợi. |
| Vải buồm | 227.0 | 3 | Có ích cho giàn, mái và đồ mặc. |
| Đá bọt | 76.8 | 1.22 | Nên dùng tùy chọn cho bảo dưỡng. |

## 2. Kiểm tra mô hình đề xuất ngoài game

[Chương trình đối chiếu](kiem-tra.py) đọc trực tiếp sổ tính và kiểm tra các điều kiện dưới đây. Kết quả đạt tại thời điểm lập báo cáo. Đây là kiểm tra cấu trúc và ví dụ mô phỏng tối giản. Chưa có code sản xuất hay trang bị mới trong game.

| Thử | Đã đối chiếu | Giới hạn |
|---|---|---|
| Chuỗi mở khóa | 124 mục, 26 nguồn, mọi khóa đều tham chiếu được, không vòng phụ thuộc. 14 mục A có đường đi ở cả 5 vùng khi có mưa. Bỏ mẻ nước mưa vẫn còn 13 mục khi tạnh. | Giả sử mỗi nguồn hợp lệ đã gặp đủ. Không bảo đảm thời điểm rơi hay đủ diện tích. |
| Định lượng | 123 dòng tiêu hao / sản xuất và 17 gói đầu tư khớp phép tính từ đồ thị. Kiểm tra tay 3 gói gồm tự chủ khô, một ngày dùng và ba lô đầu. | Giải mã có công thức trực tiếp đã đối chiếu bằng cấu hình Rust, không tính là sản phẩm chế tạo. |
| Kho đầy | Mẻ 3 bình còn 2 chỗ nên trạng thái và vật liệu giữ nguyên. | Đây là mẫu đệm cục bộ, chưa mô phỏng cạnh tranh nhiều kho. |
| Gián đoạn | Ghi và đọc JSON tạm với ô nồi, vật chứa và tiến độ tại 25 điểm từ 0 đến 24. Kết quả đều 3 bình, tiêu 3 vỏ và 1 bó. | Không thay schema PostgreSQL. Còn phải thử lại bằng Rust khi triển khai. |
| Mặt bằng | Đọc trực tiếp sơ đồ 5×5 bằng Python. Duyệt bốn hướng tới 13 ô trống, kiểm tra 6 chỗ làm việc và hai lối xuống nước. | Chưa đo va chạm thực của model, khoảng quay và chỗ tránh nhau. |
| Hạn dùng | Trước nửa hạn, đúng nửa hạn, ngay trước hết và đúng lúc hết cho 240, 480, 1.440, 2.880 bước. | Chưa mô phỏng nhiều lô, tủ mát, nhiệt độ hay mùi. |
| Dự trữ | 18 bình đầu, dùng 9 và làm 9/ngày trong 30 ngày. Ngừng một ngày rồi làm 12/ngày trong ba ngày tiếp thì về 18. | Mô hình theo ngày, giả sử đủ công, vỏ và nhiên liệu. |

Từ chỉ số đầy 100 và bỏ hoàn toàn ăn uống, ngưỡng quan sát ≤30 và cạn 0 đến theo bảng. Hiện giảm vì nhu cầu theo đồng hồ, nên cùng một người đứng yên hay bơi có cùng thời điểm lý thuyết. Bơi làm hao thể lực, tăng lạnh và trì hoãn ăn uống. Không có hành động chạy nước rút riêng.

| Người | No ≤30 / cạn | Nước ≤30 / cạn | Phút ở 1× khi cạn no / nước |
|---|---|---|---|
| Minh | 360 / 500 | 360 / 500 | 8,33 / 8,33 |
| An | 355 / 495 | 475 / 675 | 8,25 / 11,25 |
| Hải | 350 / 490 | 350 / 490 | 8,17 / 8,17 |

Chỉ số thật ban đầu là 90 no và 95 nước, có kho và hành trang. Bảng cô lập biến để kiểm tra công thức. Không dùng nó làm đồng hồ đếm ngược tử vong.

## 3. Tái lập

Chạy từ gốc dự án với Rust và Python. Chương trình đọc thư viện `simulation`, không cần chạy server. Mở Excel để thử số liệu hoặc cài openpyxl trong môi trường ảo để kiểm tra bảng tính. Không chạy số liệu sau khi đổi cân bằng rồi coi như vẫn là mốc b8e2948.

```bash
node scripts/cargo.mjs test --locked --release -p simulation salvage_balance_sweep -- --ignored --nocapture
node scripts/cargo.mjs build --locked --release -p simulation
tmp=$(mktemp -d)
rustc --edition 2024 -O docs/design/economy/probe.rs --extern simulation=target/release/libsimulation.rlib -L dependency=target/release/deps -o "$tmp/probe"
"$tmp/probe" > "$tmp/observations.csv"
python3 -m venv "$tmp/env"
"$tmp/env/bin/pip" install openpyxl
"$tmp/env/bin/python" docs/design/economy/kiem-tra.py
```

CSV có 5.760 hàng quan sát và một hàng tên cột. Trang Theo hạt giống lấy 1.280 hàng ngày 30 và 60. Trang Mô phỏng lấy thống kê ngày 3, 10, 30 và 60. Trang Mốc tích lũy lấy các quan sát cuối. Không phần nào đọc hoặc trích dữ liệu người chơi.
