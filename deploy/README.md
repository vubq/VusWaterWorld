# Vận hành Thế giới nước vô tận của Vũ trên máy QuangVu

[Địa chỉ và DB](../docs/environments.md) · [Phát hành và rollback](../docs/release.md) · [CLI DEV](../docs/dev-admin.md)

## Cấu trúc

[dev](dev/) và [production](production/) chứa unit riêng. Mỗi môi trường dùng một dịch vụ game chỉ nghe loopback, một node Tailscale userspace riêng và một timer thử bật Funnel HTTPS 443 sau khi node xác thực. [check-node](shared/check-node) kiểm tra DNS chính xác và quyền Funnel. Mọi người có URL public đều có thể chơi. Không chia sẻ mã ván, log yêu cầu, khóa đăng nhập hoặc DB.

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

Kiểm tra thêm từ mạng ngoài khi máy dùng MagicDNS. Trang nội bộ có thể chạy trước khi domain được duyệt. Chỉ báo public sau khi xác minh HTTPS. Không chạy các bài POST trên ván public.

## Sao lưu

Chạy `sudo python3 deploy/shared/backup.py dev` hoặc `sudo python3 deploy/shared/backup.py production`. Bản sao SQLite nhất quán gồm phần đã ghi trong WAL, kiểm tra bằng `integrity_check` và lưu riêng trong `/var/backups/vuswaterworld-<role>/`. Chỉ root đọc được. Các bản sao trên cùng máy không bảo vệ khi hỏng ổ đĩa. Theo dõi dung lượng, chưa có cơ chế tự xóa.

## Dừng hoặc bật lại công khai

Đặt biến `unit` như ở phần kiểm tra. Dừng riêng tuyến bằng `sudo systemctl disable --now "$unit-serve.timer"` và `sudo systemctl stop "$unit-serve.service"`. Kiểm tra Funnel trên đúng socket. Nếu còn tuyến, chạy `sudo tailscale --socket="/run/$unit-tailscale/tailscaled.sock" funnel --https=443 off`. Bật lại bằng `sudo systemctl enable --now "$unit-serve.timer"`. Script phát hành cũng bật timer và thử khởi động tuyến của môi trường đích.
