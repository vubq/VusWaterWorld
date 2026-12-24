# Phiên 2026-12-24-05 · Xác minh PRODUCTION công khai

- **Trạng thái** `done`
- **Mốc Git** `d140c72` → chỉ cập nhật tài liệu trên dev
- **Bản đang chạy** DEV `20261224-233524`, PRODUCTION `20261224-233547`, cùng commit `73e91eb`

## 1. Mục tiêu
Xác minh domain chính thức sau khi chủ máy đăng nhập node Tailscale.

## 2. Đã thực hiện
Kiểm tra node, Funnel và ứng dụng. Cập nhật README, docs/environments.md, docs/handoff/{STATE,INDEX}.md và hồ sơ hạ tầng máy QuangVu. Giữ nguyên mã và hai bản phát hành.

## 3. Quyết định
Dùng DNS công cộng và kiểm tra trực tiếp qua Funnel để phân biệt với tuyến MagicDNS nội bộ. Chặn mọi yêu cầu ghi trong trình duyệt thử nghiệm.

## 4. Kiểm thử
- `deploy/shared/check-node production` đạt. Các service và timer active. Funnel chỉ chuyển đến 127.0.0.1:19092.
- `curl --resolve` trả 200 qua cả bốn địa chỉ IPv4 public. So sánh HTML, hai tệp JS và CSS với bản phát hành trùng byte.
- Playwright Chrome 1440×900 và 390×844 mô phỏng cảm ứng qua HTTPS đạt WebGL2, menu, xây dựng, hải đồ, thành viên. Không thử trên điện thoại vật lý. DB vẫn có 23 ván DEV, 0 ván PRODUCTION.

## 5. Còn dở
Đã khép lại bước chờ đăng nhập ở phiên 04.
