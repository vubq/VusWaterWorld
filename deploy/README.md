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

## Phạm vi và các thành phần

Đây là quy trình cho máy dev đã cấu hình. Push lên GitHub không tự chạy [release-dev.sh](release-dev.sh). Script giả định máy đã có quyền sudo cần thiết, các unit systemd và node Tailscale riêng đã xác thực. Để chạy trên máy phát triển mới, bắt đầu bằng [hướng dẫn cục bộ](../README.md#chạy-dự-án).

| Thành phần | Trách nhiệm |
| --- | --- |
| [vuswaterworld-dev.service](vuswaterworld-dev.service) | Chạy bản Rust và phục vụ `web/dist` tại `127.0.0.1:19091`, dùng DynamicUser và StateDirectory |
| [vuswaterworld-dev-tailscale.service](vuswaterworld-dev-tailscale.service) | Chạy node mạng riêng của game với socket và thư mục trạng thái riêng |
| [vuswaterworld-dev-serve.service](vuswaterworld-dev-serve.service) | Kiểm tra node bằng [check-dev-node](check-dev-node) và HTTP nội bộ trước khi bật Funnel |
| [vuswaterworld-dev-serve.timer](vuswaterworld-dev-serve.timer) | Thử khởi động sau 5 giây và thử lại sau khi dịch vụ ngừng hoạt động 30 giây |

## Trước và sau phát hành

1. Kiểm tra `git status -sb`, `git rev-parse HEAD` và `readlink -f /opt/vuswaterworld-dev/current`. Ghi lại bản đang chạy để có thể quay về. Script đóng gói thư mục làm việc hiện tại, bao gồm cả sửa đổi chưa commit.
2. Chạy [kiểm thử](../docs/testing.md). Nếu đổi schema hoặc cấu trúc JSON, chuẩn bị bản sao DB có thể khôi phục và thử đọc ván cũ bằng bản mới trước khi chuyển dịch vụ.
3. Chạy quy trình cập nhật ở đầu trang. Bản phát hành chứa `server` và `web/dist` cùng phiên bản. Script đặt quyền đọc tệp tĩnh và quyền đi qua thư mục để DynamicUser phục vụ được cả khi máy build có umask chặt.
4. Kiểm tra nội bộ trước, sau đó kiểm tra qua HTTPS. So sánh trang gốc để phát hiện trường hợp domain đang phục vụ gói JS/CSS cũ. Mở game trong hồ sơ trình duyệt thử, kiểm tra hình HUD, phản hồi thao tác và tải lại ván.

```sh
set -o pipefail
curl --noproxy '*' -fsS http://127.0.0.1:19091/ | cmp - web/dist/index.html
curl -fsS https://vuswaterworld-dev.tail52a635.ts.net/ | cmp - web/dist/index.html
```

Nếu cả hai không in khác biệt và trả mã 0, trang gốc khớp. Khi cần kiểm tra asset, đối chiếu thêm các tệp có tên kèm mã băm trong `web/dist/assets/`. Không chạy các bài POST kiểm thử tự động trên ván public.

## Khôi phục bản phát hành trước

Script đổi liên kết trước khi kiểm tra HTTP nên lỗi sau bước này không tự quay lui. Xác nhận đường dẫn bản tốt đã ghi ở bước 1. Kiểm tra khả năng đọc dữ liệu hiện tại của bản cũ. Nếu định dạng chưa tương thích, dừng quy trình quay lui để lập phương án chuyển đổi và bảo toàn các ván đã ghi sau phát hành.

Khi có bản tương thích, đặt biến `previous` bằng đường dẫn tuyệt đối đã xác nhận, rồi chạy trong Bash. Đoạn dưới chỉ thay liên kết chương trình và khởi động lại dịch vụ game. Không dùng đường dẫn đến DB làm giá trị cho `previous`.

```sh
(
  set -eu
  base=/opt/vuswaterworld-dev
  : "${previous:?Cần đường dẫn bản phát hành trước}"
  test "$(dirname "$(realpath "$previous")")" = "$base/releases"
  test -x "$previous/server"
  test -s "$previous/web/dist/index.html"
  sudo ln -s "$(realpath "$previous")" "$base/current.rollback"
  sudo mv -Tf "$base/current.rollback" "$base/current"
  sudo systemctl restart vuswaterworld-dev.service
  curl --noproxy '*' -fsS --retry 5 --retry-connrefused --retry-delay 1 \
    http://127.0.0.1:19091/ -o /dev/null
)
```

Kiểm tra lại trạng thái service, Funnel và trang HTTPS với `$previous/web/dist/index.html`. Nếu nhận 404 ngay tại cổng 19091, kiểm tra `current`, thư mục làm việc, quyền đọc `index.html` và quyền đi qua thư mục. Nếu HTTP nội bộ tốt nhưng HTTPS lỗi, kiểm tra điều kiện của service và timer trên đúng node. Chỉ khởi động lại tuyến public nếu đây là trạng thái mong muốn.
