# Luật chơi Biển Vô Tận

[Trang chính](../README.md) · [Bản dev](https://vuswaterworld-dev.tail52a635.ts.net/) · [Bối cảnh thế giới](world.md) · [Lộ trình](roadmap.md)

Ba người sống sót sau trận mưa lớn đã ghép xong chiếc bè đầu tiên. Bạn quản lý cả nhóm. Mục tiêu hiện tại là duy trì nguồn nước, thức ăn và mở đường đến hai vùng biển mới. Ván chơi tiếp tục sau khi khám phá. Khi cả ba người qua đời, hành trình kết thúc.

## Một cách khởi đầu

1. **Tạm dừng để quan sát.** Chọn một người trên bè hoặc chân dung để xem nhu cầu và công việc. Minh đang vớt đồ, An câu cá, Hải nghiên cứu.
2. **Vớt ba vật trôi.** Ưu tiên một thùng gỗ và một thùng tròn để lấy thêm kim loại. Chạm thanh tài nguyên để xem số lượng trong kho.
3. **Mở Xây dựng → Sàn bè → Đặt**, chạm một ô cạnh bè rồi chọn chân dung người xây. Cho đồng hồ chạy và đợi hoàn thành trước khi đặt máy lọc trên ô đó và phân người lần nữa. Cả hai tốn tổng cộng 10 gỗ, 3 dây và 3 kim loại. Muốn đặt thêm lưới cá, hãy ghép một ô sàn khác.
4. **Theo dõi nước và thức ăn.** Có thể chuyển Minh sang lọc nước nếu kho cạn nhanh. Để Hải tiếp tục nghiên cứu. Khi tạm dừng, tiến độ công việc cũng dừng.
5. **Tích lũy 8 tri thức**, giữ lại 6 gỗ và 4 kim loại để giải mã tín hiệu. Mở Hải đồ, chạm một địa điểm để xem lợi ích rồi bấm **Đi tới**. Đọc Nhật ký để tìm các manh mối.

Bảng Nhiệm vụ gợi ý việc tiếp theo dựa trên trạng thái hiện tại. Bạn có thể xây và nghiên cứu sớm hơn thứ tự đó. Khi quay về Biển Lặng, gợi ý khám phá có thể hiện lại.

## Đồng hồ và kho chung

Ván bắt đầu lúc 08:00 ngày 1. Mỗi bước mô phỏng tương ứng 3 phút trong game và khoảng 1 giây thực ở tốc độ 1×. Đến nửa đêm đầu tiên sau 320 bước. Một ngày trọn vẹn dài 480 bước, khoảng 8 phút ở 1×. Trên DEV, mở bảng giữ nguyên tốc độ đang chọn. Khi bạn đọc Nhật ký hoặc chọn nghề, nhân vật vẫn làm việc và dùng khẩu phần. Dùng nút tạm dừng cạnh đồng hồ để dừng cả thế giới. Bấm lại để trở về tốc độ trước đó. Các phím 1–3 vẫn dùng được trong bảng. Tab trình duyệt bị ẩn sẽ ngừng gửi bước mới. Đóng trang không tạo sản lượng ngoại tuyến.

| Tài nguyên | Gỗ | Dây thừng | Kim loại | Thức ăn | Nước ngọt | Tri thức |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ban đầu | 18 | 8 | 5 | 24 | 30 | 0 |
| Sức chứa mỗi loại | 99 | 99 | 99 | 99 | 99 | 99 |

Thanh phía trên hiển thị năm loại đầu. Xem tri thức tại **Kho đồ** hoặc **Nghiên cứu**. Thức ăn và nước đổi sang màu đỏ khi còn tối đa 5 đơn vị.

### Vớt thủ công

Có 12 vị trí vật trôi quanh bè. Mỗi vị trí đã vớt xuất hiện lại sau 35 bước, tương đương 1 giờ 45 phút trong game. Tài nguyên vượt giới hạn bị mất. Nếu không nhận được gì, vật vẫn còn trên biển.

| Vật trôi | Thu được trước thưởng vùng |
| --- | --- |
| Ván | 3 gỗ |
| Thùng gỗ | 1 dây, 1 kim loại, 1 thức ăn |
| Bó ván | 1 gỗ, 2 dây |
| Thùng tròn | 1 kim loại, 2 nước |

### Nhu cầu và sức khỏe

Mỗi người bắt đầu với sức khỏe 100, độ no 90 và mức nước 95. Cứ 20 bước, từng người được kiểm tra lệch giờ nhau. Độ no giảm 8, mức nước giảm 10, riêng An giảm 9. Hai thanh nhu cầu càng cao càng tốt.

- Khi một nhu cầu còn tối đa 60, người đó tự dùng một đơn vị tương ứng nếu kho còn hàng, phục hồi 40 điểm.
- Sau khi ăn uống, nếu một trong hai chỉ số bằng 0, mất 10 sức khỏe. Nếu cả hai trên 35, hồi 3 sức khỏe hoặc 12 khi nghỉ, tối đa 100.
- Chân dung cảnh báo khi sức khỏe dưới 35 hoặc độ no hay mức nước dưới 30. Người có sức khỏe bằng 0 ngừng tiêu thụ và làm việc, không thể phân công lại.

## Công việc và kinh nghiệm

Vòng quanh chân dung là tiến độ công việc. Thanh bên dưới là sức khỏe. Mỗi người bắt đầu với 5 điểm kinh nghiệm ở nghề ban đầu. Đổi nghề đặt lại tiến độ lượt đang làm và giữ kinh nghiệm từng nghề. Nghỉ ngơi không sản xuất tài nguyên.

| Nghề | Điểm cần cho một lượt | Kết quả |
| --- | ---: | --- |
| Vớt đồ | 360 | 1 vật liệu, riêng Minh nhận 2. Loại vật liệu luân phiên theo kinh nghiệm và chỗ trống trong kho |
| Câu cá | 400 | 1 thức ăn, tăng lên 2 khi có Lưới đôi |
| Lọc nước | 350 | 1 nước, tăng lên 2 khi có Lọc nhiều tầng |
| Nghiên cứu | 320 | 1 tri thức |
| Nghỉ ngơi | — | Tăng hồi sức nếu đủ no và nước |

Mỗi bước cộng 10 điểm tiến độ cộng với cấp nghề. Mỗi 5 lượt thành công tăng 1 cấp, tối đa cấp 5. Hải nhận thêm 2 điểm mỗi bước khi nghiên cứu. Nếu không có chỗ nhận sản phẩm, tiến độ giữ ở mức đầy cho đến khi có thể nhập kho. Vớt tự động của thành viên không lấy mất vật trôi và không tính vào nhiệm vụ vớt thủ công.

## Xây dựng

Bè gốc chiếm 5 × 5 ô giữa lưới 11 × 11. Ghép ô mới cạnh một cạnh sàn đã có. Hai góc chạm nhau không đủ để kết nối. Chỉ sàn mở rộng còn trống mới nhận công trình, tối đa một công trình trên mỗi ô. Lều, bếp và vườn ban đầu là chi tiết của cảnh.

| Công trình | Gỗ | Dây | Kim loại | Công dụng |
| --- | ---: | ---: | ---: | --- |
| Sàn bè | 4 | 1 | 0 | Thêm một ô |
| Máy lọc nước | 6 | 2 | 3 | 2 nước mỗi kỳ, nâng cấp thành 3 |
| Lưới cá | 5 | 3 | 1 | 1 thức ăn mỗi kỳ, nâng cấp thành 2 |
| Bàn nghiên cứu | 8 | 2 | 4 | +4 điểm tiến độ mỗi bước cho từng người nghiên cứu, tổng thưởng từ các bàn tối đa +10 |

### Phân công và vật tư

Có thể đặt khi chưa đủ vật tư. Trỏ chuột hoặc chạm giữ ô xanh để xem hình mờ. Sau khi đặt, cọc gỗ và dây gai đánh dấu ô ở 0%. Chọn một người để đi tới cạnh công trường. Mỗi người chỉ nhận một công trường, mỗi nơi nhận một người. Trong lúc đi, xây hoặc chờ vật tư, họ tạm ngừng nghề cũ và vẫn cần ăn uống. Khi xong họ tự quay lại nghề cũ.

- Chạm nhãn **%** trên bè hoặc chọn công trường trong **Xây dựng** để đổi người, dừng hay tiếp tục. Đóng thẻ vẫn cho phép thi công. Đổi nghề trong bảng thành viên cũng rút người khỏi công trường.
- Thời gian làm việc ở 1× lần lượt khoảng 20 giây cho sàn, 32 cho máy lọc, 28 cho lưới và 40 cho bàn, cộng thêm thời gian di chuyển và chờ vật tư. Mỗi loại có trình tự lắp riêng. Sàn Bè Cấp 1 hiện hai đà bên ở 10% và 20%, phần giữa ở 30%, bốn tấm ván gỗ vớt (hơi lệch tự nhiên) ở 40%, 50%, 65% và 80%, dây buộc gai ở 90% (dùng 1 dây, không dùng đinh). Chỉ khi đạt 100% mới dùng được.
- Thẻ hiện lượng đã dùng trên tổng cần. Kho trừ từng đợt, lần lượt gỗ, dây rồi kim loại. Sàn dùng một gỗ ở mỗi mốc 10%, 30%, 50%, 70% và một dây ở 90%. Thiếu vật tư thì dừng trước đợt đó, tự làm tiếp khi kho đủ nếu người xây vẫn được phân công. Công trường đặt trước được ưu tiên khi tranh cùng vật tư.
- Dừng hoặc đổi người giữ nguyên phần đã xây. **Hủy** cần xác nhận, giải phóng ô và không hoàn lại vật tư đã dùng.

Máy và lưới cùng sản xuất ở các mốc 60 bước tính từ đầu ván, tức mỗi 3 giờ trong game. Bàn nghiên cứu cần có người làm nghề nghiên cứu mới phát huy tác dụng.

## Công nghệ và hải trình

Ba công nghệ độc lập, mỗi công nghệ chỉ học một lần.

| Công nghệ | Chi phí | Tác dụng |
| --- | --- | --- |
| Lọc nhiều tầng | 2 kim loại, 4 tri thức | +1 nước cho mỗi lượt lọc của người và mỗi kỳ của từng máy |
| Lưới đôi | 2 dây, 6 tri thức | +1 thức ăn cho mỗi lượt câu của người và mỗi kỳ của từng lưới |
| Giải mã tín hiệu | 6 gỗ, 4 kim loại, 8 tri thức | Mở di chuyển giữa ba vùng |

Mỗi chuyến đến vùng khác tiêu hao 2 thức ăn và 2 nước, kể cả chuyến về. **Biển Lặng** là điểm khởi đầu. **Rừng Chìm** thưởng thêm 2 gỗ và **Eo Thép** thưởng thêm 2 kim loại mỗi lần vớt thủ công. Mưa, sóng và ánh sáng hiện chỉ ảnh hưởng cảnh quan.

## Lưu ván

Game tự lưu mỗi lệnh thành công. Mở lại đúng trình duyệt, giao thức, tên miền và cổng để tiếp tục. **Cài đặt → Chơi lại** yêu cầu xác nhận và thay thế trạng thái ván hiện tại. Khi hai tab cùng thay đổi một ván, hãy giữ một tab và tải lại để xem bản đã lưu.

Các con số trên bám theo [luật Rust](../crates/simulation/src/), [bảng giá](../config/balance/default.toml) và [nhiệm vụ phía trình duyệt](../web/src/game/quests.ts).
