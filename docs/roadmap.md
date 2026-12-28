# Tầm nhìn và lộ trình Thế giới nước vô tận của Vũ

[Trang chính](../README.md) · [Bối cảnh và thế giới](world.md) · [Luật chơi hiện tại](gameplay.md) · [Kiến trúc](development.md)

**[Lộ trình chuẩn trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien)** · [Kế hoạch và phân tích](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach) · [Nhật ký](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/nhat-ky)

Tệp này lưu tầm nhìn và thiết kế gốc. Trước khi lập kế hoạch, tra trạng thái, phụ thuộc và quyết định mới trên Info. Cập nhật Info trong cùng đợt theo [quy trình](development.md#info-là-tài-liệu-phát-triển-chính).

## Trải nghiệm hướng tới

Người chơi dẫn dắt một cộng đồng sống sót từ những mảnh gỗ đầu tiên đến một căn cứ di động có thể đối đầu với các phe khác. Ba quyết định xuyên suốt là ai làm việc gì, dùng tài nguyên cho nhu cầu nào và lúc nào nên rời vùng an toàn.

- **Sinh tồn.** Nước, thức ăn và sức khỏe tạo sức ép trước mắt. Người chơi có thể trực tiếp ứng cứu khi nhóm thiếu vật tư.
- **Quản lý con người.** Tính cách, nghề, quan hệ và tình trạng của từng người dần thay đổi cách cộng đồng vận hành.
- **Phát triển bè.** Sàn là không gian hữu hạn. Mỗi lựa chọn mở rộng thay đổi năng lực sản xuất và về sau cả khả năng phòng thủ.
- **Khám phá.** Nhật ký, nghiên cứu và các chuyến đi hé lộ thế giới phía sau trận mưa.

Góc nhìn isometric, mô hình low poly và giao diện minh họa hàng hải cần giữ chiếc bè dễ quan sát trên PC lẫn điện thoại. Các thao tác cốt lõi phải dùng được bằng cảm ứng. Mọi giai đoạn tuân theo [quy chuẩn HUD và nhân vật RPG](hud.md).

<details>
<summary>Bí mật cốt truyện dành cho người phát triển</summary>

Trận đại hồng thủy tràn đến từ một chiều không gian khác và cuốn hành tinh vào một thế giới nước vô tận. Nhóm sống sót chưa biết điều này lúc bắt đầu. Bản hiện hành có manh mối sau lần vớt thứ ba, lúc nửa đêm đầu tiên và khi giải mã tín hiệu. Trình tự thực tế phụ thuộc hành động của người chơi.

</details>

## Mốc đang chơi được

Production vẫn ở 0.1.0. Trên DEV, ba người sáng lập tự thu gom, vận chuyển, thi công, chế tác và vận hành trạm. [Luật chơi](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#gameplay) gồm vật rời, vật liên kết, bốn loại kiện, tám mẫu xây và mười một công thức. [Lưới mạn](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/hau-can) tự giữ hàng, NPC dỡ và giao kho. Thức ăn, nước và nhiên liệu chia sẻ thời gian lao động. Chưa áp dụng toàn bộ danh mục đề xuất.

[Chỗ ở và sức chứa](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/quy-mo) đang chờ duyệt. Thử lều đôi 2×2, nhà gỗ hai giường và tùy chọn giường tầng bốn chỗ, trước hết với ba người hiện có. Mỗi người chỉ chiếm một suất kể cả khi trực đêm. Chủ dự án đã chốt mỗi chỗ ngủ cố định thuộc một nhà. Cứu người ngẫu nhiên, hạng và sở trường, sinh sản và tuổi cần thiết kế riêng. Trước khi chỉnh cân bằng dài hạn, thử nhu cầu theo tuổi, số người đang làm, số người phụ thuộc, thời gian kéo hàng và giới hạn từng trạm. [Tính dự trữ](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#gameplay/du-tru) hiện chỉ ước lượng nhóm người lớn.

## Các mốc đề xuất

Thứ tự phát triển chỉ dành cho đội dự án. [Đề xuất tài nguyên và xây dựng](design/so-tay.md) ưu tiên vật trôi, tháo dỡ, mở hàng tại chỗ, sinh hoạt và nâng cấp sàn. Lưới và cơ giới hóa thay đổi phân công. Lặn, đảo, khai thác, phòng vệ và sửa chữa được thiết kế độc lập, có thể gặp sớm khi đã được tích hợp vào thế giới.

**Phạm vi đã chốt lại cho DEV.** Bảng phía dưới là thiết kế ban đầu, kể cả các ví dụ cho công trình chưa duyệt. [Luật hiện hành](gameplay.md) và [hướng dẫn tích hợp](development.md#thêm-tính-năng-theo-từng-lớp) mô tả phần đã chạy.

| Giai đoạn | Trạng thái trên DEV |
| --- | --- |
| 1–3 | JSON 10, hồ sơ và túi, vật trôi, bơi, điều phối, vận chuyển và sàn theo tiến độ |
| 4 | Tách bộ tính công, vật tư theo mốc và đóng góp. Trạm nhận lệnh theo số lượng, giữ chỗ đầu ra, giao hàng và cho phép đổi người |
| 5 | Khẩu phần, tự tiếp tế và nghỉ. Vớt đồ, câu, nấu, ngưng tụ và chế nhiên liệu. Hộp dữ liệu phục vụ giải mã |
| 6 | Tách riêng theo yêu cầu. Chưa thêm dân, hạng, LV và phân điểm |
| 7 | Kho, bãi tạm và túi dùng chung chỗ với hàng tiêu dùng. Trang bị, ba lô và sửa đồ chưa mở |
| 8 | Bốn nghề, học việc, tín nhiệm, ghi nhớ và ca trực cho ba người sáng lập. Kỹ năng gắn với nghề mới chờ duyệt |
| Sau 8 | Tham khảo, chưa chốt |

### Thiết kế gốc để tham khảo

| Giai đoạn | Kết quả có thể kiểm tra | Cần có trước |
| --- | --- | --- |
| 1. Dữ liệu và bản lưu | Mở lại dữ liệu cũ, xem hồ sơ nghề và số vật tư đúng | Bản DEV hiện tại |
| 2. Vật trôi và bơi | Theo dõi một chuyến thu hồi gỗ từ biển về kho | 1 |
| 3. Điều phối và thi công | Đặt công trường thiếu gỗ, NPC tự giao và tiếp tục xây | 2 |
| 4. Lệnh sản xuất | Đặt lọc 10 chai, thay thợ khi đang làm | 3 |
| 5. Sinh hoạt và sản xuất trên bè | Sống qua nhiều ngày bằng các lệnh và sự tự chủ của NPC | 4 |
| 6. Dân mới và cấp nhân vật | Cứu người thứ tư, so sánh hạng, tự cộng điểm LV | 5 |
| 7. Xưởng, kho và trang bị | Chế dụng cụ rồi quan sát NPC dùng chúng trong việc thật | 5, thử với dân mới ở 6 |
| 8. Chuyên môn và đời sống cộng đồng | Chọn nhánh nghề, dạy nghề và quan sát khác biệt giữa các NPC | 6–7 |

**Bốn lần nên chơi thử kỹ** sau giai đoạn 2 để duyệt chuyển động, sau 4 để duyệt quyền điều phối, sau 5 để cân bằng sinh tồn và sau 8 để đánh giá phát triển lâu dài. Mỗi giai đoạn có thể kiểm tra riêng. Chỉ chuyển production khi chủ dự án yêu cầu.

### Giai đoạn 1 · Dữ liệu và bản lưu

- **1.1. Ghi nhận hiện trạng.** Chuẩn bị tài khoản thử từ bản sao DEV, gồm hành trình mới, dữ liệu cũ JSON 1 và 2, hành trình có thợ đang đi, công trường đang làm và kho gần đầy. Ghi số dư, XP, công đã làm, vật tư đã lắp, công nghệ và manh mối để so sánh.
- **1.2. Nhân vật và vật tư.** Dùng ID ổn định cho người, vật, công trình và nghề. Tách vị trí, việc tức thời và hồ sơ từng nghề. Thay mảng cố định ba người bằng danh sách. Khai báo năm nghề đầu gồm trục vớt, mộc, ngư dân, vận hành và nghiên cứu. Lập danh mục vật tư, quyền sở hữu lô hàng và phép chuyển kho → túi hoặc tay → nơi nhận. Mở hồ sơ xem từng ô hàng, khẩu phần và tải mang. Khởi tạo túi trống khi chuyển dữ liệu cũ.
- **1.3. Chuyển hành trình.** Giữ ID cũ, ánh xạ XP theo nghề, bảo toàn hàng tồn và công trường. Đồng bộ Rust, API, kiểu dữ liệu client, HUD hồ sơ và CLI DEV. Kiểm tra tải lại sau lần ghi đầu, lỗi phiên bản và quy trình khôi phục từ bản sao.
- **Xong khi** cả dữ liệu cũ và mới vẫn chơi được. Đổi thứ tự người trong dữ liệu thử vẫn giao đúng thợ. Hai lần tải liên tiếp không tăng tài nguyên, XP hoặc tiêu thêm vật liệu. Giữ nguồn sản xuất cũ tới khi có nguồn thay thế ở các giai đoạn sau.

### Giai đoạn 2 · Một chuyến vớt thật

- Rust quyết định dòng tương đối giữa bè và vật, điểm đón, lối xuống và lên, sức bơi còn lại. Chỉ cần AI đủ chọn một vật an toàn, giữ chỗ và thực hiện trọn chuyến. Dùng gỗ trước rồi áp dụng cho các nhóm vật trôi hiện có.
- Cho NPC gom nhiều món nhỏ vào túi rồi về giao theo độ đầy, sức bơi và nhu cầu của bè. Thử nhặt một món khi không còn mục tiêu và gom đủ 75% ô hàng. Lưu giữa chuyến giữ cả lô hàng và nơi giao.
- Three.js thể hiện nhặt sát mạn, bơi, kéo hàng, leo lên và mang về kho. Chạm vật để xem, ưu tiên hoặc bỏ qua. Mở tuyến thu hồi an toàn cho người cuối cùng. Cập nhật nhiệm vụ, âm thanh và manh mối lần vớt thứ ba theo lúc giao thành công.
- **Xong khi** hai NPC gặp một kiện chỉ có một người lấy, kho chỉ cộng khi giao. Lưu giữa biển rồi xoay điện thoại, đổi tốc độ hoặc gọi về đều giữ đúng vật. Thử tình huống dòng mạnh buộc NPC bỏ hàng để quay lại.

### Giai đoạn 3 · Điều phối, giao vật liệu và thi công

- Dùng chung bảng việc cho vớt, giao và xây. Chấm điểm theo độ khẩn, thời gian hoàn tất, tay nghề, sức và rủi ro. Cho phép chọn thợ, đổi ưu tiên, làm ngay, tạm dừng và xem lý do chờ. Tính đường từ vị trí hiện tại.
- Tách giao vật liệu và lắp đặt. Phân biệt hàng trong túi đang chuyển cho công trình với vật tư sẵn có trong kho. Giữ cách trừ dần theo mốc, dùng cấp mộc để tính tốc độ, cấp XP theo phần đóng góp. Khi hủy, thu hồi hàng chưa lắp và nhả chỗ. Một người có thể tự lấy và tự xây.
- **Xong khi** với giá mặc định hiện tại, hai sàn, một máy lọc và một lưới cần 19 gỗ, 7 dây, 4 kim loại. Kho đầu có 18 gỗ. Quan sát nhóm tự vớt phần thiếu và tiếp tục thi công. Đổi thợ giữa chừng giữ nguyên phần đã lắp, tốc độ theo thợ mới.

### Giai đoạn 4 · Đặt lệnh tại máy lọc

- Xây bộ xử lý chung cho lệnh theo số lượng, hàng đợi, công thức, đầu vào từng mốc, đầu ra, thợ và XP. Dùng máy lọc làm mẫu đầu tiên. Cung cấp điểm lấy nước thô, nguồn vật liệu lọc, chai tái sử dụng, chỗ trả vỏ từ túi cá nhân và cách lọc thủ công trước khi bỏ nguồn nước demo.
- Trên HUD máy, chọn số chai, xem đủ hoặc thiếu nguyên liệu, chọn thợ hoặc tự phân công. Cho phép đổi người, tạm dừng và hủy phần còn lại. Người chơi duyệt sản lượng, AI thực hiện.
- **Xong khi** cả máy không lệnh lẫn máy có lệnh nhưng thiếu người đều tạo 0 chai. Theo công thức thử ở [mục 3](crew-design.md), đơn 10 chai đạt 36% có 3 chai hoàn chỉnh và 64 công còn lại. Đổi người, ngắt giữa mốc, hết chai rỗng, đầy đầu ra, lưu và tải lại vẫn hoàn tất đúng 10 chai rồi dừng.

### Giai đoạn 5 · Khép kín vòng sinh tồn

- Áp dụng lệnh cho câu, thả và thu lưới, chế biến cơ bản và nghiên cứu tại bàn. Đảm bảo có cách kiếm thức ăn và tiếp cận nghiên cứu ban đầu khi chưa có xưởng nâng cao. AI tự ăn, uống từ túi cá nhân, về lấy thêm khi hết, nghỉ và quay lại việc. Kiểm tra hai người tranh chai cuối và tránh trừ kho lần nữa khi uống. Bổ sung ca trực, tinh thần, thể lực và dự báo dự trữ.
- Kết thúc chuyển đổi năm nghề demo. Cấp và XP độc lập theo nghề, tháo lệnh chọn việc cũ, dùng nghề chính và phụ để ưu tiên. Cảnh báo khi sắp cạn nước hoặc thức ăn. Người chơi có quyền quyết định lượng sản xuất.
- **Xong khi** ba người sống qua kịch bản 30 ngày với đủ lệnh và vật tư. Kiểm tra riêng mất một thợ, hết nước, thiếu đồ ăn, ngắt việc giữa đường và phục hồi bằng lao động thủ công. Mọi sản phẩm có nguồn gốc, không có khoản tự cộng từ bộ đếm nghề hay số công trình.

### Giai đoạn 6 · Cứu dân mới, hạng và LV

- Giữ ba người sáng lập cố định. Cho gặp, cứu, tiếp tế hoặc bỏ qua người trôi dạt. Hiện dự báo lương thực sau khi nhận thêm người. Sinh hạng, thuộc tính, XP ban đầu, ngoại hình và tính cách một lần cho từng người mới.
- Tách LV nhân vật khỏi cấp từng nghề. Thêm bảng xem chỉ số gốc, điểm đã cộng, điểm còn dư và tác dụng trước khi xác nhận. Tích lũy điểm kỹ năng để dùng ở giai đoạn 8.
- **Xong khi** cùng lượng công có ích, S có chỉ số gốc và hệ số XP cao hơn A. Tải lại vẫn gặp đúng người. Đổi nghề giữ cấp, cộng điểm không thể chi hai lần. Nhân vật thứ tư đi lại, nhận lệnh và sinh hoạt đầy đủ trên PC và mobile.

### Giai đoạn 7 · Xưởng, kho và trang bị

- Bổ sung dây bện từ xơ, chế biến và bảo quản thực phẩm, xưởng mộc, bàn may, kho có sức chứa, bãi giao nhận và công cụ. Mở nghề liên quan cùng công thức thực tế. Hiện dự toán các lệnh phụ để người chơi duyệt.
- Năm ô trang bị dùng các điểm gắn avatar hiện có. Cho chế túi đai và ba lô để tăng số ô, mức xếp chồng vật nhỏ. Kiểm tra đổi sang túi nhỏ hoặc túi hỏng giữa chuyến không làm mất đồ. Thêm độ bền, sửa chữa, đồ thường có thể mượn và đồ đặc biệt cần chỉ định.
- **Xong khi** người chơi duyệt bện dây rồi chế móc. NPC cầm móc lấy được kiện trước đó phải bơi ra. Hai người tranh một móc chỉ một người được mượn. Di chuyển kho làm thay đổi thời gian giao hàng thực tế.

### Giai đoạn 8 · Class, cây kỹ năng và quan hệ

- Làm trước hai cây nghề mộc và vận hành cùng cây kỹ năng chung. Thử các nhánh chuyên sâu, kỹ năng bị động, quyền cho phép AI dùng kỹ năng chủ động, học việc và truyền nghề. Mở tiếp các cây cho những nghề có hành động tương ứng.
- Đưa tính cách, ký ức và quan hệ vào quyết định. Ghi lý do ngắn gọn khi NPC từ chối việc, đổi cách làm hoặc ưu tiên cứu đồng đội.
- **Xong khi** hai người cùng cấp chọn nhánh khác nhau tạo khác biệt đo được về tốc độ, chất lượng hoặc thao tác. Thử người từng được cứu hợp tác với ân nhân, đổi nghề rồi quay lại vẫn giữ kỹ thuật đã học.

### Khi nào gỡ cơ chế demo?

| Giai đoạn | Cơ chế gỡ hoặc thay | Điều kiện trước khi chuyển |
| --- | --- | --- |
| 2 | Nhấn nhận thẳng, 12 điểm hồi cố định và nghề vớt tự cộng kho | Đủ nguồn vật trôi thay thế, có thể thu hồi an toàn, máy chủ từ chối lệnh nhận thẳng cũ |
| 3 | Thợ xuất phát từ vị trí mặc định, cấp đồ xuyên khoảng cách | Tuyến giao nhận và nơi đứng thao tác hoạt động cả trên bè cũ |
| 4 | Máy và nghề lọc tự cộng nước | Có công thức, đầu vào, thao tác thủ công và lệnh khả dụng trên dữ liệu cũ |
| 5 | Lưới tự cộng thức ăn, các nghề tự sinh sản phẩm còn lại, ăn uống từ xa và nút gán việc demo | Câu, thu lưới, nghiên cứu và sinh hoạt có đường thực hiện, giữ kết quả và phần công dở của dữ liệu cũ |

Khi chuyển từng nguồn, thay cả mô phỏng, HUD, hướng dẫn và kiểm thử trong cùng đợt để tránh cộng đôi. Trước mỗi lần đổi định dạng lưu, kiểm tra bản sao và đường phục hồi theo [quy trình phát hành](release.md). Mỗi đợt thay mã chạy `npm run check`, build và kiểm tra tình huống ở trên. Kiểm tra HUD trên PC và điện thoại dọc, ngang khi có thay đổi hiển thị. Theo dõi chi phí mô phỏng, khung hình, kích thước bản lưu và thời gian lưu khi tăng dân. Các kịch bản dài 30, 300 và 3.000 ngày trong [mục 12](crew-design.md) dùng để tìm lỗi tích lũy.

### [Mở rộng bè và xây thêm tầng](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/mo-rong-be) · chờ duyệt

DEV vẫn giới hạn trong 11×11 với 25 ô lõi. Chỉ nhà ở có chỗ ngủ cố định là quyết định đã chốt. Giường tầng nằm trong cùng một nhà. Nâng cấp chất liệu sàn, ghép rộng bè và dựng thêm tầng là ba lựa chọn độc lập.

1. Tách địa chỉ ô theo tầng, lưu thử và đọc lại dữ liệu cũ trên bản sao. Giữ vị trí người, hàng, công trình và công việc dở dang.
2. Mở biên ghép theo bốn hướng. Thử bè 7×17, 21×21, 41×41 và hình bất đối xứng. Kiểm tra dòng trôi, lưới, lối lên xuống và hành lang tới kho.
3. Cho dịch tâm quan sát, chọn vùng, theo người và trở về toàn cảnh. Chỉ dựng lại vùng đã thay đổi. Đo thời gian khung hình, mô phỏng, lưu và đồng bộ trước khi chốt ngân sách kỹ thuật.
4. Thử một gác 3×3 có thang. Kiểm tra vùng đỡ, tải, đường đi, che khuất và thao tác đúng tầng. Chỉ mở thêm tầng sau khi thử với hai mặt sàn. Đây là trình tự phát triển, người chơi không cần lấp kín bè mới có thể xây lên.

### Hướng mở rộng dài hạn

Khi vòng sinh tồn đã ổn định, có thể phát triển các hướng sau theo ưu tiên của chủ dự án. Giải quyết giới hạn sàn và đường đi trước khi mở rộng mật độ dân. Dùng lại quy tắc vật tư và công việc đã kiểm chứng cho thuyền phụ, tiền đồn và phe AI.

| Hướng | Phần cần xây | Tình huống kiểm chứng |
| --- | --- | --- |
| Mở rộng nơi ở | Sàn theo cụm, thang, định tuyến liên tầng, bè phụ và hạm đội | Mở qua biên cũ, đổi lối đi khi có người đang giao hàng và tải lại hành trình vẫn đúng vị trí |
| Nâng cấp cấp độ bè | (Định hướng, chưa triển khai) Bè Cấp 1 (gỗ vớt lệch buộc dây, không đinh) → Cấp 2 (trồng cây lấy gỗ đẹp, xưởng gỗ xẻ ván chuẩn, chế tạo đinh) → Cấp 3+ (gia cố/bọc kim loại chịu bão và chiến đấu) | Nâng cấp sàn đổi hình thái, độ bền và giữ nguyên công trình đặt trên ô sau khi tải lại hành trình |
| Dân cư qua nhiều thế hệ | Mở rộng từ cứu hộ ở giai đoạn 6 sang sinh sản có kế thừa, **hệ thống sinh tên đa văn hóa (Việt, Anh, Hàn, Trung...) bằng phiên âm chữ cái chuẩn**, vòng đời tuổi tác nén theo "năm biển" (trẻ em → trưởng thành → cao tuổi truyền nghề → mất), kế thừa thuộc tính và tính cách | Nhịp sinh bị giới hạn bởi chỗ ở và dự trữ, chống xoáy chết già đồng loạt; tên không trùng lặp, hiển thị chuẩn font Latinh/tiếng Việt; tải lại hành trình giữ nguyên tuổi, gia phả, thuộc tính và tính cách |
| Mùa và thân nhiệt | Mở rộng trang bị ở giai đoạn 7 với quần áo theo mùa, ảnh hưởng của lạnh, nóng và ẩm lên độ bền, sức khỏe và năng suất | Khi chuyển mùa hoặc đồ cũ vỡ, NPC đặt chỗ nguyên tử đúng `1` món đồ thường phù hợp trong kho; không tranh đồ đặc biệt và cảnh báo sớm khi thiếu áo ấm |
| Thế giới sau mưa | Khu biển sinh từ hạt giống, lưu vùng đã mở, sương mù, thời tiết ảnh hưởng sản xuất, đảo nổi và tuyến vận chuyển | Rời đảo rồi quay lại sau khi tải hành trình vẫn thấy đúng địa hình, quyền kiểm soát và hàng hóa |
| Điểm khai thác | Nguồn tài nguyên tái tạo vô hạn theo thời gian, giới hạn tốc độ khai thác và chở hàng, chiếm giữ và bảo vệ điểm | Tuyến tiếp tế bị ngắt thì sản lượng trên đảo không tự xuất hiện trong kho bè |
| Các phe sống sót | Phe AI tự tiêu thụ, sản xuất, nghiên cứu, giao thương, thương lượng và cạnh tranh với người chơi | Phe ở xa vẫn phát triển theo luật kinh tế chung. Tải lại hành trình giữ được trạng thái quan hệ và quyền kiểm soát |
| Hiểm họa ngoài khơi | Sát thương, sửa chữa, cứu hộ, công sự rồi đến sinh vật biến dị, thủy quái và trùm | Người chơi đọc được dấu hiệu nguy hiểm, có cách ứng phó và có thể tiếp tục sau trận chiến |

Có thể bổ sung đoạn mở đầu tự ghép chiếc bè đầu tiên khi vòng lặp xây dựng đã ổn định. Giữ cách bắt đầu hiện tại cho dữ liệu cũ cho đến khi xác định quy tắc chuyển đổi.

## Các quyết định còn mở

- Hình dạng bè nào được phép sau khi tháo sàn, đặc biệt với các phần bị tách rời?
- Thời gian của các phe và đảo có tiếp tục khi người chơi đóng trang không? Hiện đồng hồ do tab đang hoạt động yêu cầu.
- Khi mở rộng từ chế độ chơi đơn sang thế giới chung, cần xác định quyền sở hữu hành trình, định danh người chơi, mô phỏng vùng xa và giới hạn tải ghi. DEV đã dùng PostgreSQL cho các tài khoản độc lập. Chưa chốt mô phỏng nhiều người cùng thế giới.
- Tỷ lệ nén cụ thể của một "năm biển" so với `480` bước/ngày (sao cho trẻ em lớn kịp trong vài phiên chơi mà không gây chết già dồn dập).
- Ngưỡng dân số tối đa hiển thị mượt trên điện thoại WebGL2 (kèm cơ chế phân trang thẻ Thành viên và gộp/instance nhân vật khi bè đông).
