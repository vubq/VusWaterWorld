# Phiên 2026-12-25-32 · Tay, chân và nét mặt mềm hơn
- **Trạng thái**: `done`
- **Mốc Git**: `10ceae2` → chưa commit
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-231837`
- **Tác nhân**: Vếc cùng các nhánh triển khai, đồ họa, tương thích và kiểm thử
## 1. Mục tiêu
- Giữ cơ thể người lớn, dáng đi và hoạt ảnh đứng đã duyệt. Bàn tay tròn không vẽ từng ngón, chân trần mềm và khuôn mặt nhẹ nét; không thêm đồ hoặc chi tiết trang trí.
## 2. Đã thực hiện
- `web/src/models/characters/body.ts`: lòng bàn tay thuôn thay các ngón tách; chân trần liền một khối có gót, mu và đầu bàn chân.
- `web/src/models/characters/sculpt.ts`: trọng số dọc trục trước–sau chỉ áp dụng cho chân trần; mặc định các phần khác vẫn dùng chiều cao.
- `web/src/models/characters/face.ts`: hàm/cằm bo nhẹ, mũi và miệng tiết chế, tai gọn hơn. Không đổi đỉnh đầu, mắt, chân mày, kiểu tóc và râu.
- `tests/avatars.ts`: kiểm tra lòng bàn tay, lòng bàn chân và trọng số mũi chân trên tám dáng. `docs/avatars.md` cùng STATE và INDEX cập nhật chỉ dẫn.
## 3. Quyết định & ràng buộc
- Vẫn giữ 55 xương và 14 điểm gắn để tương thích: ngón tay không còn điều khiển lưới bàn tay riêng; xương ngón chân vẫn uốn phần trước của lưới. Khớp cầm/nắm và giày không di chuyển.
## 4. Kiểm thử & xác minh
- `npm run check`: TypeScript, module, 13/13 JS, 16/16 Rust và Clippy đạt. `npm run build`: gói web `index-0IdRx890.js`, SHA-256 `b58a5727708389d658ce55aeb794987f1c65d39b9784cc73913a1d42065435b3`.
- `python3 tests/avatars.py` và `tests/models.py`: đạt. Chín bản xuất GLB vẫn nạp lại được, giữ 55 xương, 14 điểm gắn, clip đứng 6 giây và đi 0,8 giây.
- Đối chiếu hai giới × bốn thể hình: đường chân trụ vẫn ở y=0,004 trong sai số số học; không phát hiện da bàn tay xuyên hai bộ khởi đầu ở các tư thế đã lấy mẫu. Đồ cargo cũ của Minh ở tư thế ngồi vẫn có lúc cấn tay, nhưng độ sâu cấn lớn nhất của mẫu giảm từ 0,0113 còn 0,00585 đơn vị. Không sửa đồ mặc hoặc hoạt ảnh để xử lý vấn đề cũ.
- Đã đối chiếu hình WebGL của Minh, An và Hải ở góc trước, chéo, cạnh, sau và kích thước chơi. Mắt và vùng lắp tóc/mũ không đổi; mũi, tai và miệng gọn hơn, không thêm chi tiết.
- `python3 tests/smoke.py`: đạt trên Chromium ở 1440×900, 390×844 và 844×390; chỉ chạy `GAME_ENV=local`, loopback và SQLite ván thử mới. Đây là mô phỏng trình duyệt, không phải thử trên iPhone vật lý.
- Deploy DEV phiên 32 theo yêu cầu: dùng nguyên `index-0IdRx890.js` đã kiểm thử; hai tệp backend `server` và `dev-admin` không đổi. Tạm dừng DEV nhẹ để sao lưu nhất quán, xác minh 25 ván trên bản sao riêng (không thử trên DB gốc), đổi gói, bật lại dịch vụ + HTTPS. Đối chiếu 13/13 tài nguyên phục vụ qua HTTP nội bộ và HTTPS, đều trùng byte nguồn. 25 ván và băm tổng hợp hàng save trước/sau giữ nguyên, DEV PID 1522704, NRestarts=0; production giữ nguyên release, tài nguyên và PID.
## 5. Còn dở
- Hoàn tất và deploy DEV bản đã thử. Không commit, push hoặc deploy production. Chờ chủ dự án xem trực tiếp.
