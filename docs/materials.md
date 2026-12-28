# Vật tư sau Đại Hồng Thủy · DEV

**Đang chạy** được mô tả dưới đây. **Đề xuất mới để duyệt** có [sổ tay DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/) và [phân tích](design/so-tay.md), độc lập với ID, công thức hiện hành và các thử nghiệm trong `design/economy/`. Khi thiết kế tiếp, ưu tiên quy tắc mới về kiện kín. Chỉ lấy các món bên trong, không vận chuyển hoặc tháo vỏ thùng.

[Ô dự trữ sinh tồn](gameplay.md#ô-dự-trữ-sinh-tồn) áp dụng chung cho ID 4 (bình nước) và 3 (khẩu phần). Dùng `Game::room_for_after` để xét hàng đang về, gồm cả phần giữ cho sản phẩm và tháo dỡ. Không tự trừ số ô đã dùng khỏi dung lượng để quyết định nhận hàng. Mẻ mới phải kiểm tra cả phụ phẩm sau khi rút nguyên liệu.

![Mười hai model trong game và biểu tượng HUD tương ứng](materials.png)

Mỗi vật rời hoặc liên kết là một món. Kiện kín là điểm lấy hàng ngoài biển. Nhìn hình trên mặt nước, trong lưới hoặc trên ô hành trang đều nhận ra cùng một món. Chạm ô trong **Vùng biển** để xem chi tiết. Mở bảng này không làm đổi vật đang trôi hay dừng đồng hồ.

## Nguồn và công dụng hiện tại

ID 0–5 nằm trong `stock`. ID 6–20 nằm trong `extra`. Cột mã dùng cho [CLI DEV](dev-admin.md) và khóa model `props/<mã>`. Tất cả các vùng đều có đủ nguyên liệu cho sàn, kho, ăn uống và giải mã.

| ID | Món | Mã | Nguồn | Dùng ngay |
| --- | --- | --- | --- | --- |
| 0 | Ván tàu | `plank` | Gỗ còn sơn từ xác tàu, mọi vùng | Sàn, kho, bàn, nồi, bó nhiên liệu, giải mã |
| 1 | Dây dù | `cord` | Cuộn dây nhẹ buộc gọn, mọi vùng | Sàn, kho, bàn, nồi |
| 2 | Can nhôm | `can` | Can kín còn không khí, mọi vùng | Bàn, nồi, ép tấm nhôm, giải mã |
| 3 | Khẩu phần | `ration` | Gói kín mọi vùng hoặc cá đã nấu | Ăn hồi 50 độ no, tối đa 100 |
| 4 | Bình nước | `canteen` | Bình nước ngọt còn niêm và khoảng khí, mọi vùng. Cũng có thể nạp lại ở nồi | Uống hồi 34 điểm nước, tối đa 100, trả 1 bình rỗng |
| 5 | Hộp dữ liệu | `recorder` | Thiết bị ghi tín hiệu có vỏ nổi, mọi vùng | Giải mã |
| 6 | Ống tre | `bamboo` | Đốt còn mắt kín ở Biển Lặng, Rừng Chìm, Vườn Rong, hoặc tháo bó tre | Cần 2 ống làm khung lưới |
| 7 | Bình rỗng | `empty` | Chỉ thu lại sau khi uống, chiếm chỗ trong túi tới khi trả kho | Nạp nước ở nồi |
| 8 | Phao xốp | `foam` | Phao lưới cá ở Biển Lặng, Eo Thép, hoặc gỡ phao vướng lưới | Giữ miệng lưới nổi |
| 9 | Rong bẹ | `kelp` | Bẹ có túi khí ở Rừng Chìm, Vườn Rong, Rạn Hồng | Dự trữ |
| 10 | Vải buồm | `sailcloth` | Vải quấn trên cán gỗ gãy, mọi vùng | Tước thành dây, mái và chỗ nằm trong lều |
| 11 | Đá bọt | `pumice` | Đá núi lửa xốp ở Rạn Hồng | Dự trữ |
| 12 | Tấm nhôm | `sheet` | Bàn ghép tay, không trôi | Nắp nồi, uốn ống |
| 13 | Ống ngưng | `coil` | Bàn ghép tay, không trôi | Dẫn hơi ở nồi |
| 14 | Bó nhiên liệu | `fuel` | Bàn ghép hoặc bàn tháo dỡ | Cấp nhiệt cho một mẻ |
| 15 | Cá tươi | `fish` | Câu ở mạn, mọi vùng | Nấu thành khẩu phần |
| 16 | Ván chằng dây | `lashed` | Gỗ nhẹ còn dây buộc, mọi vùng | Tháo cả gỗ và dây |
| 17 | Bó cành khô | `twig` | Cành rỗng mắc vào nhau, mọi vùng | Bó làm nhiên liệu |
| 18 | Mắt lưới rách | `mesh` | Nút bấc giữ mảnh lưới nổi, mọi vùng | Ghép 3 mảnh vào lưới mạn |
| 19 | Phao vướng lưới | `snag` | Phao xốp kéo theo mắt lưới, mọi vùng | Gỡ lấy cả hai |
| 20 | Bó tre buộc | `reedbundle` | Đốt tre kín còn dây buộc, mọi vùng | Tháo lấy ống tre và dây |

Kho khởi đầu có 8 ván tàu, 3 dây dù, 1 can nhôm, 18 khẩu phần và 25 bình nước. Sàn dùng 4 ván và 1 dây. [Kho cấp 1](depot.jpg) dùng 10 ván và 4 dây. NPC dựng khung gỗ, lợp ván và chằng dây dù trong 40 công xây kho. Giải mã tín hiệu dùng 2 ván, 1 can và 3 hộp dữ liệu. Xem [luật sinh tồn và thi công](gameplay.md). Hàng dự trữ chưa có lệnh chế tạo.

Từng ô kho chứa tối đa 10 cá, 5 ván chằng, phao vướng lưới hoặc bó tre, 20 bó cành hoặc mắt lưới hoặc 99 món cùng loại khác. Trong túi, cá, bó cành và mắt lưới xếp lần lượt 3, 4, 4 với tải mỗi đơn vị 1. Ván chằng, phao vướng lưới và bó tre xếp 2 với tải mỗi đơn vị 3.

### Kiện kín đang chạy

Bốn loại có khoang kín giữ khí, gặp được ở cả năm vùng. Mở tại biển bằng nghề Thu gom. Mỗi lượt vớt lấy một đơn vị vừa túi, không có đầu ra là vỏ kiện. [Rust](../crates/simulation/src/parcels.rs) rút các loại khác nhau rồi thêm ngẫu nhiên số lượng vào các loại đã rút. Chỉ rút khi sinh, giữ phần dư khi đổi người và tải lại. Hết hàng hoặc trôi quá xa mới nhường vị trí.

| Điểm lấy hàng | Số loại | Tổng đơn vị | Nguồn hàng |
| --- | ---: | ---: | --- |
| Hộp cứu sinh | 2 | 2–3 | Dây, khẩu phần, nước |
| Hòm tiếp tế | 3 | 3–5 | Như hộp cứu sinh, thêm ván và can |
| Kiện tàu buôn | 4 | 4–7 | Như hòm tiếp tế, thêm hộp dữ liệu |
| Hòm ngư cụ | 3 | 3–5 | Mắt lưới rách, phao vướng lưới, bó tre buộc, dây dù, vải buồm |

## Khoảng cách trên mặt biển

Mười hai vị trí thu gom độc lập với khung hình. Rust báo trước nhiều đợt trong 224 bước, kể cả khi vị trí chưa trống. Dùng bản sao hải trình để tra vùng dự kiến lúc đến. Không rút hàng bên trong kiện khi báo trước. Hình ở xa không thể nhận lệnh và không chiếm vị trí thu gom. Máy chủ gắn hạt giống ban đầu theo tài khoản trong tiến trình để GET đầu và lệnh ghi đầu dùng chung dự báo, rồi lưu trong hành trình như cũ.

[Máy chủ](../crates/simulation/src/salvage.rs) giữ hai tâm cách nhau tối thiểu 1,10 ô. Khi hai vật tiến lại gần, chúng lách sang bên hoặc giảm tốc cho đến khi có chỗ. Món mới nhường vị trí cho vật đang trôi. Vật đã vớt không giữ chỗ trên biển.

[Three.js](../web/src/scene/drift.ts) bù khoảng cách khi sóng ép các vật lại gần nhau, chỉ theo hai trục ngang. Model sau khi áp dụng tỉ lệ nên nằm trong bán kính 0,45 ô quanh gốc kể cả chi tiết nhô ra. Với model lớn hơn, kiểm tra lại khoảng cách cả trong Rust lẫn khi hiển thị, ở góc xoay bất lợi nhất và khi có sóng lớn. Không thu nhỏ riêng hình ở khung hình va chạm.

## Cân bằng và mở rộng

- [Cấu hình Rust](../config/balance/default.toml) giữ bảng nguồn theo ID vùng và ID món. [Thu gom](../crates/simulation/src/salvage.rs) bố trí lượt đầu từ mảnh vỡ gần bè, sau đó xáo từng nhóm 100 lần sinh. Cùng mã vật và hạt giống cho cùng vị trí trong nhóm. Khi đổi vùng, áp bảng của vùng hiện tại cho lần sinh tiếp theo, giữ nguyên món cũ đến khi được vớt hoặc trôi qua. Hạt giống vật tư được lưu riêng với hải lưu.
- Bảng vùng chỉ trả các ID được phép sinh. Không hiện tỉ lệ hay độ hiếm. Mỗi chuyến tối đa 3 món. Lịch mới tính từ lúc vật vào tầm, độc lập với thời điểm lấy. Chu kỳ một vị trí là `max(52, respawn_ticks + 8)`, mặc định 56 bước, 12 vị trí lệch nhau. Nếu món cũ còn ở mặt biển, dùng vị trí trống khác hoặc chờ. Không chuyển mục tiêu và ưu tiên sang ID mới.
- [Dòng trôi](../crates/simulation/src/current.rs) đi từ âm X sang dương X. Bốn món mở đầu phía trước, tám ở hai mạn. Dải vào ngoài khơi x = −7 ô, độ lệch từ −4,70 đến +4,69 ô. Gió và dòng xiên thay đổi chậm. Tính khoảng cách tới biên từng cột sàn, chừa khoảng theo loại vật tư và đường an toàn riêng cho người bơi. Dùng chung bước dự báo cho người và lưới, quét tiếp xúc trên đoạn đi thực. Qua mép đuôi 1,5 ô thì mất quyền thu.
- Khi thêm món, ghi rõ nguồn, vùng, lý do nổi, chi phí cơ hội của ô kho, đầu ra dùng vào đâu và trường hợp thiếu nguyên liệu. Đối chiếu [danh mục](../web/src/game/materials.ts), [model](../web/src/models/props/salvage/), [icon](../web/src/ui/assets/icons/), kho, túi và CLI. Không đổi thứ tự ID đã phát hành. Nếu mở rộng mảng, kiểm tra chuyển đổi trên bản sao DB. Xây dựng chấp nhận ID 0–17. Nghiên cứu dùng ID 0–5. Vật tư chế tác không tham gia bảng trôi hay lệnh thu gom.
- Chạy [kiểm thử](testing.md) trên nhiều hạt giống. Đo ngày thiếu nước, thức ăn, thời điểm đủ nguyên liệu, thời điểm kho đầy và số món chưa có công dụng. Kho đầy vẫn cần người chơi xây thêm kho.

## Chế tác và ngưng tụ trên DEV

| Thành phẩm | Đầu vào cho một mẻ | Nơi làm · nghề | Công cơ bản | Tổng gốc riêng cho mẻ |
| --- | --- | --- | ---: | --- |
| Bàn ghép tay | 6 ván + 2 dây + 1 can | Sàn trống 2×1 · Xây dựng | 28 | 6 ván + 2 dây + 1 can |
| Tấm nhôm | 1 can | Ngàm bàn · Chế tác | 6 | 1 can |
| Ống ngưng | 1 tấm nhôm | Trục uốn trên bàn · Chế tác | 10 | 1 can, 16 công gồm ép |
| Bó nhiên liệu | 1 ván | Bàn ghép · Chế tác | 6 | 1 ván |
| Nồi ngưng tụ | 3 ván + 2 dây + 2 can + 1 tấm + 1 ống | Sàn trống 2×1 cạnh biển · Xây dựng | 34 | 3 ván + 2 dây + 4 can, 56 công gồm chế tác |
| n bình nước, n từ 1 đến 3 | 1 bó + n bình rỗng + nước biển từ mạn | Nồi · Bếp nước | 8 × n | 1 ván + n vỏ, 6 + 8 × n công gồm chẻ |

Các mẫu mở sẵn. Dụng cụ là bộ phận của trạm, không cần trang bị. Một mẻ chỉ cho thành phẩm trong bảng, không sinh phụ phẩm. Vỏ quay lại sau khi uống. Tổng cho **hai trạm và 3 bình đầu tiên** trên sàn sẵn có là **10 ván + 4 dây + 5 can + 3 vỏ**, **114 công** chưa tính đi lại và tay nghề. Kho ban đầu còn thiếu 2 ván, 1 dây và 4 can nếu chưa dùng gì khác. Ưu tiên can khi có dịp. Không cần đợi một vùng cụ thể.

Ví dụ 5 bình cần 2 bó và 5 vỏ. NPC nhận đủ đầu vào của mẻ đầu, làm 3 bình, giao kho rồi mới nhận đầu vào cho 2 bình còn lại. Nếu chỉ có 1 vỏ, hãy chọn 1 bình để có nước sớm. Giá nhiên liệu mỗi bình thấp nhất khi dùng đủ mẻ.

## Thức ăn và tháo dỡ trên DEV

| Mẫu / sản phẩm | Đầu vào gốc | Nơi làm · nghề | Công cơ bản |
| --- | --- | --- | ---: |
| Giá câu | 2 ván + 1 dây | 1 ô sát mạn · Xây dựng | 16 |
| Bếp kín | 2 ván + 1 can | 1 ô · Xây dựng | 18 |
| Bàn tháo dỡ | 4 ván + 2 dây | 2×1 · Xây dựng | 24 |
| 1 cá | Mồi gỗ dùng lại trên giá | Giá câu · Thu gom | 26 |
| 1 ván và 1 dây | 1 ván chằng dây | Bàn tháo dỡ · Chế tác | 8 |
| 1 dây | 1 vải buồm | Bàn tháo dỡ · Chế tác | 12 |
| 1 bó nhiên liệu | 1 bó cành | Bàn tháo dỡ · Chế tác | 5 |
| 1 mắt lưới và 1 phao xốp | 1 phao vướng lưới | Bàn tháo dỡ · Chế tác | 8 |
| 1 ống tre và 1 dây dù | 1 bó tre buộc | Bàn tháo dỡ · Chế tác | 6 |
| Lưới đón vật trôi | 2 dây, 2 tre, 2 phao, 3 mắt lưới | 2×1 · Xây dựng | 32 |
| 1–2 khẩu phần | 1 bó nhiên liệu + 1–2 cá | Bếp kín · Bếp nước | 9 mỗi cá |

Lưới giữ tối đa 4 món, mỗi vật rời hoặc liên kết chiếm một chỗ. Tải từng món vẫn tính vào túi lúc dỡ. Phạm vi dùng hình chữ nhật quanh phần lưới từ mép sàn tới mép ngoài phao cách tâm ô neo 2 ô và đường tròn bao vật tư trong mặt phẳng biển. Dùng đúng tỉ lệ `entityScale` và `driftScale` khi đo. Lắc sóng và xoay hình ở client không làm thay đổi quyền nhận hàng.

Có thể vớt thẳng từng nguyên liệu lắp lưới. Nếu đi đường tháo, lấy 2 phao vướng lưới, 2 bó tre buộc và 1 mắt lưới. Cần 28 công tháo và 32 công xây, thêm 4 ván, 2 dây và 24 công nếu chưa có bàn. Xem [luật lưới mạn](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#gameplay/tram/10).

Hai phần đầu tính từ đầu cần 8 ván, 3 dây, 1 can, 1 bó cành. Tổng 58 công dựng + 52 câu + 5 bó + 18 nấu = 133 công, chưa tính đi lại. Mẻ sau với trạm có sẵn mất 75 công và một bó cành, hoặc 76 công và một ván nếu dùng bàn ghép. Không phải chờ một vùng cụ thể.

## Lều đôi trên DEV

Công trình số 11 thuộc Kết cấu. Dựng trên 2×2 ô trống. Mỗi lều cần 4 ván tàu, 2 dây dù và 2 vải buồm, đều vớt được tại cả năm vùng. Thợ Xây dựng thực hiện 24 công tại chỗ, không cần bản vẽ, công cụ rời hay trạm sơ chế. Không có phụ phẩm. Mở hai chỗ khi hoàn thành. Ngủ trong lều giảm mệt nhanh hơn 10%. Hai lều đủ ba người và còn một chỗ, tổng 8 ván, 4 dây, 4 vải và 48 công. Tháo một lều cần 12 công và chuyến giao về kho, thu 2 ván, 1 dây và 1 vải. Chuyển lều cần 24 công, dùng lại vật liệu.

## Thu hồi kim loại · phương án chưa triển khai

[Xem chuỗi tháo dỡ, rèn, cán, trục vớt và cơ điện](design/economy/kim-loai.md). Đề xuất tận dụng cả phần nổi và chi tiết nặng gắn trên đó. Có bảng quy gốc, mô phỏng nguồn và ước tính thời gian theo số người. Ván chằng dây là mẫu liên kết đầu tiên. Chưa đưa quặng hoặc chuỗi luyện thép vào game.

## Ví dụ đề xuất cho lần thiết kế tới

[Báo cáo kinh tế sinh tồn](design/economy/README.md) và [danh mục định lượng](design/economy/danh-muc.md) phân tích đường chế tạo, quy đổi vật tư gốc và chi phí mỗi mẻ. Phương án thử trong báo cáo dùng can nguyên làm bầu hứng, gập và buộc mép vải để dựng được giàn trước khi có kim, sau đó xử lý nước mưa ở bếp. Các phương án này đang chờ duyệt.

**Giàn hứng mưa** mới là đề xuất. Chưa có thời tiết tạo sản lượng, dụng cụ, trạm hay lệnh sản xuất này trong game.

1. Thủy thủ khâu 2 vải buồm với 1 dây dù thành 1 tấm hứng trên sàn trống, 12 công.
2. Dùng 1 can nhôm, mở và ép thành 1 tấm nhôm trong 6 công. Gấp tấm đó thành 1 máng dẫn trong 6 công. Cần một dụng cụ cắt có nguồn khả thi từ trước. Nếu chưa có dụng cụ, giữ nguyên can làm bầu hứng và bỏ cả hai bước gia công.
3. Thợ ghép 2 ván tàu, 1 dây dù, 1 tấm hứng và 1 máng dẫn hoặc can nguyên vào giàn trong 24 công. Tổng nguyên liệu gốc là 2 ván, 2 dây, 2 vải buồm và 1 can, đều vớt được ở mọi vùng.
4. Khi có mưa, người chơi chọn số bình. Mỗi lượt cần một NPC, một bình rỗng và lượng nước đã xử lý đủ cho một bình. Cần chốt quy trình xử lý nước và thời gian vận hành trước khi mở lệnh. Uống xong thu lại vỏ. Không tự tăng nước theo số giàn đã xây.

## Vật tư khi cải tạo bè

Kệ gỗ của kho dùng 6 ván tàu và 3 dây dù. Cả hai nổi ở mọi vùng, cũng có thể tháo ván chằng dây tại bàn tháo dỡ. Cả kho và kệ cần tổng cộng 16 ván tàu và 7 dây dù, 40 + 36 công xây dựng, chiếm 2×2 ô sàn có sẵn, chứa 75 ô hàng. Kệ dùng khung kho hiện có, chỉ lắp một lần. Tháo kho đã có kệ lấy lại 8 ván và 3 dây.

Tháo công trình thu một nửa theo từng loại vật tư trực tiếp, làm tròn xuống. Rust chốt số thu hồi khi giao lệnh theo bảng giá đang dùng. Đồ nhận về là vật tư lắp, không tự phân rã linh kiện thành nguyên liệu gốc. Dời và xoay tái sử dụng kết cấu, không nhận thêm hàng.
