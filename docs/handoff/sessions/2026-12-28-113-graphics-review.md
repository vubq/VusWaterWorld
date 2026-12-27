# Phiên 2026-12-28-113 · Đánh giá đồ họa tổng thể trên bè mở rộng

- **Trạng thái**: `done`
- **Mốc Git**: `2547c44` → `cde79ec` + commit bàn giao
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261228-001227`
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Đánh giá toàn diện đồ họa hiện tại sau phiên 112 (bè khởi đầu, bè mở rộng 37 ô đủ 5 trạm sản xuất, kệ kho, 2 lưới mạn, công trường, 4 cỡ kiện, 5 vùng biển, ngày/đêm/mưa, 3 mức zoom, PC và mobile, HUD cùng hiệu năng GPU thực). Chỉ phân tích và ghi nhận phương án chờ duyệt vào Info DEV, giữ nguyên hình ảnh trong game.

## 2. Đã thực hiện
- Đối chiếu mã nguồn dựng hình (`web/src/models/buildings/*`, `raft/*`, `props/*`, `terrain/ocean/*`, `render/*`, `scene/*`, `ui/canvas/*`) và dựng 18 khung cảnh đối chiếu trên 1280×800, 390×844, 844×390.
- Đo thời gian khung hình và số lượt vẽ trên GPU thực `ANGLE (Intel, Mesa Intel(R) UHD Graphics (CML GT2), OpenGL ES 3.2)` ở DPR 1 khi tắt giới hạn 60 Hz cho bè khởi đầu (`1,31 / 1,02 / 0,94 ms`), bè mở rộng không HUD (`2,82 / 2,79 / 1,32 ms`), có HUD kèm thẻ công trường (`8,57 ms` ở 1280×800) và khi qua Rừng Chìm (`16,85 ms`, 54 lượt vẽ).
- Thêm hai ảnh kiểm định `web/review/public/art/raft-113-{developed,night}.webp` (`1280×800`).
- Cập nhật `web/review/development/{plans,view,guides,history}.ts` với mục `dong-bo-do-hoa` (`Chờ duyệt`) và bổ sung kiểm tra ảnh/tràn ngang trong `tests/review.py`. Không sửa mã game, HUD hay API.
- Ghi log phiên, cập nhật `docs/handoff/STATE.md` và `docs/handoff/INDEX.md`.

## 3. Quyết định & Ràng buộc mới
- Giữ nguyên đồ họa đang chơi trên DEV, tách rõ phần đã đạt chuẩn với ba gói đề xuất chờ chủ dự án duyệt: A (đồng bộ bảng màu gỗ/dây tận dụng cho 5 trạm, kệ kho, lưới mạn + áp vân atlas chung + bóng tiếp xúc elip 2×1/1×1 trong cùng `InstancedMesh`), B (bọt nước quanh phao lưới mạn + sắc than/ánh ấm cục bộ ban đêm khi bếp hoặc nồi đang đốt nhiên liệu), C (minh họa kho trong HUD, biên vòng mưa và ngưỡng dịch 2 px cho thẻ `%` công trường).

## 4. Kiểm thử & Xác minh
- `npm run build:review`, `npm run check` và `npm run build` đạt hoàn toàn (TypeScript, kiến trúc, Node tests, Rust workspace tests, Clippy `-D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome python tests/smoke_local.py --review` đạt trên PostgreSQL tạm cô lập ở cả ba khổ `1280×800`, `390×844` và `844×390`.
- `npm run deploy` thành công (`/opt/vuswaterworld-dev/releases/20261228-001227`, revision `cde79ec`, sao lưu và xác minh 1 bản lưu DEV). Playwright kiểm tra trực tiếp HTTPS công khai `https://vuswaterworld-dev.tail52a635.ts.net/test/info/#phat-trien/ke-hoach/dong-bo-do-hoa` trên `1280×800`, `390×844`, `844×390`: hiển thị đủ hai ảnh WebP `1280×800`, nhãn `Chờ duyệt`, liên kết hai chiều và không tràn ngang. Production giữ nguyên `/opt/vuswaterworld-production/releases/20261224-233547`.
- Chưa đo tốc độ khung hình trực tiếp trên phần cứng điện thoại thật.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Chờ chủ dự án chọn các gói A / B / C trong `dong-bo-do-hoa` để triển khai.
