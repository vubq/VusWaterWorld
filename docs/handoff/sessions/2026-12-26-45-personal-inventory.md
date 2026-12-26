# Phiên 2026-12-26-45 · Túi đồ cá nhân

- **Trạng thái**: `done`
- **Mốc Git**: `dev` tại `632930e`, tài liệu phiên 42–44 chưa commit
- **Bản dev**: Không đổi
- **Tác nhân**: Codex

## 1. Mục tiêu
- Bổ sung túi đồ xem được trong hồ sơ NPC, tự gom và giao hàng, mang đồ ăn nước uống, tiếp tế và nâng sức chứa bằng túi đeo.

## 2. Đã thực hiện
- Thêm mục Túi đồ cá nhân và chuyến giao hàng ở phần 6 của `docs/crew-design.md`, đồng bộ hành vi bơi, sinh hoạt, HUD, lưu ván và kiểm thử.
- Cập nhật `docs/world.md` và `docs/roadmap.md`. Tạo nhật ký này, sửa `docs/handoff/STATE.md` và `docs/handoff/INDEX.md`. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Túi cá nhân nhận vật nhỏ, gom theo chuyến, bảo vệ khẩu phần và tự tiếp tế. Đề xuất 4 ô ban đầu, 2 ô dự trữ, ngưỡng 75% sức chứa hàng hoặc tải an toàn. Số ô và giới hạn từng loại còn cần thử. Đề xuất dùng một ô phụ kiện và model túi đai, ba lô sẵn có.

## 4. Kiểm thử & Xác minh
- Kiểm tra số ô, giới hạn xếp, ví dụ 75%, liên kết và bảng tài liệu bằng Python, `git diff --check`. Chưa kiểm tra trong game vì mới bổ sung thiết kế. Không build, deploy, commit hay push.

## 5. Còn dở & Bước tiếp theo
- Đã bổ sung vào tám giai đoạn hiện có. Chưa triển khai cơ chế túi trong game.
