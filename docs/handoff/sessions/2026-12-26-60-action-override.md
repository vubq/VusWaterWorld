# Phiên 2026-12-26-60 · Trang bị và đạo cụ theo hành động

- **Trạng thái**: `done`
- **Mốc Git**: `f4cca5f` → chưa commit, gồm thay đổi local phiên 57–60
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-190820`

## 1. Mục tiêu
- Tách trang bị cầm tay và đạo cụ hoạt ảnh. Đổi hoặc ngắt việc phải trả đúng đồ, giữ nguyên quần áo và dữ liệu.

## 2. Đã thực hiện
- Tạo `web/src/models/characters/animation/actions.ts` điều phối hành động và hiển thị trang bị từng tay. Sửa `web/src/models/characters/survivor.ts` để gắn lớp này sau tư thế nền và bơi. Thêm `setHandEquipment` cho rig dựng bằng code.
- Từ `animation/net.ts` tách `boarding.ts` cho chống mạn, `deckWork.ts` cho nhặt, vận chuyển và giao, `cargo.ts` cho model hàng, `grasp.ts` cho ngón tay. Tạo `hammering.ts` dùng búa sẵn có ở pha ép ván khi thi công thực sự. Giữ nguyên clip xuất GLB.
- Sửa `web/src/scene/crewMotion.ts` và `raft.ts` để chuyển `ActionMotion`, cập nhật hủy việc cùng tick và chạy chu kỳ thi công theo đồng hồ mô phỏng.
- Sửa `tests/models.py`, `AGENTS.md`, `docs/{avatars,assets,development,testing}.md`, `docs/handoff/{STATE,INDEX}.md` và tạo log phiên này.

## 3. Quyết định & Ràng buộc mới
- Chỉ đổi hiển thị nhóm cha của trang bị, không đổi trạng thái riêng của model. Đạo cụ tạm tự ẩn khi chuyển hành động. Lưới vẫn yêu cầu cả độ ngập và chuyến vớt đồ. Các hành động tương lai khai báo rõ từng tay trong `actions.ts`.
- Giữ khóa trang bị, không đổi dữ liệu, nghề hay gameplay. Model GLB nhập ngoài cần liên kết rig thủ công.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt 17 kiểm thử client, 28 Rust, TypeScript, kiến trúc và Clippy. `npm run build` đạt với cảnh báo chunk >500 kB. `git diff --check` sạch.
- Chrome chạy `tests/models.py` đạt cả ba NPC, chuyển việc, thay và tháo đồ khi bơi, hủy cùng tick, nhịp búa và chờ vật tư. `tests/avatars.py` đạt rig, trang phục, tư thế và xuất nhập GLB nam nữ.
- `tests/smoke_local.py` đạt trên DB cô lập, kiểm tra 1440×900, 390×844, 844×390, 320×640, 667×375 và phục hồi lỗi. Đã xem 8 khung hình thi công và bốn trạng thái dùng móc thử trên rig bằng Chrome. Ảnh minh họa nằm trong ~/Pictures ngoài Git.
- `npm run deploy` sao lưu và xác minh 27 ván DEV. Probe đầu chờ dịch vụ khởi động. `bash /tmp/vww60/live` đạt HTTPS DEV 1280×800, 390×844 và 844×390. Chưa thử điện thoại vật lý.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Chưa commit, push. Production giữ nguyên.
