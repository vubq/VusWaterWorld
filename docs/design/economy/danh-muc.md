# Sổ công trình, vật tư và trang bị

[Đọc báo cáo](README.md) · [Mở bảng tính](Kinh-te-be.xlsx) · [Thử nghiệm](kiem-chung.md)

**Bản thiết kế để duyệt.** Chỉ 3 dòng ký hiệu 0 đang có trong DEV. 121 dòng A–F là đề xuất cho các đợt phát triển, người chơi không đi qua các màn. Mỗi dòng là một mẫu, một nâng cấp, một mẻ hoặc một hành động khai thác. Các nguồn đánh dấu ĐX cũng chưa có trong game.

## Cách tra

- Cột **Cần ngay** là vật tư bị tiêu hao. Cột **Gốc** khai triển toàn bộ vật tư trung gian, làm tròn lên cả mẻ và dùng chung phần dư trong cùng yêu cầu. Các nguồn như lượt cá, suất mưa, lượt trục vớt thể hiện cơ hội khai thác, không được giao thẳng dưới dạng đồ.
- Cột **Công** ghi công đoạn cuối / tổng công cả chuỗi. Một công ứng với một bước làm việc ở tốc độ 100%. Không cộng di chuyển, đợi thời tiết, chờ sinh trưởng, thời gian khai thác nguồn gốc chưa thành công thức hay đầu tư hạ tầng. Đầu ra đứng trước số công. Không ghi phụ phẩm nghĩa là không có phụ phẩm nhập kho.
- Tên trạm, dụng cụ mượn và điều kiện mở không trừ như vật tư. Công trường cần vị trí phù hợp. Trạm có sẵn chỉ tính một lần khi lập [gói đầu tư](#gói-đầu-tư). Sàn mới cần cạnh hợp lệ. Nâng cấp giữ nền cũ. Kiến thức được ghi nhớ sau mở khóa, không nộp lại hộp theo từng mẻ.
- Chi phí thấp nhất ở đây đi theo **một đường nguồn chuẩn**. Đường thay thế như dây bện, điện thay nhiên liệu, cá xa, thép từ quặng, vỏ tự chế và nước tái nạp được tính riêng. Không cộng doanh thu giả định từ phần dư vào chi phí đầu vào.
- Kích thước tính theo ô sàn. Cạnh là một đoạn biên, không cắt qua lối bơi. Mỗi mục nêu hiệu lực ở trạng thái hoàn thành. Mọi con số là thông số trò chơi.

## Mục lục

1. [Nguồn gốc](#m1)
2. [Nền và sinh hoạt](#m2)
3. [Nước và thức ăn](#m3)
4. [Xưởng và bảo dưỡng](#m4)
5. [Cứu hộ, tri thức và đường biển](#m5)
6. [Phòng vệ và môi trường lạ](#m6)
7. [Vật tư chế biến và tháo dỡ](#m7)
8. [Khai thác và sản xuất có lệnh](#m8)
9. [Dụng cụ dùng ở tay](#m9)
10. [Đồ mặc và túi](#m10)
11. [Xuồng và phòng thủ](#m11)

<a id="m1"></a>

## Nguồn gốc

| ID | Vật tư hoặc cơ hội | Nơi có | Cách tiếp cận | Ứng dụng và giới hạn |
| --- | --- | --- | --- | --- |
| 0 | Ván tàu | Cả năm vùng | Mảnh gỗ sơn còn nổi | Sàn, khung, nhiên liệu. Chừa phần sửa sàn trước khi đốt. |
| 1 | Dây dù | Cả năm vùng | Cuộn dây nhẹ | Dây neo, khâu và bó. Dây bện thay trong kết cấu nhẹ. |
| 2 | Can nhôm | Cả năm vùng | Can kín còn khí | Chọn giữ làm bầu, nồi hoặc ép tấm. Mở can là mất khả năng làm bầu. |
| 3 | Lương khô | Cả năm vùng | Gói kín | +50 no. Dành cho đi xa, ăn trước khi có bếp. |
| 4 | Bình nước | Cả năm vùng | Bình niêm kín | +34 nước, nhận 1 bình rỗng. Nước chế biến dùng cùng ID. |
| 5 | Hộp dữ liệu | Cả năm vùng | Vỏ thiết bị nổi | Giải mã, học công nghệ, linh kiện. Khóa đủ 3 hộp đầu trước tháo. |
| 6 | Ống tre | Biển Lặng, Rừng Chìm, Vườn Rong | Đốt tre kín | Cần câu, nẹp, sáo, phao. Không khóa nước hay bếp. |
| 7 | Bình rỗng | Trả sau uống | Không sinh trực tiếp | Đóng nước. Tái dùng nên phải tính tồn vỏ và chỗ trả. |
| 8 | Phao xốp | Biển Lặng, Eo Thép | Vật liệu phao | Đồ nổi và cách nhiệt. Có thể cứu người bằng dây ở vùng thiếu. |
| 9 | Rong bẹ | Rừng Chìm, Vườn Rong, Rạn Hồng | Bẹ có túi khí | Mồi, xơ, đất trồng. Bản đầu chưa cho ăn trực tiếp. |
| 10 | Vải buồm | Cả năm vùng | Cuộn trên cán gỗ gãy | Hứng nước, lều, áo. Ưu tiên mái khi ẩm lạnh. |
| 11 | Đá bọt | Rạn Hồng | Đá xốp có khí | Vật liệu mài tùy chọn. Không bắt buộc cho lưỡi đầu tiên. |
| ĐX | Suất mưa | Mọi vùng khi mưa lớn | Bề mặt hứng, không chiếm ô kho | Một giàn đang có lệnh và người trực gom 1 suất sau 4 bước mưa. Chứa 6 tại giàn. |
| ĐX | Lượt lấy nước biển | Mọi vùng có mạn an toàn | Người đứng ở cửa lấy nước | Một lượt cấp đúng cho một mẻ nồi. Gộp thao tác vào công vận hành. |
| ĐX | Lượt cá ven bè | Mọi vùng | Cá sống trong nước, cần đánh bắt | Điểm cá cho tối đa 6 lượt/ngày mỗi bè, hồi một lượt sau 80 bước. Dự trữ 6 lượt. |
| ĐX | Lượt trục vớt | Xác tàu dọc dòng ở cả năm vùng | Cụm lớn có khoang khí hoặc mắc cạn | Phải tiếp cận bằng dây móc. 4 lượt/cụm. Khi mở nghề đề xuất gặp ít nhất 1 cụm/ngày. |
| ĐX | Bầu giống | Đám cây nguyên rễ tại Rừng Chìm, Vườn Rong | Nhổ từ thảm rễ, không vớt lẻ | Một người thu tại mạn 12 công thu gom, 1 bầu/lượt. Chỉ cần để mở luống. |
| ĐX | Hạt cây gỗ | Rừng Chìm hoặc đảo cây | Lấy từ cành còn quả | Một người hái tại mạn hoặc đảo 12 công trồng trọt. Dùng lần đầu cho bồn cây. |
| ĐX | Đất bám rễ | Rừng Chìm, Vườn Rong hoặc đảo cây | Thu tại bãi rễ | Một người gỡ 1 bầu đất trong 12 công thu gom. Chở về như vật nặng. |
| ĐX | Đá đặc | Mỏm đá lộ ở đảo đá | Khai thác tại chỗ | Một người nhặt 1 viên rời/10 công tại bến đảo. Mỏ có 12 lượt/ngày, không cạn vĩnh viễn. |
| ĐX | Quặng sắt | Vỉa đảo đá | Khai thác bằng cuốc sau khi có tiền đồn | 1 quặng/24 công khai khoáng. 8 quặng/ngày/điểm có người trực, cần chở về. |
| ĐX | Tinh thể muối | Vũng cạn tại đảo đá | Thu tại đảo | 1 gói/10 công thu gom, tối đa 8 gói/ngày/điểm. Chỉ dùng cho dự trữ xa. |
| ĐX | Vỏ sò ánh | Bãi nông Rạn Hồng | Lặn cùng bạn canh dây | 1 vỏ/24 công lặn, cần kính lặn và dây cứu hộ. 3 lượt/điểm. Vật liệu quang học giả tưởng. |
| ĐX | Đơn vị điện | Mạng điện nội bộ | Nguồn gió có người chỉnh | Tín dụng năng lượng theo bước trong bộ tích. Không chiếm ô kho, không phải vật nổi. |
| ĐX | Lượt cá xa | Ngư trường khi tiếp cận đảo | Chuyến đánh bắt bằng xuồng | 2 lượt/ngày/xuồng được điều động. Một người chèo, một người bắt. |
| ĐX | Mảnh vỏ dị thể | Xác sinh vật biến dị sau giao tranh | Chủ động thu hồi tại hiện trường | 1 mảnh/20 công thu gom bằng dao thép trên xác đã an toàn. Không chặn thiết bị cơ bản. |

<a id="m2"></a>

## Nền và sinh hoạt

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | **Sàn bè I** · 1×1 | 4 Ván tàu + 1 Dây dù | Công trường · Xây dựng | 1 · 20 / 20 | 4 Ván tàu + 1 Dây dù | Ghép cạnh sàn hoàn thành. Không mở ô sớm. |
| 0 | **Kho I** · 2×2 | 10 Ván tàu + 4 Dây dù | Công trường · Xây dựng | 1 · 40 / 40 | 10 Ván tàu + 4 Dây dù | 50 ô, 99 món cùng loại/ô. Đã có một kho lúc bắt đầu. |
| 0 | **Giải mã tín hiệu** · Kiến thức | 2 Ván tàu + 1 Can nhôm + 3 Hộp dữ liệu | Nghiên cứu | 1 · 0 / 0 | 2 Ván tàu + 1 Can nhôm + 3 Hộp dữ liệu | Đã có. Giữ manh mối và hiệu lực hiện tại. Chưa biến thành mẻ chế tạo. |
| A | **Bàn ghép tay** · 2×1 | 6 Ván tàu + 2 Dây dù + 1 Can nhôm | Công trường · Xây dựng | 1 · 28 / 28 | 6 Ván tàu + 2 Dây dù + 1 Can nhôm | Một chỗ làm, mặt ghép rộng, can làm khay kẹp. Cho phép ép can, đan, làm đồ nghề. |
| B | **Mái trú chung** · 2×2 | 5 Ván tàu + 3 Dây dù + 3 Vải buồm | Công trường · Xây dựng | 1 · 32 / 32 | 5 Ván tàu + 3 Dây dù + 3 Vải buồm | Khung thông lối, 2 người hong khô cùng lúc. Cộng 25% hồi ấm tại chỗ, không cộng chồng. |
| B | **Lều đôi** · 2×2 | 4 Ván tàu + 2 Dây dù + 2 Vải buồm | Công trường · Xây dựng | 1 · 24 / 24 | 4 Ván tàu + 2 Dây dù + 2 Vải buồm | Nhà đầu tiên cho hai người. Thử giảm mệt nhanh hơn 10%. Giữ ngủ tạm gần kho khi thiếu chỗ. |
| B | **Lan can tháo lắp** · Cạnh | 2 Ván tàu + 1 Dây dù | Công trường · Xây dựng | 1 · 8 / 8 | 2 Ván tàu + 1 Dây dù | Che một mép, cấm xuống nước tại đó. Phải giữ hai cửa tiếp cận nước. |
| B | **Cửa cứu hộ** · Cạnh | 2 Ván tàu + 2 Dây dù | Công trường · Xây dựng | 1 · 14 / 14 | 2 Ván tàu + 2 Dây dù | Điểm lên xuống được giữ chỗ, phục vụ một ca kéo người. Vẫn có thể lên mạn trống. |
| B | **Kệ tiếp liệu** · 1×1 | 3 Ván tàu + 1 Dây dù | Công trường · Xây dựng | 1 · 16 / 16 | 3 Ván tàu + 1 Dây dù | Đệm tối đa 2 loại × 6 đơn vị. Người chơi chỉ định từ kho. Hàng rời kho khi thực sự chuyển. |
| C | **Kho II** · Nâng 2×2 | 8 Ván tàu + 2 Dây dù + 2 Tấm nhôm + 2 Nẹp góc nhôm | Công trường · Xây dựng · mượn Búa đầu sắt · cần Kho I | 1 · 60 / 100 | 8 Ván tàu + 2 Dây dù + 4 Can nhôm | +30 ô, ưu tiên xuất hàng cũ. Giữ 50 ô hoạt động suốt thi công, mái ván có đai. |
| D | **Sàn đóng chuẩn II** · Nâng 1×1 | 2 Bộ đinh + 2 Ván xẻ chuẩn | Công trường · Xây dựng · mượn Búa đầu sắt · cần Sàn bè I | 1 · 28 / 178 | 3 Bình nước + 2 Lượt trục vớt | Thay mặt từng ô, giữ đà cũ và đường đi. Chịu máy nặng, ngưỡng hỏng ×1,5. Dư 1 Thân tái sinh. |
| E | **Sàn bọc thép III** · Nâng 1×1 | 1 Miếng đệm + 2 Tấm thép thu hồi + 2 Bộ đinh | Công trường · Xây dựng · mượn Búa đầu sắt · cần Sàn đóng chuẩn II | 1 · 40 / 284 | 1 Vải buồm + 6 Lượt trục vớt | Bọc hai bên, chịu tải công sự, ngưỡng hỏng ×2 so với I. Không làm bè chạy nhanh. |
| E | **Cột chằng bão** · 1×1 | 4 Ván tàu + 4 Dây dù + 1 Tấm thép thu hồi | Công trường · Xây dựng · mượn Búa đầu sắt · cần Sàn đóng chuẩn II | 1 · 38 / 106 | 4 Ván tàu + 4 Dây dù + 2 Lượt trục vớt | Chằng tối đa 4 ô kề trước bão. 12 công xây mỗi lần kích hoạt, hết bão nhả. |

<a id="m3"></a>

## Nước và thức ăn

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| A | **Giàn hứng mưa** · 2×1 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm + 1 Tấm hứng buộc góc | Công trường · Xây dựng | 1 · 24 / 36 | 2 Ván tàu + 2 Dây dù + 1 Can nhôm + 2 Vải buồm | Bầu can, tấm nghiêng. Chứa 6 suất mưa thô. Chỉ hứng khi có người làm và lệnh. |
| A | **Bếp can bọc kín** · 1×1 | 2 Ván tàu + 1 Dây dù + 2 Can nhôm + 1 Tấm nhôm | Công trường · Xây dựng | 1 · 24 / 30 | 2 Ván tàu + 1 Dây dù + 3 Can nhôm | Hai can làm buồng nhiệt và nồi, tấm làm chân cách sàn theo luật game. Mẻ nước mưa và nấu cá dùng chung chỗ. |
| A | **Nồi ngưng tụ** · 2×1 | 3 Ván tàu + 2 Dây dù + 2 Can nhôm + 1 Tấm nhôm + 1 Ống ngưng | Công trường · Xây dựng | 1 · 34 / 56 | 3 Ván tàu + 2 Dây dù + 4 Can nhôm | Một cửa lấy nước, nắp và ống xoắn. 1 mẻ tối đa 3 bình, cần nhiên liệu, dùng được khi tạnh. |
| A | **Giá câu mạn** · 1×1 | 2 Ván tàu + 1 Dây dù + 1 Móc câu gấp | Công trường · Xây dựng | 1 · 16 / 28 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm | Chốt trên mạn, một chỗ đứng và dây thả. Không cản hai cửa bơi. Hỗ trợ câu tay. |
| B | **Bể dự trữ kín** · 1×1 | 2 Ván tàu + 1 Dây dù + 3 Can nhôm + 1 Ống ngưng | Công trường · Xây dựng | 1 · 24 / 40 | 2 Ván tàu + 1 Dây dù + 4 Can nhôm | Tối đa 12 suất nước sạch chưa đóng. Chọn đầu ra bể tại nồi, chặn khi đầy. Không tự thêm nước. |
| B | **Tủ hun cá** · 1×1 | 4 Ván tàu + 1 Dây dù + 2 Tấm nhôm | Công trường · Xây dựng · cần Bếp can bọc kín | 1 · 28 / 40 | 4 Ván tàu + 1 Dây dù + 2 Can nhôm | Buồng lót tấm và giá gỗ. Chuyển cá dư thành thức ăn mang xa. |
| B | **Giàn phơi** · 2×1 | 3 Ván tàu + 2 Dây dù + 1 Vải buồm | Công trường · Xây dựng | 1 · 18 / 18 | 3 Ván tàu + 2 Dây dù + 1 Vải buồm | Hai khay dùng chung một người. Phơi rong, phơi cá muối. Che lại khi mưa. |
| C | **Luống nổi** · 2×1 | 4 Ván tàu + 2 Dây dù + 1 Bầu giống + 2 Đất bám rễ | Công trường · Xây dựng | 1 · 28 / 28 | 4 Ván tàu + 2 Dây dù + 1 Bầu giống + 2 Đất bám rễ | Giữ gốc giống trong luống. Đặt số vụ, tưới, thu hoạch. Không mất gốc vì trễ. |
| D | **Bồn cây gỗ** · 2×2 | 6 Ván tàu + 3 Dây dù + 1 Hạt cây gỗ + 4 Đất bám rễ | Công trường · Xây dựng | 1 · 40 / 40 | 6 Ván tàu + 3 Dây dù + 1 Hạt cây gỗ + 4 Đất bám rễ | Gốc tái sinh. Mỗi chu kỳ tỉa thân, cần nước. Nguồn gỗ chuẩn bổ sung ngoài đảo. |
| D | **Nhà ươm chắn muối** · Nâng 2×1 | 2 Dây dù + 4 Ống tre + 2 Vải buồm + 1 Ống ngưng | Công trường · Xây dựng · cần Luống nổi | 1 · 36 / 52 | 2 Dây dù + 1 Can nhôm + 4 Ống tre + 2 Vải buồm | Thêm mái cuốn và rãnh hồi nước. Mỗi vụ cần 1 bình thay vì 2. Giữ gốc và đồng hồ vụ. |
| E | **Tủ mát** · 1×1 | 2 Phao xốp + 4 Tấm nhôm + 1 Mạch điều khiển + 1 Cụm mô tơ | Công trường · Xây dựng · mượn Búa đầu sắt · cần Bộ tích điện | 1 · 36 / 324 | 2 Ván tàu + 1 Dây dù + 5 Can nhôm + 1 Hộp dữ liệu + 2 Phao xốp + 5 Lượt trục vớt | 6 chồng dễ hỏng, tốc độ già ×0,4 khi có điện. 1 điện/80 bước có hàng. Mất điện trở về ×1. |

<a id="m4"></a>

## Xưởng và bảo dưỡng

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| B | **Bàn may và vá** · 1×1 | 3 Ván tàu + 1 Dây dù + 1 Can nhôm + 1 Kim buồm | Công trường · Xây dựng | 1 · 20 / 32 | 3 Ván tàu + 1 Dây dù + 2 Can nhôm | Kim được lắp vào trạm. Sửa áo và may túi. Không đòi thợ đã mặc đồ. |
| C | **Bàn tháo dỡ** · 2×1 | 4 Ván tàu + 2 Dây dù + 2 Tấm nhôm | Công trường · Xây dựng | 1 · 28 / 40 | 4 Ván tàu + 2 Dây dù + 2 Can nhôm | Ngàm giữ phế kiện, thu kim loại và tách hộp. Từng kiện phải được chở về. |
| C | **Tời kéo mạn** · 2×1 | 5 Ván tàu + 3 Dây dù + 2 Móc câu gấp + 1 Trục gỗ | Công trường · Xây dựng | 1 · 36 / 80 | 7 Ván tàu + 4 Dây dù + 3 Can nhôm | Cần 2 cạnh mạn trống. Kéo kiện trước khi trôi mất. Không giữ mục tiêu đã rời tầm. |
| D | **Xưởng mộc** · 2×1 | 5 Ván tàu + 2 Dây dù + 2 Phôi sắt thu hồi | Công trường · Xây dựng · mượn Cưa tay | 1 · 34 / 110 | 5 Ván tàu + 2 Dây dù + 2 Lượt trục vớt | Xẻ gỗ, thay ván, làm bánh guồng. Cưa là dụng cụ mượn, không lắp chết. |
| D | **Bàn rèn nguội** · 2×1 | 4 Ván tàu + 2 Tấm nhôm + 3 Phôi sắt thu hồi | Công trường · Xây dựng · mượn Búa đầu sắt | 1 · 36 / 162 | 4 Ván tàu + 2 Can nhôm + 3 Lượt trục vớt | Chỉ sửa kim loại thu hồi, làm đinh và nối đai. Không chế thép từ can nhôm. |
| E | **Lò luyện bọc đá** · 2×2 | 8 Đá đặc + 3 Tấm nhôm + 2 Tấm thép thu hồi | Công trường · Xây dựng · mượn Búa đầu sắt · cần Sàn đóng chuẩn II | 1 · 62 / 216 | 3 Can nhôm + 4 Lượt trục vớt + 8 Đá đặc | Bốn ô sàn II đã sẵn sàng. Luyện quặng, có vành cách ly. Khởi động bằng thép tháo dỡ. |
| D | **Ụ bảo trì** · 2×1 | 4 Ván tàu + 2 Dây dù + 2 Phôi sắt thu hồi + 1 Trục gỗ | Công trường · Xây dựng · mượn Búa đầu sắt | 1 · 36 / 132 | 6 Ván tàu + 3 Dây dù + 1 Can nhôm + 2 Lượt trục vớt | Cho NPC kiểm tra và sửa từng đoạn, có chỗ đặt bộ vá. Không thay thế sửa tay cơ bản. |
| E | **Bàn cơ điện** · 2×1 | 4 Ván tàu + 2 Tấm nhôm + 2 Tấm thép thu hồi + 2 Cuộn đồng | Công trường · Xây dựng · mượn Búa đầu sắt · cần Bàn rèn nguội | 1 · 42 / 270 | 4 Ván tàu + 2 Can nhôm + 6 Lượt trục vớt | Lắp mạch, máy, dây bọc. Không cần điện cho bộ phát đầu tiên. |
| E | **Guồng gió** · 2×2 | 4 Vải buồm + 2 Trục gỗ + 1 Cụm mô tơ + 4 Ván xẻ chuẩn | Công trường · Xây dựng · mượn Búa đầu sắt · cần Sàn đóng chuẩn II | 1 · 48 / 358 | 6 Ván tàu + 3 Dây dù + 3 Can nhôm + 3 Bình nước + 4 Vải buồm + 4 Lượt trục vớt | Đặt trên 4 sàn II, vùng cánh thoáng, quay khi có gió. Máy phát theo lệnh nạp. |
| E | **Bộ tích điện** · 1×1 | 2 Tấm nhôm + 1 Tấm thép thu hồi + 2 Cuộn đồng + 1 Mạch điều khiển | Công trường · Xây dựng · cần Bàn cơ điện | 1 · 36 / 260 | 2 Can nhôm + 1 Hộp dữ liệu + 5 Lượt trục vớt | Chứa 24 điện giả lập. Có van ngắt. Xây được trước guồng, chưa nạp khi mới đặt. |
| E | **Trạm ngưng tụ điện** · 2×1 | 2 Ống ngưng + 2 Tấm thép thu hồi + 1 Mạch điều khiển + 1 Cụm mô tơ | Công trường · Xây dựng · mượn Búa đầu sắt · cần Bộ tích điện | 1 · 48 / 480 | 2 Ván tàu + 1 Dây dù + 3 Can nhôm + 1 Hộp dữ liệu + 9 Lượt trục vớt | Mẻ 3 bình chỉ cần 10 công, 1 điện. Giữ nồi thủ công làm dự phòng. |

<a id="m5"></a>

## Cứu hộ, tri thức và đường biển

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| B | **Góc sơ cứu** · 2×1 | 4 Ván tàu + 2 Dây dù + 1 Can nhôm + 2 Vải buồm | Công trường · Xây dựng | 1 · 26 / 26 | 4 Ván tàu + 2 Dây dù + 1 Can nhôm + 2 Vải buồm | Một giường, một chỗ chăm sóc. Trị thương tích sau khi lên bè, không hồi sinh. |
| B | **Giá phao cứu nạn** · Cạnh | 2 Ván tàu + 2 Dây dù + 2 Phao xốp | Công trường · Xây dựng | 1 · 18 / 18 | 2 Ván tàu + 2 Dây dù + 2 Phao xốp | Một phao gắn dây tái dùng. Kéo người từ mạn trong 4 ô với 10 công. Có đường cứu bằng dây. |
| C | **Bàn ghi chép** · 1×1 | 3 Ván tàu + 1 Dây dù + 1 Hộp dữ liệu + 1 Tấm nhôm | Công trường · Xây dựng | 1 · 26 / 32 | 3 Ván tàu + 1 Dây dù + 1 Can nhôm + 1 Hộp dữ liệu | Ghi kết quả thử vật liệu. Không bắt người chơi nộp lại chi phí giải mã đã hoàn tất. |
| D | **Đài quan sát** · 1×1 | 4 Ván tàu + 2 Dây dù + 1 Thấu kính vỏ sò | Công trường · Xây dựng · cần Bàn ghi chép | 1 · 38 / 62 | 4 Ván tàu + 2 Dây dù + 1 Đá bọt + 1 Vỏ sò ánh | Nhìn sớm cụm trục vớt hoặc đảo trên dòng thêm 40 bước, mỗi ca canh 16 công/120 bước. Không chọn vùng. |
| D | **Bến xuồng** · 2×1 | 6 Ván tàu + 3 Dây dù + 2 Nẹp góc nhôm + 1 Trục gỗ | Công trường · Xây dựng · mượn Búa đầu sắt | 1 · 42 / 90 | 8 Ván tàu + 4 Dây dù + 3 Can nhôm | Một vị trí đỗ ngoài mép. Đi và về khi bè đang trôi, bảo đảm lối tiếp cận. |
| E | **Đài liên lạc** · 1×1 | 3 Ván tàu + 1 Hộp dữ liệu + 2 Cuộn đồng + 2 Mạch điều khiển | Công trường · Xây dựng · cần Giải mã tín hiệu, Bộ tích điện | 1 · 40 / 248 | 3 Ván tàu + 3 Hộp dữ liệu + 4 Lượt trục vớt | Một lần liên lạc dùng 1 điện và 12 công. Dò tín hiệu phe hoặc chuyển lệnh tiếp tế. |
| E | **Bến trao đổi** · 2×1 | 3 Dây dù + 2 Vải buồm + 3 Ván xẻ chuẩn | Công trường · Xây dựng · cần Bến xuồng | 1 · 36 / 106 | 3 Dây dù + 3 Bình nước + 2 Vải buồm | Hẹn xuồng giao thương. Giữ hàng cả hai bên. Một cuộc giao dịch cần 16 công tiếp vận. Dư 1 Ván xẻ chuẩn. |
| E | **Tiền đồn nổi** · Đảo 2×2 | 4 Dây dù + 2 Vải buồm + 4 Bộ đinh + 6 Ván xẻ chuẩn | Công trường · Xây dựng · mượn Búa đầu sắt · cần Bến xuồng, Xuồng tiếp vận | 1 · 60 / 380 | 4 Dây dù + 6 Bình nước + 2 Vải buồm + 4 Lượt trục vớt | Bất động tương đối với đảo. Có người đóng giữ, 8 ô địa phương. Lập được trước khai quặng. Dư 1 Thân tái sinh. |
| E | **Cầu hàng đảo** · Đảo 2×1 | 2 Dây dù + 1 Tấm thép thu hồi + 2 Trục gỗ + 4 Ván xẻ chuẩn | Công trường · Xây dựng · mượn Búa đầu sắt · cần Tiền đồn nổi | 1 · 42 / 220 | 4 Ván tàu + 4 Dây dù + 2 Can nhôm + 3 Bình nước + 2 Lượt trục vớt | Một tuyến vận tải qua xuồng. Tăng tải mỗi chuyến 8 → 12. Không chuyển tức thời. |
| E | **Giàn khai khoáng** · Đảo 2×2 | 3 Dây dù + 2 Tấm thép thu hồi + 1 Trục gỗ + 4 Ván xẻ chuẩn | Công trường · Xây dựng · mượn Búa đầu sắt · cần Tiền đồn nổi | 1 · 52 / 278 | 2 Ván tàu + 4 Dây dù + 1 Can nhôm + 3 Bình nước + 4 Lượt trục vớt | Giữ vỉa, tối đa 8 quặng/ngày, không mất nguồn. Chờ khi bãi ra đầy. |

<a id="m6"></a>

## Phòng vệ và môi trường lạ

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| D | **Tấm chắn mạn** · Cạnh | 3 Ván tàu + 1 Dây dù + 2 Nẹp góc nhôm | Công trường · Xây dựng · mượn Búa đầu sắt | 1 · 20 / 48 | 3 Ván tàu + 1 Dây dù + 2 Can nhôm | Chặn 20 sát thương kết cấu ở đúng cạnh rồi cần vá. Không đặt qua cửa. |
| E | **Bệ lao phòng thủ** · 2×1 | 3 Dây dù + 2 Tấm thép thu hồi + 1 Trục gỗ + 3 Ván xẻ chuẩn | Công trường · Xây dựng · mượn Búa đầu sắt · cần Sàn đóng chuẩn II | 1 · 46 / 272 | 2 Ván tàu + 4 Dây dù + 1 Can nhôm + 3 Bình nước + 4 Lượt trục vớt | 2 sàn II, một người, cung bắn 90 độ, đạn riêng. Kiểm tra hướng đồng đội trước bắn. Dư 1 Ván xẻ chuẩn. |
| D | **Còi báo động** · 1×1 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm + 1 Ống tre | Công trường · Xây dựng | 1 · 16 / 16 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm + 1 Ống tre | Canh phát hiện mục tiêu thì gọi người về. Mỗi lần 4 công, giới hạn một tín hiệu mỗi 30 bước. |
| F | **Lò sưởi trú đông** · 1×1 | 4 Đá đặc + 2 Tấm nhôm + 1 Ống ngưng | Công trường · Xây dựng · mượn Búa đầu sắt · cần Mái trú chung | 1 · 36 / 64 | 3 Can nhôm + 4 Đá đặc | 1 bó nhiên liệu và 6 công giữ ấm trong bán kính 2 ô suốt 80 bước, ưu tiên nơi ngủ. |
| F | **Buồng tẩy nhiễm** · 2×1 | 2 Vải buồm + 3 Tấm nhôm + 2 Ống ngưng + 1 Mạch điều khiển | Công trường · Xây dựng · cần Góc sơ cứu, Bộ tích điện | 1 · 42 / 156 | 5 Can nhôm + 1 Hộp dữ liệu + 2 Vải buồm + 1 Lượt trục vớt | Mỗi lượt dùng 1 điện, 1 lõi và 1 bình nước, trả vỏ. 16 công chăm sóc, giảm 50 nhiễm giả lập. |
| F | **Phao dò dị thường** · Cạnh | 2 Hộp dữ liệu + 2 Phao xốp + 1 Mảnh vỏ dị thể + 1 Mạch điều khiển | Công trường · Xây dựng · cần Đài liên lạc | 1 · 32 / 96 | 3 Hộp dữ liệu + 2 Phao xốp + 1 Lượt trục vớt + 1 Mảnh vỏ dị thể | 1 điện và 12 công trực báo sớm xung nguy hiểm 30 bước. Chỉ là manh mối, không có đích cuối. |

<a id="m7"></a>

## Vật tư chế biến và tháo dỡ

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| A | **Tấm hứng buộc góc** · Vật tư | 1 Dây dù + 2 Vải buồm | Sàn trống · Chế tác | 1 · 12 / 12 | 1 Dây dù + 2 Vải buồm | Gập vải, buộc mép trên sàn. Không cần kim hoặc bàn may. |
| A | **Tấm nhôm** · Vật tư | 1 Can nhôm | Bàn ghép tay · Chế tác | 1 · 6 / 6 | 1 Can nhôm | Mở nắp kéo và ép phẳng bằng ngàm bàn. Can mất đi. |
| A | **Ống ngưng** · Vật tư | 1 Tấm nhôm | Bàn ghép tay · Chế tác | 1 · 10 / 16 | 1 Can nhôm | Cuộn tấm bằng ngàm. Một đoạn dùng trong một cụm. |
| A | **Móc câu gấp** · Vật tư | 1 Tấm nhôm | Bàn ghép tay · Chế tác | 1 · 6 / 12 | 1 Can nhôm | Móc nhẹ và dây giữ tại giá. Không chịu tải cứu người. |
| A | **Bó nhiên liệu** · Vật tư | 1 Ván tàu | Sàn trống · Chế tác | 1 · 6 / 6 | 1 Ván tàu | Quy ước năng lượng của game. Tận dụng phần lõi khô của ván ID 0, bỏ lớp phủ. 1 bó cho 1 mẻ. |
| B | **Kim buồm** · Vật tư | 1 Tấm nhôm | Bàn ghép tay · Chế tác | 1 · 6 / 12 | 1 Can nhôm | Kim bản dẹt lắp bàn may. |
| B | **Miếng đệm** · Vật tư | 1 Vải buồm | Bàn may và vá · May | 1 · 8 / 8 | 1 Vải buồm | Đệm cho quai và lớp lót, không cộng tải riêng. |
| B | **Sợi rong khô** · Vật tư | 2 Rong bẹ | Giàn phơi · Chế tác | 1 · 6 / 6 | 2 Rong bẹ | Thêm 60 bước khô, trả nhân công khi phơi. Dùng đan hoặc làm bùi nhùi. |
| B | **Dây bện** · Vật tư | 2 Sợi rong khô | Bàn ghép tay · Chế tác | 1 · 8 / 20 | 4 Rong bẹ | Thay 1 dây dù cho mái, lều, bó vá hoặc kệ. Không thay trong cứu hộ, tời, đảo. |
| B | **Nẹp góc nhôm** · Vật tư | 1 Tấm nhôm | Bàn ghép tay · Chế tác | 1 · 8 / 14 | 1 Can nhôm | Giữ góc kệ, vách và xuồng. Không thay thép. |
| B | **Bộ vá sàn** · Vật tư | 1 Ván tàu + 1 Dây dù | Bàn ghép tay · Chế tác | 1 · 8 / 8 | 1 Ván tàu + 1 Dây dù | 1 bộ sửa 25 độ bền sàn I trong 10 công xây khi có hệ hư hại. Chưa trừ hao mòn trước đó. |
| B | **Băng vải** · Tiêu hao | 1 Vải buồm | Bàn may và vá · May | 1 · 6 / 6 | 1 Vải buồm | 1 băng và 12 công tại góc sơ cứu giảm 20 thương tích. Giữ nghỉ tự nhiên. |
| B | **Dây thả cứu hộ** · Vật tư | 2 Dây dù | Sàn trống · Thu gom | 1 · 8 / 8 | 2 Dây dù | Một người trực mạn kéo đồng đội trong 3 ô, 16 công. Thu lại dây sau khi dùng. |
| C | **Miếng đánh bóng** · Tiêu hao | 1 Đá bọt | Bàn ghép tay · Chế tác | 1 · 6 / 6 | 1 Đá bọt | Vật tư bảo dưỡng tùy chọn. 1 miếng và 6 công hồi 15 bền dụng cụ cơ khí. |
| C | **Kiện xác tàu** · Hàng nặng | 1 Lượt trục vớt | Tời kéo mạn · Thu gom | 1 · 24 / 24 | 1 Lượt trục vớt | Kéo trực tiếp tới tời, 1 ô bãi, không nhét túi, không nổi lẻ. |
| C | **Phôi sắt thu hồi** · Vật tư | 1 Kiện xác tàu | Bàn tháo dỡ · Chế tác | 1 · 14 / 38 | 1 Lượt trục vớt | Tách thanh sắt từ kiện bằng ê tô cố định. Chọn nhánh này hoặc thu thép, đồng. |
| D | **Tấm thép thu hồi** · Vật tư | 2 Kiện xác tàu | Bàn tháo dỡ · Chế tác · mượn Búa đầu sắt | 1 · 20 / 68 | 2 Lượt trục vớt | Chọn hai đoạn đủ tốt để ghép một tấm. Cạnh vụn bỏ. Nguồn mở lò đầu tiên. |
| D | **Cuộn đồng** · Vật tư | 1 Kiện xác tàu | Bàn tháo dỡ · Chế tác · mượn Búa đầu sắt | 1 · 16 / 40 | 1 Lượt trục vớt | Ưu tiên phần dây trong kiện. Tách và nối lại, phần còn lại bỏ. |
| C | **Trục gỗ** · Vật tư | 2 Ván tàu + 1 Dây dù + 1 Tấm nhôm | Bàn ghép tay · Chế tác | 1 · 14 / 20 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm | Má quay, đai và chốt. Tời đầu tiên không cần phôi sắt. |
| D | **Bộ đinh** · Vật tư | 1 Phôi sắt thu hồi | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 12 / 50 | 1 Lượt trục vớt | Một bộ cho một mối ghép, tính cả bộ làm 1 đơn vị. |
| D | **Than ép** · Vật tư | 2 Ván tàu | Bếp can bọc kín · Bếp nước | 1 · 16 / 16 | 2 Ván tàu | Một mẻ khép kín giả lập, chờ thêm 40 bước. Không dùng điện. |
| E | **Mạch điều khiển** · Vật tư | 1 Hộp dữ liệu + 1 Cuộn đồng | Bàn cơ điện · Cơ khí · cần Bàn ghi chép | 1 · 24 / 64 | 1 Hộp dữ liệu + 1 Lượt trục vớt | Tận dụng phần điện của hộp, mất hộp. Không nhận tiến độ giải mã. |
| E | **Cụm mô tơ** · Vật tư | 1 Tấm thép thu hồi + 2 Cuộn đồng + 1 Trục gỗ | Bàn cơ điện · Cơ khí · mượn Búa đầu sắt | 1 · 32 / 200 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm + 4 Lượt trục vớt | Dùng chung cơ điện. Quay bằng tay khi cân chỉnh. |
| F | **Lõi hấp phụ** · Tiêu hao | 1 Vải buồm + 1 Than ép | Bàn cơ điện · Cơ khí | 1 · 12 / 28 | 2 Ván tàu + 1 Vải buồm | Một lần tẩy nhiễm theo luật thế giới. Không khử muối. |
| D | **Thấu kính vỏ sò** · Vật tư | 1 Đá bọt + 1 Vỏ sò ánh | Bàn ghép tay · Chế tác | 1 · 24 / 24 | 1 Đá bọt + 1 Vỏ sò ánh | Vật liệu giả tưởng để tăng tầm quan sát, không bắt buộc đi đảo. |

<a id="m8"></a>

## Khai thác và sản xuất có lệnh

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| A | **Bình nước từ mưa** · Nước | 3 Bình rỗng + 3 Suất mưa + 1 Bó nhiên liệu | Bếp can bọc kín · Bếp nước · cần Giàn hứng mưa | 3 · 12 / 18 | 1 Ván tàu + 3 Bình rỗng + 3 Suất mưa | Mẻ 3 bình ID 4, +34 mỗi bình. Cộng 12 công hứng trước đó. |
| A | **Bình nước ngưng** · Nước | 3 Bình rỗng + 1 Lượt lấy nước biển + 1 Bó nhiên liệu | Nồi ngưng tụ · Bếp nước | 3 · 24 / 30 | 1 Ván tàu + 3 Bình rỗng + 1 Lượt lấy nước biển | Mẻ 3 bình ID 4. Không có mưa vẫn làm được. Muối thải bỏ. |
| E | **Bình nước từ điện** · Nước | 3 Bình rỗng + 1 Lượt lấy nước biển + 1 Đơn vị điện | Trạm ngưng tụ điện · Bếp nước · cần Guồng gió | 3 · 10 / 10 | 3 Bình rỗng + 1 Lượt lấy nước biển + 1 Đơn vị điện | Mẻ 3 bình ID 4. Ngừng an toàn khi hết điện. |
| B | **Vỏ bình thay thế** · Nước | 1 Can nhôm + 1 Nẹp góc nhôm | Bàn ghép tay · Chế tác | 1 · 10 / 24 | 2 Can nhôm | Trả kho 1 vỏ ID 7, dự phòng khi mất toàn bộ vỏ. Không tạo nước. |
| A | **Cá ven bè** · Thực phẩm | 1 Lượt cá ven bè | Giá câu mạn · Đánh cá | 2 · 18 / 18 | 1 Lượt cá ven bè | Một lượt câu tay 2 cá, chờ cá cắn thêm 12 bước, cần thu dây. Tươi 240 bước. |
| A | **Cá nướng** · Thực phẩm | 1 Bó nhiên liệu + 2 Cá ven bè | Bếp can bọc kín · Bếp nước | 2 · 14 / 38 | 1 Ván tàu + 1 Lượt cá ven bè | Mẻ 2 suất, +50 no mỗi suất. Dùng trong 480 bước. |
| B | **Cá hun** · Thực phẩm | 1 Bó nhiên liệu + 2 Cá ven bè | Tủ hun cá · Bếp nước | 2 · 18 / 42 | 1 Ván tàu + 1 Lượt cá ven bè | Hai suất +45 no, chờ 60 bước. Giữ 3 ngày. |
| C | **Rau bè** · Thực phẩm | 2 Bình nước | Luống nổi · Trồng trọt | 4 · 24 / 24 | 2 Bình nước | Tưới rồi chờ 480 bước và thu. 4 bó, +15 no mỗi bó. Giữ 2 ngày. Trả thêm 2 bình rỗng. |
| C | **Canh cá rau** · Thực phẩm | 1 Bình nước + 1 Bó nhiên liệu + 2 Cá ven bè + 2 Rau bè | Bếp can bọc kín · Bếp nước · cần Luống nổi | 3 · 20 / 68 | 1 Ván tàu + 3 Bình nước + 1 Lượt cá ven bè | 3 suất +50 no và +10 nước, giữ 240 bước. Cần đầu bếp đến làm. Trả thêm 1 bình rỗng. Dư 2 Rau bè. |
| E | **Cá muối khô** · Thực phẩm | 1 Tinh thể muối + 2 Cá ven bè | Giàn phơi · Bếp nước · cần Bến xuồng | 2 · 14 / 32 | 1 Lượt cá ven bè + 1 Tinh thể muối | Chờ 120 bước khô, 2 suất +45 no, giữ 6 ngày. |
| E | **Cá chuyến xa** · Thực phẩm | 1 Lượt cá xa | Bến xuồng · Đánh cá · mượn Cần câu tre · cần Xuồng tiếp vận | 6 · 60 / 60 | 1 Lượt cá xa | Chuyến 2 người × 30 công, chờ đi về theo cự ly. 6 cá cùng loại cá ven bè. |
| D | **Thân tái sinh** · Vật tư | 3 Bình nước | Bồn cây gỗ · Trồng trọt | 2 · 30 / 30 | 3 Bình nước | Chờ 960 bước, thu 2 thân. Chỉ tưới khi có lệnh. Trả thêm 3 bình rỗng. |
| D | **Ván xẻ chuẩn** · Vật tư | 1 Thân tái sinh | Xưởng mộc · Chế tác · mượn Cưa tay | 2 · 20 / 50 | 3 Bình nước | Một thân xẻ được 2 tấm, không thể lấy ván cũ làm nguyên liệu ngược. Dư 1 Thân tái sinh. |
| D | **Ván tàu ghép lại** · Vật tư | 1 Ván xẻ chuẩn | Xưởng mộc · Chế tác | 1 · 8 / 58 | 3 Bình nước | Đổi một tấm chuẩn lấy 1 gỗ ID 0 cho công thức thường, một chiều. Dư 1 Thân tái sinh + 1 Ván xẻ chuẩn. |
| E | **Tấm thép luyện** · Vật tư | 2 Quặng sắt + 1 Than ép | Lò luyện bọc đá · Cơ khí · cần Giàn khai khoáng | 1 · 28 / 44 | 2 Ván tàu + 2 Quặng sắt | Ra 1 tấm cùng loại thép thu hồi. Chờ 80 bước, xỉ bỏ. |
| E | **Điện tích trữ** · Điện | — | Guồng gió · Cơ khí · cần Bộ tích điện | 6 · 12 / 12 | — | Chỉnh guồng 8 công, chờ 60 bước gió, ngắt 4 công. 6 điện vào bộ tích. |
| E | **Gói sửa máy** · Tiêu hao | 1 Nẹp góc nhôm + 1 Phôi sắt thu hồi + 1 Cuộn đồng | Ụ bảo trì · Cơ khí · mượn Búa đầu sắt | 1 · 16 / 108 | 1 Can nhôm + 2 Lượt trục vớt | Áp dụng 1 gói với 16 công cơ khí hồi 40 bền máy hoặc tời. |

<a id="m9"></a>

## Dụng cụ dùng ở tay

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| B | **Cần câu tre** · Tay | 1 Dây dù + 1 Ống tre + 1 Móc câu gấp | Bàn ghép tay · Chế tác | 1 · 12 / 24 | 1 Dây dù + 1 Can nhôm + 1 Ống tre | +20% tốc độ thao tác câu, không tăng số cá. 60 lần. |
| C | **Búa đầu sắt** · Tay | 1 Ván tàu + 1 Dây dù + 1 Phôi sắt thu hồi | Bàn ghép tay · Chế tác | 1 · 14 / 52 | 1 Ván tàu + 1 Dây dù + 1 Lượt trục vớt | +12% tốc độ ghép, mở rèn. 80 lần. Có thể thay bằng phôi từ bàn tháo. |
| C | **Đục tháo mối** · Tay | 1 Ván tàu + 1 Nẹp góc nhôm + 1 Phôi sắt thu hồi | Bàn ghép tay · Chế tác · mượn Búa đầu sắt | 1 · 16 / 68 | 1 Ván tàu + 1 Can nhôm + 1 Lượt trục vớt | Giảm 15% công tháo kiện. 60 lần. Không cần cho phôi đầu. |
| D | **Cưa tay** · Tay | 1 Ván tàu + 1 Dây dù + 2 Phôi sắt thu hồi | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 24 / 100 | 1 Ván tàu + 1 Dây dù + 2 Lượt trục vớt | Mở xẻ thân cây, 60 lần. Chế ở bàn rèn trước xưởng mộc. |
| D | **Dao thép** · Tay | 1 Ván tàu + 1 Tấm thép thu hồi | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 16 / 84 | 1 Ván tàu + 2 Lượt trục vớt | +15% tốc độ sơ chế cá. Thu mẫu xác biến dị. 60 lần. |
| E | **Cuốc mỏ** · Tay | 1 Ván tàu + 1 Dây dù + 2 Tấm thép thu hồi | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 24 / 160 | 1 Ván tàu + 1 Dây dù + 4 Lượt trục vớt | Bắt buộc khi khai thác vỉa, 60 lần. Lấy thép từ kiện trước lò. |
| E | **Kìm sửa máy** · Tay | 1 Tấm nhôm + 1 Tấm thép thu hồi | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 18 / 92 | 1 Can nhôm + 2 Lượt trục vớt | +20% tốc độ sửa máy. 80 lần. |
| C | **Bộ kim thợ may** · Tay | 2 Kim buồm + 1 Miếng đệm | Bàn may và vá · May | 1 · 14 / 46 | 2 Can nhôm + 1 Vải buồm | +15% tốc độ may. 80 lần. Kim cố định trên bàn vẫn đủ mở nghề. |
| C | **Túi y cụ cầm tay** · Tay | 1 Can nhôm + 2 Vải buồm + 1 Kim buồm | Bàn may và vá · May · cần Góc sơ cứu | 1 · 20 / 32 | 2 Can nhôm + 2 Vải buồm | +15% tốc độ chăm sóc. 40 lần. Vẫn cần băng, không tăng ô. |
| C | **Móc kéo kiện** · Tay | 2 Dây dù + 1 Phôi sắt thu hồi | Bàn ghép tay · Chế tác | 1 · 14 / 52 | 2 Dây dù + 1 Lượt trục vớt | +15% tốc độ tời. 60 lần. Không thay lưới vớt vật trôi. |

<a id="m10"></a>

## Đồ mặc và túi

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| B | **Mũ che nắng** · Mũ | 1 Dây dù + 1 Vải buồm | Bàn may và vá · May | 1 · 12 / 12 | 1 Dây dù + 1 Vải buồm | Giảm 10% mệt khi làm ngoài trời ban ngày, không tác dụng khi bơi. |
| C | **Nón mưa** · Mũ | 2 Vải buồm + 1 Nẹp góc nhôm | Bàn may và vá · May | 1 · 16 / 30 | 1 Can nhôm + 2 Vải buồm | Giảm 15% lạnh do mưa trên sàn. Chỉ mở khi có phơi nhiễm trên sàn. |
| D | **Kính lặn** · Mũ | 1 Dây dù + 2 Bình rỗng + 1 Nẹp góc nhôm | Bàn ghép tay · Chế tác · cần Dây thả cứu hộ | 1 · 20 / 34 | 1 Dây dù + 1 Can nhôm + 2 Bình rỗng | Dùng hai vỏ trong suốt làm mắt kính, mở bãi nông. Không cần thấu kính hiếm. |
| F | **Mặt nạ lọc** · Mũ | 1 Tấm nhôm + 2 Miếng đệm + 1 Lõi hấp phụ | Bàn may và vá · May | 1 · 22 / 72 | 2 Ván tàu + 1 Can nhôm + 3 Vải buồm | Giảm 60% nhiễm do sương lạ. Thay 1 lõi sau 120 bước phơi nhiễm. |
| B | **Áo đi biển** · Áo | 1 Dây dù + 2 Vải buồm | Bàn may và vá · May | 1 · 16 / 16 | 1 Dây dù + 2 Vải buồm | +15% hồi ấm trên bè khi không làm việc. |
| C | **Áo nổi** · Áo | 2 Dây dù + 2 Phao xốp + 2 Vải buồm | Bàn may và vá · May | 1 · 22 / 22 | 2 Dây dù + 2 Phao xốp + 2 Vải buồm | Giảm 20% hao thể lực khi bơi. Tốc độ bơi −5%. Giữ ngưỡng cấm bơi. |
| F | **Áo lót giữ ấm** · Áo | 1 Phao xốp + 3 Vải buồm + 2 Miếng đệm | Bàn may và vá · May | 1 · 24 / 40 | 1 Phao xốp + 5 Vải buồm | Giảm 40% lạnh môi trường băng. Khi ướt còn 20%. |
| E | **Giáp tấm ghép** · Áo | 2 Dây dù + 2 Miếng đệm + 2 Tấm thép thu hồi | Bàn may và vá · May | 1 · 30 / 182 | 2 Dây dù + 2 Vải buồm + 4 Lượt trục vớt | Giảm 20% sát thương va đập, chậm 12% trên sàn, không cho bơi chủ động. |
| B | **Dép quai vải** · Giày | 1 Dây dù + 1 Vải buồm | Bàn may và vá · May | 1 · 10 / 10 | 1 Dây dù + 1 Vải buồm | +5% tốc độ chuyển hàng trên sàn, không cộng khi bơi. |
| C | **Ủng đế bám** · Giày | 2 Vải buồm + 1 Miếng đệm + 1 Nẹp góc nhôm | Bàn may và vá · May | 1 · 18 / 40 | 1 Can nhôm + 3 Vải buồm | Giảm 25% chậm vì sàn ướt. Chờ luật sàn ướt. |
| D | **Chân vịt** · Giày | 1 Dây dù + 2 Vải buồm + 2 Nẹp góc nhôm | Bàn may và vá · May | 1 · 20 / 48 | 1 Dây dù + 2 Can nhôm + 2 Vải buồm | +15% vận tốc bơi, −10% đi sàn. Tính lại thời gian đón vật. |
| B | **Túi đai** · Túi | 1 Dây dù + 2 Vải buồm | Bàn may và vá · May | 1 · 14 / 14 | 1 Dây dù + 2 Vải buồm | +1 ô và +2 tải tổng, giới hạn 3 món/lượt vớt giữ nguyên. |
| C | **Ba lô vải** · Túi | 2 Dây dù + 3 Vải buồm + 1 Miếng đệm | Bàn may và vá · May | 1 · 22 / 30 | 2 Dây dù + 4 Vải buồm | +2 ô và +5 tải tổng, bơi chậm 5%. Hữu ích khi giao vật tư. |
| D | **Ba lô khung** · Túi | 3 Dây dù + 3 Vải buồm + 2 Nẹp góc nhôm + 2 Ván xẻ chuẩn | Bàn may và vá · May | 1 · 30 / 108 | 3 Dây dù + 2 Can nhôm + 3 Bình nước + 3 Vải buồm | +3 ô và +8 tải tổng. Chỉ dùng trên sàn, không bơi chủ động. Dư 1 Thân tái sinh. |
| D | **Túi chống ướt** · Túi | 2 Dây dù + 1 Phao xốp + 2 Vải buồm | Bàn may và vá · May | 1 · 24 / 24 | 2 Dây dù + 1 Phao xốp + 2 Vải buồm | +1 ô và +2 tải. Bảo vệ 1 chồng hàng kỵ nước khi có luật ngấm nước. |

<a id="m11"></a>

## Xuồng và phòng thủ

| Đợt | Mẫu · cỡ/ô | Cần ngay | Chỗ làm · nghề · điều kiện | Ra · công | Gốc | Công dụng, ràng buộc |
| --- | --- | --- | --- | --- | --- | --- |
| D | **Xuồng tiếp vận** · Bến | 8 Ván tàu + 4 Dây dù + 2 Vải buồm + 2 Nẹp góc nhôm | Bến xuồng · Xây dựng · mượn Búa đầu sắt | 1 · 54 / 82 | 8 Ván tàu + 4 Dây dù + 2 Can nhôm + 2 Vải buồm | 1 chỗ đỗ, 2 người, 8 tải hàng. Mái chèo tính trong thân. Không lái bè sang vùng chọn trước. |
| D | **Lao gác mạn** · Tay | 1 Ván tàu + 1 Dây dù + 1 Phôi sắt thu hồi | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 16 / 54 | 1 Ván tàu + 1 Dây dù + 1 Lượt trục vớt | Đánh gần 10 lực mỗi 4 bước, tầm 1 ô. 60 lần. Chỉ có khi mở đe dọa. |
| D | **Khiên ghép** · Tay | 2 Ván tàu + 1 Dây dù + 1 Nẹp góc nhôm | Bàn ghép tay · Chế tác | 1 · 16 / 30 | 2 Ván tàu + 1 Dây dù + 1 Can nhôm | Tư thế đỡ giảm 35% lực phía trước, không đồng thời dùng lao. 60 lần chặn. |
| E | **Lao cho bệ** · Đạn | 1 Dây dù + 1 Phôi sắt thu hồi + 1 Ván xẻ chuẩn | Bàn rèn nguội · Cơ khí · mượn Búa đầu sắt | 1 · 12 / 100 | 1 Dây dù + 3 Bình nước + 1 Lượt trục vớt | 1 lượt tiêu 1 lao, 24 lực, 8 bước lên dây, tầm 5 ô. Không bắn xuyên bè. Dư 1 Thân tái sinh + 1 Ván xẻ chuẩn. |
| F | **Mồi đánh lạc hướng** · Tiêu hao | 1 Can nhôm + 1 Phao xốp + 2 Rong bẹ | Bàn ghép tay · Chế tác | 1 · 14 / 14 | 1 Can nhôm + 1 Phao xốp + 2 Rong bẹ | Thả một bên mạn, kéo chú ý sinh vật nhỏ trong 20 bước, trùm có thể bỏ qua. |
| F | **Giáp vảy dị thể** · Áo | 2 Dây dù + 2 Mảnh vỏ dị thể + 2 Miếng đệm | Bàn may và vá · May | 1 · 36 / 52 | 2 Dây dù + 2 Vải buồm + 2 Mảnh vỏ dị thể | Giảm 25% lực sinh vật và 10% lực va đập. Chậm 8% khi bơi, không tăng kháng độc. |

## Gói đầu tư

Giả sử đã có 25 sàn I và kho I. Mỗi trạm, công cụ và điều kiện mở thiếu được tính một lần, gồm số sàn II bắt buộc cho máy nặng. Không trừ kho khởi đầu. Không bao gồm sàn mở rộng để bố trí, khoảng trống cho người, thời gian chờ, hao mòn hoặc nhu yếu phẩm nuôi nhóm trong lúc xây. Giả định có quyền tiếp cận nguồn khai thác, không tính chi phí tranh chấp. Mỗi dòng là phương án độc lập, không cộng từng hàng. Xem phần trạm được cộng trong Excel.

| Mục tiêu | Gốc khi đã có trạm | Công | Gốc gồm đầu tư | Công | Dư trung gian |
| --- | --- | --- | --- | --- | --- |
| Giàn hứng riêng | 2 Ván tàu + 2 Dây dù + 1 Can nhôm + 2 Vải buồm | 36 | 2 Ván tàu + 2 Dây dù + 1 Can nhôm + 2 Vải buồm | 36 | — |
| Bàn và giàn | 8 Ván tàu + 4 Dây dù + 2 Can nhôm + 2 Vải buồm | 64 | 8 Ván tàu + 4 Dây dù + 2 Can nhôm + 2 Vải buồm | 64 | — |
| Nước chủ động trời khô | 3 Ván tàu + 2 Dây dù + 4 Can nhôm | 56 | 9 Ván tàu + 4 Dây dù + 5 Can nhôm | 84 | — |
| Đồ ăn độc lập | 4 Ván tàu + 2 Dây dù + 4 Can nhôm | 58 | 10 Ván tàu + 4 Dây dù + 5 Can nhôm | 86 | — |
| Bếp và giàn | 4 Ván tàu + 3 Dây dù + 4 Can nhôm + 2 Vải buồm | 66 | 10 Ván tàu + 5 Dây dù + 5 Can nhôm + 2 Vải buồm | 94 | — |
| Tự chủ khi tạnh | 7 Ván tàu + 4 Dây dù + 8 Can nhôm | 114 | 13 Ván tàu + 6 Dây dù + 9 Can nhôm | 142 | — |
| Đủ năm trạm đầu | 15 Ván tàu + 8 Dây dù + 10 Can nhôm + 2 Vải buồm | 178 | 15 Ván tàu + 8 Dây dù + 10 Can nhôm + 2 Vải buồm | 178 | — |
| May túi đầu | 1 Dây dù + 2 Vải buồm | 14 | 9 Ván tàu + 4 Dây dù + 3 Can nhôm + 2 Vải buồm | 74 | — |
| Ba lô đầu | 2 Dây dù + 4 Vải buồm | 30 | 9 Ván tàu + 5 Dây dù + 3 Can nhôm + 4 Vải buồm | 90 | — |
| Ba túi đai | 3 Dây dù + 6 Vải buồm | 42 | 9 Ván tàu + 6 Dây dù + 3 Can nhôm + 6 Vải buồm | 102 | — |
| Búa đầu tiên | 1 Ván tàu + 1 Dây dù + 1 Lượt trục vớt | 52 | 18 Ván tàu + 9 Dây dù + 6 Can nhôm + 1 Lượt trục vớt | 200 | — |
| Sàn II đầu tiên | 3 Bình nước + 2 Lượt trục vớt | 178 | 34 Ván tàu + 15 Dây dù + 8 Can nhôm + 3 Bình nước + 10 Lượt trục vớt + 1 Hạt cây gỗ + 4 Đất bám rễ | 790 | 1 Thân tái sinh |
| Chuyến xuồng đầu | 8 Ván tàu + 4 Dây dù + 2 Can nhôm + 2 Vải buồm | 82 | 34 Ván tàu + 17 Dây dù + 11 Can nhôm + 2 Vải buồm + 1 Lượt trục vớt | 372 | — |
| Mỏ đầu tiên | 3 Ván tàu + 5 Dây dù + 1 Can nhôm + 3 Bình nước + 8 Lượt trục vớt | 438 | 53 Ván tàu + 32 Dây dù + 14 Can nhôm + 9 Bình nước + 4 Vải buồm + 20 Lượt trục vớt + 1 Hạt cây gỗ + 4 Đất bám rễ | 1602 | 1 Thân tái sinh |
| Điện đầu tiên | — | 12 | 47 Ván tàu + 19 Dây dù + 16 Can nhôm + 9 Bình nước + 2 Hộp dữ liệu + 4 Vải buồm + 31 Lượt trục vớt + 1 Hạt cây gỗ + 4 Đất bám rễ | 2196 | — |
| Tự chủ một ngày khô | 6 Ván tàu + 9 Bình rỗng + 3 Lượt lấy nước biển + 3 Lượt cá ven bè | 204 | 19 Ván tàu + 6 Dây dù + 9 Can nhôm + 9 Bình rỗng + 3 Lượt lấy nước biển + 3 Lượt cá ven bè | 346 | — |
| Tự chủ một ngày mưa | 6 Ván tàu + 9 Bình rỗng + 9 Suất mưa + 3 Lượt cá ven bè | 168 | 18 Ván tàu + 6 Dây dù + 6 Can nhôm + 9 Bình rỗng + 2 Vải buồm + 9 Suất mưa + 3 Lượt cá ven bè | 290 | — |
