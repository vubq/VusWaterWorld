# Vật tư sau Đại Hồng Thủy · DEV

![Mười hai model trong game và biểu tượng HUD tương ứng](materials.png)

Mỗi vật trôi là một món. Nhìn hình trên mặt nước, trong lưới hoặc trên ô hành trang đều nhận ra cùng một món. Chạm ô trong **Vùng biển** để xem chi tiết. Mở bảng này không làm đổi vật đang trôi hay dừng đồng hồ.

## Nguồn và công dụng hiện tại

ID 0–5 nằm trong `stock`. ID 6–11 nằm trong `extra`. Cột mã dùng cho [CLI DEV](dev-admin.md) và khóa model `props/<mã>`. Tất cả các vùng đều có đủ nguyên liệu cho sàn, kho, ăn uống và giải mã.

| ID | Món | Mã | Nguồn | Dùng ngay |
| --- | --- | --- | --- | --- |
| 0 | Ván tàu | `plank` | Gỗ còn sơn từ xác tàu, mọi vùng | Sàn, kho, giải mã |
| 1 | Dây dù | `cord` | Cuộn dây nhẹ buộc gọn, mọi vùng | Sàn, kho |
| 2 | Can nhôm | `can` | Can kín còn không khí, mọi vùng | Giải mã |
| 3 | Lương khô | `ration` | Gói cứu sinh kín, mọi vùng | Ăn hồi 50 độ no, tối đa 100 |
| 4 | Bình nước | `canteen` | Bình nước ngọt còn niêm và khoảng khí, mọi vùng | Uống hồi 34 điểm nước, tối đa 100, trả 1 bình rỗng |
| 5 | Hộp dữ liệu | `recorder` | Thiết bị ghi tín hiệu có vỏ nổi, mọi vùng | Giải mã |
| 6 | Ống tre | `bamboo` | Đốt còn mắt kín ở Biển Lặng, Rừng Chìm, Vườn Rong | Dự trữ |
| 7 | Bình rỗng | `empty` | Chỉ thu lại sau khi uống, chiếm chỗ trong túi tới khi trả kho | Dự trữ |
| 8 | Phao xốp | `foam` | Phao lưới cá ở Biển Lặng, Eo Thép | Dự trữ |
| 9 | Rong bẹ | `kelp` | Bẹ có túi khí ở Rừng Chìm, Vườn Rong, Rạn Hồng | Dự trữ |
| 10 | Vải buồm | `sailcloth` | Vải quấn trên cán gỗ gãy, mọi vùng | Dự trữ |
| 11 | Đá bọt | `pumice` | Đá núi lửa xốp ở Rạn Hồng | Dự trữ |

Ván mới có 8 ván tàu, 3 dây dù, 1 can nhôm, 8 gói lương khô và 10 bình nước trong kho. Sàn dùng 4 ván và 1 dây. [Kho cấp 1](depot.jpg) dùng 10 ván và 4 dây. NPC dựng khung gỗ, lợp ván và chằng dây dù trong 40 công xây kho. Giải mã tín hiệu dùng 2 ván, 1 can và 3 hộp dữ liệu. Xem [luật sinh tồn và thi công](gameplay.md). Hàng dự trữ chưa có lệnh chế tạo.

## Khoảng cách trên mặt biển

[Máy chủ](../crates/simulation/src/salvage.rs) giữ hai tâm cách nhau tối thiểu 1,10 ô. Vật phía sau giảm tốc khi đuổi kịp vật phía trước, trở lại tốc độ ban đầu khi có khoảng trống. Vật mới vào sau các vật đang trôi cùng luồng. Vật đã vớt không giữ chỗ trên biển.

[Three.js](../web/src/scene/drift.ts) bù khoảng cách khi sóng ép các vật lại gần nhau, chỉ theo hai trục ngang. Model sau khi áp dụng tỉ lệ nên nằm trong bán kính 0,45 ô quanh gốc kể cả chi tiết nhô ra. Với model lớn hơn, kiểm tra lại khoảng cách cả trong Rust lẫn khi hiển thị, ở góc xoay bất lợi nhất và khi có sóng lớn. Không thu nhỏ riêng hình ở khung hình va chạm.

## Cân bằng và mở rộng

- [Cấu hình Rust](../config/balance/default.toml) giữ bảng nguồn theo ID vùng và ID món. [Thu gom](../crates/simulation/src/salvage.rs) bố trí lượt đầu từ mảnh vỡ gần bè, sau đó xáo từng nhóm 100 lần sinh. Cùng mã vật và hạt giống cho cùng vị trí trong nhóm. Khi đổi vùng, áp bảng của vùng hiện tại cho lần sinh tiếp theo, giữ nguyên món cũ đến khi được vớt hoặc trôi qua. Hạt giống vật tư được lưu riêng với hải lưu.
- Bảng vùng chỉ trả các ID được phép sinh. Không hiện tỉ lệ, độ hiếm hay dự báo, kể cả sau giải mã. Mỗi chuyến tối đa 3 món. Món đã vớt nhường chỗ sau 48 bước theo cấu hình chuẩn. Món bị bỏ lỡ nhường chỗ sau 6 bước. Món tiếp theo có ID mới, đến từ trước mũi bè và không kế thừa ưu tiên hay người nhận việc.
- Vận tốc tương đối theo +X là 30–34 cm/bước, có thể chậm theo vật phía trước để giữ khoảng cách tâm 110 cm. Vượt mép sau của sàn hoàn thành 1,5 ô thì hết hạn vớt. Lúc này chỉ bỏ mục tiêu, giữ nguyên số đồ đã nằm trong lưới và kho.
- Khi thêm món, ghi rõ nguồn, vùng, lý do nổi, chi phí cơ hội của ô kho, đầu ra dùng vào đâu và trường hợp thiếu nguyên liệu. Đối chiếu [danh mục](../web/src/game/materials.ts), [model](../web/src/models/props/salvage/), [icon](../web/src/ui/assets/icons/), kho, túi và CLI. Không đổi thứ tự ID đã phát hành. Nếu mở rộng mảng, kiểm tra chuyển đổi trên bản sao DB. Công thức xây và nghiên cứu hiện chỉ nhận ID 0–5. Cần mở rộng cả chi phí, vận chuyển, tiêu hao, hoàn vật tư, HUD và kiểm thử trước khi dùng ID khác.
- Chạy [kiểm thử](testing.md) trên nhiều hạt giống. Đo ngày thiếu nước, thức ăn, thời điểm đủ nguyên liệu, thời điểm kho đầy và số món chưa có công dụng. Kho đầy vẫn cần người chơi xây thêm kho.

## Ví dụ đề xuất cho lần thiết kế tới

**Giàn hứng mưa** mới là đề xuất. Chưa có thời tiết tạo sản lượng, dụng cụ, trạm hay lệnh sản xuất này trong game.

1. Thủy thủ khâu 2 vải buồm với 1 dây dù thành 1 tấm hứng trên sàn trống, 12 công.
2. Dùng 1 can nhôm, mở và ép thành 1 tấm nhôm trong 6 công. Gấp tấm đó thành 1 máng dẫn trong 6 công. Cần một dụng cụ cắt có nguồn khả thi từ trước. Nếu chưa có dụng cụ, giữ nguyên can làm bầu hứng và bỏ cả hai bước gia công.
3. Thợ ghép 2 ván tàu, 1 dây dù, 1 tấm hứng và 1 máng dẫn hoặc can nguyên vào giàn trong 24 công. Tổng nguyên liệu gốc là 2 ván, 2 dây, 2 vải buồm và 1 can, đều vớt được ở mọi vùng.
4. Khi có mưa, người chơi chọn số bình. Mỗi lượt cần một NPC, một bình rỗng và lượng nước đã xử lý đủ cho một bình. Cần chốt quy trình xử lý nước và thời gian vận hành trước khi mở lệnh. Uống xong thu lại vỏ. Không tự tăng nước theo số giàn đã xây.
