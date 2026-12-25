# Phiên 2026-12-25-06 · Sửa lỗi hướng mặt lưới viền mạn bè và lệch mép sóng/bọt nước

- **Trạng thái**: `done`
- **Mốc Git**: `5298582` + thay đổi chưa commit trên `dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-011921`
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Tìm đúng nguyên nhân gốc và sửa lỗi hiệu ứng sóng đánh vào bè trên bản DEV (`20261225-010513`).

## 2. Đã thực hiện
- **Nguyên nhân gốc phát hiện qua ảnh cắt 4× và chẩn đoán số học**:
  1. Trong [perimeter.ts](../../../web/src/models/raft/perimeter.ts), hướng tam giác (winding) của `logZ`, `logX`, `beamZ` và nắp đầu `logX`, `beamX` bị ngược vào trong nên bị Three.js loại bỏ mặt (backface culling). Thân gỗ mạn `±X`, đầu thân gỗ thò `±Z` và đầu đà `±X` trở nên trong suốt từ bên ngoài, chỉ còn vòng dây thừng, mặt cắt tròn lơ lửng trên nước và một đường kẻ mảnh từ mặt trong vách gỗ; ngoài ra `4` vòng dây buộc của `buildEndRim` quấn theo mặt phẳng `Y-Z` xuyên qua thân `logZ`.
  2. `hull.ts` đặt `edge = 0` tại mép sàn trong (`±2.50`), trong khi viền gỗ mạn & đầu gỗ thò ra thêm `~0.12–0.134m` (`±2.634`). `water.frag.glsl` tính `shore = 1.45*edge + churning - 0.64*relativeHeight` và `trails.ts` lấy mẫu `d ∈ [0, 0.24]` khiến bọt và vệt sóng vỗ bị đẩy vào dưới thân gỗ.
- **Sửa chữa**:
  - [perimeter.ts](../../../web/src/models/raft/perimeter.ts): đảo winding hướng ra ngoài cho thành bên `logZ`, thành bên và nắp đầu `logX`, nắp đầu `beamX`, thành bên `beamZ`. Đổi dây buộc đầu `±Z` thành `3` vòng chính mặt phẳng `X-Y` (`z = 0.468, 0.490, 0.512`) ôm trọn `beamX` + bụng `logZ`, kèm `2` cổ xiết `Y-Z` (`dx = ±0.056`) khóa ngang `beamX` và `1` đuôi dây ngắn ôm sát sườn ngoài `logZ`.
  - [water.frag.glsl](../../../web/src/terrain/ocean/water.frag.glsl): đổi `edge` trừ thêm `0.12` (`texture2D(hull,...).r*2.0-0.5 - 0.12`), điều chỉnh `churning = 0.22*(chop.b-0.5) + 0.11*(fine.b-0.5)` và `shore = 1.08*edge + churning - 0.72*relativeHeight` để đường sóng vỗ & bọt trắng ôm ra mặt ngoài thân gỗ mạn. Giữ nguyên `hull.ts` để tương thích bài kiểm thử `tests/client.test.mjs`.
  - [trails.ts](../../../web/src/terrain/ocean/trails.ts): dời dải lấy mẫu tạo vệt bọt sóng từ `d >= 0 && d < 0.24` sang `d >= 0.08 && d < 0.34`.

## 3. Quyết định & Ràng buộc mới
- Giữ nguyên `hull.ts` (`edge = 0` tại mép sàn trong `±2.50`) để không phá bất biến trong `tests/client.test.mjs`; chỉ bù độ dày viền mạn `0.12m` ở `water.frag.glsl` và dải lấy mẫu `trails.ts`.

## 4. Kiểm thử & Xác minh
- `npx prettier --write web/src/models/raft/perimeter.ts web/src/terrain/ocean/trails.ts`: sạch.
- `npm run check`: **PASS** (`tsc -p web`, `scripts/check-architecture.mjs`, `11/11` test JS, `12/12` test Rust, `cargo clippy --all-targets --locked -- -D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: **PASS** (`Deck layouts, GLB replacement, fallback, shared geometry and request counts passed`).
- Chụp và xem trực tiếp bằng Playwright chuỗi khung hình sóng + 5 ảnh cắt 4× (cạnh `+X`, đầu `+Z`, cạnh sau `-X`, góc xoay và góc mở rộng chữ L `(3,0),(3,1),(0,3)`): `0` lỗi/cảnh báo console; toàn bộ thân gỗ mạn, đầu gỗ thò, đà ngang và chốt góc đặc 100%, không còn dây lơ lửng hay đường cắt mảnh; sóng và bọt trắng vỗ tự nhiên quanh mép ngoài cả 4 phía lẫn góc trong/ngoài chữ L.
- `npm run deploy` (`./deploy/release-dev.sh`): **PASS** → `/opt/vuswaterworld-dev/releases/20261225-011921` (backup `/var/backups/vuswaterworld-dev/20261225-011921-987512.sqlite`, xác thực `24` ván dev). `http://127.0.0.1:19091/` (`LOCAL OK`) và `https://vuswaterworld-dev.tail52a635.ts.net/` (`PUBLIC HTTPS OK`) khớp `web/dist/index.html`.
- `tests/smoke.py` trên server tạm độc lập (`1440×900`, `390×844` DPR 2, `844×390` DPR 2): **PASS** (`SMOKE OK`).

## 5. Còn dở & Bước tiếp theo
- Chờ chủ dự án kiểm tra lại hiệu ứng sóng đánh vào bè trên bản DEV trước khi commit/push trên `dev` hoặc nâng cấp nhóm model tiếp theo.
