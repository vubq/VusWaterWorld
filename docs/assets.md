# Đường dẫn model và giao diện

Model hiện được dựng bằng Three.js. Mỗi tệp bên dưới chứa hình dạng hoặc phần tùy biến riêng. Điểm ghép cảnh ở [web/src/scene/world.ts](../web/src/scene/world.ts).

## Model trong web/src/models/

| Nhóm | Tệp |
| --- | --- |
| [Bè](../web/src/models/raft/) | [Bố trí ban đầu](../web/src/models/raft/starter.ts) · [Thân bè](../web/src/models/raft/hull.ts) · [Ghép sàn](../web/src/models/raft/floor.ts) · [Gỗ nổi ngoài mép](../web/src/models/raft/floats.ts) · [Model một ô](../web/src/models/raft/plankTile.ts) |
| [Công trình](../web/src/models/buildings/) | [Kho đồ cấp 1 (2×2)](../web/src/models/buildings/storage.ts) · [Lều](../web/src/models/buildings/tent.ts) · [Luống rau](../web/src/models/buildings/farm.ts) · [Bếp lửa](../web/src/models/buildings/fireRing.ts) · [Máy lọc nước](../web/src/models/buildings/purifier.ts) · [Lưới cá](../web/src/models/buildings/net.ts) · [Bàn nghiên cứu](../web/src/models/buildings/workbench.ts) · [Danh sách công trình xây thêm](../web/src/models/buildings/registry.ts) |
| [Nhân vật](../web/src/models/characters/) | [Minh](../web/src/models/characters/minh.ts) · [An](../web/src/models/characters/an.ts) · [Hải](../web/src/models/characters/hai.ts) · [Thân người dùng chung](../web/src/models/characters/body.ts) · [Cử động và trang phục](../web/src/models/characters/survivor.ts) |
| [Đồ vật](../web/src/models/props/) | [Thùng tròn](../web/src/models/props/barrel.ts) · [Thùng gỗ](../web/src/models/props/crate.ts) · [Ván ghép cũ](../web/src/models/props/planks.ts) · [12 hình vật tư](materials.md) · [Atlas & bề mặt vật tư](../web/src/models/props/salvage/material.ts) · [Từng model](../web/src/models/props/salvage/) · [Vật trôi và món trong lưới](../web/src/models/props/drift.ts) |
| [Trang phục](../web/src/models/characters/wardrobe/) | [Danh mục món và hai bộ vải khởi đầu](../web/src/models/characters/wardrobe/catalog.ts) · [Bộ mẫu và cảnh Blender cục bộ](avatars.md#trang-phục-cơ-bản) |
| [Dụng cụ cầm tay](../web/src/models/tools/) | [Búa](../web/src/models/tools/hammer.ts) · [Móc vớt](../web/src/models/tools/hook.ts) · [Cần câu](../web/src/models/tools/pole.ts) · [Bình nước](../web/src/models/tools/flask.ts) · [Sách](../web/src/models/tools/book.ts) |
| [Sinh vật](../web/src/models/wildlife/) | [Đàn cá](../web/src/models/wildlife/shoal.ts) |

Hai [base trưởng thành có rig](avatars.md) dùng chung 55 xương và 14 điểm gắn. [Mẫu nam, nữ và cảnh Blender](avatars.md#kiểm-tra-và-xuất-lại) được xuất từ cùng mã dựng hình với game. Xem [cách xuất 12 ngoại hình](avatars.md#so-sánh-bốn-thể-hình) hoặc chỉnh [diện mạo](../web/src/models/characters/appearance.ts), [khung xương](../web/src/models/characters/rig.ts), [trang phục](../web/src/models/characters/clothes.ts) và [chuyển động](../web/src/models/characters/motion.ts).

### Lều đôi

[Model lều](../web/src/models/buildings/tent.ts) dùng cùng chín nhóm (`sleepers`, `portCot`, `starboardCot`, `frames`, `ridgeKnots`, `guyLines`, `portSail`, `starboardSail`, `ridgeCover`) cho xem trước, thi công và hoàn thiện trên cùng [atlas 1024×1024](../web/src/models/construction/timber.ts). Dầm kê gỗ dầm nước, hai sạp ván tàu có thớ cắt đầu gỗ, khung chữ A vát ngọn chằng dây gai 3 tao, bốn cọc neo căng dây chằng, mái vải buồm dệt bốn khổ khâu dọc có pháp tuyến mượt liên tục, sọc nâu đỏ hàng hải kèm dây thu buồm, rèm cửa vén buộc hai đầu và nẹp nóc vải nhuộm vỏ cây. Cửa ở hai đầu trục Z cục bộ; xoay 90° đổi sang trục X, giữ diện tích 2×2. [Bản vẽ nét mực](../web/src/ui/assets/tentPlan.ts) và [biểu tượng SVG](../web/src/ui/assets/icons/tent.svg) dùng chung dáng lều đồng bộ với kho và sàn.

### Hình thái thi công bắt buộc

Mỗi loại có một model chia thành bộ phận. Khi chọn vị trí, trỏ chuột hoặc chạm giữ ô xanh để thấy bản xem trước mờ. Sau khi đặt, ô 0% có cọc gỗ và dây gai. Chỉ hiện những phần đã lắp. Khi đạt 100%, bỏ quây và nhãn, ghép vào [model chính thức](../web/src/models/buildings/registry.ts).

| Loại | Các phần lắp theo thứ tự | Mốc % dự kiến |
| --- | --- | --- |
| [Sàn](../web/src/models/raft/construction.ts) | Hai đà bên, phần giữa, bốn tấm ván gỗ vớt (hơi lệch tự nhiên) và dây buộc gai (ở 90%, dùng 1 dây). Hoàn thành sẽ gỡ quây | 10, 20, 30, 40, 50, 65, 80, 90, 100 |
| [Máy lọc](../web/src/models/buildings/purifier.ts) | Đế, sàn đỡ, khung, hai nửa thùng, dây, lõi lọc, vòi, phễu, nước | 10, 20, 30, 40, 50, 60, 70, 80, 90, 100 |
| [Lưới cá](../web/src/models/buildings/net.ts) | Đế, hai cột, chống, xà, dây dọc, hai phần lưới, chì. Hoàn thành mới được tính sản lượng | 10, 20, 30, 40, 50, 60, 70, 82, 95, 100 |
| [Bàn nghiên cứu](../web/src/models/buildings/workbench.ts) | Chân đế, trụ, khung, hai phần mặt bàn, kệ, chốt, dụng cụ, tinh thể | 10, 20, 35, 50, 55, 70, 80, 90, 100 |
| [Kho đồ cấp 1 (2×2)](../web/src/models/buildings/storage.ts) | Đà kê `Skids`, sàn ván `Pallet`, cột gỗ `Posts`, vách và giằng `Braces`, xà mái `Rafters`, dây buộc `Lashings`, mái ván hai dốc chằng dây `Roof`, kệ và hàng `Racks` | 10, 22, 36, 50, 64, 74, 86, 96 |
| [Bàn ghép tay (2×1)](../web/src/models/buildings/crafting.ts) | Feet, Trestles, Rails, Worktop, PressFrame, Hitches, Spool, Rollers. Ván tạo chân và mặt, dây buộc, nhôm làm trục |
| [Nồi ngưng tụ (2×1)](../web/src/models/buildings/still.ts) | Sleepers, Platform, Cradle, Lashing, TieDown, Boiler, Receiver, Lid, Condenser. Nắp dùng tấm nhôm, bộ ngưng dùng ống |
| [Giá câu (1×1)](../web/src/models/buildings/rod.ts) | Shoes, Fork, Pole, Handline, Knots | 17, 36, 53, 84, 100 |
| [Bếp kín (1×1)](../web/src/models/buildings/stove.ts) | Skids, Plinth, Firebox, Skillet, Vents | 17, 51, 84, 93, 100 |
| [Lưới mạn (2×1)](../web/src/models/buildings/scoop.ts) | Hai dây chằng, hai cần tre, hai phao và ba phần lưới, đảo hướng theo mạn | 8, 18, 30, 41, 52, 64, 74, 85, 96 |
| [Bàn tháo dỡ (2×1)](../web/src/models/buildings/split.ts) | Runners, Braces, Slats, Wedges, Lashings, Hank | 10, 28, 43, 61, 76, 94 |
| [Lều đôi (2×2)](../web/src/models/buildings/tent.ts) | sleepers, portCot, starboardCot, frames, ridgeKnots, guyLines, portSail, starboardSail, ridgeCover | 8, 20, 33, 46, 58, 70, 83, 94, 100 |

[Ba cỡ kiện](../web/src/models/props/parcel.ts) giữ ngoại hình riêng khi đổi số món bên trong. Chỉ hàng lấy ra xuất hiện trong lưới. [Cá](../web/src/models/props/salvage/fish.ts), [ván chằng](../web/src/models/props/salvage/lashed.ts) và [bó cành](../web/src/models/props/salvage/twig.ts) có model và icon riêng.

[Hàng trên trạm](../web/src/scene/stationWork.ts) theo vật tư đã giao và số bình thực trên khay. [Hơi nước](../web/src/vfx/stationSteam.ts) dùng một nhóm instance chung khi có người vận hành nồi đã đốt nhiên liệu. Trạm cũ ID 1–3 chỉ giữ vị trí theo lịch sử.

**Lưới mạn.** Hai trụ neo trên ván. Neo dọc xoay −90° quanh Y và chọn chiều theo −X trước khi xoay. Dùng cùng hướng cho hình ngắm, từng phần đang lắp, hàng, phao và vùng chạm ở mũi, đuôi và hai mạn. Sau khi nhân tỉ lệ 0,7, cần tre và mặt lưới phải vượt qua cả phao gỗ và dây buộc (0,697 ô từ tâm ô gắn) trước khi hạ xuống dưới mặt sàn. Mép ngoài phao lưới ở 2 ô để khớp vùng bắt. Hai biến dạng trên GPU dùng chung hình học, mỗi lưới có một lượt vẽ riêng và hai độ nâng độc lập do [netMotion.ts](../web/src/scene/netMotion.ts) tính theo sóng. Giữ neo cố định, chia cần tre tại mép bè để không cắt phao khi sóng rút. Dùng `catchPose` trong [scoop.ts](../web/src/models/buildings/scoop.ts) cho cả bốn món ở [stationWork.ts](../web/src/scene/stationWork.ts). Khi chỉnh độ võng, kiểm tra cả hai mạn và các mốc lắp.

**Thêm công trình.** Nối ID vào cuối `buildingIds` trong [catalog.ts](../web/src/models/library/catalog.ts). Tạo [Assembly](../web/src/models/construction/parts.ts) và thêm vào [plans](../web/src/models/buildings/stages.ts). Mỗi `part(name, at, needs, draw)` có tên duy nhất, phần trăm tăng dần, yêu cầu vật tư tích lũy và hàm vẽ. Ví dụ `[0, 3]` cần ba gỗ đã trừ. Mốc thực tế là bước mô phỏng đầu tiên đủ cả tiến độ lẫn lượng đã dùng do Rust xác nhận. Với công thức thử nghiệm rẻ hơn, yêu cầu tối đa bằng chi phí đã chốt của loại vật tư ấy.

**Quy ước căn giữa theo lưới ô & khoảng hở.** Mọi công trình và đồ vật đặt trên bè luôn căn đúng tâm cụm ô nó chiếm (`footprintCenter(x0, z0, W, D) = (x0 + (W - 1) / 2, z0 + (D - 1) / 2)`): công trình `1×1` đặt tại `(x, z)`, `2×1` đặt tại `(x + 0.5, z)`, `2×2` (4 ô) đặt tại `(x + 0.5, z + 0.5)`. Toàn bộ thực thể công trình, nhân vật và đồ vật trên bè dùng tỷ lệ chuẩn `entityScale = 0.7` trong [scale.ts](../web/src/render/scale.ts) (so với lưới `1.0` của ô bè) để luôn chừa khoảng hở xung quanh khối công trình, cho phép nhân vật đi vòng hoặc lách mép mà không xuyên vật thể.

**[Kho cấp 1 trên DEV](raft-timber.jpg).** Giữ tâm và bốn ô đặt của kho, kể cả khi đặt sát mép bè. Theo [công thức](materials.md), kho dùng khung gỗ, [mái gỗ](../web/src/models/buildings/storageRoof.ts) với hai hàng ván lợp chồng, đầu cắt so le, nẹp nóc tròn và dây chằng đôi. Ván tường và [thùng hàng](../web/src/models/props/crate.ts) có vân theo chiều ghép. Cuộn dây treo ở hông kho. Không sơn hình lên mái hoặc vách. [Minh họa trong HUD](../web/src/ui/assets/storagePlan.ts) dùng cùng dáng mái. [`depotHalf`](../web/src/models/raft/starter.ts) quy định nửa kích thước vùng cản theo X/Z là 0,62 và 0,55 ô. [Cọc thi công](../web/src/models/buildings/stages.ts) và [vùng chạm](../web/src/scene/construction.ts) dùng chung các số đo này. Trong vùng đặt, phần sàn chừa lại mỗi bên là 0,38 ô theo X và 0,45 ô theo Z.

Rust ưu tiên ô sàn trống. Khi phải qua ô đặt kho, [đường đi](../web/src/scene/builder.ts) đưa bước chân ra mép ngoài theo góc của ô thay vì đi qua tâm. [Lên xuống bè](../web/src/scene/crewMotion.ts) cũng dùng mép này. Phần sàn trống vẫn thuộc lô đất của kho. Nếu thiết kế lan can sau này, cần kiểm tra lại bề rộng còn lại sau khi đặt trụ và vị trí lên xuống nước.

**Dùng chung hình học.** Cùng các hàm vẽ dựng công trình hoàn thành và mẫu lắp. Các phần đã cố định dùng chung vùng dữ liệu đỉnh qua `drawRange`. Sàn dùng trực tiếp [hình học của ô gỗ](../web/src/models/raft/plankTile.ts). Từng hàng ván phải kết thúc ở ranh giới tam giác. Chỉ tách riêng phần mới trong chuyển động đặt xuống. [Cọc, dây và vật tư tạm](../web/src/models/construction/rigging.ts), [búa](../web/src/models/tools/hammer.ts) và [vụn gỗ](../web/src/vfx/woodChips.ts) độc lập với model chính.

**GLB chia nhóm.** Khi có yêu cầu tích hợp, dùng một file với các nhóm tĩnh có tên duy nhất, cùng hệ tọa độ. Trong [bindings.ts](../web/src/models/library/bindings.ts), ánh xạ từng khóa của kế hoạch sang tên node thực. Ví dụ cho sàn với biến `floorUrl` đã import thủ công

```ts
'raft/floor': glb(floorUrl, {
  parts: {
    PortLog: 'LeftBeam', StarboardLog: 'RightBeam', Joists: 'Frame',
    PlanksA: 'Row1', PlanksB: 'Row2', PlanksC: 'Row3', PlanksD: 'NailsLeft',
    Fasteners: 'NailsRight',
  },
}),
```

Mỗi mesh phải thuộc đúng một nhóm có hình học. Giữ tên khi tối ưu file và tránh gộp xuyên nhóm. Nếu thiếu ánh xạ, nhóm chồng nhau hoặc có xương, cảnh thi công dùng mẫu dựng bằng code. Model hoàn thành vẫn dùng GLB hợp lệ. Khi đó phải căn lại phần dựng bằng code cho khớp hình dáng cuối trước khi phát hành.

Chạy [kiểm thử model](../tests/models.py) để kiểm tra các mốc của từng loại, vùng đỉnh dùng chung, tải lại, hủy và phạm vi hiển thị GLB. Thử thêm xoay, thu phóng và ghép hai ô kề nhau. Chỉ công trình hoàn thành mới đổi viền sóng, nhiệm vụ hoặc sản lượng.

### Sàn ván low-poly Bè Cấp 1 trên DEV

[Ô sàn](../web/src/models/raft/plankTile.ts) có 4 ván tàu và 1 dây dù, giữ 8 khóa bộ phận của `floorPlan`. Tâm làn ở `[-0.375, -0.125, 0.125, 0.375]`. Mỗi ván dài 0,918–0,995 ô và rộng 0,211–0,234 ô, lệch nhẹ theo từng ô. Giữ mặt trên đầu tiên theo màu gốc, đỉnh dây đôi ≤ 0,0038 ô, hai đà ở ±0,39 và toàn bộ hình trong ô. [Ghép sàn](../web/src/models/raft/floor.ts) dùng ba `InstancedMesh` cho khung, ván và dây.

**Phiên 112** · [Trước](../web/review/public/art/raft-112-before.webp) và [sau hiệu chỉnh](../web/review/public/art/raft-112-after.webp) cùng góc, không HUD. Thớ có mảng bạc lớn xen sợi nhỏ và vết nứt ở đầu tấm. [Mép ẩm](../web/src/models/raft/weathering.ts) dùng mặt nạ ô đã ghép, kể cả ô có GLB, để xác định bốn phía tiếp biển. Nội suy riêng khoảng cách từng cạnh tới điểm ảnh để tránh phủ đen dải sàn rộng một ô. Chỉ tô trên ván và dây đã ghép. Giữ màu và thớ gốc giống nhau giữa các mốc. Mỗi bố cục mượn atlas chung và giải phóng bản vật liệu riêng cùng lô ván. Mái kho dùng hai hàng gỗ tận dụng lệch mối. Đế kho hoàn thiện nhận bóng tiếp xúc trong cùng lượt vẽ với nhân vật.

[So sánh màu gỗ](raft-colors.jpg) ở cùng góc máy. Bên trái là phiên 73. Bên phải là phiên 74, với sàn vàng mật ong, gỗ mạn sẫm hơn, mái nâu đỏ và dây kem. Màu nằm trên model, giữ nguyên ánh sáng chung của vùng biển.

**[Bản thử chất gỗ trên DEV](raft-timber.jpg)** dùng [một texture chung](../web/src/models/construction/timber.ts) 1024×1024 tạo bằng code khi cần. Nửa trái chứa tám dải thớ gỗ có mắt và vết nứt, vùng dây gai 3 tao, mặt cắt đầu gỗ và góc trắng giữ màu gốc; nửa phải chứa nhôm xước rỗ muối, sắt rèn ám khói, vỏ tre, gỗ dầm nước, sợi lưới bện và vải buồm dệt khâu mí sờn muối, kèm phản xạ ánh nắng theo vùng vật liệu. UV được tính trước khi thu nhỏ công trình. Dùng cùng cách chọn dải theo tọa độ ô và làn cho sàn đang thi công và sàn đã ghép. Khi thay đổi, đối chiếu hai cách trong `tests/models.py` và kiểm tra ba mức zoom. Chỉ ván sàn dùng màu theo instance trên vật liệu này. Toàn bộ kho, kệ và trạm hoàn thành nhận bóng tiếp xúc định hướng (và quầng lửa ấm ban đêm dưới buồng đốt bếp, nồi đang chạy) trong cùng một `InstancedMesh` tại [contactShadows.ts](../web/src/render/contactShadows.ts); phao ngoài của lưới mạn hoàn thành gửi dấu tiếp nước vào [surface.ts](../web/src/terrain/ocean/surface.ts).

[Thanh gỗ nổi, đầu vát và dây neo](../web/src/models/raft/floats.ts) tách thành ba `InstancedMesh` độc lập để không bao giờ bị co/dãn méo hoặc tạo vết thắt khi ghép ô:
- `raft/floats` (`1` `InstancedMesh`): thân gỗ tròn 16 cạnh ngả sẫm về phía ngập nước. Đảo chiều thớ dưới dây buộc để hai đầu tại ±0,5 có cùng UV và nối liền khi ghép ô.
- `raft/floatCaps` (`1` `InstancedMesh` không scale, `max.y < 0`): đầu vát rìu (`capLen = 0.032`) kèm vòng sinh trưởng lệch tâm và vết nứt, chỉ gắn tại các đầu mút lộ thực sự ở góc ngoài. Cạnh vuông góc ở góc lồi chui khít vào tâm thanh `X`, góc lõm rút ngắn sát thân thanh vuông góc.
- `raft/lashings` (`1` `InstancedMesh` không scale, `max.y <= -0.012 < 0`): mỗi cạnh tiếp nước đặt `1` cụm dây `3` tao chính giữa (`x = 0`) kèm `2` dây neo chéo trên và `2` dây giằng chéo dưới ăn ngược vào dưới sàn/đà bè. Cả ba lớp đều bỏ qua cạnh chung và sàn GLB. Thông số `floatReach` bù mép tiếp nước cho shader và vệt bọt.

Giữ nguyên các khóa GLB của sàn cho tương thích. `PlanksD` tương ứng tấm ván gỗ vớt thứ tư của Bè Cấp 1, và `Fasteners` tương ứng toàn bộ dây buộc gai (dùng `1` dây ở mốc 90%). Chỉ có cọc và dây tạm ở công trường. Cần câu cố định, dây và phao câu đã tách khỏi cảnh. [Lưới mềm](../web/src/models/characters/animation/gatheringNet.ts) thuộc hoạt ảnh thu gom dưới nước. NPC giăng hai góc khi vơ, túm dây khi bơi về và thu lưới trước lúc lên bè. Không đăng ký lưới này trong dụng cụ, vật phẩm hay trang bị. Người vận chuyển hàng xây dựng cầm vật tư. Khi lắp, chỉ nhịp gõ dùng búa. Xem [quy tắc đạo cụ](avatars.md#đạo-cụ-theo-hành-động). Khi thay model thủ công, `raft/hull` áp dụng cho bè 5×5 ban đầu, `raft/floor` áp dụng cho từng ô mở rộng.

Các model cũ được giữ trong mã nguồn để tham khảo, gồm [cần câu cố định](../web/src/models/props/fishingRod.ts), [lan can](../web/src/models/raft/railing.ts), [thang](../web/src/models/raft/ladder.ts), [cột](../web/src/models/raft/mast.ts), [cờ](../web/src/models/raft/flag.ts) và [phao cứu sinh](../web/src/models/props/lifeRings.ts).

## Các phần khác trong web/src/

| Phần | Thư mục |
| --- | --- |
| Mặt biển | [Lưới](../web/src/terrain/ocean/surface.ts) · [Màu và ánh sáng](../web/src/terrain/ocean/water.frag.glsl) · [Phản chiếu](../web/src/terrain/ocean/reflection.ts) · [Khúc xạ](../web/src/terrain/ocean/refraction.ts) · [Ánh sáng dưới nước](../web/src/terrain/ocean/optics.glsl) |
| Cảnh vùng biển | [Thư viện cụm](../web/src/models/props/seascape.ts) · [Hải lưu và bố trí](../web/src/scene/voyage.ts) · [Rừng Chìm](../web/src/models/props/seascape/forest.ts) · [Eo Thép](../web/src/models/props/seascape/strait.ts) · [Vườn Rong và Biển Lặng](../web/src/models/props/seascape/garden.ts) · [Rạn Hồng](../web/src/models/props/seascape/reef.ts) |
| Sóng và bọt nước | [Thông số sóng](../web/src/terrain/ocean/waves.ts) · [Chuyển động](../web/src/terrain/ocean/water.vert.glsl) · [Bọt nước](../web/src/terrain/ocean/foam.glsl) · [Đường viền bè](../web/src/terrain/ocean/hull.ts) |
| Vệt bọt và nước bắn | [Rẽ nước sau bè](../web/src/terrain/ocean/wake.ts) · [Bọt trôi ngoài khơi](../web/src/terrain/ocean/detail.ts) · [Bọt trôi](../web/src/terrain/ocean/trails.ts) · [Giọt bắn khi vớt đồ hoặc xây sàn](../web/src/vfx/spray.ts) |
| Gió, mưa và lửa | [Thời tiết](../web/src/scene/weather.ts) · [Mưa và gợn nước](../web/src/terrain/ocean/rain.ts) · [Lửa và khói](../web/src/vfx/fire.ts) |
| Chuyển động | [Bè](../web/src/scene/raft.ts) · [Đàn cá](../web/src/scene/wildlife.ts) · [Vật trôi](../web/src/scene/drift.ts) |
| Giao diện | [HUD trong cùng canvas](../web/src/ui/canvas/deck.ts) · [Nét vẽ, màu, icon](../web/src/ui/canvas/paint.ts) · [Bảng](../web/src/ui/canvas/panels.ts) · [Ghép lên WebGL](../web/src/render/canvasUi.ts) |
| Minh họa HUD | [40 biểu tượng SVG](../web/src/ui/assets/icons/) · [Chân dung](../web/src/ui/assets/portrait.ts) · [Minh họa vùng biển](../web/src/ui/assets/regionBanner.ts) · [Nút sóng](../web/src/ui/assets/icons/region.svg) |
| Chỉ báo và tương tác | [Tình trạng thành viên](../web/src/game/condition.ts) · [Công trường](../web/src/ui/canvas/workCard.ts) · [Vùng nhận phím/chạm](../web/src/ui/canvas/input.ts) · [Viền chọn 3D](../web/src/scene/selection.ts) |
| Âm thanh | [File MP3](../web/src/audio/sounds/) · [Tên sự kiện](../web/src/audio/cues.ts) · [Phát âm và chỉnh âm lượng](../web/src/audio/player.ts) |

### Chuyển động của bè

[Xem đoạn quay 1×](raft-drift.mp4). Camera bám bè. Cảnh và các mảng bọt nhỏ đi theo +X trong hệ tọa độ bè. Đầu đón nước ở −X. Giữ các điểm sáng chuyển động ngay cả giữa biển trống để người chơi đọc được hướng trôi.

- [Vật tư](../web/src/scene/drift.ts) dùng đồng hồ của [cảnh biển](../web/src/scene/voyage.ts). Đặt hình ngoài khơi tại điểm vào cộng vận tốc nhân thời gian tương đối với bước đến. [Biên khung](../web/src/scene/driftEdge.ts) chỉ giới hạn phần vẽ với khoảng đệm một ô cho hình và sóng. Dùng lại model theo ID khi vào tầm. Lưu vị trí trước sóng riêng với độ lệch tránh nhau của model. Mỗi khung đi theo vận tốc và bù dần sai số vị trí. Khi đổi ID phải xóa độ lệch cũ. Đồng hồ biển giảm dần khi chờ mạng, giới hạn dự đoán ở 2,5 bước tính từ mốc máy chủ. Món hụt rời vùng chọn ngay và giữ đà cuối đến khi khuất, không đẩy theo bán kính từ tâm bè. Món đã thu rời mặt biển ngay. Kiểm tra với sóng, cả khi xoay và thu phóng.
- [Đường viền](../web/src/terrain/ocean/hull.ts) lưu khoảng cách có dấu đến mặt sàn. Mỗi lần ghép hoặc bỏ ô, tính lại [vệt nước](../web/src/terrain/ocean/wake.ts) dựa trên khoảng cách này và phần gỗ nổi nhô ra. Kênh đỏ lưu nước khuấy sau mỗi hàng gỗ, kênh xanh lá lưu bọt tách ở góc. Kiểm tra bè chữ thập, ô lồi và cầu hẹp. Tránh dùng khung chữ nhật bao bè.
- [Shader bọt](../web/src/terrain/ocean/foam.glsl) lấy mẫu vệt đã tính, làm lệch theo sóng và giảm dần khi tạm dừng. Bọt ngoài khơi dùng texture lặp có mipmap. Tần số theo trục trôi phải khớp chu kỳ 256 ô của shader. Sóng 3D dùng quãng đường liên tục trước khi lấy phần dư pha từng sóng.

### Cảnh quan vùng biển

**Mốc mỹ thuật cho toàn bộ bản đồ là phiên 71 (Stylized Semi-Realistic).** Giữ mức chi tiết và độ tự nhiên này khi tạo vùng mới, địa hình đảo, cảnh chìm, phế tích, hiệu ứng thời tiết hoặc khi thay model bằng GLB. Mỗi vùng có thể mang bảng màu và hệ sinh thái riêng. Dùng ảnh bên phải của cặp đối chiếu Rừng Chìm để đánh giá độ mềm của đường nét, độ thoáng của tán và cách rễ tiếp nước.

[Ảnh trong game](seascapes.jpg) chụp năm vùng theo thứ tự Biển Lặng, Rừng Chìm, Eo Thép, Vườn Rong, Rạn Hồng. [Rừng Chìm ở góc rộng](forest.jpg) cho thấy khoảng trống giữa các cụm và hành lang vớt đồ.

[So sánh cận cảnh Rừng Chìm](forest-detail.jpg) dùng cùng vị trí và góc máy kiểm tra, bên trái là phiên 70, bên phải là phiên 71. [Bộ ảnh cận](sea-detail.jpg) ghi lại bốn vùng có cảnh nhô lên mặt nước. Khi chụp cận, bộ thử cục bộ dời tâm camera đến cụm cảnh. Không thay đổi giới hạn zoom hoặc điều khiển của người chơi.

- [Bề mặt cảnh](../web/src/models/props/seascape/surface.ts) dùng đỉnh chung và pháp tuyến nội suy cho từng dải liên tục. Tạo một vỏ riêng khi cần đường gãy thật như cạnh dầm. Dùng `branch` cho thân và rễ có tiết diện thay đổi, `vertex` và `row` cho dải lá, thềm đá hoặc san hô. Độ phân giải dựa vào bề rộng phần nhìn thấy. Sườn bãi cạn chìm dần để giấu mép lưới.
- [Vật liệu môi trường](../web/src/models/props/seascape/material.ts) dùng lại trường nhiễu của nước, tính vệt ẩm theo độ cao thế giới, chi tiết vỏ cây, gỉ và gân lá theo tọa độ cục bộ. Tán cây dùng chung một texture 512×512 vẽ bằng Canvas khi cần. Từng chùm lá bám nhánh 3D và rung nhẹ. Sắc độ dưới tán được tính một lần khi tạo cụm. Không áp dụng vật liệu này lên sàn bè, NPC hoặc vật trôi.
- Chép tam giác có thể tiếp xúc nước vào phần khúc xạ trước khi đóng gói. UV ngang từ 0 đến 1 cho lá, −1 cho phần đặc. Lớp chìm cộng 4 khi đóng gói và giải mã trong shader. Hiển thị phần ngập của cùng lưới ở cùng vị trí. [Khúc xạ](../web/src/terrain/ocean/optics.glsl) giảm độ lệch gần giao tuyến với nước và cung cấp khoảng tiếp xúc cho lớp bọt. Kiểm tra cả hai lớp khi thay loại vật liệu.
- Mỗi vùng định nghĩa ba biến thể trong [thư viện cảnh](../web/src/models/props/seascape/). Có thể để trống một lớp hoặc cả cụm để giữ khoảng nước mở. Dùng hàm ngẫu nhiên có hạt giống trong [patch.ts](../web/src/models/props/seascape/patch.ts). Gộp các bộ phận tĩnh theo cụm và tái sử dụng hình học. Giữ lớp trên `land` tham gia phản chiếu, lớp chìm `bed` đi qua khúc xạ và suy giảm ánh sáng theo độ sâu.
- Gốc cây, san hô, trụ cầu đứng theo tọa độ thế giới. Để sóng che và lộ đường nước. Chỉ áp dụng chuyển động cục bộ cho phần mềm như ngọn rong. Tránh đặt chi tiết có dáng giống vật phẩm vớt được. Cảnh trang trí không tham gia chọn đích, tính kho, va chạm hay bản đồ bóng của bè.
- [Bọt vật nổi](../web/src/terrain/ocean/surface.ts) lấy hai nửa kích thước ngang của hình đã thu theo tỷ lệ, xoay theo món đang vớt được và tính khoảng cách elip ở đỉnh mặt biển. Vệt bọt lưu ngắn theo trung bình nhân hai bán trục. GLB chưa khai kích thước dùng vệt tròn nhỏ. Tách độc lập với bán kính bắt hàng, chọn đích và vùng va chạm.
- [Cảnh trôi](../web/src/scene/voyage.ts) đo phần nhô theo hướng xoay khi đổi cụm, chừa luồng cho NPC và vật tư cả khi bè mở rộng lệch một bên. Khi thêm vùng, kiểm tra màu nước nông và sâu, độ trong, độ gợn, độ sáng ở bãi cạn, mật độ phần nổi, độ ngập và bọt quanh chân cụm.

## Tùy biến giao diện và âm thanh

- HUD không cần ảnh mới: khung giấy, thước, đồng hồ, la bàn, thanh tiến độ và trạng thái nút vẽ bằng code; icon SVG/ảnh chân dung địa phương được dựng thành texture. Font [Baloo 2 + Signika](../web/src/ui/styles/fonts.css) có bộ dấu tiếng Việt.
- [Bảng bố trí](../web/src/ui/canvas/deck.ts) dùng CSS pixel cho cả tọa độ vẽ và vùng bấm, tính cả safe area. CSS chỉ còn cho vỏ trang, font và màn phục hồi khi chưa vào được WebGL.
- Chín hiệu ứng MP3 mono trong [audio/sounds/](../web/src/audio/sounds/) dùng Web Audio. Trình duyệt giải mã mỗi tệp khi phát lần đầu. Thanh âm lượng mặc định ở 60%. Âm lượng và chế độ tắt tiếng được lưu riêng trong trình duyệt.

### Thay hình HUD

Chọn cách tương tác theo [quy chuẩn HUD](hud.md) trước khi vẽ. Dùng cùng hình cho cùng một vật ở kho, túi, kiện và chi phí. Tách số lượng, khóa, dấu chọn và cảnh báo khỏi hình gốc để đổi theo tài khoản. Ảnh trong `docs/` là ảnh minh họa tài liệu, không nhập vào atlas game.

| Phần giao diện | Nơi dùng và cách thay |
| --- | --- |
| [Biểu tượng](../web/src/ui/assets/icons/) | Bộ 27 SVG dùng viewBox 64×64, nét chính màu `#402732` rộng khoảng 3,6 đơn vị, mảng sáng lớn và bóng đậm. Ưu tiên hình dáng rõ khi thu nhỏ. Xem thử ở 18, 24 và 38 px. [paint.ts](../web/src/ui/canvas/paint.ts) sử dụng iconUrl và lưu ảnh sau lần đầu vẽ. |
| [Chân dung](../web/src/ui/assets/portraits/) | Biểu cảm dùng tình trạng thật của thành viên; huy hiệu công việc, tiến độ và cảnh báo vẽ tách. |
| [Khung, nút](../web/src/ui/canvas/paint.ts) | Dùng cùng bảng màu gỗ, đồng và xanh biển đậm. Chuột và chạm đổi ánh sáng trên hình. Chỉ điều hướng bằng Tab mới có hai dấu chỉ màu vàng. Không thêm button HTML hoặc chụp ảnh HTML. |
| [Khung cửa sổ](../web/src/ui/canvas/chartPage.ts) | Nội dung lấy từ panels.ts. [Phân trang](../web/src/ui/canvas/pagination.ts) giữ nguyên từng hàng ô vật tư. Vùng bấm khớp với trang đang mở. |

Sửa SVG hoặc TypeScript rồi kiểm thử trên game thật ở màn hình ngang và dọc; không cần PNG mới. Không đặt thông tin quan trọng chỉ trong tooltip hay chỉ thể hiện bằng màu.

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

1. Xác định đối tượng đích trong [danh sách ID](../web/src/models/library/catalog.ts). Chẳng hạn `props/cord` là cuộn dây trên biển và trong lưới. `salvageIds` ánh xạ theo ID vật tư. `props/barrel` là khóa cũ. Thùng trang trí trên bè có thể thuộc model thân bè. Xác nhận phạm vi thay qua nơi gọi `customModel` hoặc `ModelBatch.add`.
2. Chuẩn bị bản GLB tự chứa mesh và texture. [Bộ tải](../web/src/models/library/glb.ts) hỗ trợ Meshopt, từ chối tài nguyên ngoài và kiểm tra hình học. Chưa có bộ giải mã Draco hoặc KTX2 trong cấu hình hiện tại.
3. Đặt bản đã chọn vào `web/assets/models/` và chỉnh [bindings.ts](../web/src/models/library/bindings.ts). Ví dụ sau giả định đã có `web/assets/models/props/barrel.glb`. Thêm dòng import và ghép phần tử vào đối tượng `bindings` hiện hữu, giữ các liên kết khác.

```ts
import barrelUrl from '../../../assets/models/props/barrel.glb?url&no-inline'

export const bindings: Partial<Record<ModelId, ReturnType<typeof glb>>> = {
  'props/barrel': glb(barrelUrl, { scale: 1, yawDegrees: 0, offset: [0, 0, 0] }),
}
```

4. Căn điểm gốc và hướng bằng `offset` theo trục X, Y, Z, `yawDegrees` quanh Y và `scale` đồng nhất. Hai tâm ô sàn kề cạnh cách nhau một đơn vị. Kiểm tra độ ngập, bóng, vùng bấm, hướng khi xoay và tỷ lệ so với nhân vật ở hai đầu mức zoom.
5. Với nhân vật, `jobs` tra clip theo ID, giữ các vị trí cũ. [survivor.ts](../web/src/models/characters/survivor.ts) ưu tiên `Walk` khi đi bộ. Khi thi công, mặc định dùng `Build` nếu chưa gán clip riêng ở vị trí 5. Các trạng thái khác dùng clip đã gán hoặc `Idle`. Khi thiếu clip, dùng `Idle` rồi đến clip đầu tiên. Xem [chuẩn hoạt ảnh](avatars.md#hoạt-ảnh-idle-walk-và-build). Model nhập không tự cầm dụng cụ của nhân vật dựng bằng code.
6. Kiểm tra bằng [bài thử trình duyệt](testing.md) và quan sát model thật. [Thư viện model](../web/src/models/library/index.ts) dùng chung dữ liệu tĩnh theo URL, tạo từng instance riêng. Trạng thái `builtin` dùng hình dựng sẵn, `glb` dùng bản đã nạp, `fallback` dùng hình dựng sẵn sau lỗi tải. Lỗi import đường dẫn lúc build cần sửa trước khi chạy game.

Để quay lại hình gốc, bỏ mục đăng ký và import tương ứng rồi build lại. Không đổi mã loại công trình trong ván.

## Quy trình nhận hình mới

Khi cần tạo ảnh bằng model, chuẩn bị prompt cho chủ dự án theo [AGENTS.md](../AGENTS.md). Ưu tiên một ảnh lưới, ghi rõ thứ tự ô, khoảng trống và nền. Chủ dự án gửi ảnh được tạo từ model đã chọn. Kiểm tra hình ở kích thước thật, trả prompt sửa các ô chưa đạt, sau đó tách PNG đạt yêu cầu và đóng gói. Các [prompt trước đây](../assets/ui/prompts.md) giúp đối chiếu phong cách. Giữ chữ tiếng Việt trong HTML để có thể đổi nhãn mà không phải tạo lại ảnh.
