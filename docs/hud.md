# Quy chuẩn HUD và thao tác trong Thế giới nước vô tận của Vũ

[Hướng dẫn chơi](gameplay.md) · [Cấu trúc mã](development.md) · [Vẽ hình](assets.md#thay-hình-hud) · [Kiểm thử](testing.md)

Áp dụng cho mọi màn hình chơi mới và mỗi lần sửa giao diện trên PC, điện thoại dọc hoặc ngang. **Người chơi nhìn thấy đối tượng, chọn bằng hình, mở chi tiết rồi mới ra lệnh.** Giữ cảnh biển và người trên bè là nơi diễn ra hành động.

## Màn mở hải trình

Xem ảnh chụp [điện thoại dọc](embark-mobile.png) và [màn ngang](embark-landscape.png).

Giữ ô nhập mã gốc cho bàn phím điện thoại và thao tác dán. Khi chạm vào ô, giữ nguyên khung và dùng con trỏ gạch ngang. [Che từng ký tự bằng hình thoi](login-code.png), giữ dấu phân nhóm. Bật hoặc tắt hiện mã phải giữ vị trí nhập và vùng chọn. Chỉ hiển thị hình trang trí trong lớp phủ, không đưa mã thật vào đó.

Dán trọn mã vào ô đã có nội dung sẽ thay mã cũ. Gõ ký tự đầu vào mã tự điền khi không chọn một đoạn sẽ bắt đầu lại. Để trình duyệt xử lý thao tác chèn, cập nhật mặt nạ và vùng chọn. Không tự gửi, cắt hoặc ghi lại mã.

- Hiện cảnh bình minh ngay khi trình duyệt đọc CSS. Ba lớp SVG ở `web/src/ui/assets/embark/` dùng chung đường chân trời. Giữ buồm, tên game và thanh tải tách nhau khi xoay máy. Tắt chuyển động khi người chơi bật giảm chuyển động.
- Tải đồng thời phiên, model, biểu tượng và chữ. Chỉ hiện chữ khi đã chọn xong font cho cả màn mở và HUD. Tải đủ bộ Latin và tiếng Việt của Baloo 2 và Signika. Khi tải lỗi hoặc quá 6,5 giây, giữ font hệ thống đến lần mở lại, kể cả khi đo chiều rộng nhãn.
- Sau bốn nhóm trên, hiển thị [đăng nhập](login-mobile.png) hoặc [Vào game](login-ready.png). Chỉ tải thế giới khi người chơi xác nhận. Xem [màn ngang](login-landscape.png). Chỉ mở tương tác và chạy đồng hồ sau khi vẽ xong cả biển và HUD. Khi không vào được game, giữ nút **Thử lại** dùng được bằng bàn phím ngay cả khi WebGL lỗi.

## Chọn thông tin nào để hiện

| Lúc người chơi cần biết | Cách thể hiện | Ví dụ |
| --- | --- | --- |
| Liên tục trong lúc quan sát bè | Cụm nhỏ ở mép màn hình | Giờ và tốc độ, chỉ số dân số / sức chứa cạnh năm biểu tượng tài nguyên trên thanh tổng quát |
| Ngay nơi có việc cần xử lý | Dấu bám đối tượng, mất đi khi hết lý do | Tiến độ trên ô đang xây, nút ⓘ bên người được chọn |
| Khi chọn giữa nhiều đối tượng | Lưới hình, thẻ chân dung hoặc nút trên cây | Chồng vật tư, mẫu sàn, thành viên |
| Khi muốn hiểu một đối tượng | Cửa sổ con hoặc vùng chi tiết riêng sau khi chọn | Tác dụng, điều kiện, chi phí, nguồn thay đổi chỉ số |
| Trước quyết định có hậu quả | Hiện thay đổi dự kiến sát nút hành động | Vật tư sẽ mất khi hủy, món sẽ tháo, điểm sẽ dùng |

**Không dùng danh sách chữ dài, bảng thống kê nhiều cột, biểu mẫu hay chuỗi thẻ văn bản làm giao diện chơi.** Chia một đoạn giải thích thành nhiều hàng kèm icon vẫn khiến người chơi phải đọc từng hàng. Hãy chọn hình thức phù hợp với vật thể và quyết định.

- Trên ô chọn chỉ giữ hình và dấu cần để phân biệt, như số lượng ở góc, khóa, cảnh báo hoặc phần trăm. Mẫu xây chỉ có hình. Ô trống giữ hình lõm và không nhận lệnh khi chưa có thao tác hợp lệ.
- Dùng thanh cho đại lượng có giới hạn, vòng hoặc phần trăm cho tiến độ, huy hiệu cho cấp, đường nối cho điều kiện học. Dùng hình dạng và ký hiệu đi kèm màu. Ví dụ thiếu gỗ có số **2 / 4** và dấu cảnh báo, đủ gỗ có dấu kiểm.
- Tên riêng, nhãn ngắn dễ nhầm, nút hành động và cảnh báo có hậu quả được dùng chữ. Đưa câu giải thích vào chi tiết. Nếu nội dung vẫn dài, chia theo mục đích bằng tab hoặc trang. Không ép chữ nhỏ để nhồi vừa khung.
- Gợi ý khi rê chuột, nhấn giữ hoặc Tab chỉ giúp nhận diện. Một lần chạm phải mở được thông tin cần để quyết định. Không bắt người chơi đoán ý icon hoặc nhấn giữ để tìm một lệnh thiết yếu.
- Mỗi cửa sổ có một nhiệm vụ chính. Xem đồ từ túi giữ người chơi ở túi. Chọn thợ tại công trường chỉ chọn người cho công trường đó. Không tự chuyển sang kho tổng, khung thành viên hay bảng chức năng khác.

## Từ ô hình đến hành động

| Chọn mẫu | Xem chi tiết |
| --- | --- |
| <img src="build.png" width="235" alt="Bốn ô lõm trong bảng Xây dựng, ô đầu có hình sàn bè"> | <img src="plan.png" width="235" alt="Chi tiết sàn bè với hình, gỗ, dây, số có và cần, nút Đặt xây"> |

**Lọc mẫu xây.** [Hàng tab cố định](build-filters.png) có Tất cả, Kết cấu (nhà cửa và sàn), Thiết bị (trạm và máy), Trang trí. Dùng icon kèm nhãn ngắn. Tab chọn có nền xanh và vạch đồng. Giữ 4 nút trên mọi trang, cả màn dọc và ngang. Đổi nhóm đưa về trang đầu trong khung, lọc cả công trường. Đóng chi tiết trở lại đúng tab và ô. Nhóm chưa có mẫu hiện trạng thái trống, không có lệnh giả. Ghi nhớ nhóm trong phiên chơi. Khi có mẫu mới, gán một nhóm và icon trong [buildCatalog.ts](../web/src/game/buildCatalog.ts). Chỉ dùng mẫu có trong danh sách do Rust cho phép.

**Xây dựng.** Chạm hình sàn → xem công dụng, cách đặt, nguyên liệu **Có / Cần** → **Đặt xây** → ngắm và chọn ô hợp lệ. Mở hình, đọc, đóng hoặc hủy ngắm đều giữ nguyên kho. Thiếu nguyên liệu vẫn được lập kế hoạch theo luật hiện tại. Hết vị trí thì khóa nút và ghi lý do. Tách công trường đã đặt khỏi lưới mẫu. Dùng sơ đồ ô, tiến độ và chân dung thợ để điều phối. Chi phí dự toán và vật tư đã lắp phải phân biệt rõ.

**Nhà ở.** Thanh tổng quát trên cùng của HUD chính luôn hiện chỉ số dân số / sức chứa chung của toàn bè (kể cả `3/0` khi chưa có nhà, chạm để mở bảng Thành viên) để người chơi theo dõi ngay mà không cần bấm vào từng lều. Chạm một lều chỉ xem hai ô chân dung và trạng thái cục bộ của lều đó (`Đang ngủ 0/2..2/2 · Hồi mệt +10%`). Dấu trăng và nhãn Đang ngủ chỉ hiện khi đã vào trong; khi ra ngoài, ô trở lại trống ngay. Ô trống không phát lệnh. Chạm chân dung mở nhân vật, nút lùi ở góc trả về lều. Khi lều mất trong lúc mở nhân vật, không quay về một lều đã tháo.

**Kho tổng, túi, vật trôi.** Dùng chung kiểu ô lõm và hình của cùng một món. Chạm một chồng để xem đúng nguồn, số lượng, công dụng và lệnh hợp lệ của chồng đó. Kho có thể chứa món cùng loại với túi nhưng hai số lượng độc lập. Thức ăn và nước chiếm ô như mọi món. Ăn hết một chồng trả ô trống. Uống một bình nước trả lại một bình rỗng. Dùng cùng [biểu tượng vật tư](materials.md) khi hiển thị món trong chi phí, trên thanh tài nguyên và ở Vùng biển. Nếu món đã chuyển đi khi cửa sổ còn mở, báo trạng thái mới và vô hiệu lệnh cũ.

**Vùng biển.** Nút hình sóng và phím M mở minh họa, tên, mô tả ngắn của vùng hiện tại và các ô vật tư có thể trôi đến. Chạm ô để xem tên, công dụng và vùng. Đóng chi tiết trở lại đúng lưới. Không hiển thị tỉ lệ, độ hiếm, mũi tên, số lượng, lộ trình, số chặng, thời gian còn lại hoặc vùng sắp tới. Không xếp thứ tự theo tần suất. Khi đổi vùng, cập nhật tại chỗ. Nghiên cứu không làm thay đổi thông tin trên bảng này.

**Bàn ghép tay và Nồi ngưng tụ.** Chạm model → chọn ô hình thành phẩm → chỉnh số lượng bằng − / + → xem vật tư, số công và chọn chân dung hoặc Tự chọn → duyệt lệnh. Mở lại ô đang làm để đổi người, theo dõi thanh tiến độ, tạm dừng hoặc tiếp tục. Các ô khác khóa đến khi trạm trống. Hủy phải qua xác nhận, đóng khung không hủy lệnh. Chỉ hiển thị các ô chế tác ở trạm phù hợp.

## Khung nhân vật RPG

| Chọn người | Xem nhân vật | Nghề và kỹ thuật trên DEV |
| --- | --- | --- |
| <img src="team.png" width="210" alt="Thẻ chân dung của ba người trên bè"> | <img src="character.png" width="210" alt="Nhân vật 3D, ô trang bị khóa, thanh sinh tồn và tab"> | <img src="skills.png" width="210" alt="Tab kỹ năng với cấp và kinh nghiệm nghề"> |

**Hai lối vào cùng một khung.** Chạm người trên bè → hiện ⓘ → chạm ⓘ để mở. Hoặc mở **Thành viên** → chọn thẻ chân dung. Trên thẻ chỉ cần đủ thông tin để chọn đúng người, nhận ra nghề, huy hiệu hạng (`C/B/A/S`) và tình trạng khẩn. Khi có trên 3–4 cư dân, dùng **phân trang tại chỗ** (3 thẻ/trang trên màn hẹp, 4 thẻ/trang trên màn rộng) ở cả **Thành viên**, **Người hướng dẫn**, **Công trường** và **Trạm sản xuất** để mọi vùng chạm giữ tối thiểu 44 × 44 px.

**Người trôi dạt (chiêu mộ trên biển).** Khi có đảo nổi nhỏ, mảnh bè gỗ nhỏ hoặc xuồng cứu sinh trôi ngang mạn, hiện ghim Hải đồ nổi phía trên cụm trôi (hoặc thẻ gọn ở góc phải trên khi thu phóng sát bè). Chạm cụm 3D hoặc ghim mở **Thẻ chiêu mộ**: nhân vật 3D vẫy tay xoay được, hạng `C/B/A/S` kèm thưởng XP thật, nghề sở trường, đặc điểm, 3 chỉ số nền + sức mang, tình trạng sinh tồn và kiểm tra chỗ ở (`Chỗ ở X/Y`). Chọn **Thu nhận** (chỉ mở khi còn chỗ ở lều đôi trống) để đưa người lên bè hoặc **Bỏ qua** để cụm trôi rẽ sóng rời đi. Không hiển thị tỉ lệ hay trọng số quay hạng trên HUD.

**Giữ nhân vật làm tâm.** Tên, hình 3D xoay được, huy hiệu nghề và các ô trang bị nằm ở phần ổn định. Tab chỉ thay vùng thao tác. Giữ người, góc nhìn và ngữ cảnh khi xem một món rồi quay lại. Trên màn ngang thấp, chia nhân vật và tab thành hai vùng cạnh nhau. Trên màn dọc, xếp hình người phía trên vùng thao tác. Tránh để khung cắt đầu, bàn chân hoặc che ô đồ.

| Vùng | Cách đọc và thao tác |
| --- | --- |
| Chỉ số | Nhóm sức khỏe, no, nước, thể lực, tinh thần và mệt mỏi bằng icon, thanh và số. Phân biệt rõ mệt cao là bất lợi. Khi có nhiều nguồn cộng trừ, chọn thuộc tính để xem gốc, trang bị và hiệu ứng. |
| Túi | Tóm tắt ô đã dùng và tải mang. Lưới chồng đồ dùng cùng kiểu với kho chung. Chạm món mở chi tiết ngay trên nhân vật. |
| Kỹ năng | Chọn nghề qua hình nghề, thấy cấp nghề, XP đến mốc kế tiếp và kỹ thuật. Phân biệt nghề đang xem với nghề chính đang làm. |
| Sinh hoạt | Dùng biểu tượng ca làm và chân dung người hướng dẫn. Đánh dấu lựa chọn hiện tại, giải thích điều kiện khi cần. |
| Trang bị | Đặt ô theo vị trí cơ thể, hình chìm gợi loại đồ. Phân biệt ô trống, đang mặc, bị khóa và món không phù hợp. |

### Điều phối và chính sách thu gom

**Phân việc** mở từ Kỹ năng hoặc Sinh hoạt. Mỗi nghề có icon và bốn nút chọn mức. Ca đang chọn hiện giờ làm. Chọn mức hoặc ca áp dụng ngay theo phản hồi máy chủ. Dùng cả chấm tròn và nền tương phản để đánh dấu lựa chọn.

**Thu gom** thuộc Kho đồ. Móc trên đầu khung mở lưới mọi loại có thể vớt, kể cả vật tư chưa có trong kho. Chi tiết một chồng cũng mở cùng cửa sổ chỉnh quy tắc. Dùng ô chế độ có hình, hiện bộ chỉnh số riêng cho Giới hạn và Dự trữ. Chỉ nút Áp dụng gửi lệnh. Giữ nguyên trang và chồng khi đóng lớp con. Túi, vật đang trôi và vùng biển giữ vai trò riêng.

**Ô dự trữ** nằm trong lưới kho. Hiện hình mờ với khóa và bỏ số đếm khi có chỗ cho chồng đầu tiên nhưng chưa có hàng. Khi hàng tới, đổi thành ô thường. Khi thiếu chỗ, hiện cảnh báo trên chỉ số sức chứa và ở chi tiết kho. Chạm ô hoặc biểu tượng tài nguyên để xem tình trạng, sau đó mới mở điều phối. Đóng lần lượt trả đúng trang. Dùng `depotPlan` để xét hàng trạm, thu hồi và dung lượng sau tháo. Túi NPC chỉ hiển thị đồ thật.

### Cấp, thay đồ và cây kỹ năng khi được triển khai

**Giới hạn hiện nay.** DEV có bốn nghề thu gom, xây dựng, chế tác và bếp nước, XP nghề, kỹ thuật, hạng `C/B/A/S` cùng đặc điểm thật cho người chiêu mộ mới, túi bốn ô và năm ô trang bị khóa. Quần áo trên model là ngoại hình mặc định. Cấp nhân vật riêng, phân điểm tự do, đổi trang bị và cây kỹ năng phân nhánh sâu dưới đây là quy tắc thiết kế cho tương lai. Không tự mở tính năng, dựng chỉ số giả hoặc cho bấm nút chưa có tác dụng.

- **Lên cấp.** Cấp nhân vật và thanh XP chung ở cạnh tên. Cấp nghề và XP nghề ở nhánh nghề. Hạng bẩm sinh có huy hiệu riêng. Khi còn điểm, đánh dấu nhỏ ở tab liên quan. Chạm dấu cộng trên thuộc tính để xem giá trị sau nâng và số điểm còn lại, cho sửa trước khi áp dụng. Không bật cửa sổ ép phân điểm khi đang điều quân.
- **Thay đồ.** Chọn ô trên người → hiện lưới món phù hợp. Hoặc chọn món trong túi → chỉ ra ô đích. Cửa sổ so sánh cho thấy món đang mặc và món mới, chỉ số thay đổi bằng dấu +/−, hình xem thử và nơi nhận món cũ. Nút **Mặc**, **Đổi** hoặc **Tháo** phải nêu đúng kết quả. Khi thay ba lô, xem số ô và tải sau đổi. Chặn tháo nếu hàng không còn chỗ, chỉ rõ số ô cần giải phóng.
- **Cây kỹ năng.** Chọn nghề → nhìn nhánh và đường nối giữa các nút hình. Nút khóa có ổ khóa, nút đủ điều kiện có dấu cộng, nút đã học có dấu kiểm hoặc bậc. Chạm nút làm sáng đường cần học và mở hiệu ứng hiện tại → bậc tiếp theo, điều kiện thiếu, giá và nút **Học** hoặc **Nâng**. Xem trước không tiêu điểm. Khi đổi nhánh, giữ vị trí đang xem để quay lại được.
- **Tính cách và trạng thái.** Dùng huy hiệu hoặc biểu cảm cạnh chân dung. Mở huy hiệu để biết tác động lên công việc, nguyên nhân và thời lượng nếu có. Gộp cảnh báo trùng nguyên nhân. Giữ các phép tính và tiểu sử trong lớp chi tiết.

## Cửa sổ, phản hồi và thiết bị

Trên DEV, Cài đặt có nút mở [Sổ tay sinh tồn](https://vuswaterworld-dev.tail52a635.ts.net/test/info/) ở tab riêng. Máy chủ quyết định hiển thị qua `review`. Luật chơi ghi rõ cấu hình mặc định DEV. Các trang thiết kế và dự toán được đánh dấu riêng. Sổ dùng ô hình, liên kết chi tiết và công cụ ước lượng cục bộ. Không gửi lệnh vào game. Không công khai trọng số trong HUD vùng biển.

1. **Lớp mở sau nhận thao tác trước.** Cửa sổ con nằm cạnh, trên hoặc phủ khung cha tùy khoảng trống. Làm dịu khung cha khi cần. Chặn bấm xuyên, vuốt trang bên dưới và chọn nhầm vật trên biển. Giữ cụm tốc độ hoạt động ở vị trí riêng. Mở bảng không tự dừng thời gian. Dữ liệu vẫn thay đổi khi người chơi xem chi tiết.
2. **Quay lại có đích rõ.** Với chi tiết vật phẩm và mẫu xây, ×, chạm ngoài hoặc Esc chỉ đóng lớp trên. Khôi phục người, tab, trang và tiêu điểm bàn phím nếu ô còn tồn tại. Nếu ô đã mất, chọn điểm an toàn trong khung cha. Mũi tên ở góc về nơi vừa chọn. Trên khung chính nhân vật, × về bè. Lệnh hủy có hậu quả phải tách khỏi nút đóng cửa sổ.
3. **Phân trang tại chỗ.** Đổi nội dung trong khung đang mở bằng mũi tên, vuốt ngang hoặc phím. Hiện số trang khi có nhiều trang. Giữ cụm hình và thông tin liên quan cùng nhau. Neo đáy ở màn dọc hoặc thấp, giữ tiêu đề ổn định ở màn ngang lớn. Co giãn thân khung liên tục, tránh biến mất rồi hiện lại. Không dùng thanh cuộn trang web.
4. **Điều khiển.** Vùng chạm chính tối thiểu 44 × 44 px CSS và không chồng nhau. Tính lại sau xoay thiết bị, chừa mép an toàn và thanh hệ thống. Tab đi theo thứ tự đọc, Enter kích hoạt. Vẽ dấu chọn bàn phím theo nét game. Chuột và chạm dùng trạng thái sáng, nhấn lún, đã chọn hoặc khóa. Không để viền focus mặc định của trình duyệt lên hình.
5. **Hình và âm.** Dùng giấy kem, gỗ mật ong, đồng, xanh biển đậm và mực nâu `#3d271d`. Vẽ bằng SVG hoặc code theo nét Hải đồ. Dùng Baloo 2 cho tiêu đề và Signika cho nhãn, số. Thử trên bọt sóng sáng và biển tối. Kiểm tra dấu tiếng Việt. Phản hồi nhấn ngay, chỉ báo thành công khi máy chủ xác nhận. Tôn trọng tắt âm và giảm chuyển động.
6. **An toàn khi đang chơi.** Mở, xem, đổi tab và quay lại không gửi lệnh tiêu tài nguyên. Kiểm tra lại điều kiện khi xác nhận. Tránh gửi trùng do chạm nhanh. Nếu dữ liệu thay đổi, cập nhật số liệu và lý do tại chỗ, giữ đường quay lại. Dùng thông báo ngắn kèm biểu tượng khi chưa thể thực hiện.

## Trước khi duyệt một giao diện

Ghi vào mô tả thay đổi một luồng cụ thể theo mẫu **đối tượng → hình chọn → chi tiết → lệnh → phản hồi → đường quay lại**. Kèm ảnh ở màn hẹp và màn ngang khi có thay đổi hiển thị. Đối chiếu [các tình huống kiểm thử](testing.md#kiểm-tra-hud-và-thao-tác). Nếu phải đọc nhiều dòng trước khi biết chạm vào đâu, hãy sửa cách nhóm và hình chọn trước khi thêm lời giải thích.

### Lưới đón vật trôi

Mẫu xây bốn nguyên liệu xếp 2×2. Khi đặt hoặc chuyển, hiện đồng thời các cặp neo hợp lệ ở cả bốn cạnh. Chạm giữa hai ô để chọn luôn hướng, kể cả tại góc. Ẩn nút xoay riêng cho lưới. Cảnh báo sàn nhô ra xét theo trục vuông góc với cạnh gắn lưới. Chạm lưới đã lắp mở bốn ô lõm cùng thanh sức chứa hoặc tiến độ dỡ món hiện tại. Chạm ô có hàng xem chi tiết, đóng về đúng lưới. Lưới trống hiện “Chờ vật chạm lưới”. Trạng thái nhắc khi kho hết chỗ, chưa bật Thu gom hoặc dòng lệch. Không phát lệnh chế tạo trên lưới thụ động.
