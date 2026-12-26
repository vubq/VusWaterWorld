# Phiên 2026-12-26-61 · Chốt mốc thu gom trên dev

- **Trạng thái**: `done`
- **Mốc Git**: `f4cca5f` → commit `feat(salvage)` chứa tệp này trên `dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-190820` giữ nguyên

## 1. Mục tiêu
- Commit và push phần đã triển khai các phiên 57–60 lên nhánh dev trước khi thảo luận danh mục vật trôi mở rộng.

## 2. Đã thực hiện
- Rà soát 46 tệp thay đổi từ các phiên trước gồm mô phỏng thu gom, cân bằng, vật trôi đơn, chuyển động qua mạn, lưới và lớp đạo cụ, kiểm thử và tài liệu. Các phiên 57–60 ghi chi tiết theo từng thay đổi.
- Bổ sung mốc `CHANGELOG.md`, cập nhật `docs/handoff/STATE.md`, `docs/handoff/INDEX.md` và tạo nhật ký này. Không thay gameplay trong phiên 61.

## 3. Quyết định & Ràng buộc mới
- Chỉ chốt bản DEV hiện có. Danh mục mở rộng là tài liệu thảo luận ngoài mã nguồn, chưa duyệt công thức, ID hay tỷ lệ mới.

## 4. Kiểm thử & Xác minh
- `git fetch origin dev` và `git rev-list --left-right --count HEAD...origin/dev` cho 0 và 0 trước khi commit. `git diff --cached --check` sạch trên tập thay đổi.
- `npm run check` đạt TypeScript, kiến trúc, 17 test client, 28 Rust và Clippy. `npm run build` đạt, Vite cảnh báo chunk trên 500 kB. Không triển khai lại hoặc sửa DB.

## 5. Còn dở & Bước tiếp theo
- Chờ chủ dự án chọn phạm vi vật phẩm. Không tự thêm vật trôi mới vào ván.
