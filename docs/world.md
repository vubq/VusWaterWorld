# Bối cảnh, thế giới và định hướng thiết kế

[Trang chính](../README.md) · [Luật chơi hiện tại](gameplay.md) · [Lộ trình phát triển](roadmap.md) · [Kiến trúc](development.md)

Tài liệu này tổng hợp khái niệm trò chơi, bối cảnh, bí mật cốt truyện, định hướng mỹ thuật và các nguyên tắc xây dựng xuyên suốt của **Thế giới nước vô tận của Vũ**, đồng thời phân biệt rõ phần đã có ở bản `0.1.0` với phần nằm trong tầm nhìn mở rộng.

## 1. Khái niệm trò chơi

**Thế giới nước vô tận của Vũ** là game web (chơi trên cả PC và điện thoại) thuộc thể loại **sinh tồn – quản lý cộng đồng trên biển**, lấy cảm hứng từ vòng lặp sinh tồn trên bè (*Raft*) kết hợp chiều sâu quản lý con người (*RimWorld*), và mở rộng dần sang khám phá lãnh thổ, ngoại giao/đụng độ phe phái và chiến đấu trên đại dương.

**Định hướng cốt lõi** là sinh tồn tự do theo thời gian thực, phát triển vô hạn trong cùng một thế giới. Người chơi tự chọn mục tiêu và tốc độ mở rộng, còn hải lưu đưa bè qua các vùng biển. Không chia màn, lượt hoặc bắt buộc theo một tuyến nhiệm vụ. Các mốc trong lộ trình dùng để triển khai và kiểm thử.

Dân cư có nghề riêng, cấp và kinh nghiệm riêng cho từng nghề. Trình độ ảnh hưởng trực tiếp đến tốc độ và hiệu quả lao động. Công việc tức thời có thể thay đổi theo chỉ định hoặc nhu cầu sinh tồn. Xem [đề xuất AI, nghề, vật tư và trang bị](crew-design.md) để phân biệt định hướng này với cơ chế demo đang chạy.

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
| Nửa đêm ngày 1, bước 320 (`lifecycle.rs`) | *"Nửa đêm. La bàn quay không ngừng. Dưới đáy biển có ánh đèn của một thành phố lạ."* | Từ trường dị thường và tàn tích/công trình ngoại lai nằm sâu dưới mặt nước |
| Học **Giải mã tín hiệu** (`lib.rs`) | *"Giải mã tín hiệu lạ. Cơn mưa đến từ một vùng biển ngoài thế giới này. Đã mở hải trình mới."* | Xác nhận nguồn gốc liên chiều của Đại Hồng Thủy và mở đường ra vùng biển xa |

## 3. Cộng đồng sống sót và nhân vật

Trên DEV, manh mối thứ hai xuất hiện khi giao đủ ba món thu hồi. Dấu khắc ngược nằm trên một món đồ vừa vớt. Minh ưu tiên xây, An và Hải ưu tiên thu gom. Cả nhóm có thể chuyển nghề. Bảng dưới mô tả production.

### Ba thành viên khởi đầu (đã có ở `0.1.0`)

| Nhân vật | Tính cách / Lợi thế hiện tại | Nghề mở đầu | Vai trò trong nhóm |
| --- | --- | --- | --- |
| **Minh** | *Tháo vát* · Vớt được gấp đôi vật liệu | Vớt đồ | Chủ lực gom gỗ, dây, kim loại để mở rộng bè sớm |
| **An** | *Dẻo dai* · Lâu khát hơn | Câu cá | Giữ nhịp nguồn thực phẩm và sức bền cho nhóm |
| **Hải** | *Tò mò* · Nghiên cứu nhanh hơn | Nghiên cứu | Tích lũy tri thức, giải mã tín hiệu và dẫn đường khám phá |

### Hệ thống dân cư, chỉ số, trang bị và AI sinh hoạt (định hướng tương lai, chưa triển khai)

Phần này ghi nhận kiến trúc mở rộng dài hạn cho cộng đồng NPC; bản `0.1.0` hiện chỉ có 3 thành viên cố định (Minh, An, Hải) với sức khỏe, độ no, mức nước và cấp nghề.

#### 1. Mở rộng dân số qua hai nguồn (Cứu vớt & Sinh sản)

Dân số sẽ tăng dần từ 3 thành viên ban đầu theo hướng chân thực thay vì chỉ mua/sinh unit kiểu RTS truyền thống:

- **Cứu vớt trên biển (*Encounter / Gacha mở rộng nguồn gen*)**: khi bè di chuyển hoặc neo đậu gần các mảnh bè trôi dạt / đảo nhỏ, có thể gặp người sống sót mắc kẹt. Thẻ sự kiện Hải đồ hé lộ một phần thông tin (tuổi, giới tính, tình trạng chấn thương/khát, 1–2 nghề hoặc tính cách nổi bật và chi phí cứu hộ ngay) cùng **3 lựa chọn**: **Nhận lên bè**, **Tiếp tế rồi đi tiếp** *(tăng uy tín với các phe phái ngoài khơi sau này)* hoặc **Bỏ qua**. Nguồn này mang về các dòng gen/chỉ số hiếm mới và đóng vai trò van an toàn tránh kẹt giới tính hoặc sụp lao động.
- **Sinh sản tự nhiên (Nam × Nữ)**: chỉ diễn ra khi bè còn **sức chứa cho tổng dân số sau khi sinh**, dự trữ nước–thức ăn vượt ngưỡng an toàn và người chơi cho phép trong chính sách cộng đồng. Con sinh trên bè được kế thừa nền gen bố–mẹ (kèm biến dị) và có cơ hội sở hữu tính cách *"Sinh ra trên biển"* (lâu khát, ít say sóng, thích nghi tốt hơn người lạ).
- **Hệ thống sinh tên đa văn hóa (phiên âm chữ cái chuẩn)**: phản ánh thế giới sau Đại Hồng Thủy gồm nhiều cộng đồng hòa trộn, lấy từ kho tên **Việt, Anh (Âu–Mỹ), Hàn, Trung...** (có thể mở rộng thêm Nhật/khu vực khác). **Bắt buộc hiển thị bằng chữ cái Latinh / tiếng Việt phiên âm chuẩn** (ví dụ: *Minh, Linh, Thảo; Leo, Clara, Noah; Min-jun, Ji-won, Seo-yeon; Wei, Mei, Kai...*), **không dùng hệ chữ riêng/tượng hình** (Hán tự, Hangul, Kana...) để đồng bộ tuyệt đối bộ font `Baloo 2 + Signika` (chỉ đóng gói `vietnamese` + `latin`), giữ nhẹ dung lượng font trên mobile và dễ đọc/gọi tên. Kho tên phân theo giới tính (`male` / `female` / trung tính), chống trùng tên giữa các thành viên đang sống trên bè và sẵn sàng hỗ trợ kế thừa họ/tên lót khi có sinh sản.

#### 2. Tuổi tác và vòng đời

Thang tuổi được nén thành **"năm biển"** phù hợp đồng hồ `480 bước/ngày` (gợi ý tổng vòng đời khoảng `120–180 ngày` chơi thực tế):

| Giai đoạn | Vai trò & Đặc điểm |
| --- | --- |
| **Trẻ em** | Ăn/uống ít hơn (`~50%`), chưa làm việc nặng hay chiến đấu; phụ việc nhẹ và học việc để vào tuổi trưởng thành ở sẵn cấp nghề `2–3`. |
| **Trưởng thành** | Lực lượng lao động, xây dựng, thám hiểm, chiến đấu và sinh sản chính. |
| **Cao tuổi** | Giảm tốc độ di chuyển và sức bền, nhưng **tăng tốc nghiên cứu** và có vai trò **truyền nghề (*Mentor*)** giúp trẻ em/thợ mới lên cấp nhanh hơn, rồi qua đời vì tuổi già. |

Cái chết vì tuổi già giữ vai trò cân bằng dài hạn (ngăn siêu nhân bất tử làm bão hòa endgame và tạo động lực duy trì thế hệ nối tiếp). Để tránh *xoáy chết già đồng loạt* kiểu *Banished*, nhịp sinh bị điều tiết bởi chỗ ở và xác suất gặp người trôi dạt tự tăng nhẹ khi bè thiếu lao động trẻ hoặc mất cân bằng giới tính.

#### 3. Gacha chỉ số RPG, cấp độ (LV) và tính cách

Tham khảo sự kết hợp giữa ***Evil Hunter Tycoon*** (phẩm chất chỉ số và kỹ năng theo class) và ***RimWorld*** (tính cách hai mặt + đời sống cộng đồng). Áp dụng từ **thành viên thứ 4 trở đi** (Minh, An, Hải giữ nền chỉ số khởi đầu cân bằng cố định):

- **Người cứu vớt** có hạng và từng chỉ số ngẫu nhiên. Hạng S luôn có chỉ số gốc và hệ số nhận XP cao hơn A. Tính cách và sở trường tạo khác biệt trong cùng hạng.
- **LV nhân vật** tăng cả khi lao động dân sự. Người chơi chọn phân bổ điểm thuộc tính và kỹ năng. Mỗi nghề có cấp riêng, nhánh chuyên môn và cây kỹ năng. Xem [đề xuất ở mục 8](crew-design.md) để đối chiếu thông số thử.
- **Thế hệ sinh sản**: roll có kế thừa từ nền bố–mẹ kèm xác suất đột phá lên bậc cao hơn hoặc xuất hiện đột biến hiếm.

| Tầng hiển thị | Chỉ số | Vai trò & Ghi chú |
| --- | --- | --- |
| **Tầng sinh tồn** *(thanh trong khung nhân vật, cảnh báo theo tình huống)* | HP, Độ no, Mức nước, Giấc ngủ, Tinh thần, Thân nhiệt, Tuổi, Nghề & Cấp nghề | Cấp nghề tăng nhờ lao động trên bè; mở dần cảnh báo theo nấc khi thiếu thốn. |
| **Tầng RPG / chiến đấu** *(mở ở bảng chi tiết / khi ra khơi)* | **LV**, **HP**, **Mana** *(Năng lượng dị thường)*, **ATK**, **DEF**, **Tốc độ**, **May mắn (LUCK)** | Gắn bối cảnh Đại Hồng Thủy liên chiều; mỗi NPC mới có hạng bẩm sinh `C → B → A → S` với khoảng chỉ số gốc và hệ số XP riêng. **LUCK** có ích ngay từ sinh tồn (tăng tỉ lệ vớt đồ hiếm, chế tạo tốt, né đòn và rơi vật phẩm hiếm khi đánh trùm). |

- **Tính cách (*Traits*)**: mỗi NPC roll `1–3` tính cách, gồm cả nhóm **ưu thế mạnh** (*Cơ bắp*, *Cảm ứng dị thường*, *Bàn tay vàng*, *Bản lĩnh biển*...) và nhóm **hai mặt / tật** (*Háu ăn*, *Nóng tính*, *Cầu toàn*, *Sợ bão*...) ảnh hưởng năng suất, mức tiêu hao, hòa khí trên bè và hiệu quả chiến đấu.

#### 4. Trang bị riêng, độ bền và tác động của mùa / thời tiết

Mỗi NPC có **5 ô trang bị riêng**: **Mũ / Đầu**, **Áo & Quần (Thân)**, **Giày / Ủng**, **Dụng cụ nghề hoặc Vũ khí**, **Phụ kiện**.

- **Chỉ số & Độ bền (*Durability*)**: mỗi món mang chỉ số riêng (giữ ấm / chống nóng, thưởng tốc độ nghề, cộng HP/Mana/ATK/DEF/LUCK) và **hao mòn độ bền** theo thời gian mặc, thời tiết khắc nghiệt, lao động hoặc giao tranh. Khi về `0%`, đồ hỏng và biến mất — tạo đầu ra ổn định cho chuỗi xưởng may, xưởng gỗ và xưởng rèn.
- **Tách bạch 2 nhóm trang bị**:
  - **Trang bị thường (theo nghề / theo mùa)**: cất sẵn trong kho chung; khi đồ cũ hỏng mất hoặc khi thời tiết chuyển mùa, NPC **tự đến kho lấy bộ phù hợp mặc vào** nếu kho còn hàng.
  - **Trang bị đặc biệt (đồ hiếm, bậc cao, đồ trùm / dị thường)**: chỉ được trang bị khi **người chơi điều phối trực tiếp**, tránh dân mới tự lấy mất đồ của nhân vật chủ lực.
- **Tác động mùa vụ & thân nhiệt**: mặc sai đồ theo mùa (ví dụ đồ hè giữa mùa đông hoặc thiếu đồ chống bão) khiến NPC **tụt chỉ số / năng suất, hạ thân nhiệt, mắc bệnh và có nguy cơ tử vong** nếu kho không sản xuất kịp. Hệ thống phải cảnh báo sớm bằng biểu tượng trên chân dung (lạnh, nóng, đồ sắp hỏng) trước khi rút máu.

#### 5. AI tự chủ sinh hoạt & lấy trang bị (tham khảo *Evil Hunter Tycoon*)

NPC tự lo nhu cầu từ vật tư hiện có và thực thi lệnh của người chơi. **Đặt xây và đặt sản xuất là hai quyết định riêng.** Người chơi chọn công thức và số lượng tại công trình. Chỉ khi có lệnh và người thao tác thì máy lọc mới tăng tiến độ theo tay nghề, tiêu nguyên liệu theo mốc và trả từng chai hoàn thành. Xem [ví dụ 10 chai ở mục 3](crew-design.md).

- **Túi cá nhân** xem trong hồ sơ từng người. Gom đồ nhỏ theo chuyến, mang về kho chung khi gần đầy hoặc tải nặng. Giữ phần ăn và nước uống riêng, dùng hết tự quay lại lấy thêm. Túi đai và ba lô chế được tăng sức chứa khi đeo. Xem [quy tắc và ví dụ ở mục 6](crew-design.md).
- **Vòng sinh hoạt tự động**: đói hoặc khát → dùng dự trữ cá nhân, ghé kho hoặc điểm cấp phát khi hết; mệt/tụt tinh thần → lều ngủ hoặc khu giải trí/lửa trại; hỏng đồ thường hoặc chuyển mùa → kho trang bị tự lấy đồ phù hợp.
- **Ràng buộc kỹ thuật bắt buộc cho AI**:
  - **Đặt chỗ nguyên tử (*Atomic Reservation*)**: khóa ngay suất ăn, chỗ nghỉ, vị trí làm việc hoặc món đồ trong kho ngay khi NPC bắt đầu di chuyển; giải phóng sạch khi hoàn tất, bị ngắt, hủy công trình hoặc NPC qua đời để tránh tranh trùng / âm kho.
  - **Ngưỡng hồi đầy (*Hysteresis*)**: chỉ ngắt việc khi nhu cầu xuống dưới ngưỡng cảnh báo (ví dụ `< ~40%`), và đã vào công trình thì hồi đầy lên `~90–100%` mới quay lại làm việc để tránh chạy đi chạy lại liên tục.
  - **Quy hoạch mặt bằng thành chiến thuật**: khoảng cách giữa lều, bếp, kho, máy lọc và khu làm việc quyết định trực tiếp năng suất cả bè.
- **Avatar trên DEV** đã dùng [ba lớp lắp ghép](avatars.md) cho người trưởng thành. Mã nguồn chọn [hai bộ đồ vải khởi đầu miễn phí theo giới](avatars.md#trang-phục-cơ-bản): Minh, Hải mặc áo chui đầu và An mặc áo vạt chéo; tay trống. Mốc DEV hiện hành xem ở [STATE](handoff/STATE.md). Hệ thống nhận trang bị, độ bền, sinh dân cư và ngoại hình ngẫu nhiên vẫn thuộc lộ trình.
  1. **Lớp gốc (*Base Body*)**: 2 khung **`male`** và **`female`** có khớp cử động (`hips → torso → head`, `leftArm/rightArm`, `leftLeg/rightLeg`), **chỉ mặc quần áo lót sinh tồn tối giản, lịch sự** (nam: quần lót ngắn vải thô; nữ: bộ 2 mảnh kín đáo) để khi tháo hoặc hỏng trang bị về `0%` sẽ lộ đúng lớp nền này; hỗ trợ biến thiên **hình thể** (*mảnh / cân đối / vạm vỡ*, chiều cao nhẹ) và **nhiều màu da**.
  2. **Lớp cá thể bẩm sinh**: đa dạng **loại khuôn mặt** (dáng mắt, lông mày, miệng, sắc thái trên đầu vát khối tròn gọn), **kiểu tóc** riêng cho nam/nữ (tính sẵn khoảng hở cho mũ) và **kiểu râu** (không râu, râu cằm, râu quai nón gọn, ria mép...).
  3. **Lớp trang bị tách rời lắp ghép được**: mọi món **áo/thân trên, quần/váy, giày/dép/ủng, nón/mũ/phụ kiện đầu, khăn cổ và công cụ/vũ khí** tính sẵn độ phồng phủ ngoài khớp với cả base nam & nữ, bám đúng khớp chuyển động và không xuyên da/đồ lót. Dùng chung dữ liệu ngoại hình với chân dung SVG Hải đồ.
- Khi đông người, phân trang thẻ chân dung trong Thành viên và đánh dấu người cần trợ giúp. Trên biển chỉ hiện dấu theo ngữ cảnh lúc chọn hoặc có nguy hiểm. Gộp cảnh báo cùng nguyên nhân.

## 4. Thế giới mở rộng theo từng lớp

Các lớp dưới đây là thứ tự xây dựng dự án. Thế giới liên tục, không có khóa theo ngày hoặc nhiệm vụ cốt truyện. Có thể thấy đảo có mỏ, xác tàu hay sinh vật ngay từ buổi đầu. Hái thứ trong tầm, lặn nông, trục vớt ở độ sâu và vận chuyển quặng cần những năng lực khác nhau. Cơ hội đi qua cùng dòng biển.

Theo [thiết kế tài nguyên để duyệt](design/so-tay.md), người bơi vớt món lẻ, đem vật liên kết về tách và mở thùng ngay tại biển. Lưới, tời rồi cơ giới hóa giúp chuyển người sang chế tạo, chăm sóc hoặc phòng vệ. Hư hại, thương vong và sửa chữa tạo nhu cầu vật tư lâu dài. Hiện chỉ thiết kế sâu phần tài nguyên nổi và xây dựng ban đầu.

### Các vùng biển trên DEV

Đại dương liên tục. Bè trôi qua mỗi vùng trong 2–5 ngày game, có thể quay lại bất kỳ vùng nào khác. Người trên bè vẫn giữ việc và hàng mang theo. Vùng biển cung cấp thông tin tại chỗ. Giải mã tín hiệu hé lộ nguồn gốc trận mưa. Các vùng đóng băng, nhiễm độc và hiệu ứng bất lợi thuộc hướng phát triển sau.

| Vùng biển | Đặc trưng | Giá trị chiến lược |
| --- | --- | --- |
| **Biển Lặng** | Nước trong xanh, bãi cát sáng và cỏ biển thấp dưới đàn cá | Vùng khởi đầu an toàn để ổn định nước, thức ăn và sàn bè |
| **Rừng Chìm** | Nước ngọc sẫm, cây gãy xen tán xanh, rễ chống và cành đổ chìm dưới nước | Ván tàu, ống tre và rong bẹ |
| **Eo Thép** | Nước xanh thép, nhịp cầu gãy, ống dẫn và ống khói hoen gỉ | Can nhôm, phao xốp và hộp dữ liệu |
| **Vườn Rong** | Nước xanh lục, thảm cỏ chìm và lá rong vàng xanh đung đưa | Rong bẹ, dây dù và ống tre |
| **Rạn Hồng** | Nước ngọc lam sáng, san hô dạng bàn xen nhánh hồng trên rạn đá | Đá bọt, vải buồm và lương khô |

### Các tầng nội dung trong tầm nhìn dài hạn

1. **Sinh tồn, xây dựng và quản lý bè**: Tự chủ nước, thức ăn, tối ưu bố trí sàn bè hữu hạn, phân công công việc, nghiên cứu công nghệ mới và nâng cấp công trình.
   - **Hệ thống nâng cấp cấp độ bè (định hướng tương lai, chưa triển khai code gameplay)**:
     - **Bè Cấp 1 (Bè ghép sơ khai — đang hoàn thiện đồ họa)**: ghép từ ván gỗ vớt trôi nổi không đều, lệch tự nhiên, buộc bằng dây gai/dây thừng trên khung đà & gỗ phao (không dùng đinh sắt, khớp công thức `4 gỗ + 1 dây + 0 kim loại`).
     - **Bè Cấp 2 (Bè gỗ đóng chuẩn — tương lai)**: mở chuỗi trồng cây lấy gỗ đẹp → xưởng gỗ xẻ ván thẳng chuẩn → chế tạo đinh → nâng cấp sàn lên ván gỗ phẳng, đều, sạch sẽ và đóng đinh chắc chắn.
     - **Bè Cấp 3+ (Bè gia cố kim loại & công nghệ cao — tương lai)**: bọc/gia cố khung kim loại, tăng sức bền chịu bão dị thường, sức tải và khả năng chiến đấu trước phe phái / thủy quái.
2. **Vùng biển chưa khai phá & Đảo nổi tài nguyên vô hạn**: Trong khi trôi, phát hiện các hòn đảo nhỏ nổi có mỏ/nguồn tài nguyên khai thác vô hạn. Người chơi phải **chiếm giữ, dựng tiền đồn, bảo vệ điểm khai thác** và duy trì tuyến vận chuyển về bè (tài nguyên không tự nhảy vào kho nếu tuyến tiếp tế bị cắt).
3. **Các phe sống sót khác (AI điều khiển)**: Trên biển có nhiều cộng đồng sống sót khác do AI điều khiển, cùng tuân theo luật sinh tồn, sản xuất, nghiên cứu và mở rộng bè như người chơi. Hai bên có thể gặp gỡ, giao thương, thương lượng hoặc đụng độ tranh giành đảo tài nguyên.
4. **Hiểm họa đại dương, sinh vật biến dị và trùm**: Sự giao thoa từ chiều không gian nước sinh ra bão dị thường, sinh vật biến dị, thủy quái và các con trùm canh giữ vùng biển sâu — đòi hỏi công sự, vũ khí phòng thủ, sửa chữa bè và cứu hộ thành viên.

Chi tiết thứ tự kiểm chứng từng mốc xem tại [lộ trình phát triển](roadmap.md#các-mốc-đề-xuất).

## 5. Định hướng mỹ thuật và giao diện

- **Đồ họa 3D**: *High-Craft Stylized Low-Poly Diorama* (khối gọn vát mép sạch, màu nắng ấm, nhận diện rõ qua hình dáng/silhouette thay vì texture tối hoặc nhiễu) kết hợp **mặt nước bán hiện thực (Semi-Realistic Water)** trên Three.js / WebGL2. Bè, công trình và nhân vật giữ dáng khối low-poly tỷ lệ dễ thương, dễ đọc ở góc nhìn isometric trên cả màn hình nhỏ.
- **Cảnh quan bản đồ** theo [chuẩn bán hiện thực của phiên 71](assets.md#cảnh-quan-vùng-biển). Các hình thể tự nhiên dùng đường cong liên tục và ánh sáng chuyển dần theo độ cong bề mặt. Rễ tách nhánh, tán cho ánh sáng xuyên qua, lá rong vặn theo dòng, rạn có mép lượn và phế tích có dấu ăn mòn. Giữ các cạnh sắc hợp lý ở kiến trúc. Tránh tán cây dạng khối đặc, gốc cắt ngang đường nước, vật liệu đồng màu và lặp đều theo hàng. [Ảnh đối chiếu Rừng Chìm](forest-detail.jpg).
- **Mặt biển**: Hướng tới cảm giác biển thật — sóng uốn lượn tự nhiên (tránh lộ mặt tam giác), bọt quanh thân bè và vệt bọt trôi theo gió, phản chiếu bầu trời, khúc xạ nhìn thấy đáy/cá bên dưới, ánh sáng theo giờ trong ngày, mưa gió và hài hòa ở mọi mức phóng to/thu nhỏ.
- **Giao diện HUD**: Phong cách **giấy kem, khung gỗ buộc dây và nét vẽ Hải đồ** vẽ bằng SVG/code (gần gũi, đồng bộ, không mang cảm giác ảnh AI ghép rời). Nguyên tắc thiết kế:
  - Theo [quy chuẩn HUD và thao tác](hud.md), người chơi chọn bằng hình, chạm xem chi tiết rồi ra lệnh. Dùng khung RPG cho từng người, ô lõm cho đồ và mẫu xây, biểu tượng sóng cho Vùng biển.
  - Gọn khung để dành tối đa không gian cho cảnh biển và chiếc bè, đặc biệt trên điện thoại dọc và ngang.
  - Phối 2 font hỗ trợ tiếng Việt: **Baloo 2 Variable** cho tiêu đề bảng/đầu mục nhật ký (đồng bộ nét bo tròn của bộ SVG) và **Signika Variable** cho HUD, số liệu và nhãn nhỏ.
  - Âm thanh thao tác dùng hiệu ứng ngắn từ nguồn mở miễn phí (Kenney CC0 và Water Splashes CC BY 3.0), đã lọc âm chói, có nút tắt âm và thanh âm lượng lưu riêng theo trình duyệt.

### Ranh giới mỹ thuật HUD (rút ra từ quá trình thử nghiệm giao diện)

| Hướng đã thử | Lý do điều chỉnh | Quyết định hiện tại |
| --- | --- | --- |
| Khung đồng nhiều lớp, bóng đổ đen dày, nền nút tối | Tạo cảm giác gồ, nặng và lấn át chiếc bè | Khung gỗ sáng buộc dây nhẹ, nền giấy kem hài hòa với mặt nước |
| Làm phẳng hoàn toàn giao diện để giảm độ nặng | Quá đơn giản, giống ứng dụng web hơn là game | Giữ độ nổi vừa phải và họa tiết gỗ/giấy vẽ theo nét Hải đồ |
| Dùng ảnh AI làm icon, chân dung và tiêu đề HUD | Cảm giác “bị AI quá”, thiếu nét đồng bộ gần gũi | Chuyển toàn bộ HUD sang SVG/TypeScript vẽ theo nét Hải đồ (ảnh cũ chỉ lưu đối chiếu) |
| Hiện đầy đủ nhãn và mô tả dài trên HUD, bảng quản lý | Nhiều chữ, chật trên mobile và mang cảm giác ứng dụng quản lý | Dùng thanh lệnh bằng hình và dấu trạng thái. Chạm để xem mô tả và lệnh, trỏ hoặc giữ để nhận diện hình |

## 6. Nguyên tắc kiến trúc và quy trình tài nguyên

- **Nền tảng kỹ thuật** · Rust phụ trách mô phỏng và máy chủ. Three.js + WebGL2 dựng cảnh. DEV dùng PostgreSQL và [tài khoản riêng](accounts.md) cho mỗi người chơi.
- **Tách lớp tài nguyên rõ ràng**: Địa hình biển (`terrain/`), từng nhóm model 3D (`models/` gồm bè, công trình, nhân vật, đồ vật, dụng cụ, sinh vật), hiệu ứng (`vfx/`), âm thanh (`audio/`) và giao diện (`ui/`) nằm tách biệt để dễ thiết kế, thay thế và nâng cấp dần (xem [bản đồ tài nguyên](assets.md)).
- **Tích hợp model `.glb` chủ động**: Các model `.glb` đặt vào `assets/inbox/` chỉ liên kết thủ công vào game khi có yêu cầu cụ thể, không tự động ghi đè theo tên file.
- **Quy trình tạo ảnh ngoài**: Khi cần ảnh mới, soạn prompt chi tiết (ưu tiên gom lưới sprite sheet) để chủ dự án tự sinh bằng model mong muốn rồi gửi lại kiểm tra và tích hợp theo [AGENTS.md](../AGENTS.md).
