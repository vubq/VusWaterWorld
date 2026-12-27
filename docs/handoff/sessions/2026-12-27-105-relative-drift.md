# Phiên 2026-12-27-105 · Hướng trôi so với bè

- **Trạng thái**: `in_progress`
- **Mốc Git**: `1e0a65d` → chưa commit
- **Bản dev**: chưa đổi
- **Tác nhân**: Codex

## 1. Mục tiêu
- Làm rõ vì sao vật tư có thể đến từ nhiều phía dù bè và vật cùng chịu một dòng nước.

## 2. Đã thực hiện
- Đối chiếu Info, `salvage.rs`, `scene/drift.ts`, `scene/voyage.ts` và điều kiện tiếp xúc trong `scoop.rs`. Sửa `web/review/development/{plans,roadmap,history}.ts`, `web/review/handbook.ts`, `docs/gameplay.md`, `tests/review.py`, `docs/handoff/STATE.md`. Tạo log phiên.

## 3. Quyết định & Ràng buộc mới
- Phương án mũi → hai mạn → đuôi ở phiên trước chỉ là một trường hợp. Phân biệt hướng trung bình của nước, độ lệch do gió và vận tốc tương đối của vật với bè. Tránh đổi hướng ngẫu nhiên mỗi bước và sinh thêm hàng theo lưới. Chỉ phân tích, chưa đổi luật hoặc dữ liệu.

## 4. Kiểm thử & Xác minh
- `npm run build:review`, `npm run check` (101 Rust, 36 Node, Clippy), Prettier và `git diff --check` đạt.
- `python tests/smoke_local.py --review` trên PostgreSQL tạm kiểm tra nội dung, liên kết và các trang Info ở 1280×800, 390×844 và 844×390 thành công.

## 5. Còn dở & Bước tiếp theo
- Kiểm tra Info trên DEV.
