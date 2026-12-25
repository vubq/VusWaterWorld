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
| Đời sống trên bè | Di dời và tháo dỡ, tìm đường trên sàn, AI tự chủ sinh hoạt kiểu *Evil Hunter Tycoon* (đói/khát/mệt/giải trí tự đi tới công trình thực trên bè), đặt chỗ nguyên tử, ngưỡng hồi đầy, giấc ngủ, tinh thần, tính cách và quan hệ | Khi đổi việc giữa đường, mất lối đi hoặc nhiều NPC tranh cùng một suất/vật tư, thành viên nhả đặt chỗ sạch, hồi đủ ngưỡng mới quay lại việc và không nhận sản phẩm hai lần |
| Nâng cấp cấp độ bè | (Định hướng, chưa triển khai) Bè Cấp 1 (gỗ vớt lệch buộc dây, không đinh) → Cấp 2 (trồng cây lấy gỗ đẹp, xưởng gỗ xẻ ván chuẩn, chế tạo đinh) → Cấp 3+ (gia cố/bọc kim loại chịu bão và chiến đấu) | Nâng cấp sàn đổi hình thái, độ bền và giữ nguyên công trình đặt trên ô sau khi tải lại ván |
| Dân cư, vòng đời và gacha RPG | (Định hướng, chưa triển khai) Cứu vớt người trôi dạt (nhận / tiếp tế / bỏ qua), sinh sản nam×nữ có kế thừa, **hệ thống sinh tên đa văn hóa (Việt, Anh, Hàn, Trung...) bằng phiên âm chữ cái chuẩn**, vòng đời tuổi tác nén theo "năm biển" (trẻ em → trưởng thành → cao tuổi truyền nghề → mất), gacha phẩm chất chỉ số RPG (LV, HP, Mana, ATK, DEF, Tốc độ, May mắn) và tính cách kiểu *Evil Hunter Tycoon × RimWorld* | Nhịp sinh bị giới hạn bởi chỗ ở và dự trữ, chống xoáy chết già đồng loạt; tên không trùng lặp, hiển thị chuẩn font Latinh/tiếng Việt; tải lại ván giữ nguyên tuổi, gia phả, chỉ số gacha và tính cách |
| Trang bị, độ bền và mùa vụ | (Định hướng, chưa triển khai) `5` ô trang bị riêng (mũ, áo/quần, giày/ủng, công cụ/vũ khí, phụ kiện), độ bền hao mòn về `0%` thì hỏng mất, tách đồ thường (tự lấy từ kho khi hỏng/đổi mùa) và đồ đặc biệt (người chơi điều phối), tác động thân nhiệt/mùa lên năng suất và sinh tồn | Khi chuyển mùa hoặc đồ cũ vỡ, NPC đặt chỗ nguyên tử đúng `1` món đồ thường phù hợp trong kho; không tranh đồ đặc biệt và cảnh báo sớm khi thiếu áo ấm |
| Thế giới sau mưa | Khu biển sinh từ hạt giống, lưu vùng đã mở, sương mù, thời tiết ảnh hưởng sản xuất, đảo nổi và tuyến vận chuyển | Rời đảo rồi quay lại sau khi tải ván vẫn thấy đúng địa hình, quyền kiểm soát và hàng hóa |
| Điểm khai thác | Nguồn tài nguyên tái tạo vô hạn theo thời gian, giới hạn tốc độ khai thác và chở hàng, chiếm giữ và bảo vệ điểm | Tuyến tiếp tế bị ngắt thì sản lượng trên đảo không tự xuất hiện trong kho bè |
| Các phe sống sót | Phe AI tự tiêu thụ, sản xuất, nghiên cứu, giao thương, thương lượng và cạnh tranh với người chơi | Phe ở xa vẫn phát triển theo luật kinh tế chung. Tải lại ván giữ được trạng thái quan hệ và quyền kiểm soát |
| Hiểm họa ngoài khơi | Sát thương, sửa chữa, cứu hộ, công sự rồi đến sinh vật biến dị, thủy quái và trùm | Người chơi đọc được dấu hiệu nguy hiểm, có cách ứng phó và có thể tiếp tục sau trận chiến |

Có thể bổ sung đoạn mở đầu tự ghép chiếc bè đầu tiên khi vòng lặp xây dựng đã ổn định. Giữ cách bắt đầu hiện tại cho ván cũ cho đến khi xác định quy tắc chuyển đổi.

## Các quyết định còn mở

- Hình dạng bè nào được phép sau khi tháo sàn, đặc biệt với các phần bị tách rời?
- Thời gian của các phe và đảo có tiếp tục khi người chơi đóng trang không? Hiện đồng hồ do tab đang hoạt động yêu cầu.
- Khi mở rộng từ ván đơn sang thế giới chung, cần xác định quyền sở hữu ván, định danh người chơi, mô phỏng vùng xa và giới hạn tải ghi. Hiện chưa có quyết định chuyển cơ sở dữ liệu hoặc hỗ trợ nhiều người chơi.
- Tỷ lệ nén cụ thể của một "năm biển" so với `480` bước/ngày (sao cho trẻ em lớn kịp trong vài phiên chơi mà không gây chết già dồn dập).
- Ngưỡng dân số tối đa hiển thị mượt trên điện thoại WebGL2 (kèm cơ chế thu gọn cột chân dung HUD và gộp/instance nhân vật khi bè đông).
