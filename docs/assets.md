# Đường dẫn model và giao diện

Model hiện được dựng bằng Three.js. Mỗi tệp bên dưới chứa hình dạng hoặc phần tùy biến riêng. Điểm ghép cảnh ở [web/src/scene/world.ts](../web/src/scene/world.ts).

## Model trong web/src/models/

| Nhóm | Tệp |
| --- | --- |
| [Bè](../web/src/models/raft/) | [Bố trí ban đầu](../web/src/models/raft/starter.ts) · [Thân bè](../web/src/models/raft/hull.ts) · [Sàn](../web/src/models/raft/floor.ts) · [Phao đỡ](../web/src/models/raft/floats.ts) · [Lan can](../web/src/models/raft/railing.ts) · [Thang](../web/src/models/raft/ladder.ts) · [Cột buồm](../web/src/models/raft/mast.ts) · [Cờ](../web/src/models/raft/flag.ts) |
| [Công trình](../web/src/models/buildings/) | [Lều](../web/src/models/buildings/tent.ts) · [Luống rau](../web/src/models/buildings/farm.ts) · [Bếp lửa](../web/src/models/buildings/fireRing.ts) · [Máy lọc nước](../web/src/models/buildings/purifier.ts) · [Lưới cá](../web/src/models/buildings/net.ts) · [Bàn nghiên cứu](../web/src/models/buildings/workbench.ts) · [Danh sách công trình xây thêm](../web/src/models/buildings/registry.ts) |
| [Nhân vật](../web/src/models/characters/) | [Minh](../web/src/models/characters/minh.ts) · [An](../web/src/models/characters/an.ts) · [Hải](../web/src/models/characters/hai.ts) · [Thân người dùng chung](../web/src/models/characters/body.ts) · [Cử động và dụng cụ](../web/src/models/characters/survivor.ts) |
| [Đồ vật](../web/src/models/props/) | [Thùng tròn](../web/src/models/props/barrel.ts) · [Thùng gỗ](../web/src/models/props/crate.ts) · [Ván trôi](../web/src/models/props/planks.ts) · [Vật trôi](../web/src/models/props/drift.ts) · [Cần câu trên bè](../web/src/models/props/fishingRod.ts) · [Phao cứu sinh](../web/src/models/props/lifeRings.ts) |
| [Dụng cụ cầm tay](../web/src/models/tools/) | [Móc vớt](../web/src/models/tools/hook.ts) · [Cần câu](../web/src/models/tools/pole.ts) · [Bình nước](../web/src/models/tools/flask.ts) · [Sách](../web/src/models/tools/book.ts) |
| [Sinh vật](../web/src/models/wildlife/) | [Đàn cá](../web/src/models/wildlife/shoal.ts) |

## Các phần khác trong web/src/

| Phần | Thư mục |
| --- | --- |
| Mặt biển | [Lưới](../web/src/terrain/ocean/surface.ts) · [Màu và ánh sáng](../web/src/terrain/ocean/water.frag.glsl) · [Phản chiếu](../web/src/terrain/ocean/reflection.ts) · [Khúc xạ](../web/src/terrain/ocean/refraction.ts) · [Ánh sáng dưới nước](../web/src/terrain/ocean/optics.glsl) |
| Sóng và bọt nước | [Thông số sóng](../web/src/terrain/ocean/waves.ts) · [Chuyển động](../web/src/terrain/ocean/water.vert.glsl) · [Bọt nước](../web/src/terrain/ocean/foam.glsl) · [Đường viền bè](../web/src/terrain/ocean/hull.ts) |
| Vệt bọt và nước bắn | [Bọt trôi](../web/src/terrain/ocean/trails.ts) · [Giọt bắn khi vớt đồ hoặc xây sàn](../web/src/vfx/spray.ts) |
| Gió, mưa và lửa | [Thời tiết](../web/src/scene/weather.ts) · [Mưa và gợn nước](../web/src/terrain/ocean/rain.ts) · [Lửa và khói](../web/src/vfx/fire.ts) |
| Chuyển động | [Bè và phao câu](../web/src/scene/raft.ts) · [Đàn cá](../web/src/scene/wildlife.ts) · [Vật trôi](../web/src/scene/drift.ts) |
| Giao diện | [HUD](../web/src/ui/hud/) · [Khung và nút](../web/src/ui/components/) · [Kiểu dáng](../web/src/ui/styles/) · [Bảng quản lý](../web/src/ui/panels/) · [Biểu tượng](../web/src/ui/assets/icons/) |
| Âm thanh | [audio/cues.ts](../web/src/audio/cues.ts) chứa tên sự kiện, chưa phát âm thanh |

## File GLB chờ tích hợp

Đặt file vào [assets/inbox/](../assets/inbox/) ở gốc dự án. Game không quét thư mục này. Tên file không quyết định model nào sẽ được thay thế. Khi có yêu cầu, người tích hợp tạo bản dùng cho web trong `web/assets/models/` và liên kết thủ công tại [bindings.ts](../web/src/models/library/bindings.ts). Giữ nguyên thứ tự ID công trình và nhân vật trong [catalog.ts](../web/src/models/library/catalog.ts) để tương thích ván lưu.
