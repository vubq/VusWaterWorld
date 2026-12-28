# Thế giới nước vô tận của Vũ

## Tiếp quản ngữ cảnh tiết kiệm token (đọc đầu mỗi phiên)

1. Đọc [docs/handoff/STATE.md](docs/handoff/STATE.md) đầu tiên để nắm tổng quan dự án, mốc Git, bản dev đang chạy và việc còn dở (≤ 90 dòng).
2. Chỉ đọc **duy nhất 1 tệp phiên gần nhất** được trỏ trong `STATE.md` nếu cần chi tiết kỹ thuật hoặc cần làm tiếp việc đang dở. Không đọc hàng loạt thư mục `docs/handoff/sessions/`; khi cần tra lịch sử cũ, xem [docs/handoff/INDEX.md](docs/handoff/INDEX.md) hoặc tìm theo từ khóa.
3. Chỉ mở thêm đúng tài liệu chuyên môn liên quan tới nhiệm vụ hiện tại (`docs/world.md`, `docs/hud.md`, `docs/crew-design.md`, `docs/development.md`, `docs/assets.md`, `docs/api.md`, `docs/gameplay.md`, `docs/testing.md`, `deploy/README.md`).

## Info là tài liệu phát triển chính (bắt buộc với mọi AI)

- Sau STATE, trước khi phân tích, lập kế hoạch hay làm việc, kiểm tra [Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien), nhất là kế hoạch, lộ trình, luật và mục liên quan. Đối chiếu nguồn trong `web/review/` với mã dev. Nếu trang chưa truy cập được, dựng bản local bằng `npm run build:review` và kiểm tra tại `/test/info/`.
- Ghi mọi kế hoạch, kết luận phân tích và phương án phát triển vào [Kế hoạch & phân tích](web/review/development/plans.ts), kể cả khi chỉ được yêu cầu phân tích. Ghi ngày, căn cứ, lựa chọn và đánh đổi, kiến nghị, điểm chờ duyệt, thứ tự làm, cách kiểm chứng và kết quả. Cập nhật mục liên quan nếu đã có. Liên kết với [lộ trình](web/review/development/roadmap.ts). Giữ ID ổn định.
- Cập nhật Info ngay trong đợt làm việc, khi thay đổi phạm vi và khi kết thúc. Đồng bộ luật chơi, thiết kế, [quy chuẩn](web/review/development/guides.ts) và [nhật ký](web/review/development/history.ts) theo phần bị ảnh hưởng. Chỉ ghi đã có khi kiểm chứng được. Tách đề xuất, quyết định đã duyệt, phần còn thiếu và trạng thái phát hành. Không chỉ ghi trong chat, Markdown hay log phiên.
- Kiểm tra build, liên kết và nội dung trang thực tế, báo đường dẫn mục đã bổ sung cùng trạng thái triển khai. Giữ Info chỉ đọc trên DEV. Không công khai dữ liệu riêng, mã truy cập, cấu hình nhạy cảm, trọng số thật hoặc nhật ký nội bộ. Các tài liệu kỹ thuật gốc và log phiên vẫn phải cập nhật theo quy định.

## Quy tắc ghi log phiên và báo cáo (bắt buộc sau khi sửa dự án)

- **Ghi log chi tiết theo từng phiên**: mỗi phiên có thay đổi mã nguồn, tài liệu hoặc cấu hình phải ghi một tệp riêng tại `docs/handoff/sessions/YYYY-MM-DD-NN-<slug>.md` theo [docs/handoff/TEMPLATE.md](docs/handoff/TEMPLATE.md) (nêu rõ mục tiêu, các tệp đã tạo/sửa/xóa, quyết định kỹ thuật, lệnh kiểm thử cùng kết quả thực tế, và phần còn dở).
- **Checkpoint khi làm việc dài**: với tác vụ nhiều bước, tạo tệp phiên (`Trạng thái: in_progress`) và cập nhật mục việc đang dở trong `STATE.md` sau mỗi mốc quan trọng để phiên sau tiếp quản được ngay nếu bị gián đoạn.
- **Cập nhật ảnh chụp hiện trạng**: cuối mỗi phiên (hoặc trước khi dừng), **ghi đè** [docs/handoff/STATE.md](docs/handoff/STATE.md) (giữ cứng **≤ 90 dòng**, không nối dài) và thêm đúng 1 dòng vào [docs/handoff/INDEX.md](docs/handoff/INDEX.md).
- **Tách vai trò `CHANGELOG.md`**: [CHANGELOG.md](CHANGELOG.md) chỉ ghi ngắn gọn theo mốc hoàn chỉnh/release cho người đọc (2–5 gạch đầu dòng/mốc), không chép chi tiết từng bước từ log phiên sang `CHANGELOG.md`.
- **Mẫu báo cáo trả lời người dùng**: kết thúc mỗi đợt thực hiện, báo ngắn gọn theo thứ tự: (1) Đã làm gì & tệp chính thay đổi, (2) Bằng chứng kiểm thử / deploy thực tế, (3) Trạng thái Git & đã cập nhật `STATE.md`/log phiên, (4) Việc còn dở hoặc bước tiếp theo (nếu có).

## Git, dữ liệu và phát hành

- Chỉ phát triển trên `dev`. Mặc định commit, push và deploy đều là DEV. Giữ `main` làm mốc cũ. Không sửa trực tiếp trên `production`.
- Chỉ chuyển phiên bản cụ thể từ dev sang production khi chủ dự án yêu cầu rõ. Deploy production cũng cần yêu cầu rõ. Không tự động merge hoặc deploy theo push. Sau thao tác trở về dev. Xem [quy trình](docs/release.md).
- Hai bản cùng chức năng và giao diện chơi. Ngoại lệ được duyệt là đường dẫn sổ tra cứu thiết kế và nút mở trong Cài đặt dành riêng cho DEV. Cấp vật tư, mở khóa, chỉnh trạng thái bằng [CLI DEV](docs/dev-admin.md) trên đúng tài khoản. Chỉ dùng cấu hình ngoài Git cho thông số test. Không thêm nút cheat hay API quản trị.
- Giữ [DB và backup](docs/environments.md) độc lập. Không sao chép dữ liệu DEV sang production. Trước khi thay schema/JSON phải kiểm tra migration và dữ liệu cũ trên bản sao. Không ghi mã đăng nhập hoặc token phiên vào log.

- Sau khi phát triển tính năng mới, chuẩn bị sẵn dữ liệu trên tài khoản thử DEV của chủ game (#1). Dùng CLI DEV, tạo snapshot trước khi chỉnh, giữ tiến độ và các hệ đã thử. Sau kiểm thử để lại trạng thái phát triển cao nhất hợp lệ có tính năng mới cho chủ game mở ra thử ngay. Kiểm tra lại bản lưu và ghi rõ thay đổi. Không đặt lại tài khoản, chỉnh tài khoản khác hoặc chuyển dữ liệu sang production.

## Quy ước dự án

- Game là thế giới vô tận. Dùng “tài khoản”, “hành trình” hoặc “dữ liệu” trong game, thông báo và tài liệu. Chỉ dùng “ván” khi nói về vật liệu. Mỗi tài khoản có dữ liệu riêng. Chỉ chủ game [cấp mã](docs/accounts.md) qua CLI.
- Đọc [docs/world.md](docs/world.md) trước khi thiết kế tính năng hoặc nội dung cốt truyện mới để giữ đúng bối cảnh Đại Hồng Thủy và ranh giới mỹ thuật.
- Giữ phong cách **Stylized 3D Low Poly – Isometric Diorama** cho bè, công trình trên bè và nhân vật. Bản đồ và môi trường theo chuẩn bán hiện thực bên dưới. HUD vẽ bằng SVG/code theo nét Hải đồ (giấy kem, gỗ sáng, ít chữ thường trực, ưu tiên icon và chỉ số, font Baloo 2 + Signika).
- Trước khi tạo hoặc sửa HUD, đọc [quy chuẩn HUD và thao tác](docs/hud.md). Áp dụng cùng quy tắc cho các tính năng về sau, kể cả khi thêm model, vật tư, nghề hay công trình.
- Tách rõ địa hình, từng nhóm model, VFX, âm thanh và giao diện theo [docs/assets.md](docs/assets.md).
- Các tệp `.glb` đặt trong `assets/inbox/` chỉ tích hợp thủ công vào game khi có yêu cầu cụ thể, không tự động thay thế theo tên tệp.

## Quy tắc bắt buộc về mỹ thuật bản đồ và môi trường

- Lấy **Stylized Semi-Realistic của phiên 71** làm chuẩn chất lượng tối thiểu cho mọi cảnh bản đồ mới hoặc sửa lại, kể cả model GLB. Áp dụng cho mặt biển, đáy biển, đảo, địa hình, cây cối, rạn, phế tích, thời tiết và hiệu ứng môi trường. Trước khi làm, xem [năm vùng ở góc chơi](docs/seascapes.jpg), [chi tiết vật liệu](docs/sea-detail.jpg) và [Rừng Chìm trước/sau](docs/forest-detail.jpg). **Bên phải** là mẫu đạt yêu cầu.
- Giữ đường cong tự nhiên, bóng mềm, vật liệu có chiều sâu và dấu vết ngập nước. Tránh cảm giác đồ chơi do khối đa giác thô, lá đặc, nhánh dạng ống thẳng, màu phẳng hoặc mẫu lặp đều. Giữ cạnh cứng ở nơi kết cấu thực sự có cạnh. Dựng phần nổi và chìm liền nhau, để phản chiếu, khúc xạ và bọt bám đúng điểm tiếp xúc.
- Theo [quy chuẩn cảnh quan](docs/assets.md#cảnh-quan-vùng-biển), đối chiếu ảnh cùng góc máy ở mức zoom gần, mặc định và xa trên PC và mobile. Xoay máy, thử ngày đêm, mưa và chuyển vùng. Giữ rõ bè, NPC, vật tư và lối bơi. Đo hiệu năng trước và sau khi tăng chi tiết hoặc tối ưu cảnh.

## Quy tắc bắt buộc khi thiết kế HUD và thao tác

- **Chọn bằng hình → chạm để xem chi tiết → ra lệnh.** Không làm dashboard, danh sách chữ, bảng số liệu, thẻ mô tả dài hoặc trang cuộn. Dùng ô hình, thẻ chân dung, thanh, huy hiệu, ghim, cây kỹ năng. Chỉ giữ số và nhãn ngắn cần để chọn đúng. Giữ giải thích, điều kiện, chi phí và lệnh trong chi tiết của đối tượng.
- **Đúng ngữ cảnh.** Kho, túi và kiện dùng chung kiểu ô lõm. Xây dựng dùng ô hình → chi tiết → Đặt xây → chọn vị trí. Mở xem không tiêu vật tư hay thi hành lệnh. Mỗi chức năng có khung riêng. Cửa sổ con chặn thao tác xuyên xuống dưới. Đóng lớp trên trả đúng người, tab, trang và tiêu điểm. Giữ đồng hồ chạy theo tốc độ đã chọn.
- **NPC theo kiểu RPG.** Chọn người → ⓘ hoặc thẻ Thành viên → nhân vật 3D, ô mặc đồ, thanh chỉ số và các tab. Thiết kế tăng cấp, phân điểm, so sánh trang bị và cây kỹ năng bằng hình khi được duyệt. Phân biệt cấp nghề và cấp nhân vật. Không hiển thị dữ liệu giả hoặc kích hoạt tính năng chưa có luật.
- **PC và mobile.** Lật trang tại chỗ, giữ mép dưới khi màn dọc hoặc thấp, nút lùi ở góc. Vùng chạm chính ≥44 × 44 px CSS. Không dùng focus HTML mặc định cho HUD. Giữ dấu chọn bàn phím, hỗ trợ chạm và giảm chuyển động. Khi sửa hiển thị, kiểm tra [luồng HUD](docs/testing.md#kiểm-tra-hud-và-thao-tác) trên game thật, cả màn dọc và ngang.

## Quy tắc bắt buộc cho hoạt ảnh NPC và đạo cụ

- Đọc [quy tắc hoạt ảnh theo hành động](docs/avatars.md#đạo-cụ-theo-hành-động). Thêm hành động vào [actions.ts](web/src/models/characters/animation/actions.ts), quy định rõ từng tay được hiện trang bị nào và tách động tác đặc thù thành module. Chọn theo hành động đang diễn ra. Nghề, trạng thái bơi hoặc có hàng trong túi không đủ để suy ra đạo cụ.
- Gắn model trang bị cầm tay qua `setHandEquipment`. Đạo cụ tạm thuộc hoạt ảnh, độc lập với trang bị và túi đồ. Không sửa dữ liệu để đổi hình. Giữ quần áo, tóc và phụ kiện khi hành động không yêu cầu thay đổi. Khi kết thúc, đổi hoặc hủy việc, trả đúng trang bị hiện tại kể cả vừa thay hoặc tháo giữa chừng.
- Lưới mềm chỉ hiện khi đã xuống nước vớt vật trôi, kể cả đoạn bơi mang đồ về. Thu lưới trước khi lên sàn. Bơi vì việc khác, nhặt sát mạn và giao hàng đều không hiện lưới. Chỉ hiện búa ở nhịp gõ khi đang thi công.
- Kiểm tra `tests/models.py` và `tests/avatars.py` khi sửa rig hoặc hoạt ảnh. Thử đổi thẳng giữa hai hành động, ngắt lúc tạm dừng và tải lại khi đang làm.

## Quy tắc bắt buộc khi tạo hoặc thay model xây dựng

- Hình dáng và vật liệu nhìn thấy của công trình phải hợp với cấp và loại nguyên liệu trong công thức. Ví dụ kho cấp 1 dùng ván tàu và dây dù nên mái lợp ván, chằng dây, không có bạt hay hình vẽ. Nếu cần vật liệu khác, đề xuất nguồn và chi phí. Đồng bộ mẫu xây, hình trong cửa sổ chi tiết và model thật.
- Mỗi loại có thể xây, kể cả sàn và GLB, phải có **một model chia thành các bộ phận có tên, lắp theo tiến độ và vật tư đã dùng**. Hình mờ chỉ dùng lúc ngắm ô đặt. Sau khi đặt chỉ hiện dấu quây bằng vật liệu sinh tồn và các phần đã lắp. Bảo đảm có các hình thái nền, thân, chi tiết và hoàn thành. Từng công trình tự chọn mốc phù hợp.
- Đăng ký [kế hoạch lắp](web/src/models/buildings/stages.ts) và dùng chung bộ phận với [model hoàn thành](web/src/models/buildings/registry.ts). Tách cọc, dây và vật tư tạm khỏi model. Giữ cùng tâm, hướng và kích thước ô. GLB liên kết thủ công bằng nhóm có tên theo [quy chuẩn model](docs/assets.md#hình-thái-thi-công-bắt-buộc).
- Chỉ Rust được tăng tiến độ và trừ dần vật tư khi người được phân công đã đến nơi. Đặt, phân người và đổi người đều giữ nguyên kho. Chỉ khi hoàn thành mới ghép sàn, mở ô mới hoặc tính hiệu lực công trình.
- Chạy `npm run check` và `tests/models.py`, kiểm tra chuyển mốc trong game, lưu và tải lại khi xây dở. Không gộp các mốc thành một model chỉ thay độ mờ.

## Khi đề xuất công trình, dụng cụ, trang bị, công nghệ hoặc vật tư

- Các giai đoạn chỉ phục vụ phát triển dự án. Thế giới vô tận có thể cho gặp mọi nguồn từ đầu. Xét dụng cụ, con người, năng lực vận chuyển và điều kiện thực tế. Không khóa theo ngày, chương hay cốt truyện. Dự liệu chuyển từ bơi vớt sang lưới, tời và máy để giải phóng lao động.
- Đọc [đề xuất nguồn nổi](docs/design/so-tay.md) khi phát triển các chuỗi này. Đưa thêm phương án và đánh đổi để chủ game duyệt trước khi thay luật. Không đồng bộ dữ liệu từ sổ tay vào game tự động.

- Đọc [vật tư và chuỗi chế tạo](docs/materials.md). Mỗi ý tưởng phải kèm công thức định lượng, công dụng, cách kiếm từng đầu vào và tổng số nguyên liệu gốc. Phân biệt rõ luật đã có với phương án đề xuất.
- Chỉ cho vớt trực tiếp món có lý do nổi hợp lý, nêu vùng xuất hiện. Mỗi vật thường hoặc vật liên kết đúng một đơn vị. Kiện kín là điểm lấy hàng tại biển, tuyệt đối không thu vỏ hoặc đưa cả thùng vào kho. Mỗi cỡ và loại có bảng hàng riêng, rút nhiều loại và số lượng một lần, giữ phần dư khi đổi người, ngắt việc hoặc tải lại. Vật nặng, linh kiện và thành phẩm có thể thu qua tháo dỡ, tái sử dụng, ghép hoặc chế tạo nhiều bước. Nêu đầu vào, đầu ra, phụ phẩm, trạm, dụng cụ, nghề, thời gian và điều kiện mở từng bước. Kiểm tra người chơi có đường kiếm dụng cụ đầu tiên, tránh vòng phụ thuộc và kẹt vì trôi ngẫu nhiên.
- Người chơi đặt số lượng, NPC thực hiện, trừ dần theo tiến độ. Giữ tỉ lệ và trọng số ở máy chủ. Giao diện vùng biển chỉ có thông tin vùng và ô hình vật tư mở chi tiết. Chưa duyệt cơ chế thì không thêm lệnh hay công dụng giả vào HUD.

## Khi cần tạo ảnh mới cho game

- Theo yêu cầu của chủ dự án, hãy đưa prompt chi tiết để người dùng tự tạo ảnh bằng model họ chọn và gửi lại. Chỉ tự gọi công cụ tạo ảnh khi người dùng yêu cầu rõ.
- Ưu tiên gom các hình vào một ảnh dạng lưới (sprite sheet) để dễ cắt. Nếu khác tỷ lệ, yêu cầu nền hoặc độ phân giải khiến chất lượng giảm, chia thành vài ảnh và đưa prompt riêng cho từng ảnh.
- Viết prompt có thể sao chép ngay. Nêu phong cách, màu sắc, ánh sáng, góc nhìn, kích thước ảnh, số hàng và cột, thứ tự từng ô, khoảng trống an toàn, yêu cầu nền và những chi tiết cần tránh. Tham khảo bộ hình và prompt hiện có trong `assets/ui/` khi làm giao diện.
- Khi nhận ảnh, kiểm tra độ rõ ở kích thước dùng trong game, tính nhất quán và khả năng tách hình. Nếu cần tạo lại, chỉ rõ lỗi và đưa prompt đã sửa cho phần chưa đạt. Tận dụng các phần đạt yêu cầu.
- Khi ảnh đạt, tự tách, tối ưu, tích hợp và kiểm thử trong phạm vi công việc đã giao. Không cần hỏi xác nhận lại. Trong lúc chờ ảnh, tiếp tục các phần không phụ thuộc vào ảnh.
