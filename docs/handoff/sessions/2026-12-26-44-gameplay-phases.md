# Phiên 2026-12-26-44 · Chia giai đoạn phát triển gameplay

- **Trạng thái**: `done`
- **Mốc Git**: `dev` tại `632930e`, tài liệu phiên 42–43 chưa commit
- **Bản dev**: Không đổi
- **Tác nhân**: Codex

## 1. Mục tiêu
- Chia việc chuyển từ gameplay demo sang cộng đồng tự vận hành thành các giai đoạn có thứ tự, cách chơi thử và tiêu chí hoàn thành.

## 2. Đã thực hiện
- Sửa `docs/roadmap.md` thành lộ trình tám giai đoạn, kèm phụ thuộc, thử nghiệm, điều kiện gỡ từng phần demo và hướng dài hạn.
- Thay bốn nhóm việc cũ tại mục 12 của `docs/crew-design.md` bằng liên kết tới lộ trình chung. Giữ các phép thử xuyên suốt.
- Tạo nhật ký này, cập nhật `docs/handoff/STATE.md` và `docs/handoff/INDEX.md`. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Đề xuất chơi thử kỹ sau các giai đoạn 2, 4, 5 và 8. Thay từng nguồn tự sinh khi nguồn mới đã đủ dùng. Các giai đoạn chỉ tổ chức công việc phát triển.

## 4. Kiểm thử & Xác minh
- Dùng Python kiểm tra đủ tám tiêu đề theo thứ tự, tám tiêu chí hoàn thành, bảng Markdown và liên kết. Kiểm tra lại phép tính hạng, XP và tiến độ đơn mẫu. `git diff --check` đạt.
- Chỉ chỉnh tài liệu, không build, chạy game, sửa DB, deploy, commit hay push.

## 5. Còn dở & Bước tiếp theo
- Đã hoàn thành chia giai đoạn. Chưa triển khai giai đoạn 1. Khi bắt đầu, thực hiện 1.1 trước khi đổi dữ liệu.
