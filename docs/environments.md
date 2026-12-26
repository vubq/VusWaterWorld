# Môi trường Thế giới nước vô tận của Vũ

| Mục | DEV | PRODUCTION |
| --- | --- | --- |
| Nhánh | `dev` mặc định | `production` |
| Địa chỉ công khai | [DEV](https://vuswaterworld-dev.tail52a635.ts.net/) | [PRODUCTION](https://vuswaterworld.tail52a635.ts.net/) |
| HTTP nội bộ | `127.0.0.1:19091` | `127.0.0.1:19092` |
| Lưu trữ hiện tại | PostgreSQL `vuswaterworld-dev` | SQLite `/var/lib/vuswaterworld-production/production.sqlite` (bản cũ) |
| Dịch vụ | `vuswaterworld-dev` | `vuswaterworld-production` |
| Cấu hình | Chuẩn và ghi đè tùy chọn | Chuẩn trong binary |
| Cấp vật tư | [CLI DEV](dev-admin.md) | Theo luật chơi |

Hai môi trường độc lập. Local dùng PostgreSQL `vuswaterworld-local` với socket riêng. Khi được phép nâng cấp production, tên DB đích là `vuswaterworld-production` và chỉ nhận dữ liệu của production. [Quản lý tài khoản DEV](accounts.md).

## Quy trình

- Chỉ phát triển trên `dev`. Mọi yêu cầu commit, push và deploy thông thường đều áp dụng cho `dev`. `main` giữ nguyên mốc `0c44ad3`.
- Hai bản cùng commit dùng chung luật và giao diện. Tệp ghi đè DEV nằm ngoài Git. Khi thêm tính năng mới, bổ sung lệnh thử dữ liệu trong `crates/dev-admin` nếu cần.
- Chỉ chuyển phiên bản đã được chủ dự án duyệt sang `production` theo [quy trình phát hành](release.md). Deploy production là thao tác riêng, cũng cần yêu cầu rõ. Không đưa DB, mã đăng nhập, snapshot hoặc cấu hình thử nghiệm từ DEV sang PRODUCTION.
- `GAME_ENV` nhận `local`, `dev`, `production`. Chỉ local dùng `GAME_PG_SOCKET` và `GAME_ADDR`. Mỗi dịch vụ dùng riêng DynamicUser, StateDirectory, bản phát hành và node mạng. PostgreSQL lưu tên môi trường, chương trình từ chối mở với vai trò khác.
