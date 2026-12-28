# Đề xuất tài nguyên và xây dựng trên biển

[Sổ tay DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/) · [Kiện kín](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#vat-tu/kien-kin) · [Sàn bè](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#cong-trinh/floor) · [Thử cân bằng](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#can-bang)

**Để duyệt trước khi triển khai.** Bản này xây dựng lại từ nhu cầu của nhóm sống sót. [Danh mục](../../web/review/catalog.ts) chứa 130 mục, 30 công trình với 65 cấp và 104 công thức thao tác. Quy tắc mở hàng dưới đây thay thế các ví dụ cũ về vận chuyển thùng. Số liệu và mã định danh độc lập với [game đang chạy](../materials.md). Thay đổi ở đây không ghi vào PostgreSQL.

## Trước hết người chơi phải quyết định điều gì?

- Thiếu nước trong khi thùng phụ tùng đang trôi qua. Cử người ra mở sẽ mất một người đun nước. Từ xa có thể nhìn hình dáng, dấu hiệu loại hàng và cỡ. Chỉ biết chính xác hàng sau khi mở.
- Ván gắn đinh có giá trị ở cả hai thành phần. Mang về chiếm tải, tháo tốn công. Dùng đinh ngay để nâng sàn hay giữ lại cho giá xẻ và lò là quyết định của người chơi.
- Cần thép cho phòng thủ nhưng xưởng còn thiếu vòng bi. Lấy thép hoặc phụ tùng từ một đoạn dầm. Không cộng cả hai. Tấm sắt thường không tự biến thành thép chịu tải.
- Công nghệ giải phóng người. Lưới đón hàng nhỏ, tời kéo nặng, máy cuốn cần điện và bảo trì. Người vẫn có việc phân loại, vận chuyển, sửa chữa, cứu hộ, chế tạo và phòng vệ.

Không có cửa mở bằng số ngày. Cơ hội gặp đảo, xác tàu, thùng lớn hay sinh vật có thể có ngay khi bắt đầu. Các mốc dưới đây chỉ đo cung ứng. Thứ tự làm tính năng của dự án độc lập với thứ tự chơi.

## Ba cách lấy vật tư

1. **17 vật thường.** Mỗi vật một đơn vị. Ván, tre, cành, dây lõi nổi, bẹ, chai, can và túi cho phép sửa soạn mà không cần máy. Mỗi mục nêu vì sao nổi và những vùng có thể gặp. Gỗ dài cần chừa đường vận chuyển.
2. **11 vật liên kết.** Một khối có bộ phận tạo lực nổi, đem về nguyên khối hoặc kéo bằng dây. Một lần tháo ở bàn trả nhiều vật tư. Ví dụ một ván nẹp cho một ván và hai sắt vụn. Nồi mắc phao cho thân nồi và phao xốp. Chừa chỗ cho tất cả đầu ra trước khi tháo. Tận dụng phần nổi tạo đường kiếm kim loại khi chưa có thiết bị lặn.
3. **17 nguồn hàng kín.** Mở ngoài biển, chỉ chuyển đồ bên trong. Thùng rỗng không có ID trong hành trang, kho hay công thức. Túi kín đựng hàng khác với túi nhựa rời dùng làm nguyên liệu. Các khoang lớn chỉ xuất hiện khi còn đủ thể tích khí, hàng nhẹ hoặc vật liệu chèn nổi. Hàng nặng chỉ là một phần tải. Không cho một container đầy thép nổi tự do.

| Loại | Cỡ tham chiếu | Số loại | Tổng món | TB thử | Công mở | Hàng tiêu biểu |
|---|---:|---:|---:|---:|---:|---|
| Hộp sơ cứu | 25 cm | 2 | 2–3 | 2,39 | 3 | Vải, chỉ, lớp lót |
| Hộp đồ nghề | 35 cm | 2–3 | 2–5 | 3,21 | 4 | Đinh, móc, khóa |
| Túi kín chống nước | 45 cm | 2–3 | 2–7 | 3,67 | 4 | Hạt, chỉ, vải |
| Thùng cứu trợ | 65 cm | 2–4 | 2–8 | 4,45 | 6 | Khẩu phần, nước |
| Hòm phụ tùng | 80 cm | 2–4 | 2–9 | 4,72 | 10 | Dây đồng, cụm bi, vòng bi |
| Thùng gỗ ghép | 85 cm | 2–4 | 2–9 | 4,73 | 7 | Ván, tre, dây, tôn |
| Thùng phuy kín | 90 cm | 2–3 | 2–7 | 3,87 | 8 | Tôn, gốm, sắt vụn |
| Thùng tiếp vận lớn | 1,5 m | 3–5 | 3–13 | 7,40 | 12 | Can, dây, phao, lưới |
| Container ngắn | 3 m | 4–6 | 4–18 | 10,00 | 16 | Gỗ xẻ, kính, dây, dầm |
| Khoang lạnh | 4 m | 4–6 | 6–24 | 14,00 | 18 | Nước, đồ khô, hạt, lớp lót |
| Container dài | 6 m | 5–8 | 8–23 | 15,87 | 18 | Dầm, cụm bi, mô-đun kín |
| Hộp hạt giống kín | 28 cm | 2–3 | 2–5 | 2,90 | 4 | Hạt rau, cây sợi, cây gỗ |
| Thùng nông sản | 78 cm | 3–4 | 3–10 | 5,74 | 6 | Khoai, ngô, trái cây |
| Thùng làm vườn | 95 cm | 3–4 | 3–8 | 4,75 | 8 | Đất khô, phân, giống |
| Thùng cây cảnh | 1,1 m | 2–3 | 2–5 | 2,96 | 9 | Cây non, gốc tre, đất |
| Kiện giá thể ép | 70 cm | 2–3 | 3–8 | 5,22 | 5 | Xơ dừa, mùn gỗ, rơm |
| Container nông nghiệp | 6 m | 5–7 | 8–25 | 15,41 | 20 | Đất, phân, ống, van, khay, giống |

Kích thước biểu thị chiều dài xấp xỉ trong thiết kế. Tổng món đếm đơn vị hàng, không đo trọng lượng. Khoang lạnh có thể giữ nhiều suất nhỏ hơn một container chở dầm. Giới hạn số loại và số món tính từ bảng hàng. Trung bình được đo với 10.000 lượt mở mỗi loại, chưa tính hàng phải bỏ lại.

**Cách rút hàng.** Chọn số loại trong khoảng, rút theo trọng số riêng từng thùng, bỏ loại vừa chọn khỏi lần rút tiếp theo rồi chọn lượng trong khoảng của loại đó. Hộp nhỏ vẫn hữu ích vì dễ lấy hết một chuyến. Hòm phụ tùng có cơ hội cho vòng bi khoảng 13,84% trong mẫu, container dài khoảng 64,1% khi đã mở. Đây là xác suất có điều kiện. Tần suất gặp container phải được đo riêng. Mỗi thùng tối đa một vòng bi nguyên vẹn. Tránh nhồi thêm nhiều ô hàng khi bảng loại còn quá ngắn vì sẽ làm đồ hiếm gần như chắc chắn xuất hiện.

**Khi đưa vào Rust.** Định danh nguồn trôi và tạo kết quả một lần khi mở thành công. Lưu phần dư cùng trạng thái thế giới. Mỗi người chỉ giữ chỗ lượng mình có thể mang. Ghi giảm hàng và tăng túi trong cùng lần chuyển, hủy việc thì nhả chỗ. Đổi người, mở lại cửa sổ và tải lại không được rút lại. Khi hết tầm, mất phần chưa chuyển, giữ hàng thực sự đã lấy. Không nhét dầm vào túi. Cần tời và bãi hạ hàng. Ví dụ 11 món nhẹ và 2 dầm cần ít nhất 4 chuyến bơi tải 3, thêm 2 lượt tời. Túi đã chứa thức ăn hoặc nước có thể khiến số chuyến tăng. Nút **Mở thử** mô phỏng một nguồn mới mỗi lần, hoàn toàn cục bộ. Luật và trọng số thật về sau thuộc máy chủ.

## Đường đi không cần trúng đồ hiếm

| Mục tiêu tích lũy | Tổng vật tư quy đổi theo phương án cơ bản |
|---|---|
| Bàn tháo và nồi cất | 7 ván, 4 dây, 3 tre, 1 thân nồi |
| Thêm giá câu và bếp | 9 ván, 5 dây, 5 tre, 2 thân nồi, 2 cành, 1 tôn |
| Thêm bàn thủ công, giá xẻ, lò, búa, giá cán và tời tay | 47 ván, 17 dây, 6 tre, 2 thân nồi, 4 cành, 4 tôn, 6 bộ đinh, 4 gốm, 1 vải, 18 sắt vụn |

- Bàn tháo dùng 4 ván, 2 dây, 1 tre và 26 công xây. Nêm liền bàn giúp tách nồi, thu gốm từ cửa và nạy đinh mà chưa có búa. Thay thân nồi bằng một tôn gia công 10 công tại bàn thủ công. Nếu chưa có bàn này, cộng 5 ván, 2 dây, 2 cành và 24 công xây một lần.
- Nồi dùng một bó củi và 1–3 vỏ cho 1–3 chai, 8 công mỗi chai. Uống trả vỏ. Giá câu dùng rong hoặc mồi từ túi, rồi bếp dùng 2 cá và 1 bó cho 2 suất. Làm bó từ 3 cành bằng tay. Dùng phụ phẩm khi xẻ để tiết kiệm. Hạt giống là nhánh phụ. Rau mầm thu non cần dành riêng hạt để nhân, các cây khác có thể trả hạt, chồi hoặc giữ gốc. Bếp tranh thời gian giữa cá và than.
- Lò có dụng cụ cố định. Một phôi dùng 3 vụn và 1 than. Một tấm sắt dùng 2 phôi và 1 than, tổng 6 vụn và 6 ván qua 3 mẻ than. Búa đầu tiên cần 1 ván, 1 dây, 1 phôi, tổng 3 ván, 1 dây, 3 vụn. Giá cán cần búa, chế búa không cần giá cán.
- Các tổng dừng ở vật thu hồi đa nguồn. Không cộng riêng chi phí tháo khi đã có sẵn vật tư. Nếu chỉ dùng ván nẹp để kiếm 18 vụn, cần 9 ván nẹp và được thêm 9 ván thường, khấu trừ vào 47 ván. Không tính hai lần. Tra ngược từng đầu vào hoặc xem công thức phụ và nghề trong sổ.

## Kiểm tra nhịp cung ứng

Chạy `node --experimental-strip-types docs/design/nguon-noi.mjs` ở gốc dự án. Mỗi tổ hợp 2.048 lần, tối đa 60 ngày. Ban đầu 6 ván, 2 dây. Giả định 77 phần vật thường, 19 phần liên kết và 4 phần thùng nhỏ đến thùng tiếp vận trong 100 cơ hội tiếp cận. Dùng tập con hỗn hợp ở Biển Lặng. Bỏ qua hòm máy, phuy và tiếp vận khi thiếu nêm. Tách ngay khi có đủ vật tư làm bàn. Cho phép thay thân nồi nếu đủ vật liệu dựng bàn thủ công. Giữ nguyên tập nguồn ban đầu để so sánh. Không đưa 3 khoang lớn hay 6 kiện nông nghiệp mới vào phép thử thời gian gom vật tư. Kiểm tra mở riêng tất cả 17 loại.

| Cơ hội mỗi ngày | Bàn tháo + nồi | Thêm câu + bếp | Đủ bộ xưởng và tời | Đủ bộ xưởng và tời nếu bỏ mọi thùng |
|---:|---:|---:|---:|---:|
| 15 | 2 / 3 / 5 | 4 / 5 / 7 | 13 / 19 / 27 | 15 / 21 / 30 |
| 30 | 1 / 2 / 3 | 2 / 3 / 4 | 7 / 10 / 14 | 8 / 11 / 15 |
| 45 | 1 / 1 / 2 | 2 / 2 / 3 | 5 / 7 / 9 | 5 / 7 / 10 |

Ba số là ngày đạt các phân vị 10%, 50% và 90%. Đếm nguyên liệu cộng dồn. Chưa chạy trí tuệ NPC, chuyển vùng, nhu cầu sinh hoạt, công xây, đường đi, diện tích hữu dụng, sức chứa hay trôi mất. Có thể thiếu tre ở Eo Thép, thiếu rong ở Biển Lặng. Đề xuất khởi đầu có dự phòng nước và thức ăn, một nguồn nồi mắc phao ở gần, bảo đảm cơ hội gom 5 tre trước khi rời Biển Lặng. Khi thử trong game cần đo lại số món thực sự nộp kho mỗi ngày và tỷ lệ nhóm hết nước trước khi đủ điều kiện đun mẻ đầu.

## [Vườn bè](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#nong-nghiep)

Dữ liệu trong [farm.ts](../../web/review/farm.ts) dùng chung cho ô cây, nguồn hàng, liên kết vật tư và công thức. Có 15 loại cây, 9 công trình nông nghiệp tính cả khay rau. Chọn vụ theo nhu cầu nước, diện tích và độ bền sàn. Khi tích hợp phải trừ theo tiến độ tưới, trả vỏ, bảo vệ mức nước uống, giữ giống và tách thời gian cây lớn khỏi công của NPC. Hệ số chất lượng, bệnh cây, che nắng, ảnh hưởng mưa mặn và bão cần đo sau.

- [Đất trồng](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#nong-nghiep/soil) có trong kiện kín. Một chậu mắc sàn cho 2 đất nhiễm mặn, 1 ván và 1 phao tại bàn tháo, 10 công. Dùng 2 nước tại bàn ươm, 12 công và chờ 60 bước thu 2 đất cùng 2 vỏ. Hai chậu đủ cho một bồn. Thu hồi đất khi tháo, không làm mới độ màu mỡ.
- [Bồn cây lớn](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#nong-nghiep/grove) dùng 8 ván, 4 dây, 3 tấm lót (9 túi nhựa), 58 công xây, thêm 4 đất nạp lần đầu. Nếu nâng từ bốn sàn cấp 1, cộng 8 gỗ xẻ và 8 bộ đinh. Cây con lấy từ thùng cây cảnh hoặc ươm 1 hạt gỗ với 1 xơ và 1 nước trong 1 ngày, 12 công.
- [Một vụ gỗ](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#nong-nghiep/sapling) dùng 1 cây con, 1 phân, 12 nước trong 12 ngày. Thu 2 khúc gỗ, 6 cành, 2 lá, trả 12 vỏ và giữ 1 cây con. Chọn xẻ 4 gỗ chuẩn hoặc 6 ván thô, thu thêm 2 củi và 2 mùn. Bó cành thêm 2 củi. Ủ 2 lá với 2 mùn trong 2 ngày thu 1 phân.
- [Bộ tính](../../web/review/farmBudget.ts) giả định đủ sáng và không mất mùa. Vụ đầu cần dự trữ đầu vào trước khi có phụ phẩm. Với nồi cấp 1, 4 bó củi cho 12 phần nước khi đun đủ mẻ. Cộng 54 công trồng, 40 xẻ, 8 bó, 10 ủ, 96 cất nước thành 208 công. Cần dự trữ phân để tránh chờ giữa vụ. Mười bồn, 50% nước mưa và nồi cấp 2 dùng 12 trong 40 bó củi, còn 28 bó. Không cộng chi phí trạm, đường đi và sinh hoạt.

## [Nhà ở trên bè](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#cong-trinh/dwelling) · chờ duyệt

Chỉ nhà ở cung cấp chỗ ngủ cố định. Đề xuất lều 2×2 cho hai người cần 4 ván, 2 dây, 2 vải và 24 công xây. Từ lều, thêm 8 ván, 3 dây, 1 vải và 40 công cho nhà gỗ hai giường. Nếu cần chỗ, thêm 6 ván, 4 dây, 2 vải, 2 tre và 48 công cho hai cặp giường tầng. Tổng từ đầu là 18 ván, 9 dây, 5 vải, 2 tre và 112 công. Dùng vật tư rời, không cần dụng cụ hay trạm khác. Định lượng thuộc sổ thiết kế. Ván, dây, vải và tre tương ứng ván tàu, dây dù, vải buồm và ống tre trong [danh mục DEV](../materials.md). Xem [sơ đồ, nguồn vớt, cách tháo bó tre và chi phí sàn](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/quy-mo).

## [Dự toán nới sàn và gác thử](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/mo-rong-be) · sàn đã có trên DEV, gác chờ duyệt

Với nền chữ nhật đã ghép kín, mỗi ô sàn nổi mới tốn 4 ván tàu, 1 dây dù và 20 công. Ví dụ từ 11×11 lên 21×21 thêm 320 ô, 1.280 ván, 320 dây và 6.400 công. Các kích thước là ca thử, không có yêu cầu lấp kín hình chữ nhật trong game.

Gác 3×3 trên nền có sẵn thử khung bốn cột (8 ván, 4 dây, 40 công), thang 1×2 (4 ván, 2 dây, 2 tre, 28 công) và bảy tấm sàn trên (mỗi ô 3 ván, 1 dây, 14 công). Tổng 33 ván, 13 dây, 2 tre, 166 công. Cộng một lều đôi thành 37 ván, 15 dây, 2 tre, 2 vải, 190 công. Nghề Xây dựng tại chỗ, trừ dần, không cần trạm hay đồ cầm riêng, không có phụ phẩm. Ván, dây và vải trôi ở cả năm vùng. Tre có ở Biển Lặng, Rừng Chìm, Vườn Rong. Có thể dùng hai bó tre buộc ở mọi vùng qua bàn tháo dỡ, 12 công Chế tác thu được 2 tre và 2 dây. Xem [nguồn hiện tại](../materials.md). Chưa duyệt tải trọng hay vật liệu sàn đỡ bắt buộc.

## Vì sao nên gia cố theo vị trí?

| Cấp sàn | Chi phí tăng thêm mỗi ô | Công | Độ bền thử |
|---|---|---:|---:|
| 1 · Ván thô | 4 ván, 1 dây | 20 | 100 |
| 2 · Gỗ xẻ khít | 2 gỗ chuẩn, 2 bộ đinh | 42 | 180 |
| 3 · Đai sắt | 2 tấm sắt, 1 gỗ chuẩn, 2 bộ đinh | 80 | 320 |
| 4 · Bọc thép | 3 tấm thép, 1 khớp giảm chấn, 2 bộ đinh | 150 | 560 |

Từ cấp 1 lên 4, mỗi ô dùng 20 ván, 6 bộ đinh, 15 vụn, 3 thép, 1 phao, 1 vải, 5 cụm bi mòn và 1 tôn. Có vòng bi kín thì bỏ 5 cụm bi và 1 tôn. Xưởng cần bàn tháo cấp 2 và giá cán cấp 2. Chi phí nâng hai trạm từ cấp 1 riêng là 8 ván, 6 vụn, 3 bộ đinh, 15 cụm bi, 3 tôn, 2 thép, 1 tre, 1 dây theo đường cơ bản.

Mỗi 2 dầm đổi 1 thép, hoặc mỗi dầm tháo được 2 cụm bi và 1 dây đồng. Với xưởng sẵn sàng và mọi thép cùng cụm bi đều từ dầm, 5 ô mũi bè cần 43 lượt kéo, 25 ô cần 213. Nếu đã có 25 vòng bi nguyên, 25 ô vẫn cần 150 lượt. Với 4 lượt mỗi ngày, lần lượt cần ít nhất 11, 54 và 38 ngày cung ứng dầm. Mỗi xác tàu tối đa 4 đoạn. Không hứa mỗi ngày có một xác tàu. Bỏ qua thời gian gặp nguồn, sửa chữa, xây máy, vận hành và nhu cầu nâng kho, lưới, tời cũng dùng vòng bi.

## Đề nghị duyệt theo thứ tự triển khai

1. Đo món rời, vật liên kết và mở tại chỗ. Thử một hòm nhỏ, một thùng gỗ và một khoang lớn. Kiểm tra ngắt việc, hai người lấy cùng món, túi đầy, tải lại và trôi mất.
2. Thử bàn tháo, nước, cá, bếp, lưới thụ động và sàn gỗ. Tách thời gian thao tác khỏi thời gian chờ. Người chơi đặt lượng, NPC thực hiện và trừ theo tiến độ. Công trình cần hình thái thi công, nâng cấp giữ kết cấu cũ tới lúc phần mới chịu lực.
3. Đo chuỗi luyện, cán, tời, khớp và chi phí sửa. Ưu tiên bảo vệ bếp, kho và mũi bè. Cân nhắc điểm yếu theo hướng va chạm để bè pha nhiều cấp vật liệu có giá trị.
4. Để duyệt sau cho lặn, mỏ đảo, máy điện, vũ khí và phòng thủ. Chip trong sổ được thu hồi từ mô-đun, chưa thiết kế công nghiệp sản xuất bán dẫn. Mỏ đảo có thể cấp quặng tái tạo, giới hạn theo công và chuyến vận tải, tạo lý do giữ điểm trước phe khác. Phương án nguy hiểm gồm hỏng liên kết sàn, cứu người dưới nước và tổn thất nhân lực. Tránh mở mọi việc cùng lúc khi chưa đo vòng sinh tồn.
