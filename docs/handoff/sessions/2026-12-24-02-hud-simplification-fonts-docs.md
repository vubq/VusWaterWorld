# Phiên 2026-12-24-02 · Hoàn thiện tinh giản HUD, font Baloo 2 + Signika và tài liệu bối cảnh

- **Trạng thái**: `done`
- **Mốc Git**: `aa06b02` → `c7b402f` (gồm 3 commit: `59f75c8`, `6f1e2be`, `c7b402f`)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261224-223414` (`https://vuswaterworld-dev.tail52a635.ts.net/`)
- **Tác nhân**: Antigravity (tiếp quản phần đang dở từ phiên Codex `17-12-48`)

## 1. Mục tiêu
- Hoàn thiện nốt đợt tinh giản chữ trên HUD và các bảng quản lý (Codex trước đó làm dở menu dưới, nhiệm vụ, Kho đồ, Nghiên cứu thì hết credit).
- Đánh giá và nâng cấp font chữ phù hợp chất game sinh tồn vẽ tay trên biển.
- Bổ sung tài liệu bối cảnh/cốt truyện dự án (`docs/world.md`), rà soát liên kết, deploy dev và commit/push gọn.

## 2. Đã thực hiện
- **Hoàn thiện tinh giản HUD & bảng quản lý (`59f75c8`)**:
  - Tạo [heart.svg](../../../web/src/ui/assets/icons/heart.svg) theo nét vẽ Hải đồ (tổng 23 icon SVG trong `web/src/ui/assets/icons/`).
  - Nối trạng thái chọn `selection` và thao tác `inspect*`/`item*` trong [context.ts](../../../web/src/ui/panels/context.ts) và [controller.ts](../../../web/src/ui/hud/controller.ts); nhảy thẳng sang *Giải mã tín hiệu* khi mở Nghiên cứu từ Hải đồ bị khóa.
  - Tinh giản [build.ts](../../../web/src/ui/panels/build.ts) (huy hiệu `ô trống` + chỉ số `+1 ô`, `+2/3h`, `+1/3h`, `+40%`), [team.ts](../../../web/src/ui/panels/team.ts) (icon tim/thức ăn/nước, 5 sao cấp nghề, tim `+` hồi sức, gộp trạng thái và đặc điểm), [map.ts](../../../web/src/ui/panels/map.ts) (huy hiệu `Êm dịu`, `+2 / vớt`), và khung chi tiết cho [inventory.ts](../../../web/src/ui/panels/inventory.ts), [research.ts](../../../web/src/ui/panels/research.ts).
  - Sửa thứ tự lớp `nav` (`z-index: 2`) trong [controls.css](../../../web/src/ui/styles/hud/controls.css) để tooltip nhấn giữ không bị la bàn/camera che trên mobile; hủy hẹn giờ nhấn giữ khi kéo lệch > 16 px trong [hints.ts](../../../web/src/ui/hud/hints.ts).
  - Mở rộng [smoke.py](../../../tests/smoke.py) kiểm tra thanh menu chỉ icon, tooltip nhấn giữ cảm ứng, bỏ tiêu đề Nhiệm vụ, icon nhu cầu, sao cấp nghề, lưới Kho đồ và chọn công nghệ.
- **Sửa lỗi hiển thị HUD/CSS (`6f1e2be`)**:
  - Sửa căn chỉnh `#placing` ([controller.ts](../../../web/src/ui/hud/controller.ts), [controls.css](../../../web/src/ui/styles/hud/controls.css)), tránh trùng 2 tooltip `:focus-visible`/`:hover`/`.hint`, bỏ nền vuông thừa sau `rail.svg` ([frame.css](../../../web/src/ui/styles/components/frame.css)), sửa cắt mép/vị trí huy hiệu cảnh báo chân dung ([team.css](../../../web/src/ui/styles/hud/team.css)), và giữ lưới kho đồ 3 cột trên màn hẹp ([catalog.css](../../../web/src/ui/styles/panels/catalog.css)).
- **Nâng cấp font & dọn gói thừa (`c7b402f`)**:
  - Thay cặp Fraunces + Nunito bằng **Baloo 2 Variable** (`h2`/`h3`, `700–800`) + **Signika Variable** (HUD/số liệu/nhãn, `450–700` đúng trục native) trong [fonts.css](../../../web/src/ui/styles/fonts.css), [theme.css](../../../web/src/ui/styles/theme.css) và các file CSS liên quan; chỉ nạp tập `vietnamese` + `latin` (~97.2 KB).
  - Gỡ `@fontsource-variable/fraunces` và `@fontsource-variable/nunito` khỏi [package.json](../../../package.json) / [package-lock.json](../../../package-lock.json).
- **Tài liệu & ảnh chụp**:
  - Tạo [docs/world.md](../../world.md); cập nhật [AGENTS.md](../../../AGENTS.md), [README.md](../../../README.md), [CHANGELOG.md](../../../CHANGELOG.md), [docs/assets.md](../../assets.md), [docs/roadmap.md](../../roadmap.md), [docs/gameplay.md](../../gameplay.md), [docs/testing.md](../../testing.md) và 4 ảnh `docs/{desktop,mobile,build,team}.png`.

## 3. Quyết định & Ràng buộc mới
- Chốt cặp font **Baloo 2 + Signika** vì đồng bộ nét tròn ấm với bộ SVG Hải đồ và nhẹ hơn (~97.2 KB), không dùng Fraunces (hơi giống tạp chí).
- Giữ giới hạn weight Signika tối đa `700` và Baloo 2 tối đa `800` để trình duyệt không tạo faux-bold làm bết dấu tiếng Việt.
- Tài liệu dự án chỉ tổng hợp từ mã nguồn hiện tại và đúng phiên làm việc gần nhất trong thư mục này, không trộn nội dung từ các phiên cũ khác.

## 4. Kiểm thử & Xác minh
- `npm run check`: đạt (`tsc`, kiểm tra kiến trúc, `11/11` test client, `8/8` test Rust, Clippy `-D warnings`).
- `npm run build` & `./deploy/release-dev.sh`: đạt (`/opt/vuswaterworld-dev/releases/20261224-223414`), `127.0.0.1:19091` và `https://vuswaterworld-dev.tail52a635.ts.net/` khớp `web/dist/index.html`.
- `tests/smoke.py`: đạt trên `1440×900`, `390×844` (DPR 2), `844×390` (DPR 2); đã xem ảnh thực tế các bảng quản lý và màn hẹp `320×660`.
- `tests/models.py`: đạt trước đợt đổi font cuối (không đổi code 3D/GLB sau đó).
- Kiểm tra liên kết nội bộ: 208/208 liên kết & anchor trong 11 file Markdown hợp lệ.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở trong đợt HUD/font/tài liệu.
- Gợi ý hướng phát triển gameplay tiếp theo theo [roadmap.md](../../roadmap.md): mốc **Đời sống trên bè** (di chuyển trên sàn, đặt chỗ làm việc, di dời/tháo dỡ, giấc ngủ, tinh thần và tính cách).
