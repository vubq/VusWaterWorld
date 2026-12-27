# Xây gì trên một chiếc bè trôi mãi?

**Thế giới nước vô tận của Vũ · Hồ sơ thiết kế để duyệt · 27/12/2026**

Đối chiếu DEV tại `b8e2948`. Mọi mục A–F là phương án phát triển. Báo cáo này không thay luật, dữ liệu hay giao diện đang chơi.

| Bạn muốn xem | Mở tài liệu |
|---|---|
| Tra từng công trình, vật tư, công thức, trang bị | [Danh mục đầy đủ, 124 mục và 26 nguồn](danh-muc.md) |
| Thử số người, dự trữ, công/ngày, lọc theo nghề và đợt | [Sổ tính Excel, 11 trang](Kinh-te-be.xlsx) |
| Xem số liệu 640 lượt mô phỏng và các giả định | [Bằng chứng và cách chạy lại](kiem-chung.md) |
| Phương án bổ sung phiên 88, chưa duyệt | [Từ chiếc đinh trên ván trôi đến máy móc trên bè](kim-loai.md) · 384 hành trình nguồn, 3 mức tần suất |
| Xem luật thực sự đang chạy | [Luật DEV](../../gameplay.md#chơi-trên-dev) · [Vật tư](../../materials.md) · [Bối cảnh](../../world.md) |

**Đọc theo chủ đề** · [Lộ trình](#p3) · [Mặt bằng và cách dựng](#p4) · [Khẩu phần](#p5) · [Vật tư](#p6) · [Phân việc](#p7) · [Trang bị](#p8) · [Đảo và phòng thủ](#p9) · [Kỹ thuật](#p10) · [Phạm vi thử đầu tiên](#p11)

<a id="p1"></a>

## 1. Quyết định quan trọng nhất

**Nên làm bàn ghép tay và nồi ngưng tụ trước.** Mục tiêu đầu tiên là người chơi có thể ra lệnh làm đúng ba bình nước, nhìn thấy một người lấy vỏ, chuyển nhiên liệu, làm việc, giao từng bình và tiếp tục sau khi bị gián đoạn. Cùng cơ chế đó dùng được cho bếp, bàn may, xưởng, trạm y tế và hàng tiếp tế đảo.

Ba việc dưới đây nên được thiết kế cùng nhau.

1. **Để người chơi chọn việc đáng làm.** Có đủ nước trôi qua thì giữ người cho việc xây. Đang thiếu nước, có nhiều gỗ và vỏ thì cử người đun. Có người lạnh, không nên bắt người đó bơi để lấy một bình ngoài tầm an toàn.
2. **Làm cho lượng hàng nhập có ý nghĩa.** Mỗi món nên có lý do để lấy, lý do để ngừng lấy và việc có thể làm khi thiếu. Đừng dùng tăng vô hạn sức chứa làm cách duy nhất xử lý hàng dư.
3. **Để một người tay trắng có đường phục hồi.** Họ phải làm được đồ nghề đầu tiên, cứu người từ mạn, vá phần cơ bản và lấy nước khi tạnh. Trước khi khóa một hành động vì thiếu dụng cụ, phải có cách tạo lại dụng cụ đó.

### Điều thay đổi sau khi đo

| Điều kiện DEV, không ra lệnh xây | Mất ít nhất một người sau 30 ngày | Sau 60 ngày | Kho trung bình ngày 60 |
|---|---:|---:|---:|
| Cả ba được tự vớt | 0/64 | 0/64 | 50/50 ô |
| An và Hải được vớt | 0/64 | 0/64 | 47,2/50 ô |
| Chỉ An tự vớt | 25/64 | 55/64 | 27,8/50 ô |
| Chỉ An vớt, giới hạn từng món | 0/64 | 0/64 | 16/50 ô |
| Cả ba có giới hạn | 0/64 | 0/64 | 16/50 ô |
| Không ai vớt | 64/64 | 64/64 | 4/50 ô |

Các cấu hình còn lại và ngưỡng từng món có trong [phụ lục](kiem-chung.md). Mỗi nhóm dùng cùng 64 hạt giống. Khi cấm thu gom, hai người còn lại không được giao công việc mới. Kết quả không phải bằng chứng rằng một người sẽ luôn nuôi được cả bè sau khi thêm công việc.

**Dữ liệu chỉ ra hai áp lực khác nhau.** Cả ba tự vớt sẽ đầy kho lần đầu ở trung vị 52,13 ngày, sớm nhất khoảng 49,35 ngày. Chỉ một người đi vớt có thể thiếu nhu yếu phẩm khi vẫn còn rất nhiều chỗ. Đặt đúng giới hạn cho các món chưa cần giúp giảm lượng hàng phải vớt và chở về. Chưa nên giảm đồng loạt lương khô và nước chỉ để ép xây bếp.

Một khác biệt quan trọng là lệnh **Dự trữ** hiện ưu tiên dưới ngưỡng nhưng vẫn lấy thêm sau đó. Khi cả ba áp dụng dự trữ cho ăn và nước, giới hạn các món khác, kho trung bình cuối ngày 60 có 310,8 suất ăn và 326,4 bình nước. Lệnh **Giới hạn** trong cấu hình đối chứng cho 16,7 và 22,7. Phải giữ rõ ý nghĩa hai lệnh khi bổ sung sản xuất.

<a id="p2"></a>

## 2. Điểm xuất phát và giới hạn của bản hiện tại

- Thời gian liên tục, 480 bước/ngày. Một bước ở tốc độ 1× khoảng một giây thực. Bè tự qua năm vùng, mỗi vùng 2–5 ngày, không chọn chặng. Không chạy bù lúc đã đóng game.
- Bè 5×5, một kho 2×2 có sẵn. 21 ô còn lại phải chia cho công trình, chỗ đứng và lối đi. Biên xây hiện nay 11×11. Kho có 50 ô, 99 đơn vị/ô cùng loại. Mỗi người có 4 ô, lương thực, nước và vỏ đều chiếm chỗ.
- Khởi đầu với 8 ván tàu, 3 dây dù, 1 can nhôm, 8 gói lương khô và 10 bình nước. Có 12 loại vật tư, 11 loại có thể nổi. Mỗi vật trôi là một đơn vị. Mất cơ hội khi trôi qua. Mỗi chuyến vớt tối đa 3 món.
- Hai nghề có hiệu lực là thu gom và xây dựng. Nhân vật có cấp nghề và ưu tiên, sức khỏe, no, nước, thể lực, mệt mỏi, lạnh và thương tích. Năm ô trang bị còn khóa. Lưới mềm là đạo cụ tạm của hoạt ảnh vớt, búa hiện có là đạo cụ thi công.
- Người chơi hiện xây được sàn I và kho I. Giải mã tín hiệu dùng 2 gỗ, 1 can, 3 hộp. Các trạm demo cũ đã được loại khỏi DEV. Đề xuất mới dùng ID mới và bộ phận mới khi được duyệt.
- [Chi phí Rust](../../../crates/simulation/src/economy.rs) hiện chỉ có 6 trường, trong khi 6 món còn lại nằm ở mảng khác. [Tiến độ](../../../crates/simulation/src/orders.rs) cũng gắn với cấu trúc này. Phải giải quyết chỗ đó trước khi một bản vẽ đòi vải, vỏ, tre hoặc thành phẩm trung gian.

**Nguyên tắc cho thế giới vô tận.** Một tài khoản có lịch sử riêng, không tăng độ khó vô hạn theo số ngày đã mở game. Hệ thống mới nên mở rộng quyết định theo số người, diện tích, vùng gặp, công nghệ, lượng hàng vận chuyển và quan hệ với các phe. Người thích bè nhỏ vẫn có thể tự sinh tồn. Không buộc đánh trùm để tiếp tục nhận nước hay thức ăn.

<a id="p3"></a>

## 3. Thứ tự phát triển đề xuất

Đợt là cách chia việc cho đội phát triển. Không hiện chữ A–F trong game. Có thể dừng sau mỗi đợt để duyệt mà không cần xây nốt phần còn lại.

| Đợt | Số mục mới | Khả năng cần mở | Tiêu chí trước khi làm tiếp |
|---|---:|---|---|
| A · Nước và thức ăn | 14 | Bàn ghép, nồi, bếp, giá câu, giàn mưa. 5 vật tư trung gian và 4 mẻ khai thác/chế biến | Làm 1, 3, 5 bình đúng số. Hết vỏ, thiếu gỗ, mưa ngừng, kho đầy, đổi người, tải lại đều xử lý được |
| B · Sống và làm việc trên bè | 26 | Giữ ấm, cứu hộ, luân chuyển hàng, chế vỏ, may túi, bảo quản | Một người có thể tự làm túi đầu. Tháo túi khi đầy không mất đồ. Cứu hộ có đường không cần xốp |
| C · Thu hồi vật liệu | 20 | Tời, bàn tháo dỡ, sắt, đồ nghề đầu tiên, nông nghiệp, kho II | Kiện vượt tầm thì nhả mục tiêu. Không cần búa để có phôi đầu. Kiểm tra diện tích trước nâng kho |
| D · Kết cấu và thám hiểm gần | 27 | Rèn nguội, trồng cây, xẻ gỗ, sàn II, xuồng, quan sát và phòng vệ cá nhân | Xuồng đi về được khi bè đã trôi xa. Bảo trì sàn dưới công trình không nhốt người |
| E · Đảo và kinh tế liên kết | 26 | Tiền đồn, giao thương, quặng, điện, sàn III, bảo quản lạnh và công sự | Cắt tuyến tiếp tế làm hàng ở lại đảo. Hết điện có đường thủ công. Phe AI cùng trả chi phí |
| F · Môi trường nguy hiểm | 8 | Sưởi, tẩy nhiễm, đồ chống lạnh, dị thể và cảnh báo sớm | Người chưa có thiết bị vẫn có cách vượt vùng bất lợi. Không đòi nguyên liệu của chính hiểm họa để sống sót lần đầu |

Phần mở rộng dân số, cấp nhân vật, chất lượng ngẫu nhiên, cây nghề hoàn chỉnh và chiến đấu chuyên sâu vẫn cần duyệt riêng. Không lấy số người tương lai làm điều kiện bắt buộc của A–C.

<a id="p4"></a>

## 4. Năm công trình đầu tiên

![Các vật tư có sẵn trong DEV](../../materials.png)

Ảnh là vật tư hiện tại. Hình dáng công trình dưới đây là chỉ dẫn cho model sau khi duyệt. Tên rút gọn “gỗ”, “dây”, “can” chỉ ván tàu, dây dù và can nhôm. **Công** là lượng lao động chuẩn. Người có tốc độ 130% làm 26 công trong khoảng 20 bước nếu đủ hàng và không bị gián đoạn.

| Công trình | Cỡ | Vật tư lắp trực tiếp | Quy về gốc, đã có trạm | Công lắp / cả chuỗi | Vai trò |
|---|---|---|---|---:|---|
| Bàn ghép tay | 2×1 | 6 gỗ + 2 dây + 1 can | Như bên trái | 28 / 28 | Tạo đồ nghề sơ khai mà không đòi máy |
| Nồi ngưng tụ | 2×1 | 3 gỗ + 2 dây + 2 can + 1 ống + 1 tấm | 3 gỗ + 2 dây + 4 can | 34 / 56 | Có nước khi tạnh, đổi gỗ và lao động lấy sự ổn định |
| Bếp can bọc kín | 1×1 | 2 gỗ + 1 dây + 2 can + 1 tấm | 2 gỗ + 1 dây + 3 can | 24 / 30 | Nướng cá hoặc xử lý mưa, một việc mỗi lúc |
| Giá câu mạn | 1×1 | 2 gỗ + 1 dây + 1 móc | 2 gỗ + 1 dây + 1 can | 16 / 28 | Câu tay được trước khi có cần tre |
| Giàn hứng mưa | 2×1 | 2 gỗ + 1 dây + 1 tấm hứng + 1 can | 2 gỗ + 2 dây + 2 vải + 1 can | 24 / 36 | Nhận nước thô khi có người trực. Cần bếp xử lý trước khi đóng bình |

**Tự làm trung gian.** Người chế tác ép 1 can thành 1 tấm trong 6 công trên bàn. 1 tấm thành 1 ống trong 10 công hoặc 1 móc nhẹ trong 6 công. Dùng tay trên sàn gập 2 vải và buộc bằng 1 dây trong 12 công thành tấm hứng. Một bó nhiên liệu dùng 1 gỗ và 6 công. Những con số này là quy ước trò chơi. Can còn nguyên làm bầu và can đã ép là hai trạng thái loại trừ nhau.

### Cách mở đầu nên thử

| Quyết định | Đầu tư từ bè có sẵn | Còn thiếu so với kho đầu | Trung vị đủ hàng nếu cả ba tự vớt |
|---|---|---|---:|
| Dựng nồi trước | 9 gỗ + 4 dây + 5 can, 84 công | 1 gỗ + 1 dây + 4 can | 312 bước |
| Câu và nấu trước | 10 gỗ + 4 dây + 5 can, 86 công | 2 gỗ + 1 dây + 4 can | 312 bước |
| Tự chủ khi tạnh | 13 gỗ + 6 dây + 9 can, 142 công | 5 gỗ + 3 dây + 8 can | 624 bước |
| Thêm phương án mưa | 15 gỗ + 8 dây + 10 can + 2 vải, 178 công | 7 gỗ + 5 dây + 9 can + 2 vải | 678 bước |

Gói nồi và gói câu cùng cần 5 can. Mỗi gói trên tính cả một bàn ghép. Khi ghép hai nhánh chỉ xây một bàn, tiết kiệm 6 gỗ, 2 dây, 1 can và 28 công. Cả năm trạm cần 10 can. Dữ liệu mặc định cho thấy 61/64 nhóm đã có đủ trọn gói trong hai ngày nếu không tiêu trước. Chỉ có An thu gom có giới hạn thì 2/64 nhóm đủ trong hai ngày. Thực tế thường phải lựa chọn.

**Không nên biến giàn mưa thành mục tiêu bắt buộc đầu tiên.** Giàn riêng có thể đủ hàng ở trung vị 84 bước nhưng chỉ tạo nguyên liệu thô. Nếu đã có bàn và bếp, thêm giàn chỉ tốn 1 can, có thể tránh chi 4 can cho nồi trong lúc mưa. Đổi lại, bếp phải chia giờ nấu, cần người hứng và phụ thuộc trời. Đây là cơ hội tiết kiệm đầu tư, không mặc định là đường có năng suất cao hơn.

### Bố trí thử trên bè 5×5

Đây là sơ đồ kiểm tra diện tích, chưa phải ảnh game. Trục x từ −2 đến +2, z tăng từ trên xuống dưới. Mỗi ký hiệu chiếm một ô. Hai chữ giống nhau liền nhau là hai phần của cùng công trình.

```text
          x   -2  -1   0  +1  +2
 z = -2        ·   ·   N   N   G
     -1        ·   K   K   ·   ·
      0        ·   K   K   ·   B
     +1        ·   ·   ·   ·   ·
     +2        T   T   ·   H   H
```

G là giá câu, K kho, N nồi, B bếp, T bàn, H giàn. Tổng cộng 12 ô có công trình, 13 ô còn lại. Chừa mạn trái tại (−2,0) và mạn phải tại (+2,+1). Các ô trống liên thông bằng bốn hướng. Nồi đặt cửa lấy nước ra ngoài, cửa vận hành về (+1,−1). Giá câu thao tác từ (+2,−1). Bếp nhận hàng từ (+1,0). Hạn chế đặt hàng chờ trên tuyến ngang z = +1. Khi thêm giường, ưu tiên nới sàn trước.

### Quy ước dựng hình cho năm mẫu

Mốc dưới đây là cách chia chi tiết nhìn thấy. Rust quyết định phần nào đã trả đủ vật tư. Chỉ hiện bộ phận khi đã lắp, không dùng phần trăm đơn thuần để hiện đồ chưa giao.

| Mẫu | Đặt và dựng nền | Khoảng 25–50% | Khoảng 60–85% | Hoàn thành và lúc hoạt động |
|---|---|---|---|---|
| Bàn | Dấu dây, hai đà | Chân, mặt thô | Dây chéo, khay can | Chốt kẹp, người tì và ép. Món đang làm thay theo lệnh |
| Nồi | Đế và chân kê | Can lớn trên giá, buồng phụ | Nắp, ống sáng có mối nối | Đầu nhỏ giọt, vỏ ở khay. Hơi xuất hiện khi thực sự chạy |
| Bếp | Chân kê thấp | Tấm chắn và buồng kín | Miệng nồi và móc | Đóng mở nắp. Nhiệt, khói nhẹ, cá trên giá đúng số |
| Giá câu | Dấu mạn hướng ra ngoài | Hai thanh khóa | Cuộn dây, chốt | Móc và dây thả chỉ khi có người. Không tự mọc cần tre |
| Giàn | Hai đế và khung lệch cao | Can neo đáy | Tấm cuộn mở dần bằng mối buộc | Tấm căng, giọt vào bầu và thước mức. Chỉ khi vận hành mới tính sản lượng |

Khi làm thật, đăng ký các phần trong [stages.ts](../../../web/src/models/buildings/stages.ts) và [registry.ts](../../../web/src/models/buildings/registry.ts). Mẫu xem, mô hình lắp và hoàn thiện cùng tâm, hướng và tỉ lệ. Khung quây là đạo cụ riêng. Chỉ bản ngắm vị trí mới dùng độ mờ. Chuyển tác vụ thì dừng hiệu ứng, giữ nguyên phần đã làm.

<a id="p5"></a>

## 5. Ngân sách sinh tồn của ba người

Theo [lifecycle.rs](../../../crates/simulation/src/lifecycle.rs), mỗi ngày có 24 lần trừ nhu cầu mỗi người. Minh và Hải mất 96 điểm nước/ngày/người, An mất 72. Mỗi người mất 96 điểm no/ngày. Uống hồi 34, ăn hồi 50 nhưng có trần 100.

- **Lý thuyết khi tận dụng đầy đủ** cần 264/34 ≈ 7,76 bình và 288/50 = 5,76 suất/ngày.
- **Nếu ăn uống ngay khi chạm ngưỡng** thì Minh và Hải thường uống ở 68, thực nhận 32. An thường uống ở 67, thực nhận 33. Lượng cần dài hạn xấp xỉ 8,18 bình và 6 suất/ngày. Lấy kế hoạch 9 bình, 6 suất khi không trông chờ đồ ăn trôi. Không tự động bắt NPC dùng hết 9 bình.
- **Dự phòng hai ngày** đặt 18 bình và 12 suất còn hạn. Kho đầu chỉ có 10 và 8. Chưa tính chỉ số còn trong người hay túi, tương đương 1,11 và 1,33 ngày theo kế hoạch. Nên giữ một phần lương khô cho lúc cả nhóm đang bận. 6 suất/ngày vừa đủ, chưa tạo dư. Có thể xen ngày 6 và 8 suất, đưa phần dư sang hun hoặc giữ lương khô chưa mở.

| Mẻ | Lệnh và đầu vào | Đầu ra | Công trực tiếp cả chuỗi | Chỗ dễ tắc |
|---|---|---|---:|---|
| Ngưng tụ | Lấy nước biển ở mạn, 1 bó + 3 vỏ | 3 bình | 6 + 24 = 30 | Thiếu vỏ, mạn bị chắn |
| Nước mưa | 3 suất mưa + 1 bó + 3 vỏ | 3 bình | 12 hứng + 6 bó + 12 bếp = 30 | Trời tạnh, bếp đang nấu |
| Câu và nướng | 1 lượt cá + 1 bó | 2 suất | 18 câu + 6 bó + 14 bếp = 38 | Đợi thêm 12 bước cá cắn, cần người thu dây |
| Chưng bằng điện | 1 điện + 3 vỏ + nước biển | 3 bình | 10 nếu điện đã tích | Cần guồng, bộ tích, trạm và sàn chịu tải |

Ngày khô tự làm toàn bộ cần **6 gỗ, 9 lượt dùng vỏ, 3 lượt cá và 204 công**. Với 3 người, quỹ tuyệt đối 1.440 bước người/ngày, nhưng ca ngày chỉ có 320 bước/người trước nghỉ, ăn, ngủ và đi lại. 204 công chiếm 63,75% của một ca chuẩn. Nếu cộng thêm 25% công cho di chuyển và giao hàng thì dự toán khoảng 255 công. Chưa đủ dữ liệu để gọi đây là tốc độ thực tế.

Chỉ có 3 vỏ thì chia thành 3 mẻ và chờ từng đợt uống trả vỏ. Không cần 9 vỏ khác nhau nếu không đóng đủ một lần. Ngày mưa trong bảng tính gốc ghi 168 công chế biến và 9 suất mưa thô, cộng 36 công trực giàn thành 204. Nước sạch trong bể, nước trong bình và vỏ rỗng phải được hạch toán riêng. Một lần đóng bình giảm một suất ở bể và một vỏ, sau khi uống trả đúng một vỏ.

**Điểm nghẽn khi tăng dân số.** Lượt cá ven bè đề xuất hồi 1 lượt/80 bước, tức 6 lượt/ngày, mỗi lượt 2 cá. Tối đa bền vững 12 suất/ngày, đủ 6 người nếu không hỏng và không trữ dư. Khi giữ khoảng dư 20%, chỉ nên dựa vào nguồn này cho 5 người. Với 6 người, hãy chuẩn bị nguồn khác trước khi đánh giá cần bếp thứ hai. Một bếp chỉ dùng 84 bước để nướng 12 suất. Thêm bếp không tạo cá. Đây là giới hạn nguồn của một thực đơn, không phải giới hạn dân số cứng.

<a id="p6"></a>

## 6. Vật tư nên có, vật tư nên chờ

### Khai thác hết giá trị của 12 món hiện có

| Nhóm | Quyết định khi thu gom | Công dụng ưu tiên và cách tránh dư |
|---|---|---|
| Ván tàu, dây dù | Xây rộng hay dành gỗ cho bữa tới? | Dành sẵn 4 gỗ + 1 dây để mở lối. Dùng gỗ cho bó nhiên liệu theo lệnh. Dây bện từ rong chỉ thay liên kết nhẹ |
| Can nhôm | Giữ nguyên làm bầu hay ép tấm? | Can là nút rẽ đầu game. 1 can thành 1 tấm rồi thành móc hoặc ống. Hiện rõ trạm nào sẽ thiếu can nếu ép hết |
| Lương khô, bình nước | Cấp cho ai trước chuyến đi? | Dùng món nấu gần hết hạn trước khi mở gói khô. Tính cả phần đã mang đi và phần cần cho chuyến về |
| Bình rỗng | Nạp lại, gửi về kho hay dành để chế? | Trung bình có 244,4 vỏ trong kho ngày 30 cấu hình tự động. Nạp lại giúp giữ vòng vỏ. Tránh vừa sản xuất liên tục vừa thu nước đóng chai không giới hạn |
| Hộp dữ liệu | Giải mã trước hay tháo cho thiết bị? | Giữ 3 hộp đầu cho tín hiệu nếu chưa giải mã. Sau đó chỉ lấy theo nhu cầu trạm và cơ điện. Không dùng hộp như tiền chung cho tất cả công nghệ |
| Tre, vải, xốp | Sản xuất gần bờ hay an toàn khi bơi? | Tre mở cần tốt hơn, vải dùng từ giàn đến áo, xốp mở hỗ trợ nổi. Thiếu tre vẫn câu tay, thiếu xốp vẫn có dây kéo người |
| Rong bẹ, đá bọt | Tích trữ trước khi phát triển xưởng? | Đến khi có công dụng, có thể đặt mức thấp. 4 rong → 2 sợi → 1 dây bện. Đá bọt mở mài nhanh và quang học tùy chọn |

**Nguyên liệu mới nên xuất hiện qua hành động.** Không mở thêm bảng vật trôi trong đợt A. Móc, tấm, ống, bó và tấm hứng do người làm. Cá là con mồi sống. Nước biển lấy tại mạn. Các vật nặng đi qua tời, bãi, xuồng hoặc xưởng. Điều này giữ mặt biển đọc được ở góc xa và duy trì luật một vật trôi một đơn vị.

### Tận dụng vùng biển mà không khóa đường sống

| Vùng | Cơ hội hiện tại | Cơ hội thêm sau khi có cơ chế | Phương án khi trôi lỡ |
|---|---|---|---|
| Biển Lặng | Tre, xốp và vật tư chung | Thử kéo người, tập câu và dự trữ | Buộc dây thủ công nếu thiếu xốp |
| Rừng Chìm | Gỗ, tre, rong | Thu đất bám rễ, bầu giống, hạt cây gỗ | Đất và cây gỗ còn có trên đảo cây. Chưa có bầu giống vẫn tự chủ bằng cá |
| Eo Thép | Can, xốp, hộp | Nhiều cụm tháo dỡ hơn, có thể giảm công kéo | Duy trì một cơ hội kéo kiện mỗi ngày ở các vùng khác sau khi làm được tời |
| Vườn Rong | Rong, tre, dây | Thu rễ và nhân giống. Đan thay dây nhẹ | Không đòi rong làm mồi cho cần đầu tiên |
| Rạn Hồng | Đá bọt, vải, lương khô | Lặn nông lấy vỏ sò ánh, làm đài quan sát | Dò bằng mắt thường với thời gian báo trước ngắn hơn |

Điểm đặc hữu có thể thiếu trong nhiều ngày. Khi đã có năng lực tiếp cận đảo, ưu tiên sinh cơ hội chưa gặp lâu, vẫn để dòng nước quyết định và cho phép trôi qua. Nguồn có bảo đảm chỉ bảo đảm **cơ hội tiếp cận**. Người chơi còn phải cấp người, làm việc và mang về. Không hiện trọng số, thời gian đổi vùng, chặng hoặc nút chọn điểm đến. [Nguồn chi tiết và lý do nổi](danh-muc.md#m1).

### Chuỗi vật liệu nặng và cấp bè

1. **Sắt đầu tiên.** Ê tô của bàn tháo dỡ và trục tời dùng gỗ, can, dây. Một lần trục vớt được 1 kiện. Bàn tháo dỡ chọn tách 1 kiện thành 1 phôi sắt trong 14 công. Thêm 1 gỗ, 1 dây làm búa ở bàn ghép trong 14 công. Tổng để tự có búa đầu tiên gồm 18 gỗ, 9 dây, 6 can, 1 lượt trục vớt và 200 công từ bè có kho. Không cần dùng búa để mở kiện đầu.
2. **Sàn II.** Lập xưởng mộc sau khi chế cưa tại bàn rèn nguội. Một vụ cây cần 3 bình nước, trả 3 vỏ, cho 2 thân. Một thân xẻ thành 2 ván chuẩn. Sàn II dùng 2 tấm chuẩn và 2 bộ đinh. Đã có trạm và bồn thì cần 3 nước, 2 lượt trục vớt, 178 công cùng thời gian sinh trưởng. Còn lại 1 thân cho đợt sau. Khi xẻ thân còn lại, không tính thêm nước trồng cây.
3. **Thép trước quặng.** Chọn 2 kiện để thu 1 tấm thép từ khung cũ. Một kiện chỉ được chọn một cách tháo. Phôi sắt, đồng và thép không cùng sinh ra từ một kiện. Dùng thép thu hồi làm cuốc, đầu giàn và lò. Khi có đảo, đổi 2 quặng và 1 than thành 1 tấm thép trong 28 công, thêm 80 bước chờ. Mỏ tối đa 8 quặng/ngày nên 4 tấm/ngày trước hao hụt vận tải. Quặng không tự tới bè.
4. **Sàn III.** Phải có sàn II. Thêm 2 thép, 2 bộ đinh và 1 đệm. Ưu tiên vị trí chịu lực hoặc cạnh thường xuyên va đập. Không buộc cải tạo cả 121 ô mới được đóng máy.
5. **Điện.** Bàn cơ điện, máy đầu và bộ tích được lắp thủ công. Guồng gió chiếm 4 sàn II, một lệnh cấp 6 điện, cần 12 công và 60 bước gió. Đầu tư hệ đầu tiên đã gồm 31 lượt trục vớt và 2.196 công theo đường chuẩn. Không nên đưa hệ điện vào vòng nước đầu. Đặt ưu tiên tải lạnh, chăm sóc và nước trước dò tín hiệu. Khi điện thấp, dừng lệnh chưa khởi động, không làm mất hàng đang chế.

Chỉ cho phép nấu nướng, cách nhiệt, gia công và vật liệu dị thể theo quy ước trò chơi. Không mô phỏng thông số kỹ thuật thiết bị thực.

<a id="p7"></a>

## 7. Chế tạo, phân việc và giữ hàng

### Luồng thao tác

Chọn công trình trên bè → ô sản phẩm → chạm xem đầu vào, sản lượng, thời gian, người có thể làm → chọn số lượng → xác nhận. Trong chi tiết có biểu tượng **Một lần**, **Giữ mức** và **Tạm dừng**. Mở chi tiết không tạo lệnh. Lệnh một lần là mặc định. “Giữ mức” chỉ có hiệu lực khi người chơi bật đối với món cụ thể.

- **Một lần.** Yêu cầu 5 bình ở nồi 3 bình/mẻ chia thành 3 + 2. Mỗi mẻ khởi động tiêu 1 bó, vỏ đúng số bình. Quy ước một mẻ nồi có 4 công khởi động, đóng bình đầu tại công 8, bình sau tại 16 và 24. Với 2 bình thì dừng ở 16. Tổng 40 công nồi, 12 công làm hai bó, 5 vỏ, 2 lượt lấy nước biển và 2 gỗ. Không tự làm bình thứ sáu.
- **Đầu ra không chia nhỏ.** Khi mẻ vật liệu bắt buộc cho 2 tấm, người chơi yêu cầu một thì hiển thị rõ dư 1 tấm. Giữ ô cho cả hai trước khi bắt đầu. Đầu ra nước đóng bình là ngoại lệ chia được theo chiếc. Với cá, cho phép đặt số lượt câu và hiển thị sản lượng dự kiến.
- **Giữ mức.** Ví dụ dưới 9 bình thì bù đến 18. Tính kho khả dụng, hàng đang đưa về đã thuộc quyền sở hữu và sản lượng còn chắc chắn của lệnh đang chạy. Trừ hàng giữ cho chuyến đi. Không tính vật trôi chưa nhặt, chỗ trống, thứ còn thiếu nguyên liệu hoặc cùng một bình hai lần. Hai nồi dùng chung sổ giữ chỗ.
- **Đề xuất chuỗi.** Thiếu 2 bó, kho có đủ gỗ thì hiển thị ô bó và số 2. Chỉ tạo lệnh con sau khi người chơi chọn làm kèm. Không tự tháo thiết bị, tiêu toàn bộ gỗ dự phòng hay đốt vật tư hiếm để hoàn thành một lệnh.
- **Dừng và hủy.** Tạm dừng giữ phần đã làm, giải phóng người và lượt mượn thiết bị. Hủy trả hàng nguyên, thu thành phẩm đã xong và không hoàn lại phần thực sự đã tiêu. Không tạo song song một bình đầy và một vỏ từ cùng đơn vị.

### Một mẻ ba bình từ đầu đến cuối

| Trạng thái | Công đã làm | Vật tư | Hiển thị trong cảnh |
|---|---:|---|---|
| Vừa đặt | 0 | Chưa trừ, chưa ai làm | Dấu lệnh trên nồi |
| Đã có người | 0 | Giữ 1 bó, 3 vỏ và 3 chỗ đầu ra, chưa tiêu | Đường việc và chân dung ở chi tiết |
| Đang giao | 0 | Hàng đổi nơi giữ, tổng tài sản như cũ | Người ôm bó hoặc đeo giỏ vỏ |
| Khởi động | 4 | Trừ bó một lần | Hơi mỏng xuất hiện |
| Đóng bình | 8 / 16 / 24 | Mỗi lần chuyển 1 vỏ thành 1 bình. Sau công 16 có 2 bình và 1 vỏ nguyên | Thay model từng bình, mực nước thay theo mốc |
| Giao kho | Sau 24 | Bỏ giữ chỗ tương ứng khi giao, không cộng lần hai | Người đưa hàng đi, hiệu ứng nhiệt tắt |

Nếu bị ngắt ở công 13, giữ một bình đã tạo và hai vỏ chưa dùng, không trả nhiên liệu. Người khác đến làm từ công 13. Nếu phải hủy thì chỉ giao bình xong và trả hai vỏ. Tải lại khi đang ôm hàng phải phục hồi vị trí và chủ sở hữu. Không tua hoạt ảnh thành giao thêm một lượt.

### AI thực thi và nghề

| Chức năng | Ai nhận | Chỉ số nên tác động | Không nên cho tăng |
|---|---|---|---|
| Thu gom, vận tải, kéo kiện | Người có ưu tiên thu gom và đường về an toàn | Tốc độ bơi, thời gian buộc, tải hữu dụng, chọn điểm đón | Số đơn vị trên một vật trôi |
| Xây, vá, nâng sàn | Nghề xây dựng hiện tại | Công mỗi bước, hạn chế thời gian đổi chỗ | Số gỗ được hoàn khi đã lắp |
| Chế tác, mộc | Kỹ năng chế tác đề xuất | Công ép, cắt và ghép. Rút ngắn thời gian chuẩn bị | Nhân bản vật tư hoặc bỏ qua dụng cụ bắt buộc |
| Bếp nước | Cùng một nhóm kỹ năng ban đầu | Công chủ động, thời gian chuyển mẻ | Số bình nếu không có vỏ |
| Đánh cá | Người trực mạn, không đồng thời bơi vớt | Công thả và thu, tốc độ xử lý dây | Tốc độ tái tạo quần thể theo cấp cá nhân |
| May, chăm sóc, trồng, cơ khí | Mở dần khi có đủ đầu việc | Giảm công chủ động, tăng hiệu quả chăm sóc trong giới hạn | Xóa thời gian cây lớn, gió, mưa hay hồi nguồn |
| Vận hành xuồng, khai mỏ, cảnh giới | Nhóm việc sau D, tách nghề khi có nhu cầu | Quay đầu kịp, chất lượng quan sát và an toàn | Dịch chuyển tức thời, biết trước mọi vùng |

**Không yêu cầu thêm NPC để mở nghề.** A có thể dùng hai nghề hiện hữu làm gốc học việc. Công ép và ghép đọc năng lực xây, đánh cá đọc năng lực thu gom. Bếp nước cho mọi người học từ mức cơ bản. Chỉ ghi XP một lần theo đóng góp được xác nhận. Khi tách nghề chính thức, dành ID mới có ánh xạ rõ, giữ khoảng trống cũ cho dữ liệu đã phát hành. Không cộng XP qua đặt rồi hủy.

Ưu tiên ra quyết định theo thứ tự:

1. Thoát tình huống nguy hiểm, cứu người nếu có thể trở về. Giữ đường thoát thật trên sàn.
2. Ăn, uống, nghỉ và giữ ấm theo ngưỡng của chính người đó. Không đưa người đã lạnh quá ngưỡng xuống nước chỉ vì lệnh có ưu tiên cao.
3. Cứu nguy cho cộng đồng bằng những việc người chơi đã cho phép. Ví dụ còn 2 bình và một nồi đang được giao việc thì ưu tiên nồi. Nếu chưa đặt lệnh, báo thiếu và mở chi tiết khi chạm. AI không tự xây nồi.
4. Lệnh chỉ định người hợp lệ, ca làm, mức nghề; trong cùng mức so thời gian công, chi phí đường đi, thời gian cơ hội còn lại, dụng cụ và lợi thế tay nghề.
5. Giữ việc hiện tại trừ khi mục tiêu mới tốt hơn khoảng 20% hoặc có khẩn cấp. Lúc đang đổ nước, thu dây hay cầm bó chỉ đổi ở mốc an toàn. Nếu đường hỏng, tìm lại đường một lần, rồi chờ đổi bố cục hoặc thử lại sau 12 bước.

**Thử xếp ca.** Minh ưu tiên xây và ghép, An ưu tiên thu gom, Hải linh hoạt giữa vớt và bếp. Khi trời đẹp có nguồn hàng gần, tạm ngừng nấu để nhận đồ niêm kín. Khi chuyển sang ca đêm, để một người linh hoạt làm việc trên sàn. Không mặc định chốt cứng nhân vật với một máy hoặc buộc người chơi thay ca theo từng mẻ.

### Bảo toàn kho và đường đi

- Tách công việc lấy hàng, chạy trạm và trả hàng. Một người có thể nhận liên tiếp cả ba. Nếu kho tiện hơn thì người khác mang hàng cho thợ. Hạn chế vòng đi trống, nhưng không tạo hàng từ xa.
- Giữ đồng thời vật tư rảnh, chỗ nhận và vị trí đứng trong cùng một bước Rust. Mọi giữ chỗ có chủ, số lượng, mục tiêu và hạn. Gia hạn khi có tiến triển. Khi đổi việc, đường mất, người qua đời hoặc hủy, trả các quyền giữ chưa dùng. Hàng có thật vẫn ở kho, túi, trạm, sàn hoặc xuồng.
- Đệm thành phẩm của trạm có giới hạn một mẻ. Không cho khởi động nếu không có đường giao và không còn đủ sức chứa sau trừ đầu vào. Nếu kho bị mất khi đang làm, cho dừng ở mốc an toàn với hàng ở khay. Số trong khay không phải sức chứa vô hạn.
- Kiểm tra ô đặt, vùng cản, mặt làm việc, đường từ kho đến trạm, lối về và điểm đi xuống nước. Chỉ cập nhật sơ đồ nối khi nền hoặc vùng cản thực sự đổi. Khi một chỗ làm đang bận, chờ tại điểm trống. Không đi xuyên công trình, không hiện người từ dưới sàn.
- Ưu tiên lô gần hết hạn trong số lô còn dùng được. Cá sống theo nghĩa nguyên liệu tươi có hạn 240 bước, cá nướng 480, cá hun 1.440, cá muối khô 2.880. Nửa hạn đổi biểu tượng, hết hạn cấm cấp khẩu phần. Không làm mới tuổi khi tách/gộp. Gộp phần hiển thị, giữ hạn theo từng lô bên dưới. Chỉ mở hư hỏng khi có phương án bảo quản và lệnh bỏ hàng rõ ràng. Lương khô kín vẫn là đường cứu nguy.

<a id="p8"></a>

## 8. Công cụ, trang bị và cách tạo khác biệt giữa nhân vật

Xem [10 dụng cụ](danh-muc.md#m9), [15 món mặc và đeo](danh-muc.md#m10), [xuồng và 5 món chiến đấu](danh-muc.md#m11). Giáp vảy ở nhóm chiến đấu vẫn chiếm ô áo. Các tên nghề trong công thức sau đợt A là cách nhóm động tác để thiết kế. Chỉ tách thành nghề có cấp khi có đủ việc lặp lại để luyện.

### Mở năm ô theo nhu cầu thực

| Ô | Món nên mở trước | Khi nào đáng đổi | Hạn chế |
|---|---|---|---|
| Túi | Túi đai, sau đó ba lô vải | Phải về kho sớm vì nhiều loại hàng hoặc đi tiếp tế | Khung nặng khóa bơi chủ động. Túi chống ướt giữ một chồng nhạy nước |
| Dụng cụ | Cần tre, búa đầu sắt | Cần khi người đó câu liên tục, búa khi mở xưởng. Cho mượn đồ chung theo lệnh | Dùng chung vị trí với vũ khí. Không vừa đỡ khiên vừa đánh lao |
| Áo | Áo đi biển, áo nổi | Người trông bếp cần hồi ấm khác người bơi thường xuyên | Áo nổi đỡ tốn sức nhưng chậm hơn. Giáp nặng cần người trực trên sàn |
| Giày | Dép quai vải | Đổi sang chân vịt cho người bơi, ủng khi có luật sàn ướt | Chân vịt làm đi bộ chậm. Không lấy hiệu ứng cả hai đôi |
| Mũ | Mũ che nắng | Đổi nón mưa, kính lặn hoặc mặt nạ tùy môi trường | Chỉ có một ô. Không cộng mọi kháng tính trên cùng bộ |

**Tải và số ô là hai giới hạn độc lập.** Theo [crew.rs](../../../crates/simulation/src/crew.rs), sức chứa hiện bằng hai lần thuộc tính Sức mạnh ở vị trí 0, cộng 6, cộng hai lần số ô. Khi mở túi, nên dùng `2 × Sức mạnh + 6 + 2 × 4 + thưởng tải tổng`. Như vậy không tính hai lần phần tăng do túi. Kiểm tra cả trọng lượng và khả năng gộp chồng trước khi nhận hàng.

| Túi | Ô | Tải Minh / An và Hải | Gốc riêng khi trạm sẵn | Công | Phù hợp |
|---|---:|---:|---|---:|---|
| Trống | 4 | 26 / 24 | — | 0 | Nhóm ban đầu |
| Đai | 5 | 28 / 26 | 1 dây + 2 vải | 14 | Đủ chỗ cho một loại đồ nữa, không phạt bơi |
| Vải | 6 | 31 / 29 | 2 dây + 4 vải | 30 | Mang nhiều loại đến công trường, bơi chậm 5% |
| Khung | 7 | 34 / 32 | 3 dây + 2 can + 3 nước + 3 vải | 108 | Người chuyên tiếp tế trên sàn, còn dư 1 thân gỗ |
| Chống ướt | 5 | 28 / 26 | 2 dây + 1 xốp + 2 vải | 24 | Chuyến cứu hàng nhạy nước |

Một suất ăn và một bình ở hai ô thì người tay không còn hai ô cho hai loại rời. Ăn xong trả ô. Uống xong vỏ vẫn chiếm chỗ nếu chưa gộp hoặc giao lại. Túi tăng tải vận chuyển kể cả giữa các trạm. Chuyến vớt vẫn tối đa ba món, có thể về sớm vì đầy, lạnh, mệt hoặc không còn mục tiêu kịp đón.

**Đổi đồ an toàn.** Mở ⓘ → người 3D → chạm ô → xem đồ tương thích → xem chênh lệch bằng hai thanh và biểu tượng tác dụng → chọn mặc. Nếu món ở kho, tạo việc đến kho thay. Nếu tháo túi gây quá tải, hiển thị số ô và tải cần cất, cho chọn cất trước. Khi còn ở biển không cho thay sang bộ cấm bơi. Chỉ chuyển sở hữu khi có đủ chỗ cho cả món cũ. Giữ khóa ô cho đến khi có đầy đủ chức năng thật.

### Ba kiểu chuyên môn, cùng một hệ vật tư

- **Người tiếp tế đầu tiên.** Túi đai và dép dùng 2 dây, 3 vải, 24 công may khi đã có bàn. Từ bè ban đầu tính cả bàn ghép và bàn may là 9 gỗ, 5 dây, 3 can, 3 vải, 84 công. So với ba túi đai tốn 102 công và 6 vải, bộ này tiết kiệm vải để làm giàn mưa. Đo số chuyến đi bộ tiết kiệm được trước khi may hàng loạt.
- **Người câu.** Cần tre tốn 1 dây, 1 tre, 1 can và 24 công khi đã có bàn ghép. Tăng tốc thao tác 20% làm 18 công còn 15 bước ở tay nghề chuẩn, thời gian chờ vẫn 12. Tiết kiệm 3 bước/lần, sau 8 lượt mới thu hồi 24 công chế tác. Nếu nguồn cá hết lượt thì cần tốt hơn không tăng sản lượng.
- **Người vớt xa.** Áo nổi và chân vịt tốn 3 dây, 2 xốp, 4 vải, 2 can và 70 công khi trạm sẵn. Nhân hệ số bơi 0,95 × 1,15 ≈ 1,093. Giảm 20% hao thể lực bơi nhưng đổi lại đi sàn chậm 10%. Trước mỗi lượt vẫn tính lại đường về. Không cho nhận một mục tiêu vốn đã vượt giới hạn lạnh.

**Độ bền.** Chỉ trừ một lần khi một lượt sử dụng đạt mốc có hiệu lực. Với cần là lúc thu dây, với búa là lúc hoàn tất một mẻ hoặc bộ phận được quy định trong công thức. Tạm dừng hoặc tải lại không trừ thêm. Không tính theo khung hình. Cho thiết bị về 0 sau khi hoàn tất lượt cuối, sau đó dừng nhận việc cần nó. Hiển thị số lần còn lại trong chi tiết. Chưa nên làm rách quần áo thường ngày trước khi có phương án tái chế.

- Đề xuất thử mài dao hoặc cưa tại bàn ghép bằng 1 miếng đánh bóng. Chế tác 1 đá bọt từ Rạn Hồng thành 1 miếng tại bàn trong 6 công, dùng thêm 6 công để mài, tổng 12 công, hồi 15 lần, tối đa bằng độ bền ban đầu. Không có đá thì chế lại bằng đường phôi sắt hoặc thép ở danh mục. Chưa tính phương án bảo trì tùy chọn này vào 17 gói đầu tư.
- Máy dùng gói sửa tại ụ, 1 nẹp + 1 phôi + 1 cuộn đồng, quy về 1 can và 2 lượt trục vớt. Khi đủ trạm, tổng 108 công sản xuất và 16 công cơ khí lắp để hồi 40 bền. Cho phép mượn búa, kìm chỉ hỗ trợ tốc độ. Không yêu cầu máy hỏng phải tự sản xuất vật tư sửa nó.

**Đọc đúng hình trên tay.** Phân biệt món đang mặc, món mượn cho việc và đạo cụ tạm. Gắn qua `setHandEquipment` và luật [actions.ts](../../../web/src/models/characters/animation/actions.ts). Khi bơi ra vớt, ẩn lao, búa hay cần, chỉ hiện lưới mềm. Thu lưới trước khi lên sàn. Bơi cứu người hoặc lặn dùng động tác riêng. Kết thúc việc trả đúng món hiện có. Lưới hoạt ảnh không tốn ô, không có độ bền.

<a id="p9"></a>

## 9. Đảo, tuyến tiếp tế và đe dọa dài hạn

### Làm sao giữ được một điểm khi bè trôi mãi?

Cần giải quyết đường về trước khi cho chiếm đảo. Đảo có định danh, tọa độ theo dòng và kho riêng. Từ xa chỉ lưu vị trí tương đối, quyền giữ, lệnh còn lại, người, hàng và thời điểm sự kiện tiếp. Khi đảo đi vào tầm nhìn, dựng lại đúng điểm đó. Không cho người chơi chọn vùng đến hoặc dừng chuyển cảnh.

1. **Lướt qua.** Chỉ khi nhìn thấy đảo mới mở chi tiết tại chính đảo. Hiện tài nguyên, số chỗ xuồng, dự tính đi và về, tình trạng người, cảnh báo khi không kịp về. Không hiện tỉ lệ rơi hay hộp xác nhận sang vùng.
2. **Đi gần.** Từ bến, người chơi chọn người, số hàng và lệnh khảo sát, giao, nhận hoặc rút người. Tính vị trí bè lúc về, kể cả khi qua ranh giới vùng. Chuyến thăm phải có đường về và dự phòng. Khi đường xấu đi, ưu tiên quay về, giữ hàng trên xuồng. Bè vẫn trôi.
3. **Giữ đảo.** Chỉ mở khi có phương tiện thay ca và tiếp tế. Tiền đồn có 8 ô. Đảo có thể khai thác mãi, mỗi vỉa có nhịp riêng. Hết người, kho đầy hoặc thiếu cuốc thì ngừng. Giới hạn theo thời gian mô phỏng thực chạy, không làm mới lượt khi tải lại.
4. **Ra khỏi tầm.** Nếu tuyến xuồng chỉ còn đủ một lượt cuối, ưu tiên rút người. Chưa có tuyến xa thì để tiền đồn trống, hàng ở lại, điểm vẫn tồn tại và có thể bị phe khác chiếm. Không sinh hàng thẳng vào kho bè. Muốn duy trì thuộc địa xa cần một cơ chế vận tải liên vùng được duyệt riêng. Đây là điều kiện để mở đợt E.
5. **Phe khác.** Cùng định mức người, công, vật liệu, sức chở và điểm cập. Mỗi bên có thể đổi hàng đã có thật, bỏ qua, tranh giành hoặc rút. Đổi hàng giữ cả hai bên trước khi chuyển tại điểm gặp. Không tự bán phần dự trữ. Một phe mất tiếp tế phải thu hẹp hoạt động giống người chơi.

### Một tuyến sắt có thực sự đáng giữ?

Ví dụ thử tải 2 đơn vị mỗi quặng. Xuồng 8 tải chở được 4 quặng/lượt về khi không chở hàng khác. Cầu hàng tăng lên 12 tải, tương ứng 6 quặng. Vỉa 8 quặng/ngày cần hai lượt về ở cả hai cấu hình nếu chuyển hết trong ngày. Với cầu hàng có thể gom 24 quặng trong ba ngày và chuyển bốn chuyến thay vì sáu nếu đủ chỗ trữ và vẫn trong tầm. Phải tính riêng đồ tiếp tế chiều đi. Chưa có số đo quãng đường để khẳng định tuyến có lãi.

- 8 quặng cần 192 công khai mỏ. 4 than cần 8 gỗ và 64 công, bếp còn bận thêm 160 bước chờ. Luyện 4 tấm cần 112 công cùng 320 bước chờ. Một lò chạy tuần tự chiếm 432/480 bước, chỉ dư 48 bước cho gián đoạn và giao hàng nếu người làm đúng tốc độ. Số công trực tiếp cả chuỗi là 368, chưa tính vận tải.
- Chỉ chạy lò một ca 320 bước và buộc xong cả chờ trong ca thì chỉ kịp 2 mẻ trọn. Nếu mẻ cuối được phép nguội qua đêm, có thể bắt đầu mẻ thứ ba. Phân biệt thời gian chiếm lò với công của thợ. Thiếu quặng vì xuồng không về kịp thì xây lò thứ hai không giúp ích.
- Đường trục vớt dùng 8 lượt lấy kiện để có 4 tấm, tổng 272 công ở các trạm sẵn có. Lợi thế của mỏ là nguồn có thể dự đoán và dành kiện để lấy đồng hoặc phôi. Không nên làm cho trục vớt biến mất khi có mỏ.

### Mối nguy phải có cách ứng phó ở nhiều mức đầu tư

| Dấu hiệu trong thế giới | Cách ứng phó sớm | Đầu tư lâu dài | Ranh giới |
|---|---|---|---|
| Mặt biển lạnh dần, hơi thở đậm, người bơi mất ấm | Thu ngắn bán kính vớt, làm việc khô và nghỉ | Áo lót, sưởi có lệnh và nhiên liệu | Không buộc dùng vật liệu chỉ tìm thấy trong băng để sống qua lần gặp đầu |
| Sương đổi màu, sinh vật né một phía | Tạm dừng bơi, dùng đồ kín, đứng ở chỗ trú | Mặt nạ, lõi hấp phụ, trạm tẩy | Báo bằng dáng, âm và biểu tượng bên cạnh màu. Không hủy toàn bộ nước đang cất |
| Bóng dưới nước đi vòng, vật trôi tản ra | Rút người, bỏ hàng ngoài tầm, giữ mạn | Mồi, khiên, lao, bệ phòng thủ, sửa hư hại | Có khoảng hồi phục. Một lần thua không khóa đường tạo thức ăn |
| Xuồng lạ ghé gần đảo | Tránh tiếp xúc, rút người và hàng quan trọng | Thương lượng, bảo vệ bến, điều người gác | Phe AI cần vận chuyển vật tư. Không đánh xuyên sương ở ngoài tầm quan sát |

Các phản ứng trên là đề xuất cho tương lai. Đợt đầu chỉ cần bảo đảm hệ thống biết thu hồi người và dừng việc an toàn. Chưa cần tăng số loại vũ khí, quái, độ hiếm hay cấp ngẫu nhiên khi chưa có chi phí và lợi ích thực sự khác nhau.

<a id="p10"></a>

## 10. Cấu trúc kỹ thuật nên chuẩn bị

**Nút thắt lớn nhất là cách biểu diễn vật tư và đơn hàng.** Nếu chỉ thêm hai công trình bằng cách mở rộng từng mảng có sẵn, tới lúc thêm một chiếc túi hay cá có hạn dùng sẽ phải sửa lại kho, lưu dữ liệu, hủy việc, AI, giao diện và đường truyền.

| Phạm vi | Hiện trạng và điểm nối | Đề xuất có thể triển khai từng phần |
|---|---|---|
| Danh mục | [catalog.rs](../../../crates/simulation/src/catalog.rs), [materials.ts](../../../web/src/game/materials.ts) | Mỗi loại có ID ổn định, khóa icon, model, khối lượng, chồng tối đa và nguồn. Cấu hình máy chủ giữ công thức, vùng, trọng số. Giao diện nhận tập con được phép xem |
| Chi phí | [economy.rs](../../../crates/simulation/src/economy.rs), [orders.rs](../../../crates/simulation/src/orders.rs) | Một danh sách ngắn gồm ID và số lượng dương cho mỗi công thức. Gộp món trùng, từ chối tràn số, sắp theo ID khi lưu. Đọc cùng một danh sách để giữ, trả và hiển thị |
| Kho và người | [Game](../../../crates/simulation/src/lib.rs), [crew.rs](../../../crates/simulation/src/crew.rs) | Vật liệu đồng nhất đếm theo loại. Tách lô khi khác hạn, chủ hoặc đích. Trang bị cần ID từng chiếc và độ bền. Cơ hội mưa, gió, cá và điện trong bộ tích không thể chuyển như hàng kho |
| Việc và đường đi | [tasks.rs](../../../crates/simulation/src/tasks.rs), [policy.rs](../../../crates/simulation/src/policy.rs), [construction.rs](../../../crates/simulation/src/construction.rs) | Lệnh của người chơi sinh nhiều việc nhỏ. Trạm có ID bền vững, hướng, vùng cản, cổng giao và điểm đứng. Nghề quyết định công mỗi bước. Có một nơi duy nhất xác nhận xong mốc và trả hàng |
| Trôi và thu hồi | [salvage.rs](../../../crates/simulation/src/salvage.rs), [voyage.rs](../../../crates/simulation/src/voyage.rs) | Giữ luồng 11 vật nổi riêng. Phế tích và bãi cá có cửa sổ tiếp cận, giới hạn người, lệnh hủy và điểm giao. Không thêm quặng, đồ nghề hay kiện nặng vào bảng trôi thông thường |
| Lưu và phiên | [storage](../../../crates/storage/src/lib.rs) | Một tài khoản sở hữu một thế giới. Lưu cả việc, trạm, mốc trả, người, đường hàng, tuổi lô và phiên bản công thức đang chạy cùng revision. Nếu client gửi lại lệnh vì mất kết nối, nhận biết lệnh trùng |
| Hình và thao tác | [Quy chuẩn HUD](../../hud.md), [model](../../assets.md) | Khung công trình chỉ hiện ô công thức và trạng thái. Chạm để xem chi phí, số lượng, người và lệnh. Quay lại đúng trang. Duy trì đồng hồ và trạng thái khi có lớp chi tiết. Màn dọc bám đáy, vùng chạm chính tối thiểu 44×44 px |

**Những gì cần lưu của một mẻ đang làm.** Ví dụ lệnh 5 bình, đã xong 3 bình đầu, mẻ hai đến công 10. Ghi số yêu cầu 5, mẻ hiện tại 2, đã tạo tổng 4, đã tiêu 2 bó và 4 vỏ, còn 1 vỏ được giữ. Nếu 3 bình nằm trong kho và 1 nằm trên khay thì tổng vẫn là 4. Khi tiếp tục chỉ cần 6 công nữa ở nồi. Dấu mốc dùng để chống trả trùng, số đếm này không phải kho thứ hai.

**Di trú có thể kiểm tra.** Định dạng thế giới hiện là 7. Chỉ tăng sau khi duyệt thay đổi. Không dùng lại ID nghề và công trình cũ hoặc đổi thứ tự ID 0–11 của vật tư. Lập bộ dữ liệu thử cho từng định dạng đang hỗ trợ. Chuyển trên bản sao riêng của DEV, so sánh chủ sở hữu, lô đồ, tiến độ, người đang bơi, công trình đang xây, chi phí đã đóng và nội dung kho. Thử đọc → nâng → ghi → đọc, ngắt giữa hai lần lưu, thao tác lại từ hai tab và quay lui bằng bản sao. Không sao chép dữ liệu giữa DEV và production.

**Hiệu năng.** Tách vòng tính công theo bước khỏi hoạt ảnh theo khung hình. Chỉ tính lại điểm việc khi trạm, khả năng nhận việc, hạn giữ hoặc đường đi đổi. Gom việc theo nghề và khu vực trước khi tìm đường. Cho cùng đầu vào tạo cùng kết quả khi hai người đến cùng lúc. Lập lịch các đảo xa theo sự kiện, dừng chính xác khi hết đầu vào hoặc đầy chỗ. Đo thời gian bước Rust, số lần tìm đường, dung lượng JSON, lưu PostgreSQL và thời gian khung hình trên điện thoại trước khi tăng quy mô. Không đánh đổi tính đúng của giao dịch để giảm số lần lưu.

<a id="p11"></a>

## 11. Phạm vi nên duyệt trước và cách kiểm chứng

**Đề nghị đầu tiên là một vòng sản xuất nhỏ có thể chơi từ đầu đến cuối.** Dùng bàn ghép và nồi. Giữ nguồn nước trôi, quy tắc uống trả vỏ, sàn, kho và dân số hiện tại. Bổ sung tấm nhôm, ống, bó nhiên liệu và một công thức ngưng tụ. Chưa cần giàn mưa, trang bị, điện, đảo hoặc công trình tự động.

1. Mở rộng chi phí và chỗ giữ hàng, kiểm tra lại sàn và kho I trước khi thêm vật tư mới.
2. Tạo bàn, ép can, cuộn ống, bó nhiên liệu. Người chơi thấy thiếu bao nhiêu khi chọn nồi, có thể yêu cầu làm đúng số trung gian còn thiếu.
3. Dựng nồi theo bộ phận. Chọn 3 bình và người làm. Quan sát hàng thực sự đổi chỗ và giảm đúng mốc. Thử hủy khi đã ra 1 bình.
4. Cho ra lệnh 1, 3, 5 bình, thay người, mất kết nối rồi vào lại. Sau khi lệnh một lần đúng mới cho thêm chính sách duy trì 9–18 bình.
5. Khi đo được thời gian rời công việc vớt, mới quyết định công suất, rồi thêm giá câu, bếp, giàn và cách bảo quản. Giữ nguyên nhóm đối chứng không xây gì ở mỗi lần cân bằng.

| Phép thử khi triển khai | Điều kiện chấp nhận |
|---|---|
| 1, 3, 5 bình từ gỗ và vỏ | Tiêu lần lượt 1/1/2 gỗ, 1/3/5 vỏ, 14/30/52 công nếu đã có trạm. Không xuất dư bình |
| 2 nồi, 1 bó, hai người cùng nhận | Tối đa một mẻ giữ bó, không trừ hai lần. Mẻ còn lại có lý do chờ |
| Đổi người tại mọi mốc, kể cả lúc qua mốc trong một bước | Kết quả cuối giống khi làm liên tục. Công đã tạo, vật tư trả, số sản phẩm và kinh nghiệm không bị nhân đôi |
| 4 ô túi đã đầy, kho hết ô, khay có hàng | Không xóa hàng. Có lối giải quyết bằng giao, gộp, tiêu, hoãn hoặc hủy. Một chồng còn chỗ vẫn nhận đúng loại |
| Mưa tạnh, mục tiêu trôi qua, nồi bị chặn, tháo sàn | Hủy quyền giữ không dùng, người về được. Không dịch chuyển xuyên vật thể |
| Hai tài khoản, hai tab và một lần mất mạng lúc giao | Không lẫn thế giới, không nhận phần thưởng lần hai, tải đúng tiến độ |
| Máy tính, điện thoại dọc, ngang và giảm chuyển động | Chạm đúng ô, không xuyên lớp, không đóng sai tab, thế giới tiếp diễn. Model làm việc khớp tiến độ thật |
| Chạy lại 64 hạt ở 30, 60 và 180 ngày | Báo số lượt mất người, ngày thiếu đầu tiên, thời gian kho đầy, hàng bỏ, công vận chuyển, thời gian người rảnh và số lần phải can thiệp. So sánh từng hạt với DEV trước khi đổi cân bằng |

**Quyết định còn mở.** Các chi phí, hệ số, hạn dùng, giới hạn nghề, nhịp cá và tải xuồng là điểm bắt đầu để thử. Chưa có số đo hành vi của NPC vận hành trạm thật. Cần đo mức độ phải bấm lặp, thời gian chờ vì đi lại và lượng nước thực dùng trước khi chốt. Phần dễ gây mất cân bằng nhất là ép người chơi vận hành mọi trạm liên tục để duy trì sự sống. Mục tiêu nên là tự chọn giữa vớt đúng lúc, dùng dự trữ và bỏ công tự sản xuất.
