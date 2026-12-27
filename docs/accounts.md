# Tài khoản và dữ liệu riêng

[Chơi DEV](https://vuswaterworld-dev.tail52a635.ts.net/) · [API](api.md) · [Vận hành](../deploy/README.md) · [Cấp vật tư DEV](dev-admin.md)

Mỗi tài khoản có một thế giới riêng và một dòng thời gian tiếp diễn. Các thiết bị cùng đăng nhập vào một tài khoản sẽ mở lại cùng dữ liệu. Những người khác nhau cần mã khác nhau. Chưa có chế độ nhiều người cùng điều khiển một bè.

## Vào game

- Lần đầu, dán mã do chủ game gửi rồi chọn **Đăng nhập**. Có thể dùng biểu tượng mắt để kiểm tra mã. Máy chủ chấp nhận chữ hoa, chữ thường, dấu gạch nối và khoảng trắng giữa các nhóm.
- Nếu đã chơi trước khi chuyển hệ thống, hãy dùng đúng trình duyệt và địa chỉ DEV cũ. Ô đăng nhập tự điền mã cũ. Nếu cần lưu mã để đăng nhập ở máy khác, nhấn biểu tượng mắt rồi chọn và sao chép mã trước khi vào. Máy chủ chỉ nhận lại mã đã có dữ liệu. Trình duyệt xóa khóa cũ sau khi đăng nhập thành công bằng mã này.
- Nếu ô đã có nội dung, dán trọn mã mới để thay thế. Mã ngắn DEV và mã dài độc lập. Dùng đúng mã được cấp cho địa chỉ đang mở. Khi cần sửa một phần, chọn đoạn cần thay.
- Mở lại trang sẽ về màn hình đầu. Nếu còn phiên, bấm **Vào game** để tiếp tục. **Cài đặt → Về màn hình đầu** giữ phiên. **Đăng xuất** tại màn hình đầu thu hồi phiên trên trình duyệt đó. Hãy đăng xuất khi dùng máy chung.
- Máy chủ tự lưu sau mỗi lệnh thành công. Đồng hồ dừng khi chưa vào game và không chạy bù lúc đóng trang. Nên dùng một tab điều khiển mỗi tài khoản. Nếu phiên thay đổi, hãy tải lại trang.
- Số cạnh **Đăng xuất** dùng để chủ game xác định tài khoản khi hỗ trợ. Số này không dùng để đăng nhập. Nếu mất mã, liên hệ chủ game qua kênh riêng để xác minh và cấp lại.

## Chỉ chủ game cấp mã

Tại thư mục dự án trên máy chủ, mở terminal riêng. Lệnh sau tạo một tài khoản DEV và in mã một lần.

```sh
npm run dev:account -- create
```

Lưu số tài khoản cùng thông tin người nhận ở nơi riêng. Gửi mã trực tiếp cho đúng người. Ai có mã có thể mở, điều khiển hoặc xóa tiến trình của tài khoản. Không ghi mã vào lệnh, ảnh, log hay kho Git. Không có API tạo tài khoản, tra lại mã hoặc đổi mã công khai.

| Lệnh | Tác dụng |
| --- | --- |
| `npm run dev:account -- list` | Xem số tài khoản, trạng thái khóa, phiên bản và giờ lưu gần nhất |
| `npm run dev:account -- rotate ID` | Thay ID bằng số tài khoản đã xác minh. Cấp mã mới, mở khóa và thu hồi mọi phiên cũ |
| `npm run dev:account -- disable ID` | Khóa đăng nhập và thu hồi mọi phiên. Giữ dữ liệu |

Mã cũ từng xuất hiện trên đường dẫn API trước khi nâng cấp. Đổi mã sau khi xác định chủ tài khoản nếu nghi ngờ lộ mã. Khi thử riêng ở máy lập trình, dùng `scripts/local-postgres.sh create` cho môi trường local.

## Mã thử rút gọn trên DEV

Chủ game có thể chạy `npm run dev:account -- test-code ID` từ terminal riêng, nhập hai lần 7 ký tự hệ 16. Lệnh thay mã hiện tại, mở khóa và thu hồi phiên giống `rotate`. Không truyền mã qua tham số. Dùng `rotate ID` để quay lại mã ngẫu nhiên. Mã thử ngắn dễ đoán hơn mã ngẫu nhiên dài, chỉ dùng cho dữ liệu thử có thể tạo lại.

Máy chủ chỉ đọc khóa riêng khi vai trò là DEV. Cài đặt mới cần tạo một lần 32 byte ngẫu nhiên bằng bộ sinh của hệ điều hành tại `/var/lib/vuswaterworld-dev/test-login.key`, quyền 0600 thuộc dịch vụ trong StateDirectory 0700, rồi khởi động lại DEV. Giữ khóa ngoài Git và tách khỏi bản sao DB. Thiếu khóa thì chỉ nhận mã dài, sai kích thước thì từ chối khởi động. Khi mất khóa, cấp lại mã dài qua CLI. Không thay khóa trên máy đang phục vụ mà chưa lên kế hoạch cấp lại mã.

Mã ngắn được chuẩn hóa chữ thường, dùng HMAC-SHA256 với tiền tố riêng và khóa của dịch vụ. Cơ sở dữ liệu vẫn lưu một giá trị xác thực trên mỗi tài khoản. Tối đa 5 lượt thử mã ngắn mỗi phút trên tiến trình, trong tổng giới hạn 60 lượt. Local và production chỉ nhận mã ngẫu nhiên dài. Kiểm tra bằng `node scripts/cargo.mjs test -p server`.

## Quyết định kỹ thuật

- Luồng thông thường cấp mã ngẫu nhiên 16 byte. Trình duyệt gửi mã trong thân POST JSON qua HTTPS. PostgreSQL chỉ lưu SHA-256 của chuỗi byte ngẫu nhiên. Thiết kế này cần mã do máy sinh đủ dài, không cho người chơi tự đặt mật khẩu ngắn.
- Phiên có token độc lập 32 byte, thời hạn cố định 30 ngày, tối đa 8 phiên mỗi tài khoản. Cookie `__Host-vww` có Secure, HttpOnly, SameSite=Strict, Path=/ và không đặt Domain. Riêng thử nghiệm local HTTP dùng cookie riêng. Tham khảo [OWASP về quản lý phiên](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) và [thuộc tính cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
- API đọc tài khoản từ cookie hợp lệ trên máy chủ. Mỗi tab giữ thêm dấu nhận diện phiên trong bộ nhớ. Lệnh của tab cũ không tự chuyển sang tài khoản mới dù trình duyệt đã thay cookie. API không cho phép truy cập khác nguồn qua CORS. Đăng nhập yêu cầu JSON. Máy chủ giới hạn chung 60 yêu cầu đăng nhập mỗi phút trên một tiến trình, không tin IP do trình duyệt tự khai. Cần giới hạn ở proxy theo nguồn đáng tin khi mở rộng ra đông người.
- Tách quan hệ tài khoản, phiên và dữ liệu mô phỏng. Mỗi tài khoản có tối đa một bản lưu JSONB. Rust luôn đọc trọn thế giới rồi ghi có điều kiện theo phiên bản. Tách từng NPC hoặc vật tư thành bảng riêng sẽ làm tăng số lượt truy vấn trên mỗi bước. Chỉ tách khi có truy vấn độc lập và đo được nhu cầu.
- SQLx dùng tối đa 8 kết nối cho mỗi tiến trình. Theo dõi số lần xung đột, độ trễ mỗi bước, kích thước JSON và lượng WAL trước khi tăng giới hạn. Tìm tài khoản và phiên bằng chỉ mục duy nhất. Có chỉ mục theo tài khoản và thời gian hết hạn để dọn phiên trong lúc đăng nhập.
