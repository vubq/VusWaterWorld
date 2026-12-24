# Phiên 2026-12-24-04 · DEV và PRODUCTION

- **Trạng thái** `blocked` ở bước xác thực Tailscale cho domain production
- **Mốc Git** `0c44ad3` → `73e91eb` trên dev và production, tag `v0.1.0`. Bàn giao cuối phiên chỉ ghi trên dev.
- **Bản DEV** `/opt/vuswaterworld-dev/releases/20261224-233524`
- **Bản PRODUCTION** `/opt/vuswaterworld-production/releases/20261224-233547`
- **Tác nhân** Codex

## 1. Mục tiêu
Tách nhánh, dữ liệu, công cụ kiểm thử và quy trình phát hành. Giữ nguyên ván DEV, mở production mới, giữ chung giao diện và tính năng.

## 2. Đã thực hiện
- Tạo, push dev và production từ main. Chọn dev làm mặc định GitHub. Sau khi thử DEV, fast-forward production lần đầu theo yêu cầu thiết lập.
- Cập nhật `Cargo.toml`, lockfile, `crates/server`, `crates/simulation` và bài kiểm thử. Di chuyển storage và schema cũ sang `crates/storage` và `migrations`. Thêm đánh dấu môi trường và phiên bản lưu.
- Thêm `crates/dev-admin`, `config/balance/default.toml`, mẫu ghi đè, lệnh npm, script backup, login, quản trị, phát hành cùng các unit trong `deploy/{dev,production,shared}`. Chuyển file DEV world.sqlite sang dev.sqlite khi đã dừng dịch vụ và xác minh backup.
- Cập nhật AGENTS, README, CHANGELOG, deploy/README, docs/api, development, gameplay, testing, environments, dev-admin, release và handoff. Ghi nhận dịch vụ và port ở hồ sơ máy QuangVu.

## 3. Quyết định
Chỉ phát triển trên dev. Mỗi dịch vụ dùng DynamicUser và node Tailscale riêng. Production không cài dev-admin. CLI chỉ nhận mã ván bằng stdin, chỉ mở DB DEV đã tạo. Cấu hình thử đặt ngoài Git, hiện không bật. Game chưa có bản vẽ rơi ngẫu nhiên.

## 4. Kiểm thử
- `npm run check` đạt 11 JS, 12 Rust, TypeScript, quy tắc kiến trúc và Clippy. `npm run build` đạt, còn cảnh báo kích thước chunk Three.js. `cargo fmt --all --check` đạt.
- `tests/smoke.py` trên DB tạm ở 1440×900, 390×844 và 844×390 đạt. Không thử điện thoại vật lý.
- Thử nâng cấp bản sao của 23 ván DEV, từ chối mở sai role hai chiều. Đối chiếu từng ván sau deploy, kiểm tra integrity cả hai DB. Production trống. Đã sao lưu ở /var/backups/vuswaterworld-{dev,production}.
- Thử CLI đã cài với SQLite tạm tách trong mount namespace systemd. Tạo snapshot, cấp kim loại, mở signal, chuyển ngày 100, restore đúng dữ liệu và tăng revision từ 1 lên 5.
- Thử script production từ nhánh dev bị chặn. Triển khai đúng nhánh qua `npm run deploy` và `npm run deploy:production`. So sánh server và web trùng byte, không có binary admin trong release production.
- Playwright chỉ đọc xác minh WebGL2, HUD, bảng xây dựng, mặc định API của hai cổng và HTTPS DEV. HTTPS production chưa xác minh.

## 5. Còn dở
Chủ máy cần xác thực node production bằng `./deploy/production/login.sh` nếu trang đã mở hết hạn. Timer tự kiểm tra DNS, quyền Funnel và backend. Sau khi đăng nhập, kiểm tra HTTPS từ mạng ngoài, cập nhật trạng thái dự án và hồ sơ hạ tầng. Không gửi liên kết đăng nhập hoặc mã ván vào log.
