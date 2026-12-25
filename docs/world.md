# Bối cảnh, thế giới và định hướng thiết kế

[Trang chính](../README.md) · [Luật chơi hiện tại](gameplay.md) · [Lộ trình phát triển](roadmap.md) · [Kiến trúc](development.md)

Tài liệu này tổng hợp khái niệm trò chơi, bối cảnh, bí mật cốt truyện, định hướng mỹ thuật và các nguyên tắc xây dựng xuyên suốt của **Biển Vô Tận**, đồng thời phân biệt rõ phần đã có ở bản `0.1.0` với phần nằm trong tầm nhìn mở rộng.

## 1. Khái niệm trò chơi

**Biển Vô Tận** là game web (chơi trên cả PC và điện thoại) thuộc thể loại **sinh tồn – quản lý cộng đồng trên biển**, lấy cảm hứng từ vòng lặp sinh tồn trên bè (*Raft*) kết hợp chiều sâu quản lý con người (*RimWorld*), và mở rộng dần sang khám phá lãnh thổ, ngoại giao/đụng độ phe phái và chiến đấu trên đại dương.

Trò chơi phát triển theo từng mốc nhỏ có thể chơi và kiểm chứng độc lập, thay vì nhồi toàn bộ hệ thống ngay từ đầu.

## 2. Bối cảnh và cốt truyện

### Khởi đầu trước mắt người chơi

Một ngày nọ, thế giới hứng chịu trận mưa lớn kéo dài chưa từng thấy. Đại Hồng Thủy nhấn chìm toàn bộ đất liền, xóa sạch mọi ranh giới cũ. Khi mưa vừa ngớt, một nhóm nhỏ người sống sót gom những mảnh gỗ cuối cùng từ ngôi nhà đổ nát, buộc thành một chiếc bè nhỏ giữa mênh mông biển nước.

Không có bản đồ hoàn chỉnh, không biết ngoài kia còn ai sống sót hay vì sao nước không bao giờ rút. Việc đầu tiên là giữ cả nhóm không chết khát, chết đói, vớt những gì còn trôi nổi và mở rộng chiếc bè thành nơi nương náu vững chắc.

### Bí mật thế giới (dành cho người phát triển)

> Trận Đại Hồng Thủy không phải thiên tai thông thường: nó tràn sang từ **một chiều không gian khác**, cuốn và **hòa nhập hành tinh vào một thế giới vô tận là nước**.

Sự thật này **không được kể thẳng ở màn mở đầu**. Người chơi tự ghép nối qua các hiện tượng dị thường trong hành trình:

| Thời điểm (bản `0.1.0`) | Manh mối trong Nhật ký | Gợi mở cho tuyến truyện sau |
| --- | --- | --- |
| Bắt đầu ván (`lib.rs`) | *"Mưa cuối cùng đã tạnh. Ba người sống sót ghép những mảnh gỗ của căn nhà cuối cùng thành một chiếc bè. Không còn đất liền trong tầm mắt."* | Thiết lập hoàn cảnh sinh tồn tức thời |
| Lần vớt thủ công thứ 3 (`salvage.rs`) | *"Dưới đáy thùng có dòng chữ khắc ngược. Có lẽ còn những người khác ngoài kia."* | Dấu vết từ các nhóm sống sót khác hoặc vật thể bị bẻ ngược khi giao thoa chiều không gian |
| Nửa đêm ngày 1, bước 320 (`production.rs`) | *"Nửa đêm. La bàn quay không ngừng. Dưới đáy biển có ánh đèn của một thành phố lạ."* | Từ trường dị thường và tàn tích/công trình ngoại lai nằm sâu dưới mặt nước |
| Học **Giải mã tín hiệu** (`lib.rs`) | *"Giải mã tín hiệu lạ. Cơn mưa đến từ một vùng biển ngoài thế giới này. Đã mở hải trình mới."* | Xác nhận nguồn gốc liên chiều của Đại Hồng Thủy và mở đường ra vùng biển xa |

## 3. Cộng đồng sống sót và nhân vật

### Ba thành viên khởi đầu (đã có ở `0.1.0`)

| Nhân vật | Tính cách / Lợi thế hiện tại | Nghề mở đầu | Vai trò trong nhóm |
| --- | --- | --- | --- |
| **Minh** | *Tháo vát* · Vớt được gấp đôi vật liệu | Vớt đồ | Chủ lực gom gỗ, dây, kim loại để mở rộng bè sớm |
| **An** | *Dẻo dai* · Lâu khát hơn | Câu cá | Giữ nhịp nguồn thực phẩm và sức bền cho nhóm |
| **Hải** | *Tò mò* · Nghiên cứu nhanh hơn | Nghiên cứu | Tích lũy tri thức, giải mã tín hiệu và dẫn đường khám phá |

### Chiều sâu nhân vật hướng tới

Mỗi thành viên dần phát triển thành một cá thể có đời sống riêng trên bè:
- **Chỉ số & trạng thái**: sức khỏe, độ no, mức nước (đã có); mở rộng thêm giấc ngủ, tinh thần, chấn thương, bệnh tật.
- **Tính cách & quan hệ**: ảnh hưởng đến hiệu suất làm việc, phản ứng khi thiếu thốn, mâu thuẫn hoặc gắn kết giữa các thành viên.
- **Nghề & kỹ năng**: lên cấp theo kinh nghiệm (hiện tối đa cấp 5), mở khóa kỹ năng chuyên sâu và dụng cụ nâng cao.

## 4. Thế giới mở rộng theo từng lớp

### Các vùng biển hiện có (`0.1.0`)

| Vùng biển | Đặc trưng | Giá trị chiến lược |
| --- | --- | --- |
| **Biển Lặng** | Mặt nước êm, sắc biển trong xanh | Vùng khởi đầu an toàn để ổn định nước, thức ăn và sàn bè |
| **Rừng Chìm** | Tán cây ngập nước, nhiều mảnh gỗ trôi | Thưởng thêm gỗ mỗi lần vớt, phục vụ mở rộng sàn và công trình |
| **Eo Thép** | Xác tàu và phế liệu kim loại | Thưởng thêm kim loại mỗi lần vớt, phục vụ nâng cấp và nghiên cứu |

### Các tầng nội dung trong tầm nhìn dài hạn

1. **Sinh tồn, xây dựng và quản lý bè**: Tự chủ nước, thức ăn, tối ưu bố trí sàn bè hữu hạn, phân công công việc, nghiên cứu công nghệ mới và nâng cấp công trình.
   - **Hệ thống nâng cấp cấp độ bè (định hướng tương lai, chưa triển khai code gameplay)**:
     - **Bè Cấp 1 (Bè ghép sơ khai — đang hoàn thiện đồ họa)**: ghép từ ván gỗ vớt trôi nổi không đều, lệch tự nhiên, buộc bằng dây gai/dây thừng trên khung đà & gỗ phao (không dùng đinh sắt, khớp công thức `4 gỗ + 1 dây + 0 kim loại`).
     - **Bè Cấp 2 (Bè gỗ đóng chuẩn — tương lai)**: mở chuỗi trồng cây lấy gỗ đẹp → xưởng gỗ xẻ ván thẳng chuẩn → chế tạo đinh → nâng cấp sàn lên ván gỗ phẳng, đều, sạch sẽ và đóng đinh chắc chắn.
     - **Bè Cấp 3+ (Bè gia cố kim loại & công nghệ cao — tương lai)**: bọc/gia cố khung kim loại, tăng sức bền chịu bão dị thường, sức tải và khả năng chiến đấu trước phe phái / thủy quái.
2. **Vùng biển chưa khai phá & Đảo nổi tài nguyên vô hạn**: Mở dần sương mù hải đồ sang các khu vực xa; phát hiện các hòn đảo nhỏ nổi có mỏ/nguồn tài nguyên khai thác vô hạn. Người chơi phải **chiếm giữ, dựng tiền đồn, bảo vệ điểm khai thác** và duy trì tuyến vận chuyển về bè (tài nguyên không tự nhảy vào kho nếu tuyến tiếp tế bị cắt).
3. **Các phe sống sót khác (AI điều khiển)**: Trên biển có nhiều cộng đồng sống sót khác do AI điều khiển, cùng tuân theo luật sinh tồn, sản xuất, nghiên cứu và mở rộng bè như người chơi. Hai bên có thể gặp gỡ, giao thương, thương lượng hoặc đụng độ tranh giành đảo tài nguyên.
4. **Hiểm họa đại dương, sinh vật biến dị và trùm**: Sự giao thoa từ chiều không gian nước sinh ra bão dị thường, sinh vật biến dị, thủy quái và các con trùm canh giữ vùng biển sâu — đòi hỏi công sự, vũ khí phòng thủ, sửa chữa bè và cứu hộ thành viên.

Chi tiết thứ tự kiểm chứng từng mốc xem tại [lộ trình phát triển](roadmap.md#các-mốc-đề-xuất).

## 5. Định hướng mỹ thuật và giao diện

- **Đồ họa 3D**: *High-Craft Stylized Low-Poly Diorama* (khối gọn vát mép sạch, màu nắng ấm, nhận diện rõ qua hình dáng/silhouette thay vì texture tối hoặc nhiễu) kết hợp **mặt nước bán hiện thực (Semi-Realistic Water)** trên Three.js / WebGL2. Bè, công trình và nhân vật giữ dáng khối low-poly tỷ lệ dễ thương, dễ đọc ở góc nhìn isometric trên cả màn hình nhỏ.
- **Mặt biển**: Hướng tới cảm giác biển thật — sóng uốn lượn tự nhiên (tránh lộ mặt tam giác), bọt quanh thân bè và vệt bọt trôi theo gió, phản chiếu bầu trời, khúc xạ nhìn thấy đáy/cá bên dưới, ánh sáng theo giờ trong ngày, mưa gió và hài hòa ở mọi mức phóng to/thu nhỏ.
- **Giao diện HUD**: Phong cách **giấy kem, khung gỗ buộc dây và nét vẽ Hải đồ** vẽ bằng SVG/code (gần gũi, đồng bộ, không mang cảm giác ảnh AI ghép rời). Nguyên tắc thiết kế:
  - *Nhìn là hiểu, chạm để tìm hiểu thêm*: giảm chữ thường trực, ưu tiên icon lớn, chỉ số gọn và tooltip/khung chi tiết khi cần.
  - Gọn khung để dành tối đa không gian cho cảnh biển và chiếc bè, đặc biệt trên điện thoại dọc và ngang.
  - Phối 2 font hỗ trợ tiếng Việt: **Baloo 2 Variable** cho tiêu đề bảng/đầu mục nhật ký (đồng bộ nét bo tròn của bộ SVG) và **Signika Variable** cho HUD, số liệu và nhãn nhỏ.
  - Âm thanh thao tác dùng hiệu ứng ngắn từ nguồn mở miễn phí (Kenney CC0 và Water Splashes CC BY 3.0), đã lọc âm chói, có nút tắt âm và thanh âm lượng lưu riêng theo trình duyệt.

### Ranh giới mỹ thuật HUD (rút ra từ quá trình thử nghiệm giao diện)

| Hướng đã thử | Lý do điều chỉnh | Quyết định hiện tại |
| --- | --- | --- |
| Khung đồng nhiều lớp, bóng đổ đen dày, nền nút tối | Tạo cảm giác gồ, nặng và lấn át chiếc bè | Khung gỗ sáng buộc dây nhẹ, nền giấy kem hài hòa với mặt nước |
| Làm phẳng hoàn toàn giao diện để giảm độ nặng | Quá đơn giản, giống ứng dụng web hơn là game | Giữ độ nổi vừa phải và họa tiết gỗ/giấy vẽ theo nét Hải đồ |
| Dùng ảnh AI làm icon, chân dung và tiêu đề HUD | Cảm giác “bị AI quá”, thiếu nét đồng bộ gần gũi | Chuyển toàn bộ HUD sang SVG/TypeScript vẽ theo nét Hải đồ (ảnh cũ chỉ lưu đối chiếu) |
| Hiện đầy đủ nhãn và mô tả dài trên HUD, bảng quản lý | Nhiều chữ, chật trên mobile và mang cảm giác ứng dụng quản lý | Giảm 40–50% chữ thường trực: menu dưới chỉ giữ icon lớn kèm hover/nhấn giữ, ưu tiên icon, chỉ số và khung chi tiết khi chạm |

## 6. Nguyên tắc kiến trúc và quy trình tài nguyên

- **Nền tảng kỹ thuật**: Luật mô phỏng và máy chủ viết bằng **Rust**, dựng cảnh bằng **Three.js + WebGL2**, lưu trữ bằng **SQLite (WAL)** ở bản chơi đơn `0.1.0`. Hiện chưa có quyết định chuyển cơ sở dữ liệu hay mở hỗ trợ nhiều người chơi (xem [các quyết định còn mở](roadmap.md#các-quyết-định-còn-mở)).
- **Tách lớp tài nguyên rõ ràng**: Địa hình biển (`terrain/`), từng nhóm model 3D (`models/` gồm bè, công trình, nhân vật, đồ vật, dụng cụ, sinh vật), hiệu ứng (`vfx/`), âm thanh (`audio/`) và giao diện (`ui/`) nằm tách biệt để dễ thiết kế, thay thế và nâng cấp dần (xem [bản đồ tài nguyên](assets.md)).
- **Tích hợp model `.glb` chủ động**: Các model `.glb` đặt vào `assets/inbox/` chỉ liên kết thủ công vào game khi có yêu cầu cụ thể, không tự động ghi đè theo tên file.
- **Quy trình tạo ảnh ngoài**: Khi cần ảnh mới, soạn prompt chi tiết (ưu tiên gom lưới sprite sheet) để chủ dự án tự sinh bằng model mong muốn rồi gửi lại kiểm tra và tích hợp theo [AGENTS.md](../AGENTS.md).
