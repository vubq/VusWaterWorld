# Phiên 2026-12-28-113 · Đánh giá đồ họa tổng thể trên bè mở rộng

- **Trạng thái**: `in_progress`
- **Mốc Git**: `2547c44` → chưa commit
- **Bản dev**: đang kiểm thử trước triển khai
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Đánh giá toàn diện đồ họa hiện tại sau phiên 112 (bè khởi đầu, bè mở rộng đủ trạm/kệ/lưới, 5 vùng biển, ngày/đêm/mưa, ba mức zoom, PC và mobile, HUD cùng hiệu năng GPU thực) theo yêu cầu chủ dự án. Chỉ phân tích và ghi nhận phương án chờ duyệt trên Info DEV, giữ nguyên hình ảnh trong game.

## 2. Đã thực hiện
- Đối chiếu mã nguồn dựng hình (`web/src/models/buildings/*`, `raft/*`, `props/*`, `terrain/ocean/*`, `render/*`, `scene/*`, `ui/canvas/*`) và dựng 18 khung cảnh thực tế ở 1280×800, 390×844, 844×390.
- Đo thời gian khung hình và số lượt vẽ trên GPU thực `ANGLE (Intel, Mesa Intel(R) UHD Graphics (CML GT2), OpenGL ES 3.2)` ở DPR 1 khi tắt giới hạn 60 Hz cho cả bè khởi đầu, bè mở rộng 37 ô, có/không HUD và vùng Rừng Chìm.
- Thêm hai ảnh kiểm định `web/review/public/art/raft-113-{developed,night}.webp` (`1280×800`).
- Cập nhật `web/review/development/{plans,view,guides,history}.ts` (mục `dong-bo-do-hoa`, trạng thái `Chờ duyệt`) và bổ sung kiểm tra ảnh/tràn ngang trong `tests/review.py`. Không sửa mã game, HUD hay API.

## 3. Quyết định & Ràng buộc mới
- Giữ nguyên đồ họa đang chạy trên DEV chờ chủ dự án chọn phạm vi thực hiện trong ba gói đề xuất A (đồng bộ bảng màu gỗ/dây trạm + kệ kho + bóng tiếp xúc 2×1/1×1), B (bọt quanh phao lưới mạn + ánh lửa/than ấm ban đêm cho bếp và nồi đang đốt nhiên liệu), C (minh họa kho trong HUD, vòng mưa và ngưỡng cập nhật 2 px cho thẻ công trường).

## 4. Kiểm thử & Xác minh
- `npm run build:review`, `npm run check`, `npm run build` đã đạt; đang chạy `tests/smoke_local.py --review`.

## 5. Còn dở & Bước tiếp theo
- Hoàn tất `tests/smoke_local.py --review`, triển khai và xác minh Info DEV trực tuyến, cập nhật `STATE.md`, `INDEX.md`, commit và push `dev`.
