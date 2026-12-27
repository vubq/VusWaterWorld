# Phiên 2026-12-27-92 · Info làm tài liệu phát triển chuẩn

- **Trạng thái**: `done`
- **Mốc Git**: `b8e2948` → chưa commit, giữ thay đổi DEV phiên 86–91
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-152610` · [Phát triển](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien)

## 1. Mục tiêu
Đặt Info làm tài liệu phát triển chính. AI kiểm tra trước khi làm và ghi đầy đủ kế hoạch, phân tích, quyết định, kết quả và lộ trình kể cả khi chưa triển khai tính năng.

## 2. Đã thực hiện
- Tạo trong `web/review/development/` các tệp `roadmap.ts` (16 chủ đề và phụ thuộc kỹ thuật), `plans.ts` (8 quyết định, kế hoạch và phân tích), `guides.ts` (16 chủ đề gồm 20 lệnh), `history.ts` (6 mốc), `library.ts`, `view.ts` và `style.css`. Tìm không dấu, lọc trạng thái, trang chi tiết có liên kết hai chiều, tiêu chí kiểm tra và tham chiếu tệp.
- Sửa `web/review/{index.html,main.ts,art.ts,handbook.ts,handbook.css}`. Mục Phát triển mở từ điều hướng chính và Luật chơi, có URL riêng, tối ưu bố cục màn hẹp. Sửa cuộn khi theo liên kết từ cuối bài.
- Sửa `tests/review.test.mjs` và `tests/review.py` để kiểm tra danh mục, tệp nguồn, liên kết, vòng phụ thuộc, lệnh API, tìm kiếm, tải lại và quay lại.
- Cập nhật `AGENTS.md`, `README.md`, `docs/{development,roadmap,gameplay,testing}.md`, sửa thông tin cũ về DB, 18 vật tư, 13 loại trôi và giới hạn chứa. Cập nhật `docs/handoff/{STATE,INDEX}.md` cùng log này. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Trước mỗi yêu cầu, xem [Info](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien) sau STATE. Đưa kết quả phân tích, phương án, quyết định và bằng chứng vào [Kế hoạch & phân tích](https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach), cập nhật các mục liên quan cùng đợt theo AGENTS. Giữ ID ổn định.
- Info công khai chỉ đọc trên DEV. Không đưa chi tiết vận hành riêng, trọng số hay dữ liệu tài khoản lên trang. Giữ riêng luật DEV, kết quả thử lịch sử và phương án chưa duyệt. Phụ thuộc trong lộ trình là thứ tự phát triển. Chưa thay gameplay, schema hoặc production.

## 4. Kiểm thử & Xác minh
- `npm run build:review`, `npm run check`, `npm run build`, `git diff --check` đạt. 32 bài Node, 70 bài Rust trong lượt chuẩn và Clippy đạt. Hai bài Rust tách riêng chạy ở các lệnh dưới. Vite vẫn nhắc kích thước gói game trên 500 kB. Bản Info tách riêng.
- `node scripts/cargo.mjs test -p simulation --release --locked salvage_balance_sweep -- --ignored --nocapture` đạt. 64 nhóm × 30 ngày, không nhóm mất người, trung bình còn 52 phần và 47 bình. `node --experimental-strip-types docs/design/nguon-noi.mjs` tái lập mô hình đề xuất theo 6 kịch bản.
- `python tests/smoke_local.py --review` đạt với PostgreSQL tạm và kiểm tra tách tài khoản, 1280×800, 390×844, 844×390. Xác minh 404 khi tắt cờ, lối vào từ HUD, 4 mục và điều hướng sang danh mục live/đề xuất.
- `npm run deploy` đạt, kiểm tra trên bản sao 27 dữ liệu DEV. HTTP nội bộ kết nối lại thành công sau khi dịch vụ khởi động. HTTPS có hoặc không có dấu / cuối đều khớp HTML build. Chrome Playwright cục bộ và HTTPS kiểm 50 đường dẫn × 9 kích thước (320–1366 px), không tràn ngang hoặc lỗi trang. Thử thêm liên kết quy trình và tìm vật tư trên HTTPS ở 1366 và 390 px, không gọi API tài khoản.
- Kiểm tra màn hình bằng trình duyệt mô phỏng, chưa thử điện thoại vật lý. Không chạy lại bộ rig/model vì không sửa cảnh game.

## 5. Còn dở & Bước tiếp theo
Không còn việc dở. Thứ tự thử hậu cần, vật liệu kim loại, gỗ tự cung và mở dân số vẫn là đề xuất. Không tự tích hợp từ Info.
