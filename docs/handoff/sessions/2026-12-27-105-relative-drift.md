# Phiên 2026-12-27-105 · Hướng trôi so với bè

- **Trạng thái**: `done`
- **Mốc Git**: `1e0a65d` → `6b64bb0` và commit bàn giao
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-215651`
- **Tác nhân**: Codex

## 1. Mục tiêu
- Làm rõ vì sao vật tư có thể đến từ nhiều phía dù bè và vật cùng chịu một dòng nước.

## 2. Đã thực hiện
- Đối chiếu Info, `salvage.rs`, `scene/drift.ts`, `scene/voyage.ts` và điều kiện tiếp xúc trong `scoop.rs`. Sửa `web/review/development/{plans,roadmap,history}.ts`, `web/review/handbook.ts`, `docs/gameplay.md`, `tests/review.py`, `docs/handoff/STATE.md`. Tạo log phiên.

## 3. Quyết định & Ràng buộc mới
- Phương án mũi → hai mạn → đuôi ở phiên trước chỉ là một trường hợp. Phân biệt hướng trung bình của nước, độ lệch do gió và vận tốc tương đối của vật với bè. Tránh đổi hướng ngẫu nhiên mỗi bước và sinh thêm hàng theo lưới. Chỉ phân tích, `/opt/vuswaterworld-dev/releases/20261227-215651` luật hoặc dữ liệu.

## 4. Kiểm thử & Xác minh
- `npm run build:review`, `npm run check` (101 Rust, 36 Node, Clippy), Prettier và `git diff --check` đạt.
- `python tests/smoke_local.py --review` trên PostgreSQL tạm kiểm tra nội dung, liên kết và các trang Info ở 1280×800, 390×844 và 844×390 thành công.

- `npm run deploy` xác thực bản lưu DEV, tự thử lại sau curl 7 lúc khởi động. Game và Info qua HTTPS trùng bản dựng. Playwright xác nhận liên kết hai chiều và phần vận tốc tương đối trên ba kích thước. Đã cập nhật STATE.md và INDEX.md.

## 5. Còn dở & Bước tiếp theo
- Hoàn thành phần giải thích. Chưa thay luật trôi hoặc bố trí lưới. Production giữ nguyên.
