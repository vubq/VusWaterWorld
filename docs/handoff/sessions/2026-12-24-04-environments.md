# Phiên 2026-12-24-04 · DEV và PRODUCTION

- **Trạng thái** `in_progress`
- **Mốc Git** `0c44ad3` → `dev`
- **Tác nhân** Codex

## 1. Mục tiêu
Tách nhánh, dữ liệu, công cụ kiểm thử và quy trình phát hành. Giữ nguyên ván DEV.

## 2. Đã thực hiện
Tạo dev và production trên GitHub. Đổi default sang dev. Bắt đầu thiết lập node riêng cho production.
Đã tách crates/storage, thêm crates/dev-admin, config/balance, migrations, deploy/{shared,dev,production}. Kiểm thử Rust, JS và Playwright trên dữ liệu cục bộ.

## 3. Quyết định
Chỉ phát triển trên dev. Production đầu tiên dùng DB trống.

## 4. Kiểm thử
Trước thay đổi, npm run check đạt 11 JS và 8 Rust.

## 5. Còn dở
Đã kiểm tra 23 ván sau chuyển đổi DEV. Chờ phát hành production và xác thực node.
