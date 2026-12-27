# Phiên 2026-12-27-87 · Bàn ghép tay và nồi ngưng tụ

- **Trạng thái**: `done`
- **Mốc Git**: `b8e2948` → chưa commit. Giữ nguyên báo cáo và log 86 đang ở cây làm việc.
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-102452`
- **Thời gian**: 2026-12-27 10:07–10:26 (+07)

## 1. Mục tiêu
- Làm vòng chế tác và sản xuất nước đầu tiên theo đề xuất kinh tế. Người chơi điều phối từng trạm, NPC tự mang đồ, làm việc và trả thành phẩm. Chỉ triển khai DEV.

## 2. Đã thực hiện
- Thêm `crates/simulation/src/production.rs`, `crates/simulation/tests/production.rs`. Chỉnh trong simulation các module `lib, catalog, balance, construction, crew, economy, lifecycle, orders, policy, salvage, tasks` và `tests/game.rs`. Thêm 2 công trình, 2 nghề và kỹ thuật, 3 vật tư, 4 công thức. Chỉnh `config/balance/default.toml`, `crates/{dev-admin/src/main,server/src/api,storage/src/lib}.rs` cho CLI, hợp đồng lệnh và di trú.
- Trong `web/src/` thêm `models/buildings/{crafting,still,joinery}.ts`, `models/props/salvage/crafted.ts`, `models/characters/animation/operate.ts`, `scene/stationWork.ts`, `vfx/stationSteam.ts`. Chỉnh `models/{buildings/stages,library/catalog,raft/starter,props/drift,characters/animation/actions}`, `scene/{world,construction,builder,crewMotion}` và `input/picking`. Bàn có 8 phần, nồi 9 phần, đều dùng bộ phận chung cho công trường và lúc hoàn chỉnh. So khoảng cách tâm chiếu khi thợ đứng cạnh trạm.
- Thêm `ui/canvas/production.ts` và SVG `crafting,still,salvage-sheet,salvage-coil,salvage-fuel`. Chỉnh `ui/assets/art`, `ui/canvas/{buildPlan,controller,deck,itemWindow,orderWindow,panels,rpgTabs,types,workCard,worksite}`, `game/{catalog,inventory,materials,placement,types}`, `audio/cues` và `main`. Lưới hình theo trạm, lệnh theo chân dung, trạng thái thiếu hàng, phân trang nghề ở màn thấp.
- Thêm `tests/production.py`, sửa `tests/{models,smoke,smoke_local}.py`, `tests/client.test.mjs`. Cập nhật tài liệu `docs/{api,assets,avatars,dev-admin,gameplay,hud,materials,testing}.md`, [ảnh điện thoại](../../water-order.png), STATE, INDEX và log này. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Giữ ID cũ. JSON 8 đọc 1–7, schema PostgreSQL 1 giữ nguyên. 15 mã hàng, 12 vị trí bảng trôi, thêm ID 12–14 chỉ từ chế tác. Lệnh lưu công thức, kiểm tra đối chiếu khi đọc. Khi thay công thức đang có cần di trú hoặc giữ phiên bản cũ cho mẻ dở.
- Hai ô theo +X, nồi phải còn một cạnh lấy nước. Mỗi trạm 1 lệnh 1–99 món. Bàn làm từng món, nồi dùng một bó cho tối đa 3 bình. Nhận đủ nguyên liệu của mẻ tại kho, vật tư nằm trên người hoặc ở trạm đến khi trả dần theo công. Khóa chỗ cho đầu ra. Giữ hàng chưa dùng, khay và tiến độ khi đổi thợ hoặc tạm dừng. Trả vỏ từ túi nếu trạm thiếu. Hạn mức vớt tính cả nước đang làm.
- Không thay trọng số trôi, không thêm trang bị, không cấp đồ vào tài khoản thật. Hai trạm và 3 bình đầu từ sàn có sẵn cần 10 ván tàu, 4 dây dù, 5 can nhôm, 3 vỏ và 114 công cơ bản.

## 4. Kiểm thử & Xác minh
- Trước thay đổi, chạy preflight bằng server đang chạy trên bản sao PostgreSQL DEV, đọc được 27 dữ liệu. `npm run check` cuối đạt TypeScript, kiến trúc, 20 kiểm thử client, 64 Rust (10 về sản xuất) và Clippy. Hai bài đánh dấu ignored chạy riêng bên dưới. `git diff --check` sạch.
- `npm run build` đạt, Vite cảnh báo chunk >500 kB. `python tests/models.py` và `python tests/avatars.py` đạt sau cập nhật dữ liệu mẫu JSON 8. Thử 15 silhouette, các mốc lắp, ẩn và khôi phục đồ hai tay, rig và GLB.
- `python tests/smoke_local.py --production` dùng PostgreSQL tạm và Chrome. Đạt 1280×800, 390×844, 844×390. Sửa lỗi chọn nhầm NPC cạnh nồi sau tải lại và thử lại. Giao 5 bình thành hai mẻ, tạm dừng, đổi người, tiếp tục, hủy lệnh và đặt xây thêm bàn trên PC. `python tests/smoke_local.py` đạt đăng nhập, tách tài khoản PostgreSQL, font, HUD 5 kích thước, 409, offline và khôi phục. Sau đó bổ sung tính hạn mức và kiểm thử Rust riêng.
- `node scripts/cargo.mjs test --release --locked -p simulation --test game salvage_balance_sweep -- --ignored --nocapture` đạt 64 × 30 ngày, không mất nhóm, tối thiểu 3 lương khô và 6 nước khi chỉ thu gom.
- `npm run deploy` trên dev đã backup, preflight server mới trên bản khôi phục đạt 27 dữ liệu, dịch vụ active. Curl nội bộ thử lại thành công sau restart. Đối chiếu HTTPS công khai với `web/dist/index.html` bằng cmp trùng khớp, GET /api/session ẩn danh trả null. Production giữ nguyên.

## 5. Còn dở & Bước tiếp theo
- Chờ chủ dự án thử và đánh giá nhịp sản xuất. Nước trôi vẫn đủ cho mô phỏng cơ bản, nồi là lựa chọn dự phòng. Chưa tự áp dụng các chuỗi khác trong báo cáo 86. Mobile thử bằng Chrome giả lập chạm. Chưa commit hoặc push thêm.
