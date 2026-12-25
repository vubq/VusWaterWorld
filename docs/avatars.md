# Nhân vật 3D trưởng thành

[![12 mẫu dựng bằng Three.js](../assets/characters/lineup.webp)](../assets/characters/lineup.webp)

## Mở và tạo dáng

- [Cảnh Blender](../assets/characters/survivors.blend) có hai collection `male` và `female`. Chọn `male_Avatar` hoặc `female_Avatar` trong Outliner, bật **Overlays** bằng Shift + Alt + Z và chuyển sang **Pose Mode** bằng Ctrl + Tab. Chọn xương, nhấn R để xoay. Alt + R trả góc xoay về ban đầu.
- [GLB nam](../assets/characters/base-male.glb) và [GLB nữ](../assets/characters/base-female.glb) dùng diện mạo Minh và An với hệ số chiều cao 1. Hai file giữ tư thế gốc, tay hơi mở, tách `Body`, `Underwear`, `Face` (cả đầu) và `Hair`. Màu nằm trên đỉnh lưới. Có thể ẩn tóc để thử tóc mới. Đồ lót là một phần của bộ nền, giữ lại khi thiết kế đồ ngoài.
- Đây là rig biến dạng điều khiển bằng xoay xương (FK). Các file giữ xương, trọng số và điểm gắn. Hoạt ảnh trong game được tính tại [motion.ts](../web/src/models/characters/motion.ts). Chưa có clip ghi sẵn hoặc điều khiển IK trong Blender.

## Thay diện mạo

Mã nằm ở [web/src/models/characters](../web/src/models/characters/). Chỉnh cấu hình của [Minh](../web/src/models/characters/minh.ts), [An](../web/src/models/characters/an.ts) hoặc [Hải](../web/src/models/characters/hai.ts). [Bảng màu](../web/src/game/appearance.ts) có 8 màu da, 8 màu tóc và màu nhận diện dùng chung với chân dung SVG. Phụ kiện vẽ trên HUD giữ thiết kế cũ.

| Trường | Giá trị |
| --- | --- |
| `build` | `slim`, `balanced`, `athletic`, `broad` |
| `height` | 0.93–1.075, mặc định 1 |
| `face` | `bright`, `gentle`, `bold`, `calm`, `merry`, `keen` |
| `style` nam | `sweep`, `crop`, `quiff`, `curls`, `knot`, `part` |
| `style` nữ | `bun`, `bob`, `pony`, `braid`, `waves`, `pixie` |
| `beard` nam | `none`, `stache`, `goatee`, `trim`, `full` |

[appearance.ts](../web/src/models/characters/appearance.ts) tính tỷ lệ cơ thể. [body.ts](../web/src/models/characters/body.ts) và [underwear.ts](../web/src/models/characters/underwear.ts) dựng lớp gốc. [face.ts](../web/src/models/characters/face.ts) và [hair.ts](../web/src/models/characters/hair.ts) dựng đầu, mắt, miệng, râu và tóc. Game ghép hình thể và đồ mặc vào một `SkinnedMesh` cho mỗi nhân vật. Hai tay để trống ở mọi nghề, kể cả thi công. Model dụng cụ được giữ ở [tools](../web/src/models/tools/).

## So sánh bốn thể hình

[![Nam ở trên, nữ ở dưới. Từ trái qua phải là slim, balanced, athletic, broad](../assets/characters/builds.webp)](../assets/characters/builds.webp)

Ảnh dùng cùng tư thế, chiều cao và góc máy. [So sánh khi cả tám nhân vật mặc áo thủy thủ](../assets/characters/builds-dressed.webp). Cả hai hàng theo thứ tự từ trái sang phải.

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
- 14 điểm gắn mang tiền tố `Socket_`. Tám điểm giữa là `Hat`, `Hair`, `Face`, `Beard`, `Collar`, `Chest`, `Back`, `Belt`. Mỗi bên có `Shoulder`, `Grip`, `Boot`. Đồ cứng dùng gốc cục bộ của điểm gắn. Xem [cách đặt cán dụng cụ](../web/src/models/tools/index.ts).
- Đồ mềm dùng chung xương và trọng số với thân tại đường tiếp giáp. Dùng các dải trọng số `arm`, `leg`, `core` trong [body.ts](../web/src/models/characters/body.ts). Khi bổ sung đồ, kiểm tra cả lúc đứng, bước, cúi xây và nghỉ trên bốn dáng nam lẫn nữ.

## Trang phục cơ bản

[![Năm bộ đồ trên hai giới](../assets/characters/wardrobe.webp)](../assets/characters/wardrobe.webp)

Các cột từ trái qua phải tương ứng với [Minh](../assets/characters/outfits/minh.glb), [An](../assets/characters/outfits/an.glb), [Hải](../assets/characters/outfits/hai.glb), [hoa tiêu](../assets/characters/outfits/navigator.glb) và [trinh sát](../assets/characters/outfits/scout.glb). Ba bộ đầu được áp dụng trên bè. Hai bộ sau để tham khảo khi thiết kế. Mỗi cột giữ nguyên mã món đồ, màu vải có thể theo nhân vật.

**Chỉnh trong Blender** bằng cách mở [wardrobe.blend](../assets/characters/wardrobe.blend), chọn collection, tìm `Wear_<vị trí>_<mã>` trong Outliner. Mỗi món có lưới riêng và dùng chung bộ xương với người mặc. GLB xuất theo hình thể mẫu với chiều cao 1. Phần da và đồ lót bị che đã được lược bỏ. Dùng [survivors.blend](../assets/characters/survivors.blend) khi cần base đầy đủ. Để đổi hình thể, dựng lại bằng cấu hình game hoặc căn lại lưới và trọng số trong Blender.

**Chỉnh bằng mã** tại [wardrobe/catalog.ts](../web/src/models/characters/wardrobe/catalog.ts). Các vị trí dưới đây chỉ phục vụ dựng hình. Chưa thêm kho đồ, giao diện thay đồ hay chỉ số trang bị.

| Vị trí | Mã mẫu | Tệp dựng hình |
| --- | --- | --- |
| `top` | `sailor` áo thủy thủ, `vest` gile, `jacket` áo khoác, `striped` áo sọc | [tops.ts](../web/src/models/characters/wardrobe/tops.ts) |
| `bottom` | `shorts` quần ngắn, `cargo` quần lửng túi hộp, `trousers` quần dài | [bottoms.ts](../web/src/models/characters/wardrobe/bottoms.ts) |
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

Lệnh đầu kiểm tra 12 diện mạo, 8 mẫu hình thể, 5 bộ đồ, từng món riêng, dáng đi, tay trống, trọng số và vòng xuất rồi nạp GLB. Ba lệnh sau ghi đè các bản mẫu ở `assets/characters/`, hãy lưu bản chỉnh tay riêng. Blender đã được kiểm tra ở phiên bản 4.0.2. Các file này nằm ngoài gói tải của game. GLB do bạn thiết kế vẫn đặt trong [assets/inbox](../assets/inbox/) và chỉ tích hợp [theo yêu cầu](assets.md).
