# Thế giới nước vô tận của Vũ · Một cộng đồng tự vận hành trên biển

**Thiết kế tham khảo từ DEV `632930e`.** Đã đưa vào game phần dùng cho thu gom và xây dựng. Giai đoạn 6 tách riêng. Ví dụ về máy, xưởng và nghề vận hành chờ chốt từng công trình. Xem [phạm vi trên DEV](roadmap.md#các-mốc-đề-xuất).

[Luật đang chạy](gameplay.md) · [Định hướng thế giới](world.md) · [Lộ trình](roadmap.md)

**Đọc nhanh** · Mục 1–3 giải thích vai trò của người chơi. Mục 4–6 đi theo hành trình của một món đồ từ biển vào kho. Mục 7–9 trình bày nghề, cấp độ, thuộc tính và trang bị. Mục 10–12 dành cho giao diện, kỹ thuật và kiểm thử.

## Chỗ ở và ca nghỉ · đề xuất 28.12.2026

[Thử bố trí và tính vật tư trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/quy-mo). Hiện ba NPC ngủ gần kho theo [wellbeing.rs](../crates/simulation/src/wellbeing.rs). Các quy tắc dưới đây chưa có trong game.

- Lều và nhà gỗ dành cho hai người, nhà giường tầng cho bốn người. Ba người đầu tính vào sức chứa. Người đang đi làm giữ chỗ. Đã chốt chỉ dùng nhà làm nơi ngủ cố định. Nghỉ ngắn vẫn theo nhu cầu. Không nhân chỗ ở theo số ca.
- Chỗ còn nhận được bằng số chỗ dùng được trừ cư dân và suất giữ trước, tối thiểu bằng 0. Chỉ trừ suất sắp đến một lần. Tách liên kết cư trú dài hạn khỏi việc giường đang được dùng. Giữ chỗ và tiếp nhận cùng giao dịch. Tách khách cứu hộ, tuổi và sinh sản để duyệt sau.
- Tới giờ ngủ, giao hàng, đi tới cửa, vào chỗ nằm. Khi cửa mất đường, dời nhà hay hư hỏng, nhả chỗ ngủ tạm thời, thử chỗ trống rồi dùng điểm nghỉ gần kho. Giữ đủ người khi thiếu chỗ. Không chồng hiệu ứng hồi phục, không tự sửa giờ ca.
- Thử lều cho ba người trước. Cần thay giới hạn số người cố định của dữ liệu và kiểm thử chuyển đổi riêng trước khi thêm dân. Không thêm chỗ ở giả vào dữ liệu hiện tại.

## Nguyên tắc xuyên suốt · Sinh tồn tự do trong một thế giới liên tục

**Mỗi tài khoản có lịch sử riêng, phát triển không có đích cuối.** Mở rộng bè, sống bằng nghề cá ở Biển Lặng hàng trăm ngày, tổ chức đoàn thám hiểm, giữ đảo hay xây thương cảng đều là lựa chọn hợp lệ. Người chơi có thể đổi hướng bất kỳ lúc nào. Mục tiêu gợi ý có thể ẩn. Nhật ký ghi lại chuyện đã xảy ra. Không có màn, lượt, chuỗi nhiệm vụ bắt buộc, ngày phán xét, mùa xóa tiến độ hay trùm cuối khóa việc chơi tiếp.

- **Thời gian** trôi đồng thời cho người, biển, vật tư và công trình. Ngày đêm là nhịp tự nhiên. Tạm dừng và tăng tốc thuộc quyền người chơi. Bước tính nội bộ chỉ phục vụ mô phỏng. Giữ hành vi hiện tại khi đóng game trong bản đầu, tránh để dân chết khi người chơi vắng mặt. Có thể cân nhắc chế độ tiến triển ngoại tuyến riêng sau này.
- **Tự do phát triển** qua kiến thức, vật liệu, kinh nghiệm và quan hệ. Người chơi có thể học cách làm tời từ bản vẽ, thử nghiệm hoặc đổi công nghệ với phe khác. Các hướng đánh cá, xưởng cơ khí, thương mại, cứu hộ, thám hiểm và phòng thủ hỗ trợ lẫn nhau. Cho phép dùng song song và tháo dỡ để đổi hướng. Mỗi công nghệ mở thêm cách giải quyết một vấn đề.
- **Thử thách theo hoàn cảnh.** Thêm dân làm tăng nhu cầu. Bè dài khiến vận chuyển xa. Tuyến thương mại có hàng giá trị thì cần bảo vệ. Đi vào dòng xoáy để tìm xác tàu làm tăng nguy hiểm. Người chơi có thể neo ở vùng yên, tích lũy, đổi hướng hoặc tránh chiến đấu. Tránh tự động tăng sức quái theo số ngày để ép tiến độ.
- **Thế giới mở liên tục.** Về lâu dài dùng tọa độ vùng lớn và vị trí cục bộ. Sinh vùng chưa biết bằng hạt giống ổn định, lưu phần đã thay đổi. Đảo có nguồn tái tạo dài hạn, sản lượng phụ thuộc khai thác, kho, tuyến vận chuyển và quyền kiểm soát. Đi xa rồi quay lại vẫn nhận ra nơi cũ. Các hiện tượng lạ hé lộ qua vật vớt, tần số radio và nhân chứng, kể cả khi đã sống lâu ở một vùng.
- **Quy mô mở.** Lưới 11×11 hiện chỉ là giới hạn kỹ thuật của bản thử. Thay dần bằng cụm ô cấp phát khi xây, đồ thị lối đi theo khu vực, kho vệ tinh, bè phụ và hạm đội. Không lấy 11×11, ba nhân vật hay một cấp tối đa duy nhất làm trần thiết kế. Năng lực vận hành do người, lương thực, diện tích, độ bền và khoảng cách quyết định.
- **Chiều sâu lâu dài.** Khi tay nghề đã thành thạo, người chơi còn có thể truyền nghề, thử công thức, phát triển công cụ, gây dựng uy tín và tổ chức cộng đồng mới. Thiết bị có tuổi thọ, vật tư có đầu ra qua sửa chữa, xuất khẩu và xây dựng. Cho phép tắt bảo trì không thiết yếu. Tránh tăng số việc vặt theo cấp số nhân.
- **Thất bại và tiếp nối.** Đề xuất giữ mất mát thật của cá nhân, cho phép khôi phục cộng đồng. Nếu cả bè mất người, có thể cho một nhóm trôi dạt tiếp quản xác bè và lịch sử cũ, hoặc để người chơi tự chọn kết thúc hành trình. Đây là lựa chọn cần duyệt riêng vì bản hiện tại kết thúc khi toàn bộ dân qua đời.

Mọi con số bên dưới là giả thuyết cân bằng hoặc số liệu của DEV đã ghi rõ. Các mốc triển khai ở cuối tài liệu chỉ để chia việc kỹ thuật. Người chơi không phải vượt qua chúng.

## 1. Trải nghiệm muốn đạt

Người chơi là người dẫn dắt cộng đồng. Bạn quyết định mở rộng về phía nào, ai được xuống nước, thứ gì phải dự trữ, ai cần được đào tạo và có đáng mạo hiểm vì một kiện hàng hay không. Từng người trên bè có quyền tự giải quyết những việc nhỏ để đạt mục tiêu đó.

**Cảnh thử đầu tiên.** Bạn đặt hai ô sàn, một máy lọc và một lưới cá. Đánh dấu máy lọc ưu tiên cao, chỉ định Hải phụ trách nếu muốn. Minh mang gỗ, Hải đi lắp, An phát hiện một tấm gỗ đang trôi tới. Cả nhóm còn thiếu đúng một gỗ cho toàn bộ kế hoạch. An chờ tấm gỗ tới gần để bớt tốn sức, xuống nước, kéo về mạn khuất sóng rồi đặt vào kho. Khi máy lọc xây xong, bạn chạm máy, đặt lọc 10 chai và chọn người vận hành. Nếu một thùng đẹp hơn trôi qua lúc An đã mệt, cô bỏ qua. Chạm vào An thấy dòng “Để dành sức quay về”.

Trong cảnh này người chơi đưa ra nhiều quyết định có hậu quả rõ ràng. Chọn hướng cơi bè có thể chắn lối xuống nước. Ưu tiên lọc nước khiến lưới hoàn thành muộn hơn. Cho phép bơi xa mở thêm cơ hội nhưng tăng thời gian vắng người trên bè. Lượng nước đặt lọc quyết định thời gian thợ rời các việc khác.

### So sánh ba cách điều khiển

| Cách chơi | Với ba người | Khi có nhiều người | Đánh đổi |
| --- | --- | --- | --- |
| Chỉ huy từng chuyến | Dễ hiểu khi cần xử lý sự cố | Nhiều lệnh lặp lại trên điện thoại | Giữ cho cứu hộ và chỉ định đặc biệt |
| Tự vận hành hoàn toàn | Dễ quan sát | Ít thao tác | Khó sửa quyết định xấu, người chơi ít lý do can thiệp |
| **Đặt mục tiêu, tự phân việc, có quyền chỉ định** | Đặt công trình là chạy được | Dùng chính sách và ưu tiên theo nhóm | Cần hiển thị rõ lý do nhận, bỏ hoặc chờ việc |

Đề xuất cách thứ ba. Lấy cảm hứng từ nhịp người tự đi lại, luyện kỹ năng và tìm đồ phù hợp của *Evil Hunter Tycoon*, kết hợp quyền quy hoạch, xử lý sự cố và đời sống cá nhân của *RimWorld*. Nét riêng của Thế giới nước vô tận của Vũ là **vật tư có thể trôi mất và người ra lấy phải còn đường về**.

## 2. Những gì cần chuyển từ bản hiện tại

| Điểm trong mã | Hiện tại | Đích thiết kế |
| --- | --- | --- |
| [crew.rs](../crates/simulation/src/crew.rs) | Một `job`, bốn bộ XP, nghỉ là việc thứ năm. Vật tư tự cộng khi đầy tiến trình. Đói khát tự trừ kho ở mọi vị trí. | Hồ sơ nghề và cấp riêng, việc đang thực hiện, nhu cầu và vị trí tách riêng. Mỗi sản phẩm có nguồn và nơi nhận. |
| [lib.rs](../crates/simulation/src/lib.rs) và [salvage.rs](../crates/simulation/src/salvage.rs) | Ba người cố định. 12 vị trí hồi lại sau khi chạm lấy. | Danh sách có ID ổn định. Mỗi vật có vòng đời, vận tốc, hàng hóa, người giữ chỗ. Chạm để xem hoặc ưu tiên. |
| [drift.ts](../web/src/scene/drift.ts) | Vị trí quanh bè phụ thuộc thời gian hiển thị và cả chiều dọc màn hình. | Rust quyết định vị trí ngang. Three.js thể hiện độ nhấp nhô, nghiêng, bọt và dây kéo. Xoay điện thoại giữ nguyên đường bơi. |
| [construction.rs](../crates/simulation/src/construction.rs) | Đã có chi phí, tiến độ, vật tư đã lắp và tuyến từ ba vị trí mặc định. | Giữ nguyên quy tắc thi công, tìm đường từ nơi người đó thực sự đứng. Phân biệt vật cản cứng, lối hẹp, ô đứng thao tác. |
| [economy.rs](../crates/simulation/src/economy.rs) và [lifecycle.rs](../crates/simulation/src/lifecycle.rs) | Sáu số đếm giới hạn 99, máy lọc và lưới cộng thẳng vào kho. | Kho theo lô, đồ mang tay, thiết bị có đầu ra chờ nhận. Tri thức thuộc cộng đồng. |
| [raft.ts](../web/src/scene/raft.ts) và [avatar](avatars.md) | Hoạt ảnh theo nghề và công trường. Đã có rig cùng trang phục tách lớp. | Hoạt ảnh theo hành động, trang bị hiển thị qua điểm gắn sẵn có. |

**Giữ lại** đồng hồ 480 bước/ngày, thẩm quyền mô phỏng của Rust, bằng chứng thi công theo vật tư, hệ thống lưu trữ có phiên bản, HUD Hải đồ và ba nhân vật đầu. Chưa cần thay máy chủ hay DB để thử cơ chế này.

## 3. Lệnh, công trình và khả năng tự xoay xở

- **Đặt kế hoạch** trên ô hợp lệ dù thiếu đồ. Cho phép xếp máy lọc trên sàn đã lên kế hoạch, hiển thị “Chờ sàn”. Khi chỉ thử hành vi thợ có thể đặt máy sau khi sàn hoàn tất. Hủy sàn phải báo công trình phụ thuộc.
- **Ưu tiên** theo bốn mức Tạm dừng, Thường, Cao, Khẩn. Chạm công trình để xem ai làm, thiếu đúng gì, khi nào có thể tiếp tục. Cảnh báo nếu ưu tiên cao đang rút vật liệu dành cho nước uống.
- **Điều người** từ công trình hoặc từ chân dung. “Làm ngay” là một lệnh một lần, kết thúc thì về tự động. “Phụ trách” cho người đó cơ hội nhận việc trước, có người thay khi nghỉ. “Chỉ người này” phải được chọn rõ, hiện lý do khi bị chặn. Lệnh tay vẫn tuân theo an toàn.
- **Chính sách** mặc định cho cả bè, có ngoại lệ từng người. Bơi gần, cấm bơi đêm, tự cứu đồng đội nếu an toàn, cho phép mượn dụng cụ thường. Người chơi có thể đánh dấu một vật “Ưu tiên” hoặc “Bỏ qua”, ra lệnh thu người về bè và tạm dừng việc phụ.
- **Sản xuất** theo lệnh người chơi tại từng công trình. Mặc định chỉ có đơn hữu hạn. Khi tính thiếu, trừ cả hàng sẽ đến đúng hạn để tránh sản xuất trùng.

### Mở công trình và ra lệnh sản xuất

**Người chơi quyết định sản xuất gì, bao nhiêu, ưu tiên nào và dùng nguồn nào. NPC thực thi trong phạm vi đã duyệt.** Công trình vừa xây xong ở trạng thái Chờ lệnh. Có người phụ trách nhưng chưa có lệnh thì máy vẫn đứng yên. Có lệnh nhưng thợ chưa đến thì tiến độ vẫn giữ nguyên. Việc tự ăn, uống, nghỉ và thu hồi vật trôi theo chính sách vẫn diễn ra độc lập.

1. Chạm máy lọc, chọn công thức nước đóng chai. Chỉnh số lượng bằng nút ±, nhóm 5 hoặc nhập số theo điều khiển trong HUD. Xem **Cần / Có thể dùng / Thiếu**, dự kiến thời gian lao động, chỗ trống đầu ra và lượng còn lại sau khi làm. Hiển thị ràng buộc rõ ràng như “Đủ làm 6/10 · Thiếu 4 chai rỗng”.
2. Chọn người cụ thể hoặc Tự phân công, ưu tiên và vị trí trong hàng đợi. Có thể xếp lệnh khi thiếu vật tư để đợi phần còn lại. Mặc định chỉ làm đúng số lượng. Nút “Làm tối đa theo kho” chốt một con số tại lúc xác nhận.
3. AI tìm người đủ điều kiện, lấy nguyên liệu cho đơn vị sắp làm, tới vị trí vận hành, thực hiện, đưa thành phẩm ra và giao về kho. Có thể chia người vận hành và vận chuyển. Khi thợ đi ăn hoặc nghỉ, máy chờ hoặc đổi thợ theo lệnh.
4. Lệnh kết thúc ở đúng số sản phẩm đã yêu cầu. Máy quay về Chờ lệnh nếu hết hàng đợi. Khi sắp hết nước, HUD có thể gợi ý số lượng cần làm, chờ người chơi duyệt. Ngay cả lọc thủ công, chế biến thức ăn và làm nguyên liệu phụ cũng cần lệnh khi tiêu vật tư. Thiếu nước không trao quyền tự ý đốt phần gỗ dự trữ.

**Ví dụ màn hình máy lọc đang chạy** ở tốc độ 1×, chưa tính đi lại. Người chơi nhìn thấy 3 chai hoàn chỉnh và chai thứ tư đang ở 60%. Hai trong ba chai hoàn chỉnh đã về kho.

| Vị trí trên bảng | Nội dung |
| --- | --- |
| Tiêu đề | Máy lọc nước · Đang vận hành |
| Hàng đang làm | Nước sạch ×10 · Đã làm 3/10 · Tổng 36% |
| Tiến độ chi tiết | Chai thứ 4 · 60% · Còn 64 công |
| Người thực hiện | Hải · Vận hành cấp 10 · Còn khoảng 46 giây lao động ở 1,4 công/giây |
| Đầu ra | 2 đã giao · 1 chờ chuyển |
| Điều phối | Đổi thợ · Tạm dừng · Ưu tiên · Hủy phần còn lại |

### Một lệnh 10 chai được tính thế nào?

Công thức minh họa cho **máy lọc vận hành thủ công trong game**. Một chai cần 10 công, 1 phần nước thô, 1 đơn vị vật liệu lọc và 1 chai rỗng tái sử dụng. Thiết bị khởi đầu cần nguồn vật liệu lọc phổ thông và cách hứng nước thô. Có bình dùng chung cho cách làm thủ công khi chưa có chai. Các đơn vị này phục vụ cân bằng trò chơi.

| Công đã làm trên từng chai | Thay đổi đúng một lần tại mốc |
| --- | --- |
| 0/10 | Giữ chỗ đầu ra và vật tư phù hợp, chưa tiêu hao |
| 2/10 | Đưa 1 phần nước thô vào quy trình |
| 5/10 | Dùng 1 đơn vị vật liệu lọc |
| 8/10 | Đưa 1 chai rỗng vào máy |
| 10/10 | Hoàn thành 1 chai nước tại đầu ra, tăng số đã làm và ghi nhận XP theo đóng góp |

Với 10 chai, tổng công là 100. Ở 36 công đã dùng **4 nước thô, 4 vật liệu lọc, 3 chai rỗng**, tạo 3 chai đầy, còn một phần đang xử lý. Chuyển hàng từ kho sang tay hoặc máy chỉ đổi vị trí. Tổng tồn chưa tiêu hao chỉ giảm tại các mốc trên. Chai đã đưa vào máy vẫn là vật chứa, uống xong trả một chai rỗng. Không tăng kho nước khi chỉ vừa xác nhận lệnh.

- **Tốc độ** dùng công thức nghề ở mục 7 với nghề vận hành. Ở cùng điều kiện, cấp 0 mất 100 giây, cấp 10 mất 72 giây. Tích lũy công lẻ qua ranh giới giữa các chai. Nếu thợ cấp 0 làm 36 công rồi giao cho thợ cấp 10, phần còn lại mất 46 giây, cả đơn mất 82 giây lao động. Người thay nhận XP theo phần họ thực hiện.
- **Thiếu hàng** thì ngừng ngay trước mốc chưa trả được, hiển thị nguyên nhân và cho phép thợ làm việc khác. Khi hết chỗ đầu ra, dừng trước chai tiếp theo. Hàng đã hoàn thành luôn tính vào số đã làm dù vẫn trên máy, chưa giao hoặc đã được uống.
- **Tạm dừng, mất thợ, hỏng máy** giữ sản phẩm đang làm và nhật ký nguyên liệu đã dùng. **Hủy** giữ thành phẩm, hoàn vật tư chưa dùng và trả chai rỗng nếu đã đưa vào máy mà chưa đóng xong. Nước thô và vật liệu lọc đã xử lý được ghi nhận là hao phí. Hiển thị khoản mất trước khi xác nhận. Không trao XP sản phẩm lần thứ hai.
- **Đổi số lượng** cho phép tăng hoặc giảm phần chưa bắt đầu. Cần xác nhận hủy riêng để bỏ sản phẩm dở. Đổi thứ tự ưu tiên mặc định sau đơn vị hiện tại. **Nhiều máy** chỉ chia cùng đơn khi người chơi cho phép và mỗi máy giữ riêng số thứ tự sản phẩm, tránh làm dư.
- **Lưu và tải** giữ ID lệnh, phiên bản công thức, số lượng, thứ tự, công tích lũy, mốc đã trả, đóng góp từng người, đồ trong máy, đầu ra và trạng thái giao. Rust xác nhận mốc nguyên liệu, sản phẩm và XP cùng thay đổi trạng thái. Khi bản lưu cũ có sẵn máy và lưới, chuyển sang Chờ lệnh, gợi ý tạo lệnh đầu tiên. Loại bỏ sản lượng cộng định kỳ của công trình và nghề tương ứng khi thay cơ chế.

Dùng chung nguyên tắc cho xưởng may, bếp, xưởng mộc, lưới cá và nghiên cứu. Ví dụ lưới phải được người thả theo lệnh, chờ cá, rồi có người thu. Thời gian môi trường như cá bơi vào lưới được tách khỏi công của thợ. Việc vận hành máy lọc đòi hỏi có người trực tiếp làm suốt phần công.

### Khi công trình thiếu dây

1. Công trường báo thiếu một dây ở mốc lắp tới. Người đang làm tiếp tục đến mốc đó rồi rời chỗ nếu phải chờ lâu.
2. Nếu kho còn dây, tạo việc giao dây. Nếu có xơ, gợi ý người chơi đặt lệnh bện dây hoặc dùng đơn đã duyệt. Nếu cả hai đều thiếu, tăng ưu tiên cho bó xơ hoặc dây trôi. Chọn một phương án khả thi, hủy phần dư khi nguồn khác đã đáp ứng.
3. Người mang có thể chính là thợ xây. Khi bè chỉ còn một người, họ vẫn tự lấy, tự chế và tự xây được. Không để thợ giữ chỗ cuối cùng ở bàn đang cần để làm dây.
4. Khi công trường bị hủy, hàng chưa lắp được trả về hoặc đặt trên sàn hợp lệ. Phần đã dùng giữ luật hủy hiện tại. Chỉ công trình hoàn thành mới tạo ra công dụng.

Bộ lập kế hoạch chỉ đề xuất công thức đã mở khóa. Chỉ thực thi từng lệnh sau khi người chơi duyệt số lượng. Giới hạn độ sâu, phát hiện vòng phụ thuộc, dừng khi phải tiêu vật quý hoặc hạ mức dự phòng. Nếu hai kế hoạch cùng cần một cuộn dây, chỉ một bên được tính cuộn đó.

## 4. Biển chuyển động và thu hồi vật tư

### Quy tắc không gian

Giữ gốc tọa độ gần tâm bè. Tốc độ tương đối của vật bằng vận tốc vật trong thế giới trừ vận tốc bè. Vật nặng chìm sâu chịu dòng chảy nhiều, vật nhẹ nổi cao chịu gió nhiều. Khi cả hai trôi cùng tốc độ, khoảng cách gần như đứng yên. Bẻ hướng hoặc thả neo có thể trở thành quyết định chiến thuật về sau.

Rust sinh vật từ phía dòng vào theo hạt giống thế giới, vùng biển và thời tiết. Dùng luồng ngẫu nhiên riêng cho vật trôi, nhân vật và sự kiện. Tạo thành dải, có khoảng lặng. Giới hạn số vật đang hoạt động gần bè. Đưa đồ trôi ra xa khỏi mô phỏng chi tiết khi không còn người, dây hoặc nhiệm vụ liên quan. Đồ đi sát sàn phải trôi dọc mạn hoặc mắc vào thiết bị, tránh xuyên sàn. Một cụm gỗ lớn có thể tách thành nhiều chuyến.

### Quyết định lấy hay bỏ

| Điều kiện | Cách lấy | Chi phí và rủi ro |
| --- | --- | --- |
| Trong tầm tay ở mép sàn có lối đi | Cúi nhặt | Nhanh, kể cả người bơi yếu |
| Sắp trôi sát hoặc trong tầm móc | Chờ ở mép, dùng móc nếu đã có | Chiếm chỗ thao tác, hao dụng cụ |
| Tầm gần, có tuyến về an toàn | Bơi, ôm hoặc kéo một kiện | Tốn sức, bị ướt, tốc độ về giảm |
| Kiện cồng kềnh | Buộc dây kéo, hỗ trợ từ bè hoặc dùng tời | Cần thiết bị hoặc hai người đã sẵn sàng |
| Biển động, đường về quá dài | Bỏ qua, quan sát hoặc thu hồi bằng lưới | Mất cơ hội, giữ người an toàn |

**Điểm xuất phát để thử** là tầm tay 0,6 ô, móc 2 ô, bơi gần tới 3 ô tính từ mạn có thể tiếp cận. Đây là giới hạn chính sách. AI còn phải tính thời gian đi trên bè, nơi vật sẽ trôi tới, thời gian nắm hàng, tốc độ bơi ngược dòng và mạn có thể leo lên. Chọn chuyến ít tốn sức nhất trong các chuyến có thể làm kịp. Dự báo theo từng bước trong khoảng ngắn, loại ứng viên ngoài tầm trước khi tìm đường.

**Ví dụ** An còn 70 sức trên 100. Lượt đi tốn 14, lấy hàng tốn 4, lượt về mang tải tốn 24, chừa 20 dự phòng. Tổng yêu cầu 62 nên cô có thể đi. Nếu dòng đổi khiến lượt về dự kiến tăng thành 35 ngay trước khi đi, tổng thành 73, An sẽ ở lại. Khi đã ở dưới nước, tính lại từ vị trí hiện tại. Thả hàng nổi, chọn mạn khác hoặc gọi cứu ngay khi không còn bảo đảm đường về. Không xóa hàng đang kéo hay dịch chuyển người về bè.

**Vòng hành động** phát hiện → giữ mục tiêu và chỗ nhận → đi ra mép → xuống nước → bơi đón → cất vào túi hoặc kéo kiện → gom tiếp nếu an toàn → quay về → leo lên → giao → nghỉ nếu cần. Vật được lấy phải chuyển quyền sở hữu đúng một lần. Hàng trên tay hoặc trong túi chưa thể cấp cho công trường ở xa. Khi có lệnh đổi vùng, chờ thu hồi dân đang ở biển. Lúc mới chơi nên dành một người ở bè khi có từ hai người đủ sức trở lên. Người cuối cùng vẫn có cách gỡ khó bằng nhặt sát mạn, móc, câu và lọc thủ công.

### Để người chơi nhìn là hiểu

Có dấu bọt khi xuống nước, tay kéo kiện và vệt nước khi bơi. Dây nối người và kiện lớn. Vật đã có người đi lấy chỉ hiện một chấm màu và chân dung nhỏ khi được chọn. Chạm vật mới hiện đường dự kiến, ai đang tới và lý do bỏ qua. Khi bấm gọi về, cảnh báo rõ có phải thả hàng hay không.

## 5. AI dân cư

### Ai quyết định điều gì

| Thành phần | Quyết định | Ví dụ |
| --- | --- | --- |
| Cộng đồng | Nhu cầu chung và quyền ưu tiên | Dự báo kho nước dưới một ngày, cần thu mẻ lọc trước khi đi nhặt phế liệu |
| Công trình, kho, môi trường | Phát sinh việc cụ thể và điều kiện làm | Một việc thu nước, hai chuyến mang gỗ, một cơ hội đón kiện hàng |
| Cá nhân | So sánh việc có thể làm theo sức, kỹ năng, tính cách và lệnh | An phù hợp chuyến xa, Minh gần bến nhận, Hải đang lắp nốt máy |
| Bộ thực hiện | Nhớ hành động đang ở bước nào, xử lý gián đoạn | Đang kéo hàng thì nhận lệnh về, kiểm tra có cần cắt dây |

Đề xuất kết hợp **cây hành vi nhỏ** cho các tình huống bắt buộc, **Utility AI** để chấm điểm việc thường và **máy trạng thái** cho từng chuỗi hành động cần lưu lại. Với chế độ chơi đơn, các luật minh bạch chạy trong Rust giúp tái hiện lỗi, kiểm soát chi phí và giải thích quyết định ngay trên HUD.

1. **Phản ứng tức thời.** Thoát hiểm, bảo toàn đường về, xử lý kiệt sức hoặc khát nguy cấp. Cứu người khi người cứu có thể về an toàn. Mô phỏng không tự dừng khi có thông báo.
2. **Mệnh lệnh và nhu cầu chung.** Cứu hộ, ưu tiên đơn nước đã duyệt, lệnh làm ngay, việc thường, học nghề hoặc giải trí. Cho phép ưu tiên sinh tồn vượt việc trang trí. Tránh bỏ mẻ nước sắp xong vì một tấm gỗ vừa trôi đến.
3. **Lọc cứng.** Loại việc bị cấm, đã có người giữ, không có đường tới, quá tải, hết chỗ giao hoặc vượt khả năng quay lại. Một nhân vật liều lĩnh cũng không thể bỏ qua bước này.
4. **Xếp hạng trong cùng mức ưu tiên.** Thử trọng số 30% nhu cầu chung, 20% cửa sổ cơ hội, 15% chất lượng dự báo theo nghề, 15% tiết kiệm thời gian tới lúc hoàn tất, 10% sức lực phù hợp và 10% sở thích. Chuẩn hóa từng giá trị về 0–1. Khi tranh việc, ghép cặp người và việc theo điểm, ưu tiên người ít phương án thay thế khi điểm sát nhau. Dùng thời gian chờ và ID để xử lý bằng điểm.
5. **Giữ việc ổn định.** Thử yêu cầu việc mới hơn ít nhất 0,15 điểm trong cùng mức. Chỉ đổi ở điểm có thể dừng an toàn. Mối nguy và lệnh thu hồi được xét ngay. Khi đích không tới được, đợi đổi đường hoặc hết thời gian chờ trước khi thử lại.
6. **Giải thích.** Mỗi người giữ một lý do ngắn và một việc tiếp theo. Ví dụ “Chờ nước rút”, “Bị chắn lối lên”, “Đang giao 2 gỗ”, “Còn 1 chỗ nhận”. Chỉ ghi sự kiện có hậu quả vào Nhật ký.

### Giữ chỗ và sở hữu

Giữ đồng thời số lượng ở nguồn, sức chứa ở đích, dụng cụ và chỗ thao tác cần cho chặng sắp làm. Nếu thiếu một điều kiện, hủy toàn bộ lần giữ đó. Ưu tiên giữ theo lô nhỏ, tự hết hạn nếu không có tiến triển. Kiểm tra khi đổi lệnh, chấn thương, chết, thay sàn, mất đường, tải lại hành trình. Người bỏ việc trước khi nhặt chỉ nhả chỗ. Sau khi nhặt phải giao lại, đặt xuống ô hợp lệ hoặc thả thành vật trôi. Hai người không thể sở hữu cùng một kiện.

**Ví dụ kế toán** có 5 gỗ trong kho, giữ 2 để giao, còn 3 tự do. Nhặt 2 thì kho vật lý còn 3, trên tay có 2. Đặt cạnh công trường thì bãi có 2. Lắp 1 mới tiêu hao 1, còn 4 trên toàn bè chưa lắp. HUD có thể ghi “4 gỗ · 3 dùng tự do”. Giữ đúng nguyên tắc đặt, đổi và chỉ định thợ không tiêu vật tư. Khi chưa làm vận chuyển vật lý cho công trình, vẫn dùng trừ dần từ kho như hiện tại.

### Nhu cầu và ca sinh hoạt

Khát và đói ưu tiên dùng khẩu phần cá nhân rồi mới đi lấy thêm theo quy tắc ở mục 6. Buồn ngủ tạo việc đi tìm chỗ nghỉ. Mức thiếu vừa cho phép hoàn thành thao tác ngắn hoặc ghé lấy nước khi đi ngang. Mức nguy cấp ngắt việc có thể dừng. Thử cho NPC tìm nước khi còn dưới 40%, hồi tới khoảng 90% rồi trở lại. Tách **sức tức thời** dùng khi bơi, kéo và chiến đấu khỏi **nhu cầu ngủ** tích lũy qua ngày đêm. Người nghỉ trên sàn vẫn phục hồi chậm. Lều, chăn và yên tĩnh giúp nghỉ hiệu quả hơn. Chia ca lệch nhau theo nhu cầu và chính sách trực, tránh cả bè cùng bỏ việc.

## 6. Vật tư, công thức và hậu cần

### Danh mục đề xuất

| Nhóm | Vật tư và nguồn | Công dụng và đầu ra | Lúc nên đưa vào |
| --- | --- | --- | --- |
| Gỗ vớt | Ván vỡ, thanh gỗ từ vật trôi | Sàn ghép, sửa chữa, nhiên liệu dự phòng | Ngay. Dùng chung đơn vị gỗ hiện tại, cho model khác nhau |
| Sợi | Bó xơ, dây cũ, dây thừng | Bện dây, làm lưới, dây cứu hộ | Dây ngay, xơ khi có công thức bện |
| Phế liệu | Mảnh kim loại, thùng máy | Máy lọc, móc, dụng cụ, phụ tùng | Ngay |
| Nhu yếu phẩm | Nước sạch, khẩu phần kín | Ăn, uống, tiếp tế | Ngay |
| Thực phẩm | Cá tươi, rong, rau, muối | Bữa chín, đồ khô, phân ủ | Khi có bếp và bảo quản |
| Vật liệu nhẹ | Vải cũ, bạt, nhựa nổi, can rỗng | Áo, túi, mái hứng mưa, phao cứu hộ | Khi có bàn may và bồn chứa |
| Gỗ và kim loại tinh chế | Khúc gỗ, gỗ xẻ, đinh, tấm thép | Sàn cấp cao, thân tàu, tời | Khi có xưởng và nguồn gỗ lớn |
| Chăm sóc | Vải sạch, thảo dược, băng, thuốc | Sơ cứu, điều trị, phòng bệnh | Khi vết thương có thời gian hồi phục |
| Kỹ thuật | Dây đồng, bánh răng, linh kiện, pin | Bơm, đèn, radio, máy dò | Khi cần vận hành và bảo trì |
| Tri thức | Bản vẽ giấy, sổ tay, mẫu nghiên cứu | Đọc tại bàn, sửa bản vẽ, đổi bản sao | Tri thức đã học lưu riêng với vật phẩm |
| Dị thường | Vật biết phát sáng, tinh thể, mô sinh vật lạ | Quan sát, chế tạo và khám phá | Khi người chơi chủ động tiếp cận vùng có hiện tượng lạ |

Mỗi vật mới cần có ít nhất một mục đích sử dụng ngay và nguồn cung có thể hiểu được. Khi có nhiều vật cùng công dụng, cho phép thay thế theo nhóm nguyên liệu và mức chất lượng. Mặc định bảo vệ gỗ đạt chuẩn khỏi bị đốt và thiết bị hiếm khỏi bị tháo. Dây, nước và thức ăn cần ít nhất hai cách kiếm độc lập. Cho phép bện tay 3 xơ thành 1 dây. Bản vẽ thiết yếu có cả hướng nghiên cứu, trao đổi hoặc ghép mảnh. Kiện hiếm có thể rút ngắn quá trình.

- **Vật phẩm xếp chồng** có định nghĩa cố định, khối lượng, nhóm lưu kho và giới hạn xếp. Lô hàng giữ số lượng, chất lượng, độ tươi nếu cần và vị trí duy nhất. Dùng trước lô sắp hỏng. Chia hoặc gộp không làm mới tuổi thực phẩm.
- **Dụng cụ và trang bị** có ID riêng, độ bền, chất lượng, người sử dụng và quyền cho mượn. Cân nặng chi phối mang vác. Kiện nặng nhưng nổi tốt có thể kéo dễ hơn một túi sắt nhỏ.
- **Kho** bắt đầu bằng rương và bãi tạm. Dành chỗ cho nước, thực phẩm và cứu hộ. Khi đầy, dừng lấy đồ giá trị thấp. Cho phép chỉ định bãi tiếp nhận mới. Đầu ra của lưới hoặc máy lọc chờ trong thiết bị đến khi được lấy.
- **Công thức** ghi công cụ, nơi thao tác, vật liệu thay thế, thời gian lao động, thời gian chờ, sản phẩm và phế phẩm. Máy lọc chỉ tăng tiến độ trong lúc người vận hành trực tiếp làm việc theo lệnh. Dừng khi thiếu người, vật tư hoặc chỗ nhận.

### Túi đồ cá nhân và chuyến giao hàng

**Mở nhân vật → Túi.** Xem ngay từng vật, số lượng, số ô, tải mang và lý do NPC tiếp tục gom hoặc trở về. Dùng icon kèm số, chạm để xem tên, độ tươi, khối lượng và điểm đến. Túi lớn dùng cách lật trang tại chỗ của HUD. Chỉ hiện biểu tượng trên đầu khi có vấn đề như quá tải hoặc thiếu nước.

**Ví dụ của An** khi vừa nhặt đủ hàng để quay về. Một ô gỗ vụn chứa tối đa 4, một ô dây chứa tối đa 2.

| Nước mang theo | Khẩu phần | Hàng thu gom | Hàng thu gom |
| --- | --- | --- | --- |
| 1 chai đầy | 1 bữa | 4/4 gỗ vụn | 1/2 dây |

Hai ô hàng đã dùng tương đương `(4/4 + 1/2) / 2 = 75%`. An về kho giao 4 gỗ vụn và 1 dây, giữ chai nước và bữa ăn. Chỉ sau khi giao, công trình mới dùng được số hàng đó từ kho. Khi đang mang một món đã được giao đích riêng, ưu tiên giao đúng nơi đã chỉ định.

#### Sức chứa và túi đeo

| Trang bị | Ô dự trữ | Ô hàng | Tổng ô | Gỗ vụn mỗi ô | Giới hạn minh họa nếu chỉ chứa gỗ vụn trong ô hàng |
| --- | --- | --- | --- | --- | --- |
| Chưa có túi | 2 | 2 | 4 | 4 | 8 |
| Túi đai | 2 | 4 | 6 | 4 | 16 |
| Ba lô vải | 2 | 6 | 8 | 5 | 30 |
| Ba lô gia cố | 2 | 8 | 10 | 6 | 48 |

Đây là thông số để thử. Mỗi loại hàng có giới hạn xếp riêng. Ba lô có thể tăng số ô và số món nhỏ mỗi ô. Khối lượng thực mang được còn phụ thuộc sức mạnh, tải của túi và điều kiện bơi. Tính cả đồ ăn, nước, đồ cầm và bản thân túi khi xét đường về. Ván dài, thùng lớn và người cần cứu vẫn phải ôm hoặc kéo riêng. Tránh dùng một ba lô lớn để triệt tiêu lợi ích của tời và dây kéo.

- Chế túi đai tại bàn may từ vải và dây, sau đó có thể chế ba lô và gia cố. Dùng ô **Phụ kiện** và hai model [túi đai, ba lô](avatars.md) đã có ở vị trí `waist` và `back`. Đề xuất chỉ tính một túi đeo tại một thời điểm. Túi đang mặc không chiếm ô hàng. Túi cất trong kho phải rỗng.
- Xem trước số ô và tải sau khi đổi túi. Nếu không đủ, NPC giao bớt hàng trước khi tháo. Nếu túi vỡ giữa chuyến, giữ hàng thừa trên người, khóa nhặt thêm và tìm đường giao an toàn. Khi buộc phải bỏ hàng xuống biển, tạo kiện có thể thu hồi. Nếu NPC qua đời, chuyển hàng sang kiện tại vị trí đó và nhả mọi chỗ giữ.

#### Quy tắc tự gom và trả đồ

1. Trước khi nhận vật, kiểm tra ô phù hợp, giới hạn mỗi ô, tải sau khi nhặt, đích nhận và sức quay về. Gộp vào chồng tương thích trước khi dùng ô trống. Chỉ lấy phần vừa sức của một lô chia được, giữ phần còn lại ở nguồn.
2. Nếu còn đủ sức và có mục tiêu nhỏ gần tuyến về, tiếp tục gom. Giữ từng mục tiêu kế tiếp để người khác vẫn có thể lấy đồ xung quanh. Đề xuất quay về khi đạt **75% dung lượng ô hàng hoặc 75% tải hàng an toàn**. Độ đầy ô hàng bằng tổng tỉ lệ lấp đầy từng ô chia số ô hàng, tính cả ô trống. Hai ô dự trữ được loại khỏi phép tính này.
3. Về sớm khi không còn vật phù hợp, hết chỗ xếp đúng loại, có hàng công trường cần gấp, đang kéo kiện lớn, hết ca, thời tiết đổi, thiếu sức hoặc có lệnh gọi về. Một món đơn lẻ cũng được giao khi hết mục tiêu an toàn. NPC không đứng chờ cho đầy túi.
4. Tới đúng nơi nhận, chuyển hàng một lần, trả vỏ chai, bổ sung đồ dùng rồi mới tìm việc kế tiếp. Nếu kho chính đầy, thử kho được phép khác hoặc bãi tạm. Khi mọi đích đều đầy, giữ hàng, báo lý do và dừng nhận thêm việc gom. Không ghi XP giao thành công trước lúc bàn giao.

#### Ăn uống và tiếp tế

- Hai ô dự trữ lần lượt dành cho nước và thức ăn. Thử mặc định 1 chai và 1 bữa. Cho phép mang 2 chai và 2 bữa khi đi xa nếu đủ tải và nguồn cung. Ngăn nước chứa cả chai đầy và vỏ, uống xong chuyển trạng thái chai tại chỗ. Đồ mang hộ cho một đơn giao có nhãn riêng, không tự lấy làm khẩu phần.
- Khi đói hoặc khát, dùng phần mang theo tại điểm an toàn. Nếu đã hết, về lấy ở nơi cấp phát gần nhất, kết hợp với chuyến giao hàng nếu kịp. Khi nguy cấp thì dừng việc để tiếp tế. Nếu nguồn chung thiếu, ưu tiên người đang cần trước khi người khác tích trữ cho chuyến sau. Chỉ lấy lượng còn thiếu. Nếu kho cạn, báo người chơi và chờ lệnh sản xuất mới hoặc đợt hàng về.
- Lấy 1 chai từ kho còn 10 chai thì kho còn 9, túi có 1. Uống xong kho vẫn có 9 chai đầy, túi có 1 vỏ. Trả vỏ về nơi nhận để tái sử dụng. HUD tách số đang trong kho, đang vận chuyển và phần cá nhân. Dự báo dự trữ tính cả khẩu phần mang theo đúng một lần, phân công sản xuất chỉ dùng hàng sẵn có ở nguồn được phép.

### Kiểm tra sức nuôi sống của bè

Theo [cấu hình mặc định](../config/balance/default.toml), nhu cầu giảm 24 lần mỗi ngày. Mỗi khẩu phần hồi 40. Ở trạng thái đủ kho, ba người cần trung bình `24 × 3 × 8 / 40 = 14,4` phần ăn và `24 × (10 + 9 + 10) / 40 = 17,4` nước mỗi ngày. Một lưới cơ bản cho 8 thức ăn, một máy lọc cho 16 nước. Nếu xóa nghề tự sinh đồ mà giữ nguyên các con số này, mỗi ngày hụt **6,4 phần ăn và 1,4 nước** khi chỉ dựa vào hai công trình đó.

**Một cấu hình để thử**, thay đổi cả kích thước khẩu phần, ngưỡng dùng và sản lượng cùng nhau. Tính bình quân một người ăn hai bữa, uống ba phần mỗi ngày yên biển. Ba người khởi đầu với 12 bữa và 18 nước, vừa hai ngày. Giả sử mỗi ngày người chơi đặt đủ lệnh và nhân công làm xong 8 bữa cùng 12 chai nước. Đây là sản lượng theo kế hoạch, khi không có đơn và nhân công thì sản lượng bằng 0. Có thể tổ chức thành 2 mẻ thức ăn × 4 và 3 mẻ nước × 4. Cho người bơi hoặc làm việc nóng uống nhiều hơn khi thử áp lực.

| Dân số | Dư hoặc thiếu mỗi ngày, cùng công suất | Ý nghĩa |
| --- | --- | --- |
| 3 | +2 bữa, +3 nước | Có thời gian đầu tư và tích trữ |
| 4 | 0 bữa, 0 nước | Sống được khi vận hành đủ, dễ thiếu lúc có sự cố |
| 5 | −2 bữa, −3 nước | Kho 12 bữa và 18 nước cạn sau 6 ngày nếu không đổi cung cầu |

Đây là phép tính dòng vật tư lý tưởng, chưa tính thời gian đi lại, đồ hỏng và bão. HUD nên cho xem **dự trữ còn bao lâu nếu dừng sản xuất** và **chênh lệch sản xuất so với tiêu dùng**. Khi gặp người sống sót, cho xem dự báo sau khi đón họ. Người chơi vẫn được nhận thêm người và tìm cách giải quyết. Không áp trần dân số bằng công suất máy.

### Chống mắc kẹt

Bè ban đầu có điểm câu tay, nơi lọc nước thủ công chậm, chỗ nằm tạm và mạn lấy đồ an toàn. Chúng tranh thời gian lao động với xây dựng. Đảm bảo một nhóm vật liệu cơ bản đi vào tầm với lúc đầu. Các chuyến sau có phân bố theo vùng và khoảng chờ tối đa ở vùng an toàn. Tránh buộc người chơi chờ ngẫu nhiên một cuộn dây hoặc bản vẽ để thoát chết. Gỗ hiếm ở Eo Thép có thể lấy qua trao đổi, tháo dỡ hoặc đổi hướng trôi.

## 7. Hệ nghề và trình độ nghề

**Mỗi người có một hồ sơ riêng cho từng nghề.** Bỏ cơ chế chọn một nghề rồi tài nguyên tự tăng theo đồng hồ. Giữ nghề như một trục phát triển dài hạn, có kinh nghiệm, trình độ, năng lực chuyên môn và kỹ thuật riêng. Một thợ mộc có thể đi cứu người, ăn, ngủ, mang gỗ rồi trở về xưởng mà vẫn là thợ mộc.

| Khái niệm | Ví dụ của Minh | Tác dụng |
| --- | --- | --- |
| Nghề chính | Thợ mộc cấp 10 | Mặc định ưu tiên việc mộc, gợi ý dụng cụ, nhận học việc nếu đủ trình độ |
| Nghề phụ | Thợ trục vớt cấp 4 | Những việc nên nhận khi nghề chính rảnh hoặc nhóm đang thiếu người |
| Hồ sơ nghề khác | Ngư dân cấp 2, cứu hộ cấp 0 | Kinh nghiệm được giữ riêng. Chuyển nghề chính không làm mất cấp |
| Kỹ năng dùng chung | Bơi, quan sát hướng sóng, buộc nút | Cải thiện một thao tác cụ thể trong nhiều nghề |
| Việc hiện tại | Đang mang hai gỗ ra mạn phía nam | Có thể đổi từng phút tùy hoàn cảnh |
| Lệnh của người chơi | Rời xưởng đến sửa máy lọc | Ưu tiên một việc. Áp dụng trình độ tương ứng với việc thực tế |

Cho phép để AI tự chọn hoặc người chơi ghim nghề chính và nghề phụ. Đây là ưu tiên có thể sửa bất kỳ lúc nào. Chỉ định một người làm việc trái nghề không tự thay đổi nghề chính của họ. Người thợ mộc cấp 10 làm cá theo cấp ngư dân của mình. Người đang học nghề vẫn làm được việc sinh tồn cơ bản. Tránh khóa cơ hội sinh tồn vì người giỏi duy nhất ngã bệnh.

### Các nghề riêng

| Nghề | Việc mang lại XP | Khi lên trình độ | Ví dụ kỹ thuật chuyên sâu |
| --- | --- | --- | --- |
| Thợ trục vớt | Móc, buộc, thu hồi và giao vật trôi | Thao tác móc và cố định hàng nhanh, kéo ít hao sức | Buộc hai kiện nhỏ thành một chuyến |
| Thợ mộc | Ghép sàn, dựng khung, sửa bè | Lắp nhanh, sửa được nhiều độ bền mỗi công, ít lỗi gia công | Gia cố chống sóng hoặc làm kết cấu nhẹ |
| Ngư dân | Câu, đặt mồi, thăm và gỡ lưới | Chuẩn bị nhanh, chọn vị trí tốt, giảm cá thoát khi thu lưới | Đọc luồng cá hoặc đánh bắt xa |
| Thợ vận hành | Lọc nước, chạy bơm, chăm thiết bị | Nạp và vệ sinh nhanh, giảm hao vật tư lọc | Vận hành nhiều cụm hoặc tiết kiệm nhiên liệu |
| Nhà nghiên cứu | Phân tích mẫu, đọc và thử bản vẽ | Giảm thời gian phân tích, thu thêm thông tin | Nghiên cứu vật lạ hoặc cải tiến quy trình |
| Đầu bếp | Sơ chế, nấu, phơi và bảo quản | Chế biến nhanh, giảm hỏng, tăng lợi ích bữa ăn | Suất đi biển hoặc bữa ăn nâng tinh thần |
| Thợ dệt và may | Bện dây, đan lưới, may áo | Thao tác nhanh, tăng bền và khả năng cách nhiệt | May đồ lặn hoặc dệt buồm |
| Thợ cơ khí | Chế tạo, bảo trì, sửa máy | Chẩn đoán nhanh, giảm thời gian dừng máy | Tời trục vớt hoặc cơ cấu tự động |
| Người trồng trọt | Ươm, chăm cây, thu hoạch | Tiết kiệm nước, giảm bệnh cây | Cây chịu mặn hoặc cây nguyên liệu |
| Y sĩ | Sơ cứu, điều trị, phục hồi | Cầm máu nhanh, hồi phục tốt hơn, giảm biến chứng | Cứu nạn biển hoặc chăm sóc bệnh dài ngày |
| Hoa tiêu | Đọc dòng, dự báo thời tiết, điều hướng | Dự báo xa và chính xác hơn | Lướt theo dòng hoặc tránh bão |
| Thương nhân | Đàm phán, tổ chức trao đổi | Có thêm phương án thỏa thuận, giữ uy tín | Hợp đồng tiếp tế hoặc ngoại giao |
| Vệ binh | Canh gác, luyện tập, chiến đấu | Phản ứng nhanh, phối hợp phòng thủ tốt | Bảo vệ mạn hoặc hộ tống tàu |

Ưu tiên năm nghề đầu gắn với việc thực sự có trên bè. Bổ sung các nghề khác khi có chuỗi hành động đáng chơi. Vận chuyển thường, ăn, nghỉ, tự vệ và cấp cứu cơ bản là khả năng chung. Một động tác chỉ nhận **một hệ số nghề chính xác định bởi công việc**. Ví dụ đóng vỏ máy dùng mộc, lắp cơ cấu dùng cơ khí, chăm máy dùng vận hành. Không cộng dồn cả ba nghề lên một thao tác.

### Cấp, kinh nghiệm và chuyên môn

Mỗi hồ sơ nghề lưu XP tích lũy, thiên hướng học, kỹ thuật đã học, định hướng chuyên môn và người hướng dẫn nếu có. Cấp tính từ XP. Có thể dùng thử công thức tổng XP để đạt cấp L là `10 × L × (L + 1)`. Cấp 1 cần 20 XP, cấp 5 cần 300, cấp 10 cần 1.100. Cấp đầu dễ cảm nhận, lên cao cần thực hành lâu hơn. Không đặt trần cấp chung cho hành trình. Các tên bậc dưới đây chỉ nhằm giúp người chơi đọc trình độ.

| Cấp nghề tham khảo | Tên bậc | Hướng phát triển |
| --- | --- | --- |
| 0 | Chưa qua học việc | Làm việc cơ bản, có thể học cùng người khác |
| 1–4 | Học việc | Thành thạo thao tác và cách dùng dụng cụ |
| 5–9 | Thợ lành nghề | Mở lựa chọn tối ưu thao tác quen thuộc |
| 10–19 | Chuyên gia | Chọn hướng chuyên sâu, có thể hướng dẫn |
| 20–39 | Bậc thầy | Tạo sản phẩm chất lượng cao hoặc xử lý tình huống khó |
| 40 trở lên | Nghệ nhân | Tiếp tục luyện tập, thử biến thể và truyền kỹ thuật |

Ví dụ một ô sàn đầu tiên hoàn thành đem lại tổng 20 XP mộc cơ bản, chia cho từng thợ theo phần công đã thực hiện. Việc khó, làm cùng thầy và hứng thú có thể tăng XP. Làm lặp lại việc quá dễ cho ít XP hơn nhưng vẫn có tiến bộ. Ghi nhận tại các mốc công hữu ích, giữ dấu đã tính khi đổi thợ, hủy, lưu và tải. Nhặt rồi thả lại, đập rồi sửa cùng một hư hỏng giả tạo, hoặc chỉ đứng cạnh thầy không tạo XP vô hạn. Với vớt đồ, chỉ trao thưởng hoàn tất khi giao hàng thực sự.

**Chuyên môn** cho lựa chọn ngang. Ví dụ thợ mộc theo hướng Đóng bè để lắp sàn và gia cố nhanh, hoặc hướng Mộc tinh để làm đồ nhẹ và bền. Có thể đào tạo lại hoặc học thêm về sau. Tách tri thức của cộng đồng khỏi tay nghề cá nhân. Bè biết bản vẽ máy nâng không có nghĩa ai cũng lắp nhanh như thợ giỏi. Khi thiếu thợ, cho phép người khác làm chậm hơn bằng hướng dẫn, học việc hoặc thuê trợ giúp.

### Tốc độ thực sự khác nhau thế nào?

Đề xuất thử hệ số tốc độ nghề `1 + 0,8 × L / (L + 10)`. Áp dụng cho **phần lao động trực tiếp** của việc đó. Cấp vẫn tiếp tục tăng nhưng riêng hệ số này tiến dần tới 1,8. Khoảng cách di chuyển, dòng biển và thời gian vật lý như phơi cá, chờ nước qua màng lọc được tính riêng.

| Cấp thợ mộc | Tốc độ lao động | Thời gian lắp sàn 20 công | Thời gian làm 100 công |
| --- | --- | --- | --- |
| 0 | 1,00× | 20 giây | 100 giây |
| 5 | 1,27× | 16 giây | 79 giây |
| 10 | 1,40× | 15 giây | 72 giây |
| 20 | 1,53× | 14 giây | 66 giây |
| 40 | 1,64× | 13 giây | 61 giây |

Số giây ở 1× làm tròn lên theo bước mô phỏng, tính bằng hệ số chưa làm tròn, giả định sức khỏe và đồ nghề ngang nhau, không phải chờ vật tư. Nhanh hơn 40% nghĩa là chia thời gian cho 1,4. Chi phí sàn vẫn 4 gỗ và 1 dây. Lưu công tích lũy có phần lẻ, xét đủ các mốc tiêu hao trước khi tăng tiến độ. Nếu đổi người, tính tiếp phần công còn lại bằng tốc độ của người mới.

**AI dùng thời gian dự kiến hoàn thành**, gồm đi tới, lấy đồ, thời gian làm, chờ thiết bị và giao lại. Minh cấp 10 cần đi 8 giây rồi lắp 15 giây, tổng 23. An cấp 0 đứng cạnh mất 20 giây. An có thể là lựa chọn tốt cho một ô khẩn cấp. Với việc 100 công, Minh cần 80 giây còn An cần 100. Khi muốn nuôi thợ mới, chọn “Cho học việc” để chấp nhận chậm hơn. Việc cứu nguy ưu tiên người xử lý kịp. Tránh tính hai lần lợi thế tốc độ nếu đã đưa thời gian hoàn thành vào điểm chọn người.

## 8. Một người dân có gì khác những người còn lại?

**Bốn câu hỏi trên thẻ nhân vật**. Người này có khỏe không? Làm gì tốt? Thích gì, sợ gì? Hiện đang làm gì và tại sao? Các chỉ số chỉ nên xuất hiện khi giúp trả lời một trong bốn câu đó.

### Hạng bẩm sinh, cấp nhân vật và cấp nghề

**Ví dụ thẻ nhân vật** · Linh · Hạng S · LV 14 · Thợ vận hành cấp 9 · Còn 2 điểm thuộc tính. Mở thẻ xem riêng chỉ số gốc, điểm đã đầu tư, hiệu ứng tạm thời và XP của từng nghề. Dấu cộng trên chân dung báo còn điểm, người chơi có thể để dành.

| Trục phát triển | Ai quyết định | Tác dụng |
| --- | --- | --- |
| Hạng bẩm sinh C/B/A/S | Sinh một lần cùng nhân vật | Khoảng chỉ số gốc, kinh nghiệm khởi điểm và tốc độ nhận XP |
| Cấp nhân vật (LV) | Nhận XP từ mọi đóng góp hữu ích | Người chơi tự phân bổ điểm thuộc tính, chọn năng lực chung |
| Cấp từng nghề | Tích lũy từ đúng việc thực hiện | Tốc độ thao tác, chất lượng, điều kiện học kỹ thuật |
| Chuyên môn nghề (class) | Người chơi chọn nhánh | Thay đổi cách thực hiện công việc, mở kỹ năng chủ động và bị động |
| Tính cách, sở thích và trang bị | Cuộc sống, lựa chọn trang bị | Thay đổi lựa chọn của AI và hiệu quả thực tế |

**Quy tắc sinh người mới.** Từ người thứ tư, xác định hạng trước, sau đó sinh độc lập chín thuộc tính gốc trong khoảng của hạng. Chọn hai sở trường để ưu tiên đầu trên của khoảng. Cho phép hai người cùng hạng khác nhau cả về phân bố chỉ số, nghề quen, sở thích và tính cách. Định danh và kết quả được chốt ngay lần đầu người đó xuất hiện, trước khi người chơi quyết định cứu. Tải lại hay gặp lại vẫn là cùng người. Ba người đầu dùng hồ sơ cố định như đã định, hiển thị nhãn Sáng lập nếu chỉ số nằm ở nhiều khoảng khác nhau.

| Hạng | Xác suất thử | Mỗi chỉ số gốc | XP nhân vật ban đầu của người trưởng thành được cứu | XP nhận từ cùng lượng công hữu ích |
| --- | --- | --- | --- | --- |
| C | 50% | 1–2 | 0–19 | 100% |
| B | 32% | 3–4 | 20–39 | 110% |
| A | 15% | 5–7 | 40–59 | 125% |
| S | 3% | 8–10 | 60–79 | 150% |

**Cam kết so sánh.** Mọi chỉ số gốc của S đều cao hơn A. Cùng một đóng góp đáng giá 100 XP gốc, S nhận 150 và A nhận 125. Tính hệ số hạng đúng một lần cho từng quỹ XP nhân vật và XP nghề, giữ phần lẻ qua các hành động nhỏ. XP ban đầu dành cho người trưởng thành, trẻ sinh trên bè bắt đầu cùng LV 1 và được hưởng hệ số học của hạng. Nếu triển khai di truyền, ưu tiên giá trị gần cha mẹ trong khoảng của hạng đã sinh.

Một người A lâu năm có thể vượt người S mới đến về tổng XP, cấp nghề hoặc chỉ số sau phân bổ. Tách số gốc khỏi phần đầu tư và hiệu ứng trang bị giúp người chơi thấy rõ lợi thế bẩm sinh lẫn thành quả rèn luyện. Hạng không nhân thêm trực tiếp vào tốc độ sản xuất vì thuộc tính và tiến độ học đã tạo lợi thế. AI căn cứ vào khả năng làm xong việc và yêu cầu an toàn, tránh bỏ mặc người hạng thấp.

**Rủi ro khi chơi dài.** Với tỉ lệ 3% mỗi lần gặp độc lập, sau 20 người xác suất gặp ít nhất một S chỉ khoảng 46%. Theo dõi số lần gặp trong thực tế trước khi chốt. Mọi hạng đều có thể học mọi nghề và tự lo nhu cầu thiết yếu. Cho phép người chơi đào tạo cả nhóm thay vì phải tìm bằng được người S.

### Lên cấp và tự phân điểm

- Bắt đầu LV 1. Thử ngưỡng lên cấp kế tiếp là `100 + 25 × (LV − 1)` XP. Giữ phần dư khi lên cấp. Mỗi LV mới nhận **2 điểm thuộc tính**. Mỗi 5 LV, ở LV 5, 10, 15…, nhận **1 điểm kỹ năng chung**. Điểm kỹ năng nghề nhận riêng từ nghề đó, mỗi 5 cấp nghề.
- XP nhân vật đến từ hoàn thành việc hữu ích như giao kiện, chế tạo, thi công, cứu hộ và nghiên cứu. XP nghề theo công được xác nhận của đúng nghề. Ví dụ một chai có ngân sách 4 XP nhân vật và 8 XP vận hành trước hệ số hạng. Thợ A làm trọn chai nhận 5 và 10, thợ S nhận 6 và 12. Người chỉ mang chai về kho nhận phần thưởng vận chuyển riêng nếu có. Tách một lệnh 10 chai thành 10 lệnh không tạo thêm XP.
- Người chơi xem trước tác dụng rồi xác nhận. Ví dụ cộng 2 Khéo léo cho thợ mộc hoặc 1 Sức bền và 1 Nhanh nhẹn cho người thu hồi. AI không tiêu điểm. Cho phép lưu mẫu phân điểm khi dân đông, chỉ áp dụng khi người chơi bật cho đúng người hoặc nhóm. Luôn giữ lựa chọn tự phân từng lần.
- Để phù hợp hành trình dài, tách điểm đã đầu tư khỏi nền 1–10. Thử mức cộng hiệu dụng `10 × p / (20 + p)` khi đã đầu tư p điểm vào một thuộc tính, tính từ tổng điểm thay vì làm tròn mỗi lần. Ví dụ 5 điểm cho +2, 20 điểm cho +5. Hiển thị mức tăng kế tiếp và tác dụng cụ thể. Cho phép đổi cách phân bổ qua huấn luyện sau này, không đổi hạng hay xóa nghề.
- Lưu số điểm đã cấp, còn dư, đã phân, kỹ năng đã học và nhánh đang dùng. Máy chủ kiểm tra điều kiện, tổng điểm và phiên bản hành trình khi xác nhận. Không hiện hộp thoại bắt buộc hay tạm dừng game khi lên cấp.

### Cây kỹ năng và chuyên môn nghề

Dùng một cây chung có các hướng Sinh tồn, Thể lực và Phối hợp. Mỗi nghề có cây riêng. Mốc nghề 5 cho một kỹ thuật nền, 10 mở chọn nhánh, 15 mở nâng cao. Các điều kiện áp dụng cho nhân vật học kỹ năng, toàn bộ thế giới vẫn phát triển tự do. Kỹ năng bị động có tác dụng khi đúng việc. Kỹ năng chủ động cần người chơi ra lệnh hoặc cho phép AI sử dụng theo chính sách.

| Nghề | Nền ở cấp 5 | Nhánh thứ nhất ở 10 → 15 | Nhánh thứ hai ở 10 → 15 |
| --- | --- | --- | --- |
| Vận hành | Đọc đồng hồ, báo trước thiếu vật tư | Kỹ thuật viên lọc → thao tác nhanh hơn, giảm hao máy | Chuyên viên bảo trì → phát hiện sự cố, sửa tại chỗ |
| Mộc | Đo cắt chuẩn | Thợ đóng bè → ghép nhanh, gia cố mạn | Thợ mộc tinh → đồ nhẹ, tăng độ bền |
| Trục vớt | Buộc kiện an toàn | Thợ lặn → kiểm tra xác chìm, tìm lối lên | Cứu hộ → ném phao chính xác, dìu người |
| Ngư dân | Đọc dấu cá | Câu xa → chọn mồi, săn cá lớn | Thợ lưới → thu lưới nhanh, giảm cá thoát |

Chọn nhánh theo từng nghề. Khi đổi nghề chính, giữ cây đã học của nghề trước. Nếu đổi nhánh trong cùng nghề, hoàn điểm nút phụ thuộc theo quy tắc đào tạo lại. Khi cây hiện có đã học đủ, giữ điểm dư cho kỹ thuật mở rộng. Kỹ năng không tự tạo đơn, tăng số lượng đã duyệt hay tiêu nguyên liệu ngoài dự toán.

**Nguồn tham khảo.** Tài liệu [Hunter của Evil Hunter Tycoon](https://evilhunter.zendesk.com/hc/en-us/articles/360039882831-Hunter) mô tả việc tính hạng từ điểm chỉ số và kỹ năng theo class. [Hunter Traits](https://evilhunter.zendesk.com/hc/en-us/articles/360039482612-Hunter-Traits) trình bày cách dùng điểm để chọn năng lực. Thế giới nước vô tận của Vũ đề xuất sinh hạng trước, tách cấp nhân vật và nghề, cho phân điểm trong cùng một vòng đời liên tục. Tỉ lệ, công thức và cây nghề trong tài liệu này là đề xuất riêng.

### Thuộc tính gốc

Dùng thang 1–10 cho nền bẩm sinh. Trang bị, điểm phân bổ, thương tích và hoàn cảnh tạo giá trị hiệu dụng. Hình thể và giới tính không quyết định thuộc tính.

| Chỉ số | Tác động khi sinh tồn | Tác động mở rộng |
| --- | --- | --- |
| Sức mạnh | Tải mang, kéo, nâng vật cồng kềnh | Cận chiến, cứu người, kéo tời |
| Sức bền | Quỹ sức hoạt động, chi phí bơi dài, hồi sức | Chống kiệt sức, hành quân |
| Khéo léo | Buộc dây, chế tác, độ chính xác khi sửa | Dùng vũ khí và thao tác y tế |
| Nhanh nhẹn | Di chuyển, leo bè và đổi vị trí | Né tránh, phản ứng |
| Quan sát | Phát hiện vật sớm, đánh giá kiện, nhận ra nguy hiểm | Trinh sát, phát hiện phục kích |
| Tư duy | Học kỹ thuật, thử nghiệm và tìm nguyên nhân hỏng | Giải mã, tối ưu quy trình |
| Ý chí | Chịu hoảng sợ, phục hồi sau sự cố | Giữ bình tĩnh khi chiến đấu |
| Giao tiếp | Trấn an, dạy nghề và phối hợp | Thương lượng, lãnh đạo, ngoại giao |
| May mắn | Cơ hội nhỏ phát hiện ngăn phụ hoặc tận dụng phế phẩm | Tìm đồ hiếm, biến cố đặc biệt |

**Giới hạn may mắn.** Nội dung chính của kiện xác định khi sinh. Nếu có ngăn bí mật, dùng một lần kiểm tra được lưu theo ID kiện và người thực sự mở. Không lắc lại khi đổi người giữ chỗ, tải lại hoặc chuyển trang. May mắn không nhân đôi tài nguyên thường và không thay thế kỹ năng.

### Trạng thái, kỹ năng và kết quả

| Lớp | Dữ liệu | Cách phát triển |
| --- | --- | --- |
| Sinh tồn | HP, no, nước, sức tức thời, ngủ, tinh thần | Biến đổi liên tục, hiển thị 0–100% cho dễ đọc |
| Cơ thể | Ướt, lạnh, nóng, đau, vết thương, bệnh, khả năng sử dụng tay chân | Phát sinh theo tình huống. Chấn thương chân có thể cấm bơi xa nhưng vẫn làm bàn nghiên cứu |
| Nghề | Cấp và XP độc lập cho từng nghề ở mục 7 | Thực hành, học nghề và chuyên môn hóa |
| Kỹ năng chung | Bơi, giữ thăng bằng, buộc nút, sơ cứu cơ bản, phối hợp | Tăng qua hành động có ích trong nhiều nghề |
| Kết quả tính ra | Tải tối đa, thời gian lấy đồ, vận tốc có tải, quãng về an toàn, chất lượng chế tác, độ chính xác | Tính từ thuộc tính, tay nghề, công cụ, sức khỏe và môi trường. Cho xem yếu tố đang làm giảm hiệu quả |
| Phiêu lưu và chiến đấu | Dùng chung LV nhân vật, ATK, DEF, khả năng né và năng lượng dị thường | Dùng chung HP và các thuộc tính nền. Chỉ hiện năng lượng dị thường khi có hiện tượng liên quan, giữ bí mật mở đầu |

Tốc độ cuối cùng bằng **tốc độ cơ bản × hệ số nghề × hệ số thuộc tính liên quan × dụng cụ × tình trạng**. Đề xuất cho khéo léo của thợ mộc hệ số `1 + 0,03 × (khéo léo − 5)`. Thợ mộc cấp 10 khéo 7, tay không và khỏe đạt 1,484 lần tốc độ chuẩn. Công trường 20 bước cần 14 bước lao động. Chỉ áp dụng kỹ năng chung vào chặng nó thực sự ảnh hưởng, ví dụ bơi khi xuống nước. Mỗi thuộc tính có một vai trò chính để tránh khuếch đại trùng.

### Tính cách, ký ức và quan hệ

| Đặc điểm | Hành vi có thể nhìn thấy | Đánh đổi |
| --- | --- | --- |
| Tháo vát | Tận dụng vật liệu thay thế được phép, thích sửa đồ | Bỏ thêm thời gian tách phế phẩm |
| Dẻo dai | Hồi sức tốt sau chuyến dài | Vẫn phải kiểm tra tải và đường về |
| Tò mò | Ưu tiên khảo sát đồ lạ khi việc thiết yếu đã đủ | Dễ dành thời gian khám phá hơn việc thường |
| Cẩn trọng | Chọn đường về gần và giữ nhiều sức dự phòng | Có thể bỏ lỡ kiện đi ngang |
| Cầu toàn | Thành phẩm tốt, thiết bị bền hơn | Chậm ở bước hoàn thiện, có thể tắt chế độ làm kỹ trong khẩn cấp |
| Sợ biển sâu | Thích móc và lưới, ngại ra xa | Cần đi cùng người tin cậy để luyện bơi |
| Vị tha | Tự đến chăm sóc người bị thương | Dễ chậm việc riêng |
| Ưa giao tiếp | Nhanh phục hồi tinh thần khi ăn chung | Khó chịu khi trực một mình lâu |

Mỗi người có 1–3 đặc điểm tương thích, một sở thích và một thiên hướng học. Lưu ký ức có nguyên nhân, cường độ và thời điểm suy giảm. Ví dụ Hải cứu An khỏi dòng xiết, An tăng niềm tin vào Hải và tạm thời sợ bơi xa. Một số chuyến an toàn cùng Hải có thể giúp hồi phục. Chỉ cập nhật quan hệ khi có tương tác có nghĩa. Tránh lưu ma trận mọi cặp dân ở mọi nơi. Người mới có thể mang kinh nghiệm từ cộng đồng khác. Thế hệ sau có thể học từ người lớn tuổi nếu người chơi theo hướng phát triển dân số.

### Ba người ban đầu để thử

| Người | Thế mạnh đề xuất | Tự chọn khi mọi việc đều an toàn |
| --- | --- | --- |
| Minh · Tháo vát | Thợ mộc 3, trục vớt 2. Khéo 7, sức mạnh 6 | Nhặt sát mạn, dựng sàn, sửa máy. Thay thưởng gấp đôi mặc định bằng khả năng tận dụng vật liệu |
| An · Dẻo dai | Ngư dân 3, trục vớt 2. Bền 8, nhanh 6, bơi tốt | Đón kiện, ra lưới, cứu hộ. Tự nghỉ trước khi thiếu sức về |
| Hải · Tò mò | Nghiên cứu 3, vận hành 2. Tư duy 8, quan sát 7 | Theo dõi vật lạ, thu nước, học bản vẽ. Vẫn xây được khi chỉ định |

Giữ lý lịch ba người ổn định giữa các tài khoản. Thuộc tính chưa nêu có thể bắt đầu ở 5, nghề chưa học ở cấp 0. Cấu hình này dành cho hành trình mới. Tránh ràng buộc năng lực vào vị trí trong mảng nhân vật.

## 9. Trang bị gắn với công việc

Giữ **5 ô gameplay**, ánh xạ sang các lớp model của [trang phục hiện có](avatars.md). Một ô thân có thể phối nhiều lưới áo và quần. Vật đang mang, dây kéo và tư thế cầm là trạng thái tạm thời riêng.

| Ô | Lựa chọn | Quyết định |
| --- | --- | --- |
| Đầu | Nón lá, kính lặn, mũ bảo hộ | Chống nắng, nhìn dưới nước hoặc bảo vệ |
| Thân | Đồ nhẹ, áo ấm, áo phao, áo giáp | Giảm lạnh, tăng khả năng nổi hoặc chịu đòn với tải cao |
| Chân | Dép, ủng bám sàn, chân vịt | Đi sàn ướt nhanh hơn hoặc bơi tốt hơn |
| Tay | Móc, búa, cần câu, dao, vũ khí | Mở thao tác hoặc đổi cách thực hiện |
| Phụ kiện | Túi đai, ba lô, dây an toàn, còi, la bàn | Mang thêm, tự cứu hoặc phát hiện nguy hiểm |

- Dụng cụ thường thuộc kho chung, tự mượn và trả. Trang bị cá nhân có thể ghim. Đồ hiếm chỉ giao theo lệnh. So sánh lợi ích của việc đổi đồ với quãng đường lấy và trả. Tránh tháo mặc qua lại sau từng thao tác.
- Tách chất lượng chế tạo, độ hiếm, độ bền còn lại và khả năng sửa. Dùng món có độ bền thấp cho việc ngắn an toàn. Không xuất phát nếu áo phao sắp hỏng giữa đường. Cảnh báo ở 20% để tạo việc sửa.
- Theo định hướng hiện có, đồ thường hết bền sẽ mất. Đề xuất ngoại lệ cho đồ hiếm, chuyển sang hỏng chờ sửa để bảo toàn lịch sử món đồ. Cần duyệt thay đổi này riêng. Giữ khả năng làm thủ công với việc thiết yếu.

## 10. Điều khiển và phản hồi trên PC, điện thoại

Áp dụng [quy chuẩn HUD](hud.md). Bảng dưới đây mô tả các quyết định dự kiến theo đối tượng. Khi hiện trong game, dùng lưới hình, chân dung và dấu trạng thái. Chỉ mở lệnh sau khi tính năng đã được duyệt và máy chủ hỗ trợ. Xem [luật DEV](gameplay.md#chơi-trên-dev) để biết phạm vi hiện tại.

| Chạm vào | Nhìn thấy trước | Có thể làm |
| --- | --- | --- |
| NPC | Chọn trên bè thấy ⓘ, trong Thành viên thấy thẻ chân dung | Mở nhân vật 3D, thanh chỉ số và các tab. Khi triển khai cấp nhân vật, trang bị và cây kỹ năng, xem chi tiết qua từng huy hiệu, ô hoặc nút nhánh |
| Túi của NPC | Lưới chồng vật phẩm, ô đã dùng, tải | Chạm món để xem số lượng, mục đích mang và đích giao. Khẩu phần dùng chung lưới |
| Vật trôi | Loại ước đoán, thời gian còn trong tầm, người nhận | Ưu tiên, chỉ định, bỏ qua |
| Công trường | Tiến độ, thợ, vật tư đã lắp và món đang chờ | Đổi ưu tiên, gọi thợ, xem tuyến cấp hàng, hủy |
| Công trình sản xuất | Lệnh đang chạy, sản lượng, phần trăm và thợ | Chọn công thức, số lượng, kiểm tra dự toán, duyệt, tạm dừng hoặc đổi người |
| Kho | Ô hình và số lượng dùng được | Chạm món để xem phần đã giữ, nơi chứa và dự trữ. Đặt mức tối thiểu hoặc nơi nhận nếu đã mở chức năng |
| Chân dung báo nguy | Nguyên nhân và hành động cứu phù hợp | Gọi về toàn bộ, cử cứu hộ, thả phao |

Chọn người rồi chọn đích hoặc chọn đích rồi chọn người đều ra cùng một lệnh. Chạm để mở chi tiết và ra lệnh. Nhấn giữ chỉ hiện gợi ý. Trên điện thoại ưu tiên thao tác chạm, không phụ thuộc rê chuột. Chỉ hiện biểu tượng trên đầu nhân vật khi được chọn hoặc có nguy hiểm. Giữ thanh lệnh gọn, cơ chế lật trang tại chỗ, thời gian vẫn chạy khi đọc bảng. Cảnh báo gộp theo nguyên nhân, chẳng hạn một cảnh báo “Thiếu 2 dây” thay cho ba cửa sổ thợ đang rảnh.

**Ví dụ phân công theo nhóm.** Chọn hình công việc, chạm các chân dung để lập nhóm rồi chọn một trong ba trạng thái Ưu tiên, Có thể hoặc Tránh. Đánh dấu người đã chọn bằng dấu kiểm. Khóa các trường hợp bị cấm vì an toàn, chạm để xem lý do. Chỉ áp dụng sau khi duyệt nhóm. Khi có nhiều đội, dùng trang chân dung và mẫu nhóm đã lưu.

## 11. Kỹ thuật và hành trình đang chơi

### Ranh giới đề xuất

| Khu vực | Trách nhiệm |
| --- | --- |
| `crates/simulation/src/items/` | Định nghĩa, lô hàng, vị trí, quyền sở hữu, giao nhận và công thức |
| `crates/simulation/src/ocean/` | Dòng tương đối, vật trôi, cửa sổ đón, tuyến bơi, thời tiết |
| `crates/simulation/src/crew/` | Hồ sơ, nhu cầu, kỹ năng, trang bị, ký ức, vận động |
| `crates/simulation/src/work/` | Sinh yêu cầu, phân việc, giữ chỗ, ngắt, tiếp tục và mã lý do |
| `crates/simulation/src/construction.rs` | Giữ nghiệp vụ tiến độ. Tách phần tìm đường dùng chung sang mô-đun điều hướng khi thêm tuyến lấy hàng |
| `config/` | ID ổn định cho vật phẩm, công thức, cân bằng, tính cách và nhóm rơi theo vùng. Kiểm tra dữ liệu trùng, tham chiếu thiếu và vòng công thức lúc nạp |
| `web/src/scene/`, `models/`, `vfx/`, `ui/canvas/` | Nội suy đường đi, diễn hoạt lấy đồ và bơi, biểu tượng, lệnh, âm thanh phản hồi |
| Lưu trữ | PostgreSQL giữ dữ liệu có phiên bản. Khi dữ liệu lớn, tách vùng, lịch sử và phần thay đổi sau khi đo dung lượng và thời gian ghi |

Các đường dẫn mới là gợi ý tổ chức khi triển khai. Giữ mã đơn giản cho hành trình ít người. Chưa có lý do để dùng dịch vụ AI bên ngoài cho quyết định từng bước.

### Nhịp chạy và hiệu năng

- Giữ một đồng hồ mô phỏng. Mỗi bước xử lý đầu vào, dịch chuyển tương đối, nhu cầu và nguy hiểm, xác minh chỗ giữ, phân việc cần thiết, thực thi và phát sự kiện. Khi lệnh tiến nhiều bước, xử lý từng bước theo cùng thứ tự. Tình huống đồng thời có quy tắc ID ổn định.
- Di chuyển logic theo bước, kiểm tra cắt nhau trên đoạn đường để vật trôi nhanh không lướt qua tay. Client nội suy giữa các vị trí và động tác. Thử chia nhỏ bước chỉ cho chuyển động nếu cần. Thời gian tạm dừng, tăng tốc, FPS và kích thước màn hình không được đổi kết quả.
- Khi có việc mới, người rảnh hoặc biến cố, cập nhật các ứng viên liên quan. Xét nguy hiểm mỗi bước. Có thể rải đánh giá việc thường qua 3–5 bước, tránh quét toàn bộ người × vật × công trình cho mỗi khung hình. Dùng khoảng cách ước lượng trước, tìm đường thật cho vài phương án tốt nhất. Vô hiệu hóa tuyến cũ khi sàn hoặc lối lên thay đổi.
- Lúc đầu chỉ mô phỏng chi tiết quanh bè. Đo chi phí với 3, 12, 50, 100 người và nhiều vật trôi. Theo dõi thời gian mô phỏng p95, số lần tìm đường, kích thước phản hồi, thời gian ghi DB và khung hình mobile. Khi cần, thay gửi toàn bộ hành trình mỗi lần bằng phần thay đổi có phiên bản cùng khả năng tải lại đầy đủ.
- Hạm đội và phe ở xa dùng tổng lượng cung cầu, chuyến hàng và thời gian đến. Khi tới gần khôi phục chi tiết từ cùng số dư, người, rủi ro và lô hàng. Tránh cộng sản lượng hai lần. Lưu lịch sử quan trọng, gộp bản ghi lặp, tách dữ liệu khu vực đã rời khỏi bộ nhớ. Rà soát giới hạn bộ đếm thời gian và ID khi chuyển định dạng lưu cho hành trình dài.

### Chuyển đổi an toàn

1. Thử trên bản sao DB DEV, có sao lưu và đường quay lại. Giữ nguyên bản production. Dùng chung gameplay, chỉ chỉnh cân bằng thử qua cấu hình DEV và công cụ quản trị hiện có.
2. Thêm bộ đọc cho các định dạng cũ 1 và 2. Dự kiến ghi định dạng mới khi lưu lần tiếp theo. Đổi thứ tự ID cũ bị cấm. Dùng bảng ánh xạ rõ ràng cho sáu mục cũ, giữ số lượng, tri thức, công nghệ và Nhật ký. Khi đổi đơn vị khẩu phần phải kiểm tra giá trị dự trữ tương đương, không âm thầm giảm số ngày sống được.
3. Ba người cũ có ID bền vững và hồ sơ cố định. Ánh xạ bốn XP cũ theo thứ tự trục vớt, ngư dân, vận hành và nghiên cứu. Giữ cấp đã đạt, chuyển phần XP dư theo tiến độ tương đương, lưu lại XP gốc để đối chiếu. Nghề đang chọn thành ưu tiên ban đầu, nghỉ thành trạng thái nghỉ. Bảo toàn sức khỏe, phần việc đã làm và mọi công trường dở dang. Chuyển thợ đúng người, giữ chi phí gốc và số đã dùng. Tính lại đường về điểm đứng hợp lệ.
4. Chuyển các vị trí đang có đồ thành vật trôi gần bè, giữ thời gian còn lại của vị trí đã vớt trong đợt sinh chuyển tiếp. Giữ số lần vớt và manh mối. Sau chuyển đổi, ghi nhận lần thu hồi thứ ba khi giao thành công. Cập nhật nhiệm vụ gợi ý, picking, âm thanh, hiệu ứng và từ chối lệnh nhận thẳng kiểu cũ trên máy chủ.
5. Khởi tạo túi trống cho bản lưu cũ rồi để NPC lấy khẩu phần từ kho thực. Ghi nhận đích, hành động, đồ đang cầm, từng lô trong túi, mục đích sử dụng, vỏ chai, túi đeo, tiến độ, điều kiện giữ chỗ và trạng thái sinh ngẫu nhiên. Sau khi tải, dựng lại các chỉ mục tạm và kiểm tra tính duy nhất. Không tạo lại vật đã nhập kho. Đảm bảo CLI DEV, kiểm tra phiên bản và xử lý xung đột bản lưu cũ vẫn hoạt động.

## 12. Thứ tự làm và cách biết đã chơi được

Theo [lộ trình tám giai đoạn](roadmap.md#các-mốc-đề-xuất), thử lần lượt chuyến vớt đầu tiên (1–2), điều phối xây dựng và máy lọc (3–4), sinh tồn bằng lệnh sản xuất và sinh hoạt của dân (5), sau đó phát triển dân cư, trang bị và cây nghề (6–8). Lộ trình ghi rõ điều kiện thay từng cơ chế demo. Các tình huống dưới đây áp dụng xuyên suốt khi phần tương ứng đã có trên DEV.

### Các thử nghiệm trước khi phát hành

- Thử giá trị biên của từng cặp hạng liền kề, sinh lại cùng người sau tải, cộng XP lẻ, chia đơn, lên nhiều cấp cùng lúc, gián đoạn lúc xác nhận điểm và đổi nghề. Kiểm tra chỉ số gốc, điểm chưa tiêu và các nhánh phụ thuộc.
- Cho máy đứng 480 bước không lệnh, sau đó có đơn nhưng không thợ. Cả hai đều phải cho 0 chai. Đổi thợ ở 36%, thử thiếu từng đầu vào, đầy chỗ nhận, lưu trước và sau mỗi mốc, hủy khi đã lắp chai. Với đơn 10 chai hoàn thành, đúng 10 bộ đầu vào và 10 sản phẩm dù giao nhiều chuyến.
- Chạy mô phỏng không đồ họa với cùng hạt giống, so sánh lệnh 12 bước với 12 lệnh một bước trên trạng thái game. Kiểm tra lưu rồi tải giữa lúc kéo, chế tác, thi công và chết khi mang đồ.
- Thử túi đầy một phần, còn ô nhưng quá tải, nhiều ô gần trống nhưng không xếp vừa loại mới, kho đầy, hết nước, giành chai cuối, đổi túi nhỏ và hỏng túi giữa biển. Tải lại giữa lúc gom, uống và giao. Kiểm tra mọi món có đúng một nơi chứa, vỏ chai được giữ và khẩu phần cá nhân không bị trả cùng hàng.
- Cho nhiều người tranh một vật, một suất ăn, một chỗ ngủ và một móc. Kiểm tra không âm kho, không có hai chủ, tổng nhập trừ tổng dùng và mất bằng tồn thực gồm hàng trên tay và trong túi. Hủy việc ở mọi chặng phải hết chỗ giữ không hợp lệ.
- Kiểm tra mạn bị xây kín, vật trôi qua góc bè, đổi dòng giữa chuyến, người cuối cùng bị thương, kho đầy, hết dây, đóng game và tải lại. Có hành động cứu hoặc giải thích cụ thể khi bị chặn.
- Mô phỏng nhiều hạt giống trong 30, 300 và 3.000 ngày để phát hiện cạn tài nguyên bắt buộc, tăng trưởng mất kiểm soát, kẹt việc và phình dữ liệu. Đo thời gian nhàn rỗi, quãng đi tay không, thiếu nước, số lần đổi việc, sản lượng thực và tỉ lệ quay về. **Đây là thời lượng kiểm thử**, trò chơi không có giới hạn ngày.
- Trên PC, điện thoại dọc và ngang, thử cùng một hành trình. Kiểm tra điều người, thao tác một tay, độ rõ khi thu nhỏ, animation bơi có tải, đổi người giữa chừng, lưu và đường dẫn về bè.

**Nên thử trước tiên** một tình huống trọn vẹn với ba người, một kiện hàng có thật và một công trường thiếu gỗ. Đây là phép thử đồng thời cho quyền điều phối, chuyển động, AI, quyền sở hữu vật tư và lưu hành trình. Khi xem cảnh đó, người chơi cần hiểu được ai đang làm gì, vì sao và họ sẽ làm gì tiếp.
