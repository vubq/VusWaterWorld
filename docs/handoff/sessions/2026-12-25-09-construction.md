# Phiên 2026-12-25-09 · NPC thi công theo tiến độ

- **Trạng thái** `done`
- **Mốc Git** `dev` từ `f42ba81`, chưa commit hoặc push
- **Bản dev** `/opt/vuswaterworld-dev/releases/20261225-095225`
- **Tác nhân** Codex

## 1. Mục tiêu
- Người chơi chọn vị trí và người xây. Thể hiện tiến độ, trừ dần vật tư và quy định hình thái bắt buộc cho mọi model xây được.

## 2. Đã thực hiện
- Sửa `crates/simulation/src/{lib,construction,balance,crew,production}.rs`, `config/balance/default.toml`. Thêm công trường, đường đi, phân công, đổi người, hủy, thanh toán theo tiến độ và chuyển sang công trình hoàn thành. Sửa `crates/storage/src/lib.rs` để đọc ván cũ và ghi JSON 2.
- Trong `web/src` thêm `game/sites.ts`, `scene/{builder,sites}.ts`, `models/buildings/stages.ts`, `models/tools/hammer.ts`. Sửa `game/{types,placement}.ts`, `input/picking.ts`, `scene/{construction,raft,world}.ts`, `models/characters/survivor.ts`, `models/tools/index.ts`, `audio/cues.ts` và `main.ts`. Người di chuyển và đóng búa, cảnh dùng lại model theo loại và giai đoạn.
- Trong `web/src/ui` thêm `hud/sites.ts`, `styles/hud/sites.css`. Sửa `hud/{controller,layout,status}.ts`, `panels/{build,team}.ts`, `styles/index.css` và `styles/components/frame.css`. Có nhãn %, thẻ phân người, vật tư, danh sách công trường và xác nhận hủy.
- Cập nhật `AGENTS.md`, `docs/{assets,api,dev-admin,development,gameplay,testing}.md`, `docs/handoff/{STATE,INDEX}.md` và nhật ký phiên. Bổ sung kiểm thử `crates/simulation/tests/game.rs`, `crates/storage/src/lib.rs`, `tests/{client.test.mjs,models.py,smoke.py}`. Không xóa tệp.

## 3. Quyết định và ràng buộc
- Giữ công thức và ID cũ. Thời gian `build_ticks` mặc định 20/32/28/40 bước. Giá và thời lượng chốt lúc đặt, mỗi nơi một thợ. Dừng không mất tiến độ, hủy không hoàn vật tư. Ưu tiên công trường đặt trước khi thiếu hàng. Lối đi ưu tiên sàn trống, cho phép đi qua ô có thiết bị nếu đó là đường duy nhất.
- Mọi model xây được, kể cả GLB, phải đủ hình thái 0/10/50/80/100%. Chỉ công trình hoàn thành cấp hiệu lực. Cập nhật schema SQLite không cần thiết. Máy chủ cũ không đọc được JSON 2, phải kiểm tra bản sao trước khi quay lui.

## 4. Kiểm thử và xác minh
- `npm run check` đạt 12 kiểm thử client, 16 Rust, kiểm tra kiến trúc, TypeScript và Clippy. `npm run build` đạt, Vite cảnh báo kích thước gói Three.js.
- `tests/models.py` đạt cho mọi ID, hình học từng giai đoạn, sàn và GLB. `tests/smoke.py` đạt trên Chrome 1440×900, 390×844, 844×390. Đã chuyển kiểm tra âm thanh về trước khi tải lại vì lịch sử phát của trang bị xóa.
- Ván SQLite tạm cục bộ trên Chrome chạy từ đặt sàn đến hoàn thành máy lọc, xác nhận thông báo 100%. Thử chạm dừng và phân công lại ở 320×568, 390×844 và 844×390. Chưa thử điện thoại vật lý.
- `npm run deploy` sao lưu, kiểm tra bản sao 24 ván DEV và chuyển bản thành công. HTTP nội bộ khớp bản build. Chrome kiểm tra HTTPS ở 1280 và 390 px qua mạng riêng và Funnel công khai, chỉ GET, không có lỗi. Production giữ nguyên `20261224-233547`.

## 5. Còn dở
- Không còn việc dở.
