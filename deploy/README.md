# Vận hành Thế giới nước vô tận của Vũ trên máy QuangVu

[Địa chỉ và DB](../docs/environments.md) · [Phát hành và rollback](../docs/release.md) · [CLI DEV](../docs/dev-admin.md)

## Cấu trúc

[dev](dev/) và [production](production/) chứa unit riêng. Mỗi môi trường dùng một dịch vụ game chỉ nghe loopback, một node Tailscale userspace riêng và một timer thử bật Funnel HTTPS 443 sau khi node xác thực. [check-node](shared/check-node) kiểm tra DNS chính xác và quyền Funnel. Trang đầu DEV công khai, chỉ tài khoản có mã mới vào được game. Không chia sẻ mã đăng nhập, log yêu cầu, khóa đăng nhập hoặc DB.

Các lệnh bên dưới chạy tại gốc repo. Chỉ cài unit lần đầu hoặc sau khi đã duyệt thay đổi cấu hình hệ thống.

```sh
./deploy/shared/install.sh dev
./deploy/shared/install.sh production
```

Khi cần đăng nhập node production, chạy `./deploy/production/login.sh` trên máy chủ. Mở liên kết Tailscale tại máy đó, duyệt thiết bị `vuswaterworld` vào đúng mạng của DEV. Nếu cần, cấp quyền Funnel cho node trong mạng. Không thay đổi node chính hoặc dùng lại trạng thái đăng nhập DEV. Timer tự thử lại mỗi 30 giây khi tuyến chưa hoạt động.

## Kiểm tra

```bash
role=dev # hoặc production
case "$role" in
  dev) port=19091; host=vuswaterworld-dev.tail52a635.ts.net ;;
  production) port=19092; host=vuswaterworld.tail52a635.ts.net ;;
  *) exit 2 ;;
esac
unit=vuswaterworld-$role
base=/opt/$unit/current
readlink -f "$base"
cat "$base/REVISION"
systemctl is-active "$unit.service" "$unit-tailscale.service" "$unit-serve.service" "$unit-serve.timer"
sudo tailscale --socket="/run/$unit-tailscale/tailscaled.sock" funnel status
curl --noproxy '*' -fsS "http://127.0.0.1:$port/" | cmp - "$base/web/dist/index.html"
curl -fsS "https://$host/" | cmp - "$base/web/dist/index.html"
```

Kiểm tra thêm từ mạng ngoài khi máy dùng MagicDNS. Trang nội bộ có thể chạy trước khi domain được duyệt. Chỉ báo public sau khi xác minh HTTPS. Không chạy các bài POST trên tài khoản thật.

## Sao lưu

DEV dùng PostgreSQL 16. Cần `postgresql-16`, `postgresql-client-16`, `python3-psycopg2` và công cụ hệ thống. Dịch vụ đăng nhập qua [peer trên Unix socket](https://www.postgresql.org/docs/16/auth-peer.html), cùng tên user hệ điều hành và role PostgreSQL. Role game không có quyền tạo tài khoản. [Lệnh quản lý tài khoản DEV](../docs/accounts.md) chạy riêng bằng quyền chủ máy.

- Sao lưu thủ công bằng `sudo /usr/bin/python3 deploy/shared/postgres.py backup dev`. [pg_dump](https://www.postgresql.org/docs/16/app-pgdump.html) ghi bản sao nhất quán dạng custom trong `/var/backups/vuswaterworld-dev/`. File chỉ root đọc được. Tránh đưa bản sao vào Git, log hay dịch vụ chia sẻ.
- `sudo /usr/bin/python3 deploy/shared/postgres.py preflight dev /opt/vuswaterworld-dev/current/server` thử khôi phục bằng pg_restore vào DB tạm, cấp lại quyền theo môi trường, xác minh schema, toàn bộ dữ liệu và snapshot bằng Rust. DB tạm được dọn sau khi kiểm tra. Khi cần phục hồi thật, dừng ghi, giữ bản sao hiện tại, khôi phục riêng, đối chiếu trước khi chuyển dịch vụ. Không khôi phục đè trực tiếp. Thu hồi các phiên khi phục hồi dữ liệu cũ để tránh dùng lại phiên đã bị thu hồi.
- Khi chuyển từ SQLite lần đầu, script kiểm tra bản sao, dừng dịch vụ cũ, lấy bản sao cuối rồi kiểm tra lại và đổi tên DB đã đạt. Giữ lại SQLite gốc. Dấu `/opt/vuswaterworld-dev/postgres-enabled` ngăn nhập lại dữ liệu lỗi thời nếu mất PostgreSQL. Những lần deploy sau dùng bản dump PostgreSQL để kiểm tra trước khi chuyển release.
- Production đang chạy bản cũ. Khi cần sao lưu bản cũ, dùng `sudo python3 deploy/shared/backup.py production`. Chỉ nâng cấp khi được duyệt. Mỗi môi trường có thư mục sao lưu riêng. Bản sao trên cùng máy không bảo vệ khi hỏng ổ đĩa. Chưa có cơ chế tự xóa hoặc sao lưu ngoài máy.

## Dừng hoặc bật lại công khai

Đặt biến `unit` như ở phần kiểm tra. Dừng riêng tuyến bằng `sudo systemctl disable --now "$unit-serve.timer"` và `sudo systemctl stop "$unit-serve.service"`. Kiểm tra Funnel trên đúng socket. Nếu còn tuyến, chạy `sudo tailscale --socket="/run/$unit-tailscale/tailscaled.sock" funnel --https=443 off`. Bật lại bằng `sudo systemctl enable --now "$unit-serve.timer"`. Script phát hành cũng bật timer và thử khởi động tuyến của môi trường đích.

## Sổ tay thiết kế DEV

`npm run deploy` dựng riêng `web/review/dist`, chỉ chép vào release DEV và kiểm tra `/test/info/` với HTML vừa build. Axum chỉ gắn tuyến và bật nút khi role là `dev`. Địa chỉ [sổ tay](https://vuswaterworld-dev.tail52a635.ts.net/test/info/) công khai, chỉ đọc và không cần phiên đăng nhập. Không đưa bí mật, mã đăng nhập, dữ liệu tài khoản hay cấu hình thật vào danh mục. Production không đóng gói sổ tay.
