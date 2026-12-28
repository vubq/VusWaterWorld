# Nhân vật 3D trưởng thành

> Các tệp xuất tham khảo trong `assets/characters/` (`.glb`, `.blend`, `.webp`, `.mp4`) **không cần cho mã nguồn game** và được loại khỏi Git (`.gitignore`). Khi cần xem hoặc chỉnh ngoài Blender, tạo lại cục bộ bằng các lệnh ở mục [Kiểm tra và xuất lại](#kiểm-tra-và-xuất-lại).

## Mở và tạo dáng

- Cảnh Blender `assets/characters/survivors.blend` (tạo bằng [avatars-blender.py](../scripts/avatars-blender.py)) có hai collection `male` và `female`. Chọn `male_Avatar` hoặc `female_Avatar` trong Outliner, bật **Overlays** bằng Shift + Alt + Z và chuyển sang **Pose Mode** bằng Ctrl + Tab. Chọn xương, nhấn R để xoay. Alt + R trả góc xoay về ban đầu.
- Hai tệp `assets/characters/base-male.glb` và `assets/characters/base-female.glb` (xuất bằng `python3 tests/avatars.py --export`) dùng diện mạo Minh và An với hệ số chiều cao 1. Hai file giữ tư thế gốc, tay hơi mở, tách `Body`, `Underwear`, `Face` (cả đầu) và `Hair`. Màu nằm trên đỉnh lưới. Có thể ẩn tóc để thử tóc mới. Đồ lót là một phần của bộ nền, giữ lại khi thiết kế đồ ngoài.
- Đây là rig biến dạng điều khiển bằng xoay xương (FK). Các file giữ xương, trọng số và điểm gắn. Hoạt ảnh trong game được tính tại [motion.ts](../web/src/models/characters/motion.ts). Ba clip đã xuất thành keyframe. Blender giữ các xương FK để chỉnh tiếp. Phần tính góc khớp chân chạy trong Three.js.

## Hoạt ảnh Idle, Walk và Build

| Clip trong GLB | Chu kỳ | Hoạt động |
| --- | --- | --- |
| [Idle](../web/src/models/characters/animation/idle.ts) | 6 giây | Thở, nghiêng vai, đổi trọng tâm, nhìn quanh và chớp mắt. Các NPC có độ lệch thời gian riêng. |
| [Walk](../web/src/models/characters/animation/walk.ts) | 0,8 giây | Hai bước mỗi chu kỳ. Hông chuyển trọng tâm, chân trụ bám sàn, cổ chân nghiêng lúc nhấc, tay đánh ngược chân. |
| [Build](../web/src/models/characters/animation/build.ts) | 2,4 giây | Thi công tay không (không cầm dụng cụ): chân trụ so le bám sàn, cúi thấp hơn khi ghép sàn bè (`kind = 0`) hoặc đứng khuỵu nhẹ cho công trình; luân phiên giữ–đặt ván gỗ, kéo siết dây buộc trái/phải và ép chặt bằng hai lòng bàn tay; tự hạ tay nghỉ chờ khi thiếu vật tư. |

- **Dáng đứng trong game** (nhân vật dựng bằng code) khác clip GLB hữu hạn: chân giữ chỗ, vai hạ và khuỷu tay không đối xứng, thở/chớp mắt lệch nhịp. [Bộ chọn động tác](../web/src/models/characters/animation/standing.ts) dùng ID nhân vật và thời gian hiển thị để lần lượt rút bốn động tác: đổi chân trụ, nhìn ngang, thả cổ tay, nhấc rồi thả một vai. Mỗi nhân vật có cửa sổ riêng 11,5–14 giây với một động tác dài 3,1–4,8 giây; còn lại chỉ thở và chớp mắt. Không lặp liền động tác kể cả lúc đổi nhóm. Chuyển sang đi, làm xây dựng hay nghỉ thì dáng đứng tan dần. Không tạo hành vi mới cho nghề, không dùng RNG của mô phỏng và không lưu lịch hoạt ảnh. Clip GLB trong bảng trên giữ vòng lặp sáu giây cũ để tiếp tục dùng trong Blender.
- Trong game, [crewMotion.ts](../web/src/scene/crewMotion.ts) bám đường đi Rust, bo các góc, tính độ dài cung và điều khiển pha thi công `Build` (tự dừng khi game tạm dừng hoặc thiếu vật tư, tăng nhịp nhẹ theo tốc độ `1×–3×`). [survivor.ts](../web/src/models/characters/survivor.ts) xoay theo cung ngắn và hòa tư thế theo thời gian thực. Hoạt ảnh đi theo quãng đường khi tới công trường và trở về. Phân công xây dựng để quan sát, không cần đổi nghề hay tải lại dữ liệu.
- Hai base, năm bộ mẫu cũ và hai bộ khởi đầu xuất cục bộ trong `assets/characters/outfits/` đều chứa ba clip tại chỗ (`Idle`, `Walk`, `Build`). Để phát Walk trên đường thẳng, di chuyển gốc theo +Z một đoạn `0.64 × hệ số chiều cao` mỗi chu kỳ. Khi dùng model nhập ngoài có clip `Walk` hoặc `Build`, game ưu tiên clip tương ứng lúc di chuyển/thi công.
- Cảnh Blender mở ở Idle, 60 fps. Chọn armature, vào **Dope Sheet → Action Editor**, chọn đúng tiền tố của rig, ví dụ `an_Idle`, `an_Walk` hoặc `an_Build`. Đặt vùng phát từ 0 đến 359 cho Idle, 0 đến 47 cho Walk hoặc 0 đến 143 cho Build. Khung cuối lặp lại tư thế đầu. Dùng **Rest Position** để xem tư thế gốc khi thiết kế trang phục.
- [tests/animation.ts](../tests/animation.ts) lấy mẫu từ cùng mã chuyển động để tạo clip khi xuất GLB, kiểm tra điểm nối, tiếp xúc sàn, dừng và đổi tuyến. Video là bản xem trước riêng, không được tạo lại bởi lệnh xuất GLB.

## Đạo cụ theo hành động

[crewMotion.ts](../web/src/scene/crewMotion.ts) chuyển trạng thái mô phỏng thành `ActionMotion`. [survivor.ts](../web/src/models/characters/survivor.ts) tạo tư thế nền, hòa dáng bơi rồi gọi [actions.ts](../web/src/models/characters/animation/actions.ts) mỗi khung hình. Khi NPC đổi việc, trình dựng chọn lại các lớp hiển thị từ trạng thái hiện tại. Cách này xử lý cả chuyển trực tiếp từ việc này sang việc khác và ngắt việc khi đồng hồ dừng.

| Tình huống | Trang bị cầm tay | Động tác và đạo cụ |
| --- | --- | --- |
| Đứng, đi bình thường, chờ vật tư | Hiện món đang gắn | Tay trống nếu chưa gắn đồ |
| Nghỉ, bơi thông thường, qua mạn | Ẩn đồ hai tay | [Bơi](../web/src/models/characters/animation/swim.ts), [chống tay và co chân](../web/src/models/characters/animation/boarding.ts) |
| Bơi vớt vật trôi | Ẩn đồ hai tay | [Giăng và túm lưới](../web/src/models/characters/animation/net.ts) theo độ ngập, gồm lúc bơi về có hàng. Khi gọi về tay trắng, thu lưới ngay |
| Nhặt sát mạn, vận chuyển vật tư xây dựng, đầu vào trạm, thành phẩm, giao hàng | Ẩn đồ hai tay | [Động tác trên sàn](../web/src/models/characters/animation/deckWork.ts) dùng [model hàng](../web/src/models/characters/animation/cargo.ts) lúc nhặt hoặc vận chuyển. Người thu gom lên sàn đi về kho tay không |
| Chế tác hoặc ngưng tụ tại trạm | Ẩn đồ hai tay | [Tì tay, quay trục hoặc canh vòi](../web/src/models/characters/animation/operate.ts) khi có lệnh với đúng thợ đang làm. Cất búa và lưới, khôi phục đồ khi hết động tác |
| Đang thi công | Ẩn đồ hai tay | Clip nền giữ và siết dây bằng tay. [Búa](../web/src/models/characters/animation/hammering.ts) gắn tay phải ở nhịp gõ cuối chu kỳ, đồng bộ với tốc độ mô phỏng |

Khi qua mép, `crewMotion.ts` lấy trục từ vị trí trên sàn và điểm ở dưới nước. Dùng cùng trục cho quỹ đạo, hướng quay và điểm bàn tay trái chống lên mép khi leo. Khi với món trên sàn, nghiêng theo hướng món thực tế. Kiểm tra ở cả bốn cạnh kể cả sàn nối dài.

### Thêm động tác hoặc trang bị

1. Thêm lựa chọn trong `selectAction` và khai báo chính sách `equipmentVisible` cho tay trái, tay phải. Dùng dữ liệu hành động cụ thể. Khi thêm việc dưới nước, giữ nhánh bơi thường làm mặc định. Chỉ nhánh thu gom được vẽ lưới. Tránh suy đoán từ chuỗi mô tả, nghề ưu tiên hay vật trong túi.
2. Với rig dựng bằng code, dùng `actor.setHandEquipment('Right', model)` hoặc `'Left'` để gắn một model riêng của NPC vào nhóm dưới `Socket_RightGrip` hoặc `Socket_LeftGrip`. Truyền `null` để tháo. Lớp hoạt ảnh chỉ ẩn nhóm cha nên giữ nguyên trạng thái từng bộ phận. Thay món trong lúc ẩn sẽ hiện đúng món mới sau đó. Hệ thống trang bị trong gameplay vẫn khóa. GLB ngoài dùng clip riêng, cần liên kết rig thủ công khi tích hợp.
3. Đặt động tác riêng trong `animation/`, dùng [grasp.ts](../web/src/models/characters/animation/grasp.ts) để khép ngón sau tư thế nền. Đạo cụ tạm dùng model riêng, tạo khi cần, tái sử dụng và ẩn ngay khi rời động tác. Không gắn đạo cụ vào nhóm trang bị, ghi vào túi hay cộng thuộc tính. Giữ nguyên thân, tóc, quần áo và phụ kiện trừ khi hành động có yêu cầu riêng.
4. Bổ sung bài thử đổi và tháo trang bị giữa chừng, chuyển thẳng giữa các việc, hủy cùng tick và tải lại dữ liệu. Kiểm tra cả hai tay ở tất cả nhân vật. Đối chiếu [kiểm thử](testing.md).

## Thay diện mạo

**Tay chân B** · [Ảnh đối chiếu trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/ban-tay-ban-chan). Trong [body.ts](../web/src/models/characters/body.ts), bàn tay nối liền cẳng tay, đầu tay bo tròn và giữ khớp cầm. Bàn chân trần cùng bề mặt với cẳng chân, có vòm nông, gót và phần trước tì sàn. [Sculpt](../web/src/models/characters/sculpt.ts) nhận hàm định hình tiết diện và toạ độ tính trọng số. Dọc bàn chân dùng chiều từ mũi về gót (−Z), trên mắt cá dùng chiều từ chân lên thân (+Y). Mặc quần dài vẫn giữ chân trần hoặc chân trong dép. Giày kín che phần chân tương ứng. Kiểm tra trọng số từng khớp, bước đi, cổ tay áo và giày bằng [tests/avatars.ts](../tests/avatars.ts).

**Nét mặt A** · [Ảnh đối chiếu trên Info DEV](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/net-mat). Trong [face.ts](../web/src/models/characters/face.ts), giữ mắt bầu dục rộng 0,032, cao 72% tham số từng kiểu trước khi thu đầu. Mỗi mắt có một đốm sáng nhỏ cùng khớp để chớp đồng bộ. Mày mảnh gắn với đầu. Đường cười rộng 0,044 gắn với hàm, tăng tương phản khi da sẫm. Giữ mặt gọn, bỏ khối mũi, má, tàn nhang và mi cong. Kiểu `full` của Hải chỉ ôm hàm. Các kiểu `stache`, `goatee`, `trim` giữ ria mảnh, chừa khoảng hở trên miệng. Khi thêm biến thể, kiểm tra cả chớp mắt, chính diện và góc nghiêng trên bè lẫn hồ sơ 3D. Chân dung SVG của HUD độc lập.


[fitHead](../web/src/models/characters/rig.ts) thu đầu theo hệ số 0,74 quanh y = 0,79 trong tọa độ dựng, sau đó hạ 0,02 theo trọng số đầu. Khớp Head đặt tại y = 0,77. Tóc, mũ, mặt, râu và điểm gắn theo cùng phép biến đổi với da đầu. Giữ hệ số chiều cao từng người, đỉnh tóc thấp hơn trước. Đối chiếu cằm và cổ áo ở chính diện, góc nghiêng và khi cúi xây.

[Đặt chân](../web/src/models/characters/animation/walk.ts) mở mỗi cổ chân 0,035 đơn vị sang ngoài, xoay mũi chân 0,12 radian. Khi đứng tự do, mỗi chân lệch trước hoặc sau 0,018 theo bên trụ. Bù chuyển động hông để chân trụ giữ nguyên vị trí, giảm độ mở khi bước hoặc ngồi nghỉ. Tư thế xây có độ lệch trước sau riêng. Bỏ góc bù ngang khi bơi. Kiểm tra bằng `checkFootwork` trong [tests/animation.ts](../tests/animation.ts).

Mã nằm ở [web/src/models/characters](../web/src/models/characters/). Chỉnh cấu hình của [Minh](../web/src/models/characters/minh.ts), [An](../web/src/models/characters/an.ts) hoặc [Hải](../web/src/models/characters/hai.ts). [Bảng màu](../web/src/game/appearance.ts) có 8 màu da, 8 màu tóc và màu nhận diện dùng chung với chân dung SVG. Phụ kiện vẽ trên HUD giữ thiết kế cũ.

| Trường | Giá trị |
| --- | --- |
| `build` | `slim`, `balanced`, `athletic`, `broad` |
| `height` | 0.93–1.075, mặc định 1 |
| `face` | `bright`, `gentle`, `bold`, `calm`, `merry`, `keen` |
| `style` nam | `sweep`, `crop`, `quiff`, `curls`, `knot`, `part` |
| `style` nữ | `bun`, `bob`, `pony`, `braid`, `waves`, `pixie` |
| `beard` nam | `none`, `stache`, `goatee`, `trim`, `full` |

[appearance.ts](../web/src/models/characters/appearance.ts) tính tỷ lệ cơ thể. [sculpt.ts](../web/src/models/characters/sculpt.ts) dựng khối mượt với vật liệu `MeshLambertMaterial` riêng (`flatShading: false`), tính pháp tuyến mượt theo ngưỡng góc gãy `64°` (giữ cạnh sắc ở mũ, đế giày, đai lưng, túi), chia mượt đường cong `lock` bằng Catmull-Rom và dùng khối cầu mịn cho mắt/tai/búi tóc. [body.ts](../web/src/models/characters/body.ts) và [underwear.ts](../web/src/models/characters/underwear.ts) dựng lớp gốc. [face.ts](../web/src/models/characters/face.ts) và [hair.ts](../web/src/models/characters/hair.ts) dựng đầu, mắt, miệng, râu và tóc. Game ghép hình thể và đồ mặc vào một `SkinnedMesh` cho mỗi nhân vật. Các nhân vật khởi đầu để trống hai tay. Đạo cụ xuất hiện theo hành động. Model dụng cụ được giữ ở [tools](../web/src/models/tools/).

## So sánh bốn thể hình

Chạy `python3 tests/avatars.py --export` để xuất cục bộ các ảnh đối chiếu `assets/characters/lineup.webp`, `builds.webp` (nam trên, nữ dưới từ trái sang phải: `slim`, `balanced`, `athletic`, `broad`), `builds-dressed.webp` (cả 8 dáng mặc áo thủy thủ) cùng `wardrobe.webp` (năm bộ cũ) và `starters.webp` (hai bộ khởi đầu trên đủ tám dáng).

| Dáng | Đặc điểm | Nhân vật trên bè |
| --- | --- | --- |
| `slim` | Mảnh, vai hẹp, tay chân thon | Chưa có |
| `balanced` | Cân đối, vai xuôi, cánh tay gần thân | An |
| `athletic` | Gọn, vai nhỉnh hơn, cơ nhẹ | Minh |
| `broad` | Vạm vỡ rõ ở vai, thân và bắp tay | Hải |

Bảng `frames` trong [appearance.ts](../web/src/models/characters/appearance.ts) tách tỷ lệ nam và nữ. `shoulder`, `waist` và `hip` đo nửa bề ngang trong tư thế gốc. `drop` hạ vai, `depth` điều chỉnh bề dày thân. `upper`, `calf` và `hand` là hệ số cho bắp tay, bắp chân và bàn tay. Thân và tay áo dùng chung đường vai `shoulderCap` trong [body.ts](../web/src/models/characters/body.ts). Tham số `ease` điều chỉnh khoảng hở tay áo. Giữ vai xuôi ở cả dáng `broad`, tạo nét vạm vỡ bằng độ rộng thân và bắp tay. Khi chỉnh hình thể, kiểm tra lại mối nối tay áo, cổ tay, khoảng hở ở hông, cổ giày và thiết bị cầm tay. Giữ kích thước đầu chung để tóc và mũ dùng được cho mọi dáng.

## Gắn đồ và làm hoạt ảnh

[rig.ts](../web/src/models/characters/rig.ts) định nghĩa 55 xương. Gốc nằm giữa hai bàn chân. Trong Three.js, +Y hướng lên, +Z hướng mặt, +X về bên trái của nhân vật. Một ô sàn rộng 1. Giữ nguyên tên và quan hệ cha con giữa hai giới. Bề rộng vai và khoảng cách chân đổi theo thể hình.

- Trục thân đi từ `Root` qua `Hips → Spine → Chest → Neck → Head`. Đầu điều khiển `Jaw` và hai mắt.
- Mỗi bên `Left` hoặc `Right` có `Clavicle → UpperArm → Forearm → Hand`, năm ngón `Thumb/Index/Middle/Ring/Little` với ba đốt mỗi ngón, cùng `Thigh → Shin → Foot → Toes`.
- Bàn tay trong game dùng một lòng bàn tay bo tròn, không tách ngón. Ba đốt mỗi ngón vẫn có trong rig để tương thích nhưng không kéo riêng lưới bàn tay này. Chân trần là một lưới da liền từ gót tới mũi (cũng dùng khi mang dép); vùng chuyển trọng số theo trục Z quanh khớp `Toes` cho phép uốn đầu bàn chân khi bước. Đế giày kín không đổi.
- 14 điểm gắn mang tiền tố `Socket_`. Tám điểm giữa là `Hat`, `Hair`, `Face`, `Beard`, `Collar`, `Chest`, `Back`, `Belt`. Mỗi bên có `Shoulder`, `Grip`, `Boot`. Đồ cứng dùng gốc cục bộ của điểm gắn. Xem [cách đặt cán dụng cụ](../web/src/models/tools/index.ts).
- Đồ mềm dùng chung xương và trọng số với thân tại đường tiếp giáp. Dùng các dải trọng số `arm`, `leg`, `core` trong [body.ts](../web/src/models/characters/body.ts). Khi bổ sung đồ, kiểm tra cả lúc đứng, bước, cúi xây và nghỉ trên bốn dáng nam lẫn nữ.

## Trang phục cơ bản

Hai mẫu **bậc khởi đầu, miễn phí** ở `starterOutfits` trong [wardrobe/catalog.ts](../web/src/models/characters/wardrobe/catalog.ts). Minh và Hải mặc `workshirt` (áo vải bạc màu, tay xắn); An mặc `wrapshirt` (áo vạt chéo kín buộc bên hông). Cả hai dùng `breeches` (quần lửng vá một gối) và chân trần. Hai bộ dùng lại rập tay áo, thân, quần và khớp của hệ trang phục có sẵn; tóc, mặt, râu, màu da và dáng người không đổi. Chi tiết bản vá lớn thay vì hoa văn li ti để còn đọc được trên bè.

Năm bộ trước (`minh`, `an`, `hai`, `navigator`, `scout`) vẫn giữ đủ mã và có thể lắp lại bằng `setOutfit`. Hai mẫu mới xuất riêng thành `starter-male.glb` và `starter-female.glb` khi chạy `--export`. Mỗi áo, quần là một mesh riêng khi xuất GLB; trong game chúng ghép chung một lượt vẽ với người. Bản lưu chưa chứa quần áo: thay mẫu trên client đổi **hiển thị** của cả dữ liệu cũ và mới, không cấp/trừ vật tư, mở khóa hay ghi lại dữ liệu. “Miễn phí” nghĩa là mặc sẵn, không phải một giao dịch. Những bậc sau, nếu có, chỉ cần tạo món/bộ riêng; chưa có kho đồ, cơ chế đổi/nâng cấp hay giá bán.

**Chỉnh trong Blender** bằng cách xuất cục bộ `assets/characters/wardrobe.blend` rồi chọn collection, tìm `Wear_<vị trí>_<mã>` trong Outliner. Mỗi món có lưới riêng và dùng chung bộ xương với người mặc. GLB xuất theo hình thể mẫu với chiều cao 1. Phần da và đồ lót bị che đã được lược bỏ. Dùng `assets/characters/survivors.blend` khi cần base đầy đủ. Để đổi hình thể, dựng lại bằng cấu hình game hoặc căn lại lưới và trọng số trong Blender.

**Chỉnh bằng mã** tại [wardrobe/catalog.ts](../web/src/models/characters/wardrobe/catalog.ts). Các vị trí dưới đây chỉ phục vụ dựng hình. Chưa thêm kho đồ, giao diện thay đồ hay chỉ số trang bị.

| Vị trí | Mã mẫu | Tệp dựng hình |
| --- | --- | --- |
| `top` | `sailor` áo thủy thủ, `vest` gile, `jacket` áo khoác, `striped` áo sọc, `workshirt` áo tay xắn, `wrapshirt` áo vạt chéo | [tops.ts](../web/src/models/characters/wardrobe/tops.ts) |
| `bottom` | `shorts` quần ngắn, `cargo` quần lửng túi hộp, `trousers` quần dài, `breeches` quần lửng vá | [bottoms.ts](../web/src/models/characters/wardrobe/bottoms.ts) |
| `boots` | `sandals` dép quai, `canvas` giày vải, `deck` ủng da | [footwear.ts](../web/src/models/characters/wardrobe/footwear.ts) |
| `head` | `bandana` khăn đầu, `straw` mũ rơm, `cap` mũ hoa tiêu, `beanie` mũ len | [hats.ts](../web/src/models/characters/wardrobe/hats.ts) |
| `neck` | `scarf` khăn cổ, `compass` dây chuyền la bàn | [accessories.ts](../web/src/models/characters/wardrobe/accessories.ts) |
| `waist`, `back`, `wrist` | Lần lượt là `pouch` túi đai, `pack` ba lô, `wrap` vòng tay | [accessories.ts](../web/src/models/characters/wardrobe/accessories.ts) |

```ts
const npc = createAvatar(an, outfits.an)
npc.setOutfit({ ...outfits.an, head: 'straw', boots: 'canvas' })
npc.setOutfit({}) // Trở về đồ lót, giữ nguyên rig
```

`setOutfit` nhận trọn bộ và dựng lại lưới khi đổi đồ. Khi thêm kiểu mới, khai báo mã trong danh mục, cập nhật hàm tương ứng trong [wardrobe](../web/src/models/characters/wardrobe/), điều chỉnh vùng che thân, tóc hoặc đồ lót nếu cần và đưa vào một bộ thử. [clothes.ts](../web/src/models/characters/clothes.ts) điều phối lớp theo vị trí. Trang phục trong game tự căn theo tỷ lệ khi khởi tạo.

## Kiểm tra và xuất lại

Chạy từ gốc dự án sau khi cài phụ thuộc npm và Playwright Python có Chromium. Có thể đặt `CHROME_PATH` và `CHROME_FLAGS` giống [kiểm thử trình duyệt](testing.md).

```sh
python3 tests/avatars.py
python3 tests/avatars.py --export
blender -b --factory-startup --python-exit-code 1 -P scripts/avatars-blender.py
blender -b --factory-startup --python-exit-code 1 -P scripts/avatars-blender.py -- --wardrobe
```

Lệnh đầu kiểm tra 12 diện mạo, 8 mẫu hình thể, 5 bộ mẫu cũ và 2 bộ khởi đầu, từng món riêng, dáng đi, tay trống, trọng số và vòng xuất rồi nạp GLB. Ba lệnh sau ghi đè các bản mẫu ở `assets/characters/`, hãy lưu bản chỉnh tay riêng. Blender đã được kiểm tra ở phiên bản 4.0.2. Các file này nằm ngoài gói tải của game. GLB do bạn thiết kế vẫn đặt trong [assets/inbox](../assets/inbox/) và chỉ tích hợp [theo yêu cầu](assets.md).

### Dỡ lưới mạn

Khi Rust giao dỡ tại lưới ID 10, dùng động tác `operate` kéo hai tay trên sàn. Tách khỏi lưới mềm bơi vớt. Khi `net_haul` và đang về kho, dùng hoạt ảnh mang hàng rồi đặt xuống. Hủy việc hoặc đổi người phải bỏ động tác kéo ngay, kể cả lúc tạm dừng.
