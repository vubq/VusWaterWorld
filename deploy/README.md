# Biển Vô Tận DEV

Bản thử nghiệm công khai tại <https://vuswaterworld-dev.tail52a635.ts.net/> dùng Tailscale Funnel HTTPS 443. Chỉ chuyển đến game đóng gói trên `127.0.0.1:19091`. Máy chủ dev có SQLite riêng, độc lập với dữ liệu chơi cục bộ cổng 3100. Ai có đường dẫn đều có thể chơi. Mã ván chơi là thông tin riêng, tránh chia sẻ URL API và log yêu cầu.

## Cập nhật bản dev trên QuangVu

Chạy từ gốc dự án bằng tài khoản phát triển sau khi đã cài các gói npm.

```sh
npm run check
./deploy/release-dev.sh
```

Lệnh trên tạo một thư mục phiên bản dưới `/opt/vuswaterworld-dev/releases`, thay liên kết `current` rồi khởi động lại dịch vụ game. Dữ liệu ở `/var/lib/vuswaterworld-dev/world.sqlite` do systemd quản lý qua StateDirectory. Khi quay lại bản cũ, kiểm tra tính tương thích dữ liệu trước khi trỏ lại `current`. Giữ nguyên thư mục trạng thái Tailscale khi cập nhật.

## Kiểm tra

```sh
systemctl status vuswaterworld-dev{,-tailscale,-serve}.service vuswaterworld-dev-serve.timer
sudo tailscale --socket=/run/vuswaterworld-dev-tailscale/tailscaled.sock funnel status
curl -fsSI http://127.0.0.1:19091/
curl -fsSI https://vuswaterworld-dev.tail52a635.ts.net/
```

Các tệp unit trong thư mục này tương ứng với bản cài trong `/etc/systemd/system`. Tệp `check-dev-node` ở `/opt/vuswaterworld-dev` kiểm tra quyền Funnel và đúng DNS trước khi bật. Timer thử lại khi node chưa sẵn sàng. Máy dùng Tailscale có thể phân giải MagicDNS về IP riêng. Khi kiểm tra Internet từ máy đó, tra bản ghi A bằng DNS công cộng, sau đó dùng curl với `--resolve` và giữ nguyên hostname HTTPS.

## Dừng hoặc bật lại công khai

```sh
sudo systemctl disable --now vuswaterworld-dev-serve.timer
sudo systemctl stop vuswaterworld-dev-serve.service
sudo tailscale --socket=/run/vuswaterworld-dev-tailscale/tailscaled.sock funnel status
```

Nếu vẫn còn tuyến đã lưu, tắt riêng tuyến 443 trên socket trên bằng `funnel --https=443 off`. Để bật lại, chạy `sudo systemctl enable --now vuswaterworld-dev-serve.timer`. Không thay đổi Tailscale của máy chính.
