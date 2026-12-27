# Phiên 2026-12-27-108 · Vật tư trôi so với bè

- **Trạng thái**: `done`
- **Mốc Git**: `12fe76c` → `2c9a074` + commit bàn giao
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-224428`
- **Tác nhân**: Codex

## 1. Mục tiêu
- Phân tích vì sao thiếu hàng ở mũi, có vật lao ngược từ đuôi và đổi tốc độ theo khung nhìn.

## 2. Đã thực hiện
- Đọc Info, đối chiếu current, salvage, drift, driftEdge và viewport. Đo bằng bản sao Rust trong thư mục tạm.
- `web/review/development/{plans,roadmap,guides,history}.ts` thêm phân tích theo-dong, liên kết kế hoạch bon-canh, quy chuẩn và ghi nhận điểm chờ duyệt. `tests/review.py` thử điều hướng hai chiều. `docs/testing.md` mô tả cách đo và giới hạn. Bàn giao trong STATE, INDEX và tệp này.

## 3. Quyết định & Ràng buộc mới
- Chưa thay luật, dữ liệu tài khoản hay mã chơi.
- Lô đầu sát mạn. Hướng riêng 360 độ và cách đặt điểm vào khiến hàng từ đuôi thường gặp ngang hàng từ mũi. Quãng xa bị nén vào sáu bước. Đề nghị dùng chung dòng tương đối, tiếp xúc theo viền sàn, giữ vận tốc tới khi khuất, chấp nhận lưới giữa đuôi kém khi dòng thẳng.

## 4. Kiểm thử & Xác minh
- Bản sao simulation chạy measured_flow thành công.
- Trên bản sao trong `/tmp/vww108`, chạy `node scripts/cargo.mjs test --locked -p simulation --lib measured_flow -- --nocapture`, đọc dữ liệu với `node --input-type=module < /tmp/vww108/measure` tại gốc dự án. 16.151 lượt hết tầm, mũi 3.028, đuôi 3.050, mạn 5.806, ngoài 4.267. 760 lượt gặp mũi rồi sát mạn và kết thúc phía sau. Đường hiển thị có trung vị đỉnh 1,71× và 5,58× trên PC mặc định và xa nhất, 5,48× trên màn dọc mặc định. Chỉ đo toán học, không đo FPS.
- `npm run check` qua TypeScript, kiến trúc, 38 kiểm tra Node, Rust và Clippy. `npm run build:review` đạt.

- `python tests/smoke_local.py --review` với PostgreSQL tạm qua 1280 × 800, 390 × 844, 844 × 390. `npm run deploy` build và kiểm tra bản sao DEV đạt. Lần đầu nối lúc khởi động chưa sẵn sàng, thử tiếp đạt. REVISION khớp, dịch vụ active. `bash /tmp/vww108/public` đối chiếu HTML và JS trên HTTPS, điều hướng từ lưới qua kế hoạch và lộ trình, tải lại không tràn ngang cả ba khung.
- Chưa thử cơ chế đề xuất. Gói game giữ nguyên, không phát hành production.

## 5. Còn dở & Bước tiếp theo
- Chờ duyệt mô hình trôi tương đối trước khi sửa cơ chế.
