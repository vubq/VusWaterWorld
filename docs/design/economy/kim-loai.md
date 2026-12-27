# Từ chiếc đinh trên ván trôi đến máy móc trên bè

**Phương án để duyệt · 27/12/2026.** DEV mới có [bàn ghép và nồi ngưng tụ](../../materials.md). Phần dưới mô tả luật game giả định. Chưa có vật trôi biến thể, lò, trạm tháo, tời, nghề cơ khí hay tỉ lệ mới trong game.

**Đề xuất chọn mức vừa.** Một người tháo, rèn và xây trong lúc hai người vớt. Người chơi có thể làm bộ đinh sớm, tích dần sắt vụn, thay một phần thời gian vớt bằng thời gian gia công. Trung vị dự tính đến ngày 11 đủ vật tư gốc, ngày 13 ra tấm sắt, ngày 16 có tấm thép đầu tiên nếu gặp được xác tàu. Mọi lệnh mở theo điều kiện thực tế, không kiểm tra số ngày. Bè vẫn tự trôi.

## 1. Chọn vớt cái gì?

Vẫn một vật thể, một món trong lưới và một lần vớt. Sau khi hệ thống chọn vật liệu gốc theo vùng, nó có thể mang một chi tiết nhận diện được. Dùng cùng số vị trí trôi, nhịp sinh và tốc độ hiện có. Bảo toàn ID biến thể từ lúc xuất hiện đến khi tháo xong, kể cả sau khi đổi người, tải lại hoặc hạ xuống bãi tạm.

| Một món vớt được | Lý do nổi và dấu nhìn từ trên | Vùng | Khi tháo xong | Công |
|---|---|---|---|---:|
| Ván tàu đóng đinh | Gỗ còn nguyên, vài đầu đinh gỉ và một nẹp ngắn | Cả 5 | 1 ván tàu + 1 sắt vụn | 6 |
| Dây dù quấn móc | Cuộn dây nhẹ trên lõi nổi kín, móc nhỏ nằm sát lõi | Cả 5 | 1 dây dù + 2 sắt vụn | 8 |
| Phao xốp kẹp đai | Thân xốp lớn, đai sắt mỏng, khóa lệch một bên | Biển Lặng, Eo Thép, Rạn Hồng | 1 phao + 2 sắt vụn | 8 |
| Mảnh cửa khoang | Khung gỗ rỗng kèm một mảnh lót gốm cách nhiệt mỏng, mép vỡ màu ngà | Cả 5, thay một phần ván | 1 ván + 1 miếng lót gốm | 10 |
| Phao đèn hỏng | Phao kín giữ hộp đèn vỡ và đoạn cáp nhỏ màu đồng | Như phao xốp | 1 phao + 1 đoạn dây đồng | 10 |

Mỗi dòng dùng đúng 1 món gốc ở cột trái, nghề **Chế tác** tại **Bàn tháo dỡ**, có ngàm và nêm liền bàn. Hai đầu ra cùng thuộc một lần tháo. Vật gắn quá nặng chỉ xuất hiện ở xác tàu cần tời. Một đơn vị sắt vụn là lượng sắt còn dùng được sau phân loại, không quy đổi trực tiếp số đinh. Mảnh hỏng, gỉ, xỉ và dây cách điện nát không chiếm kho.

**Tỉ lệ nội bộ đặt thử** tính trên từng loại gốc, không hiển thị trên HUD.

| Gốc | Giữ nguyên | Gắn sắt | Biến thể khác |
|---|---:|---:|---:|
| Ván tàu | 88% | 6% | 6% cửa có gốm |
| Dây dù | 96% | 4% | 0% |
| Phao xốp | 88% | 6% | 6% phao đèn |

Ví dụ 100 ván trôi dự kiến cho 88 ván thường, 6 ván đóng đinh và 6 mảnh cửa. Khi tháo hết vẫn thu được 100 ván. Không rút bớt thức ăn, nước hay can nhôm để dành chỗ cho sắt. Các hình gốc vẫn nhận ra được ở zoom xa. Ở gần mới nhìn thấy đầu đinh, móc hoặc kẹp. Tại Eo Thép, ưu thế đến từ phao xuất hiện nhiều hơn. Không khóa sắt theo một vùng ngẫu nhiên.

## 2. Một vòng chế tạo có thể khởi động bằng tay

Công là khối lượng việc trước khi tính tốc độ nghề. Bước chờ là thời gian đồng hồ game, mỗi ngày có 480 bước. Các máy chưa có điện dùng sức người. Đầu ra mặc định là một món cùng tên, không có phụ phẩm hữu dụng ngoài bảng tháo. Trong cột quy gốc, sắt vụn và gốm tính ở đầu ra của bàn tháo. Cần cộng công tháo tùy vật gốc. Chi phí trạm dùng lại chỉ tính một lần ở phần tổng.

| Mẫu hoặc món | Đầu vào trực tiếp | Nơi, nghề và điều kiện | Công tại bước này | Tổng gốc riêng và công cả chuỗi |
|---|---|---|---:|---|
| Bàn ghép tay · đang có | 6 ván, 2 dây, 1 can | 2×1, Xây dựng, mở sẵn | 28 | 6 ván, 2 dây, 1 can · 28 |
| Tấm nhôm · đang có | 1 can | Ngàm bàn ghép, Chế tác | 6 | 1 can · 6 |
| Bàn tháo dỡ | 4 ván, 2 dây, 2 tấm nhôm | 2×1, Xây dựng, sau bàn ghép | 28 | 4 ván, 2 dây, 2 can · 40 |
| Bộ đinh tận dụng | 2 sắt vụn | Ngàm nắn trên bàn tháo, Chế tác | 10 | 2 vụn · 10 |
| Bếp can bọc kín | 2 ván, 1 dây, 2 can, 1 tấm nhôm | 1×1, Xây dựng, sau bàn ghép | 24 | 2 ván, 1 dây, 3 can · 30 |
| Than ép | 2 ván | Bếp can, Bếp nước | 16 + 40 bước chờ | 2 ván · 16 |
| Lò rèn lót gốm | 4 ván, 2 dây, 2 tấm nhôm, 1 vải buồm, 4 gốm, 2 bộ đinh | 2×2, Xây dựng, đã có bếp và bàn tháo | 48 | 4 ván, 2 dây, 2 can, 1 vải, 4 gốm, 4 vụn · 80 |
| Phôi sắt thu hồi | 3 sắt vụn, 1 than | Lò rèn, Cơ khí, dùng bộ nện liền trạm | 18 + 12 bước chờ | 2 ván, 3 vụn · 34 |
| Búa đầu sắt | 1 ván, 1 dây, 1 phôi | Bàn ghép, Chế tác, ngàm cố định | 14 | 3 ván, 1 dây, 3 vụn · 48 |
| Giá cán tay | 4 ván, 1 dây, 2 tấm nhôm, 3 phôi, 2 bộ đinh | 2×1, Xây dựng, mượn búa | 46 | 10 ván, 1 dây, 2 can, 13 vụn · 180 |
| Tấm sắt | 2 phôi, 1 than | Lò rèn rồi giá cán, Cơ khí | 22 + 16 bước chờ | 6 ván, 6 vụn · 106 |

**Mở nghề.** Lò đầu tiên cho phép NPC tự học Cơ khí từ cấp 0. Chưa cần dân mới hay trang bị ngẫu nhiên. Búa đầu tiên làm được trước giá cán. Mượn búa khi lắp thiết bị rồi trả kho. Dự kiến 80 lượt, chỉ giảm 1 lượt khi hoàn tất một lệnh lắp. Búa dự phòng chế bằng cùng đường. Lò có bộ nện và kẹp riêng để búa hỏng vẫn làm lại được.

**Mỹ thuật và mặt bằng.** Nhìn thấy dây và ngàm trên bàn tháo, gốm ở buồng lò, nhôm ở vỏ ngoài, vải ở bễ, phôi ở hai trục và bộ truyền lực của giá cán. Một mẫu lắp dần theo vật tư thực. Phải thử đường tới kho, chỗ đứng và cửa lấy nước trước khi cho đặt. Cả dây chuyền sắt chiếm 11 ô, thêm kho khởi đầu 4 ô, nồi nước 2 ô và tời 2 ô là 19/25 ô sàn ban đầu. 6 ô còn lại chưa bảo đảm đủ lối đi. Nếu cần thêm 4 ô, cộng 16 ván, 4 dây và 80 công. Không bắt sàn II cần đinh trước khi có bàn tháo.

## 3. Lý do muốn tấm sắt đầu tiên

Đề xuất dùng nó làm **tời kéo mạn**. Từ đây, người chơi có thể ưu tiên những cụm xác tàu đang trôi qua để lấy thép nguyên tấm và đồng. Đi qua là lỡ, gặp cụm khác tiếp tục. Phôi rèn từ vụn cho sắt thường. Thép chịu tải phải lấy từ khung thép còn tốt hoặc chuỗi quặng muộn hơn.

| Món | Đầu vào và nguồn | Trạm, nghề, điều kiện | Công | Tổng gốc và công riêng |
|---|---|---|---:|---|
| Trục gỗ | 2 ván, 1 dây, 1 tấm nhôm | Bàn ghép, Chế tác | 14 | 2 ván, 1 dây, 1 can · 20 |
| Tời kéo mạn | 4 ván, 3 dây, 1 trục gỗ, 1 tấm sắt | 2×1 sát mạn, Xây dựng, mượn búa | 36 | 12 ván, 4 dây, 1 can, 6 vụn · 162 |
| Kiện xác tàu | 1 lượt kéo ở cụm còn khoang khí hoặc mắc cạn, cả 5 vùng | Tời, Thu gom, còn chỗ hạ hàng | 24 | 1 lượt · 24 |
| Tấm thép thu hồi | 2 kiện, chọn phần khung còn tốt | Bàn tháo, Chế tác, mượn búa | 20 | 2 lượt · 68 |
| Cuộn đồng | 1 kiện chọn phần dây hoặc 4 đoạn dây đồng từ phao đèn | Bàn tháo, Chế tác, ngàm tuốt và cuốn | 16 | 1 lượt · 40 hoặc 4 phao đèn · 56 và nhận lại 4 phao |
| Bàn cơ điện | 4 ván, 2 tấm nhôm, 2 tấm thép, 2 cuộn đồng | 2×1, Xây dựng, có giá cán, mượn búa | 42 | 4 ván, 2 can, 6 lượt · 270 |
| Cụm mô tơ | 1 tấm thép, 2 cuộn đồng, 1 trục gỗ | Bàn cơ điện, Cơ khí, quay thử bằng tay | 32 | 2 ván, 1 dây, 1 can, 4 lượt · 200 |

Một kiện chỉ tháo theo một hướng. Giả định 4 lượt tối đa mỗi cụm, tối thiểu 96 công kéo nếu lấy hết. Cho hạ 2 kiện ở bãi tời để đủ tháo thép. Kiện không đi vào túi bốn ô. Không buộc phải đến Eo Thép hoặc có mô tơ trước tời đầu tiên. Cụm mô tơ là đầu vào cho các [máy điện trong danh mục](danh-muc.md#xưởng-và-bảo-dưỡng).

**Sau khi có tiền đồn**, [phương án quặng](danh-muc.md#khai-thác-và-sản-xuất-có-lệnh) giữ vai trò nguồn thép số lượng lớn. Mỗi tấm cần 2 quặng từ giàn khai khoáng, 1 than từ 2 ván, 48 công khai khoáng, 16 công bếp, 28 công Cơ khí ở lò bọc đá. Tổng 92 công chưa tính chuyến về, 40 bước chờ bếp và 80 bước chờ lò. Một điểm cấp 8 quặng/ngày cho trần 4 tấm/ngày khi đủ nhân lực, nhiên liệu và vận tải. Thép thu hồi mở đường đến giàn, tránh phụ thuộc vòng tròn.

**Khác biệt với bản thiết kế 86.** Đây là phương án thay thế phần khởi động của [danh mục cũ](danh-muc.md), giữ riêng để so sánh. Tận dụng đinh sớm, rèn phôi từ vụn, dùng giá cán trước cơ điện, đưa tời xuống sau tấm sắt đầu tiên. Không cộng cả giá tời cũ lẫn tời mới, không áp lại điều kiện cần phôi từ kiện cho chiếc búa đầu tiên. Bảng tính cũ chưa phản ánh phương án này.

## 4. Tổng đầu tư và thời gian

Cộng dồn từ nền bè có sẵn, không trừ kho khởi đầu. Đinh đã lắp ở lò và giá cán được tính một lần. Cột công đã gồm gia công trung gian, chưa cộng tháo vật nổi, thời gian chờ, đi lại hay dự phòng thêm sàn.

| Đạt mốc | Ván | Dây | Can | Vải | Gốm | Sắt vụn | Lượt kéo | Công |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Bàn ghép + bàn tháo + bộ đinh đầu | 10 | 4 | 3 | 0 | 0 | 2 | 0 | 78 |
| Có thêm bếp và lò | 16 | 7 | 8 | 1 | 4 | 4 | 0 | 178 |
| Có búa, giá cán và tấm sắt đầu | 35 | 9 | 10 | 1 | 4 | 26 | 0 | 512 |
| Lắp tấm sắt vào tời | 41 | 13 | 11 | 1 | 4 | 26 | 0 | 568 |
| Tấm thép đầu | 41 | 13 | 11 | 1 | 4 | 26 | 2 | 636 |
| Bàn cơ điện, dùng lại tấm thép đầu | 45 | 13 | 13 | 1 | 4 | 26 | 6 | 838 |
| Bàn cơ điện và mô tơ đầu | 47 | 14 | 14 | 1 | 4 | 26 | 10 | 1.038 |

- Sáu phôi cần 18 vụn, gồm 1 cho búa, 3 cho giá và 2 cho tấm. Bốn bộ đinh cần 8 vụn nữa. Tổng 26 vụn. Mỗi tấm tiếp theo chỉ cần 6 vụn và 6 ván. Đây là lợi ích của việc đầu tư trạm.
- Một giỏ cụ thể cho mốc tấm sắt gồm **14 ván đinh + 6 dây móc + 4 cửa gốm + 17 ván thường + 3 dây thường + 10 can + 1 vải**. Tháo trả lại 18 ván, 6 dây, 4 gốm, 26 vụn. Chi phí tháo là 172 công, tổng 684 công. Không phải kiếm thêm 35 ván ngoài giỏ này. Kho mới có 8 ván, 3 dây, 1 can, nên có thể dùng chúng thay các món thường tương ứng.
- Nếu đã xây nồi, cộng 3 ván, 2 dây, 4 can và 56 công. Tách chi phí đun nước theo số mẻ thực làm. Nếu muốn có một bộ đinh dư ngoài bốn bộ đã lắp, cộng 2 vụn, 10 công và công tháo. Đường đến mô tơ dùng toàn đồng từ kiện cần ít nhất ba cụm nếu kéo đủ. Mỗi nhóm 4 phao đèn tháo để làm một cuộn đồng có thể tiết kiệm một lượt kéo.

## 5. Đo cân bằng

[Đo nguồn Rust](metal-probe.rs) chạy cục bộ trên luật DEV phiên 87, 128 hạt giống cho mỗi cách phân công, tối đa 30 ngày. Bật thu gom mặc định cho cả ba, An và Hải, hoặc chỉ An. Dừng lấy mẫu khi mất người đầu tiên. Ghi phần nhập kho cộng dồn của 5 vật liệu bền, trừ tồn khởi đầu. Không đặt xây hay chi các món này. 128/128 nhóm còn đủ người tới ngày 30 khi có hai hoặc ba người vớt. Chỉ An vớt thì còn 73/128 nhóm đủ người.

[Mô hình đề xuất](metal-balance.py) ghép 8 bộ số ngẫu nhiên vào mỗi chuỗi nhập kho, thử ba mức tần suất trên cùng các lần rút. **384 hành trình nguồn × 8 lần phân biến thể × 3 mức = 9.216 kịch bản**, dùng chung dữ liệu gốc. Chỉ bước thu gom là mô phỏng game thật. Các giai đoạn sau là tính chi phí và xếp công ngoài game.

### Khi nào có đủ vật tư?

Mức vừa, cho tháo để lấy lại vật gốc. Tính cả kho ban đầu và toàn bộ đầu vào của các trạm trước. Mốc phải đạt trước khi mất người đầu tiên. Ký hiệu P10, P50, P90 là ngày mà 10%, 50%, 90% số kịch bản ban đầu đã đạt mốc.

| Người vớt | Vụn tích lũy trung bình cuối ngày 5 | P50 đủ bộ đinh đầu | P50 đủ lò | P10 / P50 / P90 đủ tấm sắt | Đủ tấm trước hết ngày 30 |
|---|---:|---:|---:|---|---:|
| Cả ba | 17,15 | 1 | 3 | 6 / 8 / 11 | 100% |
| An và Hải | 13,58 | 1 | 3 | 8 / 11 / 14 | 100% |
| Chỉ An | 6,50 | 2 | 7 | 17 / 24 / chưa đạt | 70,6% |

Hai người thu gom có trung bình 6,78 gốm và 1,36 đoạn đồng sau 5 ngày. Sắt là thứ đáng tích. Đồng nên cho lấy thêm từ kiện. Thiết bị thiết yếu ban đầu như nồi nước không cần kim loại đen. Nếu người chơi chọn một người thu gom, không ép mở máy qua một hạn chót.

### Khi nào làm xong?

Giả định An và Hải thu gom như cũ, Minh dành 120 công hiệu dụng/ngày cho dây chuyền. Lần lượt làm bàn ghép và bàn tháo, bếp, lò, búa, giá, tấm, tời. Mỗi nhóm bắt đầu khi đủ toàn bộ vật tư tại cuối ngày quan sát, chỉ dùng ván và dây thường cho phần gốc để giữ dư địa. Tính 6 công cho mỗi vụn, kể cả khi tháo một móc được hai vụn, 10 công mỗi gốm. Cộng riêng 368 bước chờ gồm 7 lần làm than, 6 lần rèn và một lần cán. Tính tuần tự, không tranh thủ việc khác trong thời gian chờ.

| Mức | Tỉ lệ gắn sắt trên ván / dây / phao | P50 đủ gốc | Ngày xong tấm sắt P10 / P50 / P90 | Xong trước hết ngày 10 |
|---|---|---:|---|---:|
| Ít | 3% / 2% / 3% | 21 | 17 / 23 / 30 | 0,1% |
| **Vừa** | **6% / 4% / 6%** | **11** | **10 / 13 / 16** | **12,0%** |
| Nhiều | 9% / 6% / 9% | 7 | 9 / 10 / 13 | 55,8% |

Với mức vừa, giảm ngân sách xuống 60 công/ngày thì trung vị là ngày 17. Tăng lên 240 công/ngày chỉ rút về ngày 12. Thợ giỏi giúp giải phóng nhân lực, nhưng việc có đủ kim loại còn phụ thuộc các chuyến vớt. Tính tiếp lắp tời, chờ thêm một ngày theo giả định, kéo thành công hai kiện và tháo, tấm thép đầu có P10 / P50 / P90 là **13 / 16 / 19**. Mỗi lần lỡ xác tàu làm mốc này lùi theo thời gian gặp lại thực tế.

**Giới hạn.** Số liệu chưa mô phỏng chênh lệch trọng lượng biến thể, chồng đồ phân mảnh, người chơi ưu tiên vật hiếm, thị trường, hao mòn, khoảng cách đi bộ hoặc thời tiết lúc kéo. 120 công/ngày là giả định sau khi dành thời gian sinh hoạt, không phải chỉ số của Minh. Tỉ lệ trên là tham số để thử tiếp, chưa cấu hình trên máy chủ.

## 6. Luật khi triển khai sau này

- **Lệnh thủ công.** Bàn tháo → ô hình đầu vào → xem cả hai đầu ra → chọn số món và thợ. Có thể đặt khi thiếu, chờ vật về. Vật mang phụ kiện có chồng riêng kèm huy hiệu nhỏ. Dùng chung hạn mức thu gom với vật gốc, có ưu tiên riêng khi cần. Không tự hi sinh món có móc để xây sàn. Cho phép tháo bỏ phần gắn bằng tay nếu đang cần gỗ gấp, 4 công Chế tác trên sàn, chỉ thu lại đúng một vật gốc, có xác nhận.
- **Tránh kẹt kho.** Dự tính sức chứa cho cả hai đầu ra sau khi lấy đầu vào, kể cả các mẻ khác đã giữ chỗ. Nếu thiếu chỉ chờ, không cầm hàng đứng chắn trạm. Một món chưa tháo chiếm một vị trí trong chồng của chính biến thể. Ví dụ ván đinh kế thừa khối lượng và cỡ chồng của ván ở lần thử đầu. Tách xong có thể phải đi hai lượt giao. Cần thử tải với 5 chồng biến thể, 3 chồng vật liệu thu hồi và các bán thành phẩm trên kho 50 ô.
- **Tiến độ.** Khi nhận lệnh giữ nguyên kho. Thợ tới kho, lấy một món và chở đến trạm. Tại 25% kẹp món, 50% gỡ phụ kiện, 100% tách xong. Từ 50% giữ bán thành phẩm duy nhất tại trạm. Hủy trước đó trả vật nguyên, sau đó giữ phần dở để tiếp tục. Không trả đồng thời vật nguyên và phụ kiện. Khi rèn, tiêu than ở nhịp nhóm nhiệt và nạp từng phần sắt theo tiến độ. Hủy sau nhóm nhiệt mất phần nhiên liệu đã dùng. Hết nguyên liệu hoặc đổi người phải giữ từng mốc.
- **Nhiều đầu ra.** Lệnh hiện tại lưu một đầu ra và xử lý vỏ bình riêng. Trước khi lập trình bàn tháo, cần công thức có danh sách đầu vào, đầu ra và mốc tiêu hao, khay chứa được nhiều mã, cùng bản ghi riêng cho phần đang làm. Không dùng chung ID nhôm và sắt. Trọng số ở Rust, bộ lọc chỉ quyết định cách xem. Kiểm thử di trú trên PostgreSQL sao chép trước khi đổi định dạng.
- **Thử trước khi mở rộng.** Dựng bàn tháo và ván đinh đầu tiên. Thử đổi người, tải lại và hủy tại từng mốc, hai trạm cùng tranh một đầu vào, kho chỉ còn một chỗ, trôi mất mục tiêu. Sau khi đo số chuyến thực, thêm nguồn gốm, bếp, lò và giá cán. Tời, xác tàu và điện làm sau. Không sinh vật thử hoặc nút thử trên HUD.

## 7. Chạy lại tại gốc dự án

```sh
tmp=$(mktemp -d)
node scripts/cargo.mjs build --release -p simulation --locked
rustc --edition 2024 -O docs/design/economy/metal-probe.rs --extern simulation=target/release/libsimulation.rlib -L dependency=target/release/deps -o "$tmp/probe"
"$tmp/probe" > "$tmp/arrivals.csv"
python3 docs/design/economy/metal-balance.py < "$tmp/arrivals.csv"
```

Giá trị 31 trong kết quả phân vị nghĩa là chưa đạt trước khi hết mẫu 30 ngày. Các tệp phân tích chỉ đọc trạng thái mô phỏng trong bộ nhớ. Không cần tài khoản, không kết nối PostgreSQL và không đóng gói vào trò chơi.
