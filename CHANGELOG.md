# Lịch sử Thế giới nước vô tận của Vũ

Các mốc dưới đây cùng thuộc phiên bản workspace Rust 0.1.0. Ngày ghi theo lịch dự án. Xem [lộ trình](docs/roadmap.md) cho các tính năng chưa triển khai.

## 2026-12-28 · Cơ chế gặp và chiêu mộ người trôi dạt (Gacha) & phân trang nhiều dân (DEV)

- Thêm luồng người trôi dạt độc lập trên mặt biển với 2 cụm 3D đồng bộ chuẩn đồ họa hiện tại (**Đảo nổi nhỏ** bán hiện thực hai lớp nổi/chìm chuẩn phiên 71 và **Mảnh bè trôi** dùng chung atlas `timber.ts` phiên 114) chở người sống sót vẫy tay, có bọt sóng riêng, ghim Hải đồ và thao tác chạm chọn trực tiếp.
- Triển khai hệ thống hạng `C / B / A / S` (trọng số phía máy chủ kèm bảo hiểm chuỗi), tên Latin đa văn hóa, diện mạo 3D + chân dung SVG procedural đồng bộ, thưởng kinh nghiệm (`+0%..+60% XP`) và 9 đặc điểm có hiệu lực thật; chỉ cho **Thu nhận** khi còn chỗ ở Lều đôi hoặc chọn **Bỏ qua** để trôi tiếp.
- Mở rộng trần dân số lên 24, nâng định dạng bản lưu JSON 12 tương thích ngược bản 1–11 và bổ sung phân trang tại chỗ cho **Thành viên**, **Người hướng dẫn**, **Công trường** và **Trạm sản xuất** trên cả PC lẫn mobile.

## 2026-12-28 · Lều đôi dùng chung và dân số trên thanh HUD chính (DEV)

- Thêm Lều đôi (`2×2`, 2 chỗ ngủ dùng chung, hồi mệt nhanh hơn 10%, xoay 90°); dựng đồng bộ dầm kê gỗ dầm nước, hai sạp ván tàu, khung chữ A chằng dây gai 3 tao, vải buồm dệt khâu dọc sờn muối và bản vẽ nét mực Hải đồ.
- Đưa chỉ số dân số / tổng sức chứa (`3/0`, `3/4`,...) lên thẳng thanh tổng quát trên cùng của HUD chính (chạm để mở Thành viên), tách khỏi trạng thái đang ngủ cục bộ trong cửa sổ từng lều.

## 2026-12-28 · Đồng bộ model bè, trạm, vật tư và kiện trên DEV

- Nâng cấp sàn, phao bè, kho, kệ và 6 công trình thiết bị sang thớ gỗ, kim loại, tre và dây bện tận dụng với pháp tuyến mượt chọn lọc và đủ mốc thi công.
- Dựng lại nhóm vật tư chế tác/thu gom, tách riêng 4 dáng kiện kín trên biển và đồng bộ 15 biểu tượng, hình minh họa trong HUD.
- Thêm bóng tiếp xúc định hướng dưới trạm, quầng sáng ấm ban đêm dưới bếp và nồi đang đốt cùng bọt nước quanh phao lưới mạn.

## 2026-12-27 · Chuyển động vật tư trên DEV

- Vật trôi đi tiếp từ vị trí đang thấy khi phản hồi trễ hoặc trả nhiều bước một lần.
- Giữ khoảng cách giữa các vật lúc vào tầm vớt và khi trôi qua đuôi bè.

## 2026-12-27 · Bè vượt qua vật tư trên DEV

- Vật tư từ phía trước và hai sườn trôi qua mũi, men theo mạn hoặc đi xa ngoài tầm. Lưới góc đuôi có thể đón món lọt qua.
- Hiển thị nhiều đợt từ xa theo đồng hồ biển. Thu phóng không làm hàng lao nhanh về bè.
- Cập nhật phép đo thu gom, vận hành trạm và mở bè trên Info.

## 2026-12-27 · Vật tư đi qua mép màn hình trên DEV

- Vật tư mới trôi vào từ ngoài khung hình. Món bị bỏ lỡ vẫn nổi cho tới khi trôi khuất.
- Giữ nguyên thời gian vớt khi xoay và thu phóng trên PC và điện thoại.

## 2026-12-27 · Vật trôi và lưới bốn cạnh trên DEV

- Vật tư dạt theo dòng nước, gió và vận tốc riêng. NPC chọn điểm đón, lối xuống và lối về theo cạnh bè.
- Chọn hai ô neo để đặt hoặc chuyển lưới ra mũi, đuôi và hai mạn. Lưới còn chỗ đầu tiên chạm vật hợp lệ sẽ giữ hàng.
- Cập nhật số đo thu gom, vận hành trạm và mở bè trên Info.

## 2026-12-27 · Lưới chạm nước trên DEV

- Kéo dài lưới, để phao nổi theo sóng và thả phần lưới chìm xuống biển. Khi mở sàn cần chừa vùng nước 2×2 phía trước.
- Đồng bộ tầm bắt với phao và đo lại thu gom, sản xuất cùng quá trình mở bè.

## 2026-12-27 · Vật chạm lưới trên DEV

- Bắt theo mép vật và đường trôi, kể cả vật liên kết. NPC ngừng đuổi khi lưới bắt được món, vẫn giữ hàng đã nhặt.
- Sửa lưới và cần tre xuyên mạn bè. Vật tư mắc lưới nằm ngoài phao gỗ.
- Cập nhật Info với số đo sau khi áp dụng tỉ lệ model và chạy lại các phép thử thu gom, trạm và bè khởi đầu.

## 2026-12-27 · Tài khoản thử trên DEV

- Hỗ trợ mã rút gọn do chủ game đặt riêng trên DEV có cấu hình. Bản chơi chính giữ nguyên mã dài.
- Info ghi cách chọn bè từ 384 lượt và kết quả chạy tiếp sau khi tải lại.

## 2026-12-27 · Giữ chỗ cho nước và khẩu phần trên DEV

- Kho giữ ô cho chồng đầu tiên của mỗi loại, ưu tiên nước nếu chỉ còn một chỗ và thiếu cả hai. Lưới, trạm và lệnh tháo cũng tính phần dự trữ.
- Ô trống có khóa mở được chi tiết. Kho báo khi cần giải phóng chỗ. Info so sánh 768 lượt mô phỏng.

## 2026-12-27 · Cải tạo bè trên DEV

- Xoay bàn và nồi, giao người chuyển công trình hoặc tháo để thu hồi vật tư. Kiểm tra lối đi, kết nối sàn và sức chứa.
- Lắp kệ để kho tăng từ 50 lên 75 ô. Định dạng 11 lưu hướng, kệ và tiến độ chuyển.
- Info bổ sung hướng dẫn cải tạo và so sánh 384 lượt thử gián đoạn tiếp tế.

## 2026-12-27 · Thu gom ở mạn bè trên DEV

- Thêm mắt lưới rách, phao vướng lưới, bó tre buộc, hòm ngư cụ và hai công thức tháo dỡ.
- Xây lưới 2×1 để hứng bốn vật nhẹ. Người thu gom dỡ và chuyển hàng về kho.
- Info có hướng dẫn, chi phí và kết quả so sánh số chuyến bơi khi đặt lưới.

## 2026-12-27 · Tài khoản và PostgreSQL trên DEV

- Chuyển 27 hành trình sang PostgreSQL, đối chiếu từng bản lưu và thử khôi phục từ bản sao.
- Chủ game cấp mã riêng cho từng người. Mở lại trang và chọn **Vào game** để tiếp tục khi còn phiên.
- Màn đầu có ô mã với con trỏ ngang, dấu phân nhóm và nút hiện mã giữ vị trí đang sửa.

## 2026-12-27 · Điều phối nhân vật và dự trữ vật tư trên DEV

- Chọn ca làm và mức ưu tiên từng nghề trong khung nhân vật. NPC cân nhắc thời gian đón vật trôi và chia nhau hai mạn bè.
- Tách hồi sức ngắn hạn với giấc ngủ. Mưa lớn, thời gian bơi và thương tích ảnh hưởng tới hiệu suất làm việc.
- Kho đồ cho phép đặt quy tắc thu gom cho 11 loại vật tư, kể cả khi kho đã hết món đó. Ván cũ giữ nguyên đồ và nghề chính khi nâng lên JSON 7.

## 2026-12-27 · Bè trôi, rẽ nước theo SDF và vật tư trôi qua hai mạn trên DEV

- Khóa đáy biển, bãi cạn, mảng màu nước sâu và vệt sáng đáy (`caustics`) cùng gốc tọa độ với cảnh quan năm vùng ([water.frag.glsl](web/src/terrain/ocean/water.frag.glsl), [optics.glsl](web/src/terrain/ocean/optics.glsl)); đồng bộ nhịp trôi cảnh `0,39` ô/bước, dòng mặt nước (`90%` + gió), bọt trôi ngoài khơi ([detail.ts](web/src/terrain/ocean/detail.ts)), sóng Gerstner 3D ([waves.ts](web/src/terrain/ocean/waves.ts)), đàn cá ([wildlife.ts](web/src/scene/wildlife.ts)) và rong Vườn Rong ([material.ts](web/src/models/props/seascape/material.ts)).
- Thêm trường vệt rẽ nước theo SDF thân bè ([wake.ts](web/src/terrain/ocean/wake.ts), [foam.glsl](web/src/terrain/ocean/foam.glsl), [trails.ts](web/src/terrain/ocean/trails.ts)) dựng lại mỗi khi mở rộng sàn — nhấn bọt đón nước phía mũi `−X` và vệt nước khuấy bám chính xác mọi hình dạng bè (vuông, chữ thập, cầu tàu, góc lõm), kèm đoạn quay [docs/raft-drift.mp4](docs/raft-drift.mp4).
- Chuyển vật tư trôi qua hai mạn theo nhịp bè trong Rust ([salvage.rs](crates/simulation/src/salvage.rs)): vận tốc `30–34 cm/bước`, sinh trước mũi, hết quyền chọn/thu khi vượt mép sau sàn `1,5` ô (lỡ nhường chỗ sau `6` bước, vớt sau `48` bước), NPC bơi đón theo vận tốc và giữ hàng đã vớt khi mất mục tiêu; [drift.ts](web/src/scene/drift.ts) nội suy theo hải trình và tách món đã tuột khỏi vùng bấm.

## 2026-12-26 · Nâng cấp 12 model vật tư và atlas chất liệu chung trên DEV

- Thêm atlas chất liệu procedural `512×512` dùng chung ([material.ts](web/src/models/props/salvage/material.ts)) gồm 10 bề mặt (thớ gỗ, dây gai bện, nhôm xước gỉ, giấy bạc, nhựa/xốp, vân tre/rong, vải buồm, đá bọt, vòng gỗ) và bộ dựng lưới bo mượt có chỉ mục `SalvageMesh` ([shapes.ts](web/src/models/props/salvage/shapes.ts)) có đổ bóng tiếp xúc và vệt ẩm mép nước.
- Dựng lại toàn bộ 12 model vật tư (`plank`, `cord`, `can`, `ration`, `canteen`, `recorder`, `bamboo`, `empty`, `foam`, `kelp`, `sailcloth`, `pumice`; `488`–`1.460` tam giác/món, `maxR <= 0.419`) đồng bộ mỹ thuật với bản đồ bán hiện thực, bè/kho cấp 1 và 12 biểu tượng HUD `salvage-*` mà không tăng draw call (`32–33` calls, `49 FPS` PC / `54 FPS` mobile trên Intel UHD).
- Cập nhật bảng đối chiếu [docs/materials.png](docs/materials.png), tài liệu [docs/assets.md](docs/assets.md) và mở rộng kiểm thử `tests/models.py` khóa chặt vật liệu dùng chung, bề mặt mượt và chỉ mục đỉnh.

## 2026-12-26 · Chất liệu vân gỗ bè và bảng màu kho cấp 1 trên DEV

- Thêm texture vân gỗ, mặt cắt và dây buộc sinh bằng code (`web/src/models/construction/timber.ts`, `512×1024`) dùng chung với chiếu UV và đổ tối tiếp xúc theo đỉnh trong [geometry.ts](web/src/render/geometry.ts); gộp sàn bè còn 3 lượt vẽ `InstancedMesh` và đồng bộ khóa cache thi công theo tọa độ `(x, z)`.
- Tách mái kho cấp 1 hai lớp chồng mí kèm nẹp tròn và dây đôi sang [storageRoof.ts](web/src/models/buildings/storageRoof.ts), nâng chi tiết vách, cột, thùng ván ([storage.ts](web/src/models/buildings/storage.ts), [crate.ts](web/src/models/props/crate.ts)) mà vẫn giữ nguyên 8 mốc lắp và kích thước vùng cản.
- Tinh chỉnh bảng màu sàn mật ong, gỗ mạn sẫm, mái nâu đỏ và dây kem giúp nhà kho tách rõ khỏi nền ván, kèm ảnh đối chiếu [raft-timber.jpg](docs/raft-timber.jpg) và [raft-colors.jpg](docs/raft-colors.jpg).

## 2026-12-26 · Cảnh quan năm vùng biển trên DEV

- Làm lại [năm vùng biển](docs/seascapes.jpg) với bãi cạn, rừng ngập, tàn tích công nghiệp, thảm rong và rạn san hô. Các cụm cảnh chừa luồng để NPC bơi vớt vật tư.
- Nối phần chìm và phần nổi, điều chỉnh màu nước, khúc xạ và bọt quanh cây, đá và phế tích.
- Chốt [chuẩn mỹ thuật bản đồ](docs/assets.md#cảnh-quan-vùng-biển) với ảnh góc rộng và cận cảnh làm mốc cho các vùng sau.

## 2026-12-26 · Kho đồ Cấp 1 mái ván gọn và lối đi sát mạn trên DEV

- Dựng lại **Kho đồ Cấp 1 (`2×2`)** gọn hơn với mái ván hai dốc chằng dây dù khớp công thức (`10 ván tàu + 4 dây dù`, không bạt/hình trang trí), giữ đủ 8 mốc lắp và đồng bộ minh họa/mô tả trong [storagePlan.ts](web/src/ui/assets/storagePlan.ts), [depot.ts](web/src/ui/canvas/depot.ts) và [docs/depot.jpg](docs/depot.jpg).
- Dùng chung kích thước vùng cản `depotHalf` (`1,24 × 1,10` ô) cho va chạm, cọc quây và vùng bấm, chừa dải đi mỗi bên `0,38` ô theo X và `0,45` ô theo Z.
- Cập nhật [builder.ts](web/src/scene/builder.ts) và [crewMotion.ts](web/src/scene/crewMotion.ts) giúp NPC lách sát mép kho mượt mà kể cả khi lên xuống mạn bè hoặc đặt kho sát nhau; bổ sung quy tắc khớp vật liệu công trình trong [AGENTS.md](AGENTS.md).

## 2026-12-26 · Vật tư sau lũ, 12 model/icon trôi và chống chồng lấn trên DEV

- Chuyển vật trôi sang 11 món đặc thù hậu Đại Hồng Thủy phân bổ theo 5 vùng biển (cộng bình rỗng trả lại sau khi uống), kèm 12 model 3D (`web/src/models/props/salvage/`), 12 icon SVG `salvage-*` và bảng sinh theo hạt giống (`drift_seed`, JSON 6).
- Cập nhật công thức cân bằng mới (`4 ván + 1 dây` cho sàn bè, `2 ván + 1 can + 3 hộp dữ liệu` cho giải mã tín hiệu), hỗ trợ CLI DEV quản lý đủ 12 mã vật tư và ghi quy tắc thiết kế chuỗi nguyên liệu trong [docs/materials.md](docs/materials.md) và [AGENTS.md](AGENTS.md).
- Ngăn vật trôi xuyên qua nhau ở cả máy chủ và hiển thị: giữ khoảng cách tâm tối thiểu `110 cm` theo dòng trong Rust (`salvage.rs`), tách vật sau sóng trong `scene/drift.ts` và bỏ nội suy khi đổi ID vật mới.

## 2026-12-26 · Vật trôi đơn và hoạt ảnh theo hành động trên DEV

- Mỗi vật trôi cho một món. NPC nhặt sát mạn hoặc bơi vớt, gom tối đa ba món mỗi chuyến rồi giao về kho.
- NPC bước qua phao trước khi xuống nước, giăng lưới mềm khi vớt và chống tay để leo lên bè.
- Tách đạo cụ theo hành động khỏi trang bị. Búa chỉ hiện khi gõ, lưới chỉ hiện trong chuyến vớt dưới nước.

## 2026-12-26 · Kho đồ Cấp 1 (2×2) và hệ ô chứa 50 ô / 99 mỗi ô trên DEV

- Gỡ toàn bộ vật thể khởi đầu cũ (lều, luống rau, bếp lửa, thùng/hòm rải sẵn) và khởi tạo bè 5×5 với **1 Kho đồ Cấp 1** rộng **4 ô bè (`2×2`)** đặt ở khu trung tâm.
- Bổ sung công trình **Kho đồ Cấp 1** (`10 gỗ, 4 dây thừng`, `40` công, `8` mốc lắp không đinh trong `storage.ts`, cọc/dây quây và ngắm đặt `2×2`) vào danh mục **Xây dựng**.
- Chuyển kho chung sang **hệ ô chứa**: mỗi Kho Cấp 1 mở thêm **`50 ô`** (`2 kho = 100 ô`), **mỗi ô tối đa `99`** đơn vị và tự tràn sang ô trống tiếp theo; bảng **Kho đồ** hiển thị lưới 5 cột phân trang (`25 ô/trang`), xem từng ô `n / 99` và tổng kho khi tràn nhiều ô.
- Chạm trực tiếp vào Kho đồ trên bè mở bảng thông tin (giới thiệu, sức chứa ô thực tế, nút **Mở kho** và nút **Nâng cấp** tạm khóa); tương thích ngược toàn bộ ván cũ trên DEV.

## 2026-12-26 · Thu gom, thi công và giao diện nhân vật trên DEV

- NPC tự vớt hoặc bơi đón vật trôi, mang hàng và khẩu phần trong túi rồi giao vật tư về kho. Hai nghề hiện có là thu gom và xây dựng.
- Xem từng người trong khung 3D với các tab chỉ số, túi, kỹ năng và sinh hoạt. Năm ô trang bị đang khóa.
- Chạm ô hình để xem vật phẩm hoặc mẫu xây. Chọn Đặt xây để ngắm ô, điều thợ vận chuyển và lắp vật tư theo tiến độ.
- Bổ sung [quy chuẩn HUD và thao tác](docs/hud.md) kèm ảnh trong game cho PC và điện thoại.

## 2026-12-26 · Mở rộng tỷ lệ ô bè, căn giữa theo lưới và dẫn đường tránh vật cản

- Áp dụng tỷ lệ thực thể đồng bộ (`entityScale = 0.7`, `driftScale = 0.8` trong `web/src/render/scale.ts` cùng `Model.scoped()` trong `geometry.ts`, nới zoom tối đa lên `2.35`) giúp 1 ô bè rộng hơn `~1,43×` mỗi cạnh (`~2×` diện tích) so với nhân vật và công trình, chừa khoảng hở thoáng quanh mọi công trình mà vẫn giữ nguyên lưới sóng/nổi và 100% tương thích save cũ.
- Chuẩn hóa quy ước căn giữa theo cụm ô `footprintCenter(x0, z0, W, D)` (`web/src/models/raft/starter.ts`, `docs/assets.md`): lều `2×2` tại `(-1.5, -1.5)`, luống rau `2×1` tại `(1.5, -2.0)`, bếp lửa và 6 thùng/hòm `1×1` đúng tâm từng ô, dùng chung bóng tiếp xúc và hộp va chạm.
- Nâng cấp dẫn đường tránh công trình & vật cản 2 lớp: tìm đường có trọng số trong `crates/simulation/src/construction.rs` vòng qua công trình, công trường khác và đồ khởi đầu; `web/src/scene/builder.ts` điều chỉnh cự ly đứng thi công và lách mượt trên mép ván (kể cả cầu 1 ô) không xuyên vật thể, kèm kiểm thử tự động trong `crates/simulation/tests/game.rs` và `tests/animation.ts`.

## 2026-12-26 · Hoạt ảnh thi công tay không (Build)

- Bổ sung mô-đun hoạt ảnh thi công tay không `Build` (`2,4 giây`, không cầm dụng cụ) trong `web/src/models/characters/animation/build.ts` với 4 nhịp bất đối xứng (căn đặt, kéo dây trái/phải, ép chặt), tự cúi thấp hơn cho sàn bè và hạ tay nghỉ khi chờ vật tư, giữ hai chân trụ bám sàn bằng IK (`walk.ts`).
- Tích hợp xuất clip `'Build'` (`144` khung hình @ 60 fps) trong `tests/animation.ts` và `scripts/avatars-blender.py`, bổ sung kiểm thử `checkBuild` trên đủ 8 thể hình và hỗ trợ ưu tiên clip `'Build'` cho model GLB nhập ngoài.

## 2026-12-26 · HUD Canvas Hải đồ gỗ ấm, lưới icon ít chữ và lật trang mượt

- Chuyển toàn bộ HUD sang vẽ trực tiếp trong cùng canvas Three.js bằng atlas động 1 lượt vẽ (`web/src/render/canvasUi.ts`, `web/src/ui/canvas/`), gỡ bỏ các module/CSS HUD DOM cũ.
- Thiết kế lại giao diện theo phong cách **gỗ mật ong – đồng – giấy kem – mực nâu `#3d271d`**, vẽ lại 23 icon SVG sinh tồn, khôi phục la bàn 32 vạch xoay kim và bản đồ biển minh họa `chart.svg` có 3 ghim chạm trực tiếp; ưu tiên lưới icon/chip và 1 khung chi tiết đáy bảng.
- Bổ sung thanh lệnh 5 nút tròn, cơ chế lật trang thay cuộn (nút, vuốt ngang, phím), hiệu ứng giữ tiêu đề/co giãn thân bảng mượt (`175 ms`, tôn trọng giảm chuyển động) và sửa `deck.updateMatrixWorld(true)` trong `preview()`.

## 2026-12-25 · Hoạt ảnh Idle và Walk mượt cho nhân vật trên bè

- Tách bộ hoạt ảnh `Idle` (6 giây) và `Walk` (0,8 giây) trong `web/src/models/characters/animation/` (`idle.ts`, `walk.ts`), phối hợp nhịp thở, chớp mắt, chuyển tư thế, xoay góc ngắn và bám sàn theo quãng đường khi di chuyển/bo góc/đổi công trường (`builder.ts`, `motion.ts`, `survivor.ts`), hỗ trợ phát `Walk` cho cả GLB nhập.
- Hỗ trợ xuất cục bộ 2 clip `Idle`/`Walk` ra `.glb`/`.blend` qua [tests/avatars.py](tests/avatars.py) & [scripts/avatars-blender.py](scripts/avatars-blender.py) cùng kiểm thử [tests/animation.ts](tests/animation.ts); loại thư mục xuất tham khảo `assets/characters/` (`.glb`, `.blend`, `.webp`, `.mp4`) khỏi Git để giữ repo nhẹ.

## 2026-12-25 · Hệ thống nhân vật 3D tách lớp, 8 thể hình và tủ trang phục cơ bản

- Xây mới hệ thống nhân vật 3D low-poly cho cả hai giới trưởng thành mặc đồ lót với **55 xương** và **14 điểm gắn**, gồm 4 thể hình mỗi giới (`slim / standard / athletic / broad`), 8 màu da, 8 màu tóc, 12 kiểu tóc, 4 kiểu râu (+ không râu) và 6 nét mặt, đồng bộ bảng màu với chân dung SVG Hải đồ.
- Tách lớp **19 món trang phục theo 8 vị trí hiển thị** và 5 bộ mẫu (Minh, An, Hải, hoa tiêu, trinh sát); dùng chung đường vai mềm `shoulderCap` cho cả thân và áo, tạm để trống hai tay ở mọi nghề (giữ sẵn model dụng cụ & `mountTool` cho giai đoạn sau).
- Bổ sung bộ kiểm thử ngoại hình/vai ([tests/avatars.ts](tests/avatars.ts), [tests/avatars.py](tests/avatars.py)), kịch bản xuất GLB/Blender ([scripts/avatars-blender.py](scripts/avatars-blender.py)) cùng tệp đối chiếu trong `assets/characters/` (mobile giả lập `390×844` DPR 2: `26` calls / `94.2k` tris).

## 2026-12-25 · Bè Cấp 1 gỗ vớt buộc dây gai, gỗ phao liền thân và lộ trình nâng cấp bè

- Nâng cấp sàn Bè Cấp 1 sang `4` làn ván gỗ vớt so le tự nhiên (`0.875–0.995`), bỏ hoàn toàn đinh sắt và buộc bằng `8` cụm dây gai đôi đầm tay lệch nhịp mỗi ô (`y <= 0.0038`, khớp `4 gỗ + 1 dây + 0 kim loại`), đà dọc rộng `0.22` kín khe biên `±0.50` (mobile `390×844` DPR 2: `29` calls / `83.8k` tris).
- Tách gỗ phao mép `raft/floats` liền thân `10` cạnh (xóa vết chia đốt `1m`, góc lõm kín khít), `raft/floatCaps` mặt cắt `5` vòng gỗ ở đầu mút góc ngoài và `raft/lashings` (`1` cụm dây `3` tao + dây neo chéo dưới sàn).
- Ghi nhận lộ trình nâng cấp cấp độ bè (Cấp 1 gỗ vớt buộc dây → Cấp 2 trồng cây, xưởng gỗ xẻ ván chuẩn, chế tạo đinh → Cấp 3+ gia cố kim loại) và chuẩn mỹ thuật *High-Craft Stylized Low-Poly Diorama* trong tài liệu.

## 2026-12-25 · Nâng cấp bè ghép Low-Poly vát mép và đai gỗ phao không scale

- Nâng cấp sàn `3` ván thuần Low-Poly trên nền `87dcdc3` (`8` mặt vát mép tông gỗ mật ong/tuyết tùng, cụm vân `3` thanh, đà dọc `2` tầng kèm nẹp ngang và `6` đinh sắt/đồng hai tông `y <= 0.0038`), giữ nguyên `8` mốc thi công và khóa GLB.
- Đưa thân gỗ phao mép về dáng trơn gọn màu hổ phách sáng ấm kèm mặt cắt `5` vòng gỗ nối khít cạnh thẳng; tách riêng `raft/lashings` (`1` `InstancedMesh` không scale) gồm `2` đai dây đôi vát mép mỗi cạnh để hết co/dãn méo ở góc và ô mở rộng.

## 2026-12-25 · Bè gỗ nổi ghép so le, viền mạn kín và căn sóng bọt

- Chuyển sàn bè gốc và ô mở rộng sang mô-đun `1×1` dùng chung (`6` đoạn ván ghép so le, `8` đinh sắt/đồng nhỏ gọn, `2` thân gỗ tròn nổi bên dưới), atlas vân gỗ `16` dải `1024×2048` kết hợp `MeshStandardMaterial` tông mật ong/thông sáng ấm và biến thiên theo từng ô.
- Dựng động viền mạn bọc kín cả `4` cạnh tiếp giáp mặt nước (`±Z` và `±X`) bằng thân gỗ phao liền mạch, mộng đà gỗ tối, dây gai bện `3` tao và trụ chốt góc bát giác có dây chữ X.
- Sửa hướng mặt lưới viền mạn để bỏ lỗi lộn mặt/dây lơ lửng, đồng thời bù lệch mép sóng và vệt bọt trắng (`water.frag.glsl`, `trails.ts`) ôm đúng mặt ngoài thân gỗ; tách lan can, cột buồm/cờ, thang, phao cứu sinh làm phụ kiện xây thêm sau này.

## 2026-12-24 · Tách DEV và PRODUCTION

- Tách nhánh, dịch vụ, dữ liệu và quy trình phát hành. Thêm backup, migration và phiên bản định dạng lưu.
- Tách bảng giá, sản lượng vớt, thời gian và tốc độ làm việc sang TOML. DEV hỗ trợ ghi đè riêng ngoài Git.
- Thêm công cụ dòng lệnh DEV để cấp tài nguyên, mở công nghệ và thử nghiệm từ snapshot của từng ván.

## 2026-12-24 · Font Baloo 2 + Signika và tinh chỉnh HUD

- Chuyển cặp font sang **Baloo 2 Variable** (tiêu đề bảng, đầu mục nhật ký) và **Signika Variable** (HUD, số liệu, nhãn), gỡ gói Fraunces/Nunito cũ và chỉ đóng gói tập `vietnamese` + `latin` (~97 KB).
- Sửa căn chỉnh thanh đặt công trình (`#placing`), tránh trùng tooltip menu dưới, căn lại huy hiệu cảnh báo trên chân dung, bỏ nền thừa sau khung `rail.svg` và giữ lưới kho đồ 3 cột trên màn hẹp (`6f1e2be`).

## 2026-12-24 · Giao diện theo nét vẽ Hải đồ · `59f75c8`

- Chuyển icon, chân dung, tám cảnh tiêu đề, khung và nút sang [SVG và TypeScript](docs/assets.md#thay-hình-hud). Kim la bàn xoay độc lập với mặt số.
- Tinh giản chữ trên HUD và các bảng quản lý: thanh menu dưới chỉ giữ icon lớn kèm tên khi trỏ hoặc nhấn giữ, bỏ tiêu đề thừa ở mục nhiệm vụ, dùng icon và chỉ số cho Xây dựng, Thành viên, Hải đồ, chuyển Kho đồ và Nghiên cứu sang lưới chọn kèm khung chi tiết.
- Ghép font **Fraunces Variable** (nét mềm cho tiêu đề bảng và mục nhật ký) với **Nunito Variable** đã cân lại thang độ đậm, bỏ các tập ký tự Cyrillic không dùng.
- Bổ sung [tài liệu bối cảnh, cốt truyện và định hướng thiết kế](docs/world.md).
- Kiểm thử hình SVG, chân dung, tooltip nhấn giữ, chọn mục chi tiết và chuyển động của kim la bàn trong trình duyệt.

## 2026-12-24 · Giao diện hàng hải và âm thanh · `aa06b02`

- Thêm khung gỗ chín phần, nền nút, biểu tượng, chân dung theo trạng thái và minh họa tiêu đề. Tách nguồn PNG và bản WebP dùng trên web, thêm lệnh `npm run pack:ui`.
- Cập nhật thanh tài nguyên, cảnh báo, phân công, kho đồ, xây dựng, nghiên cứu, nhiệm vụ, nhật ký, hải đồ và bố cục cảm ứng.
- Thêm phản hồi khi chọn nhân vật, vớt đồ, xây sàn và nghiên cứu. Thêm chín hiệu ứng âm thanh, chỉnh âm lượng và lưu tùy chọn theo trình duyệt.
- Bổ sung kiểm thử giao diện, lưu ván, âm thanh và kiểm tra các hình ghép. Sửa quyền đọc web tĩnh khi phát hành bằng tài khoản có umask hạn chế.
- Giữ nguyên luật Rust và định dạng ván của mốc biển. Bổ sung [tài liệu toàn dự án](README.md#tài-liệu-dự-án) và [quy trình nhận ảnh](AGENTS.md).

## 2026-12-24 · Mặt biển và thời tiết · `98ae4ef`

- Nâng cấp sóng, bọt nước, phản chiếu, khúc xạ, độ nổi của bè, thời tiết và tương tác nước khi thu phóng.
- Bổ sung kiểm thử độ ổn định của bè, camera và hiệu ứng trên biển.

## 2026-12-24 · Ván sinh tồn đầu tiên · `87cac56`

- Thiết lập game web chơi đơn với Rust, SQLite, Three.js và WebGL2. Tách model khỏi địa hình, hỗ trợ liên kết GLB thủ công.
- Có ba thành viên, hệ thống nhu cầu và nghề, thu thập, mở rộng bè, nghiên cứu, di chuyển giữa các vùng và lưu ván.
