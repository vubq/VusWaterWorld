# Đường dẫn model và giao diện

Model hiện được dựng bằng Three.js. Mỗi tệp bên dưới chứa hình dạng hoặc phần tùy biến riêng. Điểm ghép cảnh ở [web/src/scene/world.ts](../web/src/scene/world.ts).

## Model trong web/src/models/

| Nhóm | Tệp |
| --- | --- |
| [Bè](../web/src/models/raft/) | [Bố trí ban đầu](../web/src/models/raft/starter.ts) · [Thân bè](../web/src/models/raft/hull.ts) · [Ghép sàn](../web/src/models/raft/floor.ts) · [Viền mạn và dây buộc](../web/src/models/raft/perimeter.ts) · [Model một ô](../web/src/models/raft/plankTile.ts) · [Vân gỗ](../web/src/models/raft/timber.ts) |
| [Công trình](../web/src/models/buildings/) | [Lều](../web/src/models/buildings/tent.ts) · [Luống rau](../web/src/models/buildings/farm.ts) · [Bếp lửa](../web/src/models/buildings/fireRing.ts) · [Máy lọc nước](../web/src/models/buildings/purifier.ts) · [Lưới cá](../web/src/models/buildings/net.ts) · [Bàn nghiên cứu](../web/src/models/buildings/workbench.ts) · [Danh sách công trình xây thêm](../web/src/models/buildings/registry.ts) |
| [Nhân vật](../web/src/models/characters/) | [Minh](../web/src/models/characters/minh.ts) · [An](../web/src/models/characters/an.ts) · [Hải](../web/src/models/characters/hai.ts) · [Thân người dùng chung](../web/src/models/characters/body.ts) · [Cử động và dụng cụ](../web/src/models/characters/survivor.ts) |
| [Đồ vật](../web/src/models/props/) | [Thùng tròn](../web/src/models/props/barrel.ts) · [Thùng gỗ](../web/src/models/props/crate.ts) · [Ván trôi](../web/src/models/props/planks.ts) · [Vật trôi](../web/src/models/props/drift.ts) · [Cần câu trên bè](../web/src/models/props/fishingRod.ts) |
| [Dụng cụ cầm tay](../web/src/models/tools/) | [Móc vớt](../web/src/models/tools/hook.ts) · [Cần câu](../web/src/models/tools/pole.ts) · [Bình nước](../web/src/models/tools/flask.ts) · [Sách](../web/src/models/tools/book.ts) |
| [Sinh vật](../web/src/models/wildlife/) | [Đàn cá](../web/src/models/wildlife/shoal.ts) |

### Sàn ván ghép và viền mạn động

Atlas vân thủ công `timber.ts` (`1024×2048`, `16` dải) gồm `11` dải ván gỗ sàn tông mật ong/thông sáng ấm với vân bản rộng dịu mắt (tiết chế theo hướng *Stylized Hand-Painted*), `3` dải vỏ thân gỗ nâu ấm mượt kèm mặt cắt vòng cây, `1` dải đà gỗ ấm và `1` dải dây thừng gai bện `3` tao vàng rơm nối liền theo chiều `U`. `timberMaterial()` dùng `MeshStandardMaterial` (`roughness: 0.72`, gỗ ẩm `0.36`, sẫm nhẹ `0.90..1.0`) kết hợp shader hoán đổi ngẫu nhiên dải ván/thân gỗ theo từng ô.

Mỗi ô 1×1 trong `plankTile.ts` gồm `6` đoạn ván ghép so le theo `4` hàng (`leftFlush`/`rightFlush` xóa đường kẻ lưới 1×1), khe vát nâu ấm, khung đà + thanh nẹp ấm bên dưới khe ván, `2` thân gỗ tròn nổi (`logLines`) và `8` đinh thuyền nhỏ gọn bằng sắt/đồng (đã bỏ đĩa hốc đen, mọi đỉnh mặt ván & đầu đinh đều `<= 0.0042` để không cắt bóng tiếp xúc ở `y = 0.005/0.006`). `floor.ts` dùng hai `InstancedMesh` cho gỗ và đinh với biên độ sáng tối `±2%`. `perimeter.ts` dựng động `3` nhóm `InstancedMesh` bọc kín **cả 4 cạnh tiếp giáp mặt nước** bằng thân gỗ tròn phao mạn liền mạch (`r = 0.118`, `cz = 0.516`, `cy = -0.144`, `x ∈ [-0.5, 0.5]`): đầu `±Z` thắt eo buộc dây tại `logLines` (`±0.34`) kèm đuôi dây ngắn, mạn `±X` thắt eo tại `±0.31`, cả hai đều kẹp mộng đà gỗ tối (`beamZ`) và buộc `3` vòng dây gai bện `3` tao + cổ xiết; góc ngoài lồi khóa bằng trụ gỗ chốt góc bát giác có nắp chốt sắt và dây quấn chữ X. Đường sóng & bọt nước trong `water.frag.glsl` bù `-0.12` (và `trails.ts` lấy mẫu `[0.08, 0.34]`) để vỗ đúng mặt ngoài thân gỗ. Khi tích hợp GLB thủ công, `raft/hull` thay phần 5×5 ban đầu và `raft/floor` thay từng ô sàn mở rộng.

Các model cũ được giữ trong mã nguồn để tham khảo, gồm [phao đỡ](../web/src/models/raft/floats.ts), [lan can](../web/src/models/raft/railing.ts), [thang](../web/src/models/raft/ladder.ts), [cột](../web/src/models/raft/mast.ts), [cờ](../web/src/models/raft/flag.ts) và [phao cứu sinh](../web/src/models/props/lifeRings.ts).

## Các phần khác trong web/src/

| Phần | Thư mục |
| --- | --- |
| Mặt biển | [Lưới](../web/src/terrain/ocean/surface.ts) · [Màu và ánh sáng](../web/src/terrain/ocean/water.frag.glsl) · [Phản chiếu](../web/src/terrain/ocean/reflection.ts) · [Khúc xạ](../web/src/terrain/ocean/refraction.ts) · [Ánh sáng dưới nước](../web/src/terrain/ocean/optics.glsl) |
| Sóng và bọt nước | [Thông số sóng](../web/src/terrain/ocean/waves.ts) · [Chuyển động](../web/src/terrain/ocean/water.vert.glsl) · [Bọt nước](../web/src/terrain/ocean/foam.glsl) · [Đường viền bè](../web/src/terrain/ocean/hull.ts) |
| Vệt bọt và nước bắn | [Bọt trôi](../web/src/terrain/ocean/trails.ts) · [Giọt bắn khi vớt đồ hoặc xây sàn](../web/src/vfx/spray.ts) |
| Gió, mưa và lửa | [Thời tiết](../web/src/scene/weather.ts) · [Mưa và gợn nước](../web/src/terrain/ocean/rain.ts) · [Lửa và khói](../web/src/vfx/fire.ts) |
| Chuyển động | [Bè và phao câu](../web/src/scene/raft.ts) · [Đàn cá](../web/src/scene/wildlife.ts) · [Vật trôi](../web/src/scene/drift.ts) |
| Giao diện | [HUD](../web/src/ui/hud/) · [Khung và nút](../web/src/ui/components/) · [Kiểu dáng và font](../web/src/ui/styles/) · [Bảng quản lý](../web/src/ui/panels/) · [Biểu tượng SVG](../web/src/ui/assets/icons/) |
| Minh họa HUD | [Chân dung](../web/src/ui/assets/portrait.ts) · [La bàn](../web/src/ui/assets/compass.ts) · [Hải đồ](../web/src/ui/assets/chart.svg) |
| Chỉ báo và hiệu ứng | [Tình trạng thành viên](../web/src/game/condition.ts) · [Cảnh báo và tiến độ](../web/src/ui/hud/status.ts) · [Phản hồi thao tác](../web/src/ui/hud/feedback.ts) · [Viền chọn 3D](../web/src/scene/selection.ts) |
| Âm thanh | [File MP3](../web/src/audio/sounds/) · [Tên sự kiện](../web/src/audio/cues.ts) · [Phát âm và chỉnh âm lượng](../web/src/audio/player.ts) |

## Tùy biến giao diện và âm thanh

- [theme.css](../web/src/ui/styles/theme.css) và [fonts.css](../web/src/ui/styles/fonts.css) chứa màu nền, khung, đổ bóng, font **Baloo 2** (tiêu đề bảng, đầu mục nhật ký) và **Signika** (HUD, số liệu, nhãn). Quy tắc cho màn hình hẹp và ngang nằm trong [responsive/](../web/src/ui/styles/responsive/).
- Hình HUD dùng SVG và TypeScript, theo nét viền nâu và màu nước của [Hải đồ](../web/src/ui/assets/chart.svg). Các ký hiệu điều khiển máy ảnh, tạm dừng và đóng bảng dùng Lucide.
- Chín hiệu ứng MP3 mono trong [audio/sounds/](../web/src/audio/sounds/) dùng Web Audio. Trình duyệt giải mã mỗi tệp khi phát lần đầu. Thanh âm lượng mặc định ở 60%. Âm lượng và chế độ tắt tiếng được lưu riêng trong trình duyệt.

### Thay hình HUD

| Phần giao diện | Nơi dùng và cách thay |
| --- | --- |
| [Biểu tượng](../web/src/ui/assets/icons/) | 23 tệp SVG (`viewBox="0 0 64 64"`, chừa chỗ cho nét viền), tên tệp khớp với khóa truyền cho [art()](../web/src/ui/assets/art.ts). Ánh xạ nghề và công trình nằm trong [components/icons.ts](../web/src/ui/components/icons.ts). |
| [Chân dung](../web/src/ui/assets/portraits/) | Mỗi người có một tệp định nghĩa màu, tóc, trang phục và phụ kiện. [portrait.ts](../web/src/ui/assets/portrait.ts) vẽ khuôn mặt và đổi biểu cảm theo [tình trạng thành viên](../web/src/game/condition.ts). |
| [Tiêu đề](../web/src/ui/assets/scenes.ts) | Tám cảnh tỷ lệ 2:1. Hàm `prop()` đặt icon theo tọa độ, kích thước và góc xoay. [frame.ts](../web/src/ui/components/frame.ts) chọn cảnh theo tên bảng. |
| [Khung và nút](../web/src/ui/assets/frames/) | `rail.svg` dùng khung chín phần. Giữ góc có dây buộc trong lát cắt 32 px dọc và 48 px ngang của [frame.css](../web/src/ui/styles/components/frame.css). Nút nhỏ dùng `tile.svg`. |
| [La bàn](../web/src/ui/assets/compass.ts) | Mặt số cố định, nhóm `#needle` xoay quanh tâm theo góc nhìn. |

Sửa tệp SVG hoặc TypeScript rồi xem kết quả bằng `npm run dev`. Khi thêm icon, dùng tên chữ thường ASCII và dấu gạch ngang, sau đó gọi `art('ten-icon')` ở thành phần tương ứng. Kiểm tra cả kích thước huy hiệu nhỏ và hình lớn trong bảng.

[Bộ PNG cũ](../assets/ui/) và [WebP cùng CSS](../web/src/ui/assets/paint/) được giữ để đối chiếu. Game không nạp bộ này và bản build `web/dist` không chứa các tệp WebP HUD. Lệnh `npm run pack:ui` chỉ đóng gói lại bộ cũ.

### Nguồn hiệu ứng âm thanh

| Bộ âm thanh | Nguồn gốc | Tệp trong game |
| --- | --- | --- |
| [Interface Sounds](https://opengameart.org/content/interface-sounds) của Kenney, [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | `select_002`, `drop_003`, `drop_002`, `confirmation_001` | `click`, `open`, `assign`, `discover` |
| [RPG Audio](https://kenney.nl/assets/rpg-audio) của Kenney, CC0 | `bookPlace3`, `bookFlip3`, `chop` ghép với `bookPlace2` | `close`, `page`, `hammer` |
| [Water Splashes](https://opengameart.org/content/water-splashes) của Michel Baradari, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | `splash1.wav`, `splash2.wav` | `water`, `sail` |

Các bản dùng trong game đã được cắt ngắn, lọc tần số, cân âm lượng và chuyển sang MP3. Tốc độ phát tùy theo thao tác. Giữ thông tin ghi công Water Splashes trong bảng Cài đặt khi phân phối bản game dùng các tệp này.

## File GLB chờ tích hợp

Đặt file vào [assets/inbox/](../assets/inbox/) ở gốc dự án. Game không quét thư mục này. Tên file không quyết định model nào sẽ được thay thế. Khi có yêu cầu, người tích hợp tạo bản dùng cho web trong `web/assets/models/` và liên kết thủ công tại [bindings.ts](../web/src/models/library/bindings.ts). Giữ nguyên thứ tự ID công trình và nhân vật trong [catalog.ts](../web/src/models/library/catalog.ts) để tương thích ván lưu.

### Liên kết GLB khi đã có yêu cầu

1. Xác định đối tượng đích trong [danh sách ID](../web/src/models/library/catalog.ts). Chẳng hạn `props/barrel` là thùng đang trôi. Thùng trang trí trên bè có thể thuộc model thân bè. Xác nhận phạm vi thay qua nơi gọi `customModel` hoặc `ModelBatch.add`.
2. Chuẩn bị bản GLB tự chứa mesh và texture. [Bộ tải](../web/src/models/library/glb.ts) hỗ trợ Meshopt, từ chối tài nguyên ngoài và kiểm tra hình học. Chưa có bộ giải mã Draco hoặc KTX2 trong cấu hình hiện tại.
3. Đặt bản đã chọn vào `web/assets/models/` và chỉnh [bindings.ts](../web/src/models/library/bindings.ts). Ví dụ sau giả định đã có `web/assets/models/props/barrel.glb`. Thêm dòng import và ghép phần tử vào đối tượng `bindings` hiện hữu, giữ các liên kết khác.

```ts
import barrelUrl from '../../../assets/models/props/barrel.glb?url&no-inline'

export const bindings: Partial<Record<ModelId, ReturnType<typeof glb>>> = {
  'props/barrel': glb(barrelUrl, { scale: 1, yawDegrees: 0, offset: [0, 0, 0] }),
}
```

4. Căn điểm gốc và hướng bằng `offset` theo trục X, Y, Z, `yawDegrees` quanh Y và `scale` đồng nhất. Hai tâm ô sàn kề cạnh cách nhau một đơn vị. Kiểm tra độ ngập, bóng, vùng bấm, hướng khi xoay và tỷ lệ so với nhân vật ở hai đầu mức zoom.
5. Với nhân vật, `jobs` nhận tên clip theo thứ tự vớt, câu, lọc, nghiên cứu, nghỉ. [survivor.ts](../web/src/models/characters/survivor.ts) tìm `Idle` nếu chưa chỉ định tên, dùng clip đầu khi không tìm thấy. Model nhập không tự cầm dụng cụ của nhân vật dựng bằng code.
6. Kiểm tra bằng [bài thử trình duyệt](testing.md) và quan sát model thật. [Thư viện model](../web/src/models/library/index.ts) dùng chung dữ liệu tĩnh theo URL, tạo từng instance riêng. Trạng thái `builtin` dùng hình dựng sẵn, `glb` dùng bản đã nạp, `fallback` dùng hình dựng sẵn sau lỗi tải. Lỗi import đường dẫn lúc build cần sửa trước khi chạy game.

Để quay lại hình gốc, bỏ mục đăng ký và import tương ứng rồi build lại. Không đổi mã loại công trình trong ván.

## Quy trình nhận hình mới

Khi cần tạo ảnh bằng model, chuẩn bị prompt cho chủ dự án theo [AGENTS.md](../AGENTS.md). Ưu tiên một ảnh lưới, ghi rõ thứ tự ô, khoảng trống và nền. Chủ dự án gửi ảnh được tạo từ model đã chọn. Kiểm tra hình ở kích thước thật, trả prompt sửa các ô chưa đạt, sau đó tách PNG đạt yêu cầu và đóng gói. Các [prompt trước đây](../assets/ui/prompts.md) giúp đối chiếu phong cách. Giữ chữ tiếng Việt trong HTML để có thể đổi nhãn mà không phải tạo lại ảnh.
