# Tầm nhìn và lộ trình Biển Vô Tận

[Trang chính](../README.md) · [Bối cảnh và thế giới](world.md) · [Luật chơi hiện tại](gameplay.md) · [Kiến trúc](development.md)

## Trải nghiệm hướng tới

Người chơi dẫn dắt một cộng đồng sống sót từ những mảnh gỗ đầu tiên đến một căn cứ di động có thể đối đầu với các phe khác. Ba quyết định xuyên suốt là ai làm việc gì, dùng tài nguyên cho nhu cầu nào và lúc nào nên rời vùng an toàn.

- **Sinh tồn.** Nước, thức ăn và sức khỏe tạo sức ép trước mắt. Người chơi có thể trực tiếp ứng cứu khi nhóm thiếu vật tư.
- **Quản lý con người.** Tính cách, nghề, quan hệ và tình trạng của từng người dần thay đổi cách cộng đồng vận hành.
- **Phát triển bè.** Sàn là không gian hữu hạn. Mỗi lựa chọn mở rộng thay đổi năng lực sản xuất và về sau cả khả năng phòng thủ.
- **Khám phá.** Nhật ký, nghiên cứu và các chuyến đi hé lộ thế giới phía sau trận mưa.

Góc nhìn isometric, mô hình low poly và giao diện minh họa hàng hải cần giữ chiếc bè dễ quan sát trên PC lẫn điện thoại. Các thao tác cốt lõi phải dùng được bằng cảm ứng.

<details>
<summary>Bí mật cốt truyện dành cho người phát triển</summary>

Trận đại hồng thủy tràn đến từ một chiều không gian khác và cuốn hành tinh vào một thế giới nước vô tận. Nhóm sống sót chưa biết điều này lúc bắt đầu. Bản hiện hành có manh mối sau lần vớt thứ ba, lúc nửa đêm đầu tiên và khi giải mã tín hiệu. Trình tự thực tế phụ thuộc hành động của người chơi.

</details>

## Mốc đang chơi được

Bản 0.1.0 là ván đơn trên web. Người chơi bắt đầu trên bè có sẵn với ba thành viên, theo dõi nhu cầu, phân công, vớt vật trôi, mở rộng sàn và phát triển sản xuất. Có ba công nghệ, ba vùng biển và lưu ván SQLite. Nhân vật làm việc ở vị trí cố định. Bão, hải chiến và hệ thống quan hệ chưa có trong mô phỏng.

## Các mốc đề xuất

Thứ tự dưới đây là đề xuất phát triển, chưa ấn định lịch phát hành. Mỗi mốc có một tình huống cụ thể để thử trước khi mở rộng quy mô.

| Mốc | Phần cần xây | Tình huống kiểm chứng |
| --- | --- | --- |
| Đời sống trên bè | Di dời và tháo dỡ, tìm đường trên sàn, ưu tiên và đặt chỗ làm việc, giấc ngủ, tinh thần, tính cách và quan hệ | Khi đổi việc giữa đường hoặc mất lối đi, thành viên nhả vị trí cũ, chọn việc phù hợp và không nhận sản phẩm hai lần |
| Nâng cấp cấp độ bè | (Định hướng, chưa triển khai) Bè Cấp 1 (gỗ vớt lệch buộc dây, không đinh) → Cấp 2 (trồng cây lấy gỗ đẹp, xưởng gỗ xẻ ván chuẩn, chế tạo đinh) → Cấp 3+ (gia cố/bọc kim loại chịu bão và chiến đấu) | Nâng cấp sàn đổi hình thái, độ bền và giữ nguyên công trình đặt trên ô sau khi tải lại ván |
| Thế giới sau mưa | Khu biển sinh từ hạt giống, lưu vùng đã mở, sương mù, thời tiết ảnh hưởng sản xuất, đảo nổi và tuyến vận chuyển | Rời đảo rồi quay lại sau khi tải ván vẫn thấy đúng địa hình, quyền kiểm soát và hàng hóa |
| Điểm khai thác | Nguồn tài nguyên tái tạo vô hạn theo thời gian, giới hạn tốc độ khai thác và chở hàng, chiếm giữ và bảo vệ điểm | Tuyến tiếp tế bị ngắt thì sản lượng trên đảo không tự xuất hiện trong kho bè |
| Các phe sống sót | Phe AI tự tiêu thụ, sản xuất, nghiên cứu, giao thương, thương lượng và cạnh tranh với người chơi | Phe ở xa vẫn phát triển theo luật kinh tế chung. Tải lại ván giữ được trạng thái quan hệ và quyền kiểm soát |
| Hiểm họa ngoài khơi | Sát thương, sửa chữa, cứu hộ, công sự rồi đến sinh vật biến dị, thủy quái và trùm | Người chơi đọc được dấu hiệu nguy hiểm, có cách ứng phó và có thể tiếp tục sau trận chiến |

Có thể bổ sung đoạn mở đầu tự ghép chiếc bè đầu tiên khi vòng lặp xây dựng đã ổn định. Giữ cách bắt đầu hiện tại cho ván cũ cho đến khi xác định quy tắc chuyển đổi.

## Các quyết định còn mở

- Hình dạng bè nào được phép sau khi tháo sàn, đặc biệt với các phần bị tách rời?
- Thời gian của các phe và đảo có tiếp tục khi người chơi đóng trang không? Hiện đồng hồ do tab đang hoạt động yêu cầu.
- Khi mở rộng từ ván đơn sang thế giới chung, cần xác định quyền sở hữu ván, định danh người chơi, mô phỏng vùng xa và giới hạn tải ghi. Hiện chưa có quyết định chuyển cơ sở dữ liệu hoặc hỗ trợ nhiều người chơi.
