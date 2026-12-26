# Phát hành

[Hai môi trường](environments.md) · [Vận hành máy chủ](../deploy/README.md) · [Kiểm thử](testing.md)

## DEV

Dùng `git switch dev` khi cây làm việc sạch. Chạy `npm run check`, `npm run build`, thử trên DB tạm rồi `npm run deploy` khi cần cập nhật DEV. DEV cho phép thử thay đổi chưa commit, tệp `REVISION` sẽ có hậu tố `-dirty`. Khi được yêu cầu đẩy Git, dùng `git push origin dev`.

## Chuyển phiên bản sang PRODUCTION

Chỉ thực hiện khi chủ dự án yêu cầu đưa mốc cụ thể sang production. Chọn SHA của bản đã thử trên dev. Giữ nguyên nhánh làm việc nếu đang có thay đổi chưa lưu. Khi dùng cùng thư mục, trở về dev sau thao tác.

```bash
set -e
git fetch origin
git status -sb
: "${approved:?Set approved to the reviewed commit SHA}"
git merge-base --is-ancestor "$approved" origin/dev
git switch production
git merge --ff-only origin/production
git merge --ff-only "$approved"
test "$(git rev-parse HEAD)" = "$(git rev-parse "$approved")"
git push origin production
git switch dev
```

Nếu nhánh đã phân kỳ, dừng để kiểm tra lịch sử và thử lại trên dev. Không force push. Push Git không tự thay bản đang chạy.

## Triển khai PRODUCTION

Chỉ chạy khi có yêu cầu deploy production. Kiểm tra SHA trên `origin/production` khớp phiên bản đã duyệt. Script chỉ nhận nhánh production sạch đã push. Nó cài phụ thuộc, kiểm thử và build, sao lưu DB hiện có, thử migration trên bản sao và giải mã từng hành trình trước khi thay `current`. Lần đầu chuyển từ bản sao SQLite của đúng môi trường. Không kết nối chéo. Chỉ server và web được đưa vào release cùng mã Git.

```bash
git switch production
npm run deploy:production
git switch dev
```

Kiểm tra HTTP, trạng thái Funnel và HTTPS theo [hướng dẫn máy chủ](../deploy/README.md). Khi phát hành thành công, gắn tag phiên bản duy nhất vào đúng SHA đã triển khai, ví dụ `git tag -a v0.1.0 production -m "Thế giới nước vô tận của Vũ v0.1.0"` rồi `git push origin v0.1.0`. Không di chuyển tag cũ. Ghi trạng thái và log phiên trên dev.

## Thay đổi DB

Thêm tệp SQL có số thứ tự trong [migrations/postgres](../migrations/postgres/), bổ sung bước nâng cấp giao dịch cho cả bản sao và DB chính ở [trình triển khai](../deploy/shared/postgres.py), đồng bộ phiên bản trong [storage](../crates/storage/src/lib.rs). Không sửa migration đã áp dụng. Khi đổi cấu trúc JSON, tăng `FORMAT`, thêm nhánh giải mã phiên bản trước và kiểm thử khứ hồi. Không thay ID cũ. Thử bản sao DB trước mỗi lần nâng cấp. Việc sao lưu có thể diễn ra khi đang chơi, nên nếu cần một điểm khôi phục chính xác hãy tạm ngừng ghi trước khi sao lưu.

## Quay lại bản trước

Chỉ dùng hướng dẫn bên dưới cho hai release cùng dùng PostgreSQL. Không chuyển symlink về bản SQLite sau khi đã nhận lệnh mới trên PostgreSQL. Bản sao cũ sẽ thiếu các thay đổi đó.

Xác nhận bản cũ đọc được schema và JSON hiện tại trên bản sao. Nếu có thay đổi không tương thích, dừng ghi, sao lưu cả DB mới, đối chiếu dữ liệu và lập kế hoạch khôi phục riêng. Không tự ghi đè DB bằng backup. Với hai phiên bản tương thích, chạy trong Bash sau khi đã chọn đúng môi trường và đường dẫn bản cũ.

```bash
(
  set -eu
  case ${role:-} in dev|production) ;; *) exit 2 ;; esac
  base=/opt/vuswaterworld-$role
  : "${previous:?Set previous to the verified release path}"
  test "$(dirname "$(realpath "$previous")")" = "$base/releases"
  test -x "$previous/server"
  test -s "$previous/web/dist/index.html"
  sudo /usr/bin/python3 deploy/shared/postgres.py backup "$role"
  sudo ln -s "$(realpath "$previous")" "$base/current.rollback"
  sudo mv -Tf "$base/current.rollback" "$base/current"
  sudo systemctl restart "vuswaterworld-$role.service"
  sudo systemctl start "vuswaterworld-$role-serve.service"
)
```

Các bản trước khi tách môi trường dùng đường dẫn DB và biến môi trường cũ. Không áp dụng lệnh đổi liên kết đơn thuần cho các bản đó.
