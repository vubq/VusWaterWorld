# Phiên 2026-12-28-131 · Đồng bộ model Lều đôi và đưa Dân số lên thanh HUD chính

- **Trạng thái**: `done`
- **Mốc Git**: `2033187` → `ae28280` và commit bàn giao
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261228-143512`
- **Tác nhân**: Antigravity

## 1. Mục tiêu

- Chỉnh lại model 3D và minh họa HUD của **Lều đôi** (`ID = 11`, `2×2`, `4 ván tàu + 2 dây dù + 2 vải buồm`) cho đồng bộ hoàn toàn với chất liệu gỗ tàu bạc nắng, gỗ dầm nước, dây gai 3 tao và vải buồm của bộ model phiên 114, xóa cảm giác phẳng / đồ chơi.
- Đưa chỉ số **Dân số / Sức chứa chung** (`3/4`, `3/0`,...) lên thẳng **thanh tổng quát trên cùng của HUD chính** để người chơi nhìn thấy ngay khi quan sát bè mà không phải ấn vào nhà mới xem; tách rõ trạng thái ngủ cục bộ trong cửa sổ chi tiết từng lều.

## 2. Đã thực hiện

- **Atlas vật liệu & Model 3D Lều đôi**:
  - `web/src/models/construction/timber.ts`: bổ sung vùng số 9 `sailcloth` (`x = 772..1020, y = 520..764`) trong cùng atlas `1024×1024` dùng chung 1 lượt vẽ, mô phỏng vải buồm dệt sợi ngang/dọc, vết muối biển, vệt ẩm chân mái, đường may gập đôi và ánh sợi vải mờ (`fres * 0.05`) không bóng nhựa.
  - `web/src/models/buildings/tent.ts`: giữ nguyên 9 mốc lắp ráp có tên (`sleepers`, `portCot`, `starboardCot`, `frames`, `ridgeKnots`, `guyLines`, `portSail`, `starboardSail`, `ridgeCover`), tỉ lệ `2×2` và hai cửa đối diện (`0°` / `90°`); dựng lại ba đà kê gỗ dầm nước (`driftwood`), dầm bệ và hai sạp ván tàu vát mép có mặt cắt đầu gỗ (`board`, `endGrain`), khung kèo chữ A vát ngọn giao nhau chằng dây gai 3 tao kèm cuộn dây dự phòng, bốn cọc neo gỗ căng dây chằng đôi, mái vải buồm bốn khổ khâu dọc võng tự nhiên theo pháp tuyến mượt liên tục có sọc nâu đỏ hàng hải kèm dây thu buồm, rèm cửa vén buộc hai đầu, đệm gối vải gấp bên trong và nẹp nóc vải nhuộm vỏ cây.
  - `web/src/ui/assets/tentPlan.ts`, `web/src/ui/assets/icons/tent.svg`, `web/src/ui/canvas/buildPlan.ts`: bổ sung bản vẽ nét mực trục đo `tentPlan.ts` đồng bộ với `floorPlan.ts` và `storagePlan.ts` trong Xây dựng → Kết cấu, đồng thời nâng cấp biểu tượng `tent.svg`.
- **Chỉ số Dân số tổng quát trên HUD chính**:
  - `web/src/ui/canvas/deck.ts`, `web/src/ui/canvas/controller.ts`: thêm ô chỉ số tổng quát `population` (`👥 3/4`, `3/0`,...) ở đầu bên trái thanh tổng quát trên cùng (`cargo`) ngay cạnh năm vật tư thiết yếu, ngăn cách bằng vạch đôi màu đồng, đổi sang sắc nâu đỏ cảnh báo khi `residents > capacity`, chạm hoặc nhấn `Enter` mở ngay bảng `Thành viên` và trả tiêu điểm bàn phím khi đóng. Đảm bảo mọi ô chạm `≥ 44 × 44 px` trên cả `320×640` và `667×375`.
  - `web/src/ui/canvas/commandBar.ts`, `web/src/ui/canvas/housing.ts`: gỡ huy hiệu nhỏ chồng lên nút `Thành viên` ở thanh công cụ dưới (vẫn giữ thông tin `Dân số` trong gợi ý của nút) để 5 nút tròn đồng đều; bỏ dòng `Dân số` khỏi chân cửa sổ chi tiết từng `Lều đôi`, chỉ hiển thị trạng thái cục bộ của lều đó (`Đang ngủ 0/2..2/2 · Hồi mệt +10%`).
- **Info DEV, tài liệu & kiểm thử**:
  - Cập nhật `web/review/development/{plans,view,history,guides}.ts`, `web/review/handbook.ts`, chụp bộ 3 ảnh đối chiếu `1280×800` trước/sau và cận cảnh (`web/review/public/art/tent-131-{before,after,close}.webp`).
  - Đồng bộ `docs/{hud,assets,gameplay}.md`, `CHANGELOG.md`, `tests/{housing,review}.py` cùng `STATE.md`, `INDEX.md`.

## 3. Quyết định & Ràng buộc mới

- Toàn bộ chi tiết nhìn thấy của lều đôi chỉ sử dụng gỗ tàu/gỗ dầm nước, dây gai và vải buồm khớp đúng công thức `4 ván tàu + 2 dây dù + 2 vải buồm`; dùng chung material của `timber.ts` nên không phát sinh thêm texture hay lượt vẽ rời.
- Chỉ số `Dân số / Sức chứa` là chỉ số toàn bè trên thanh tổng quát trên cùng của HUD chính; cửa sổ từng lều chỉ phản ánh chỗ ngủ và hiệu ứng của riêng lều đó.
- Dữ liệu tài khoản thử DEV #1 (`revision = 8508`, `ticks = 11622`, 2 lều đôi, 1 người đang ngủ, dân số `3/4`, đủ 6 trạm) hoàn toàn tương thích, giữ nguyên tiến độ để chủ game vào xem ngay.

## 4. Kiểm thử & Xác minh

- `npm run build:review`, `npm run check` (TypeScript, kiến trúc, Node `client.test.mjs` + `review.test.mjs`, Rust workspace tests, Clippy `-D warnings`) và `npm run build`: tất cả `exit 0`.
- `python tests/models.py`: qua toàn bộ kiểm tra 9 mốc lắp của lều đôi, dùng chung `drawRange`, UV, thay thế GLB và đi qua ngưỡng cửa lều ở cả hai hướng xoay.
- `python tests/smoke_local.py --housing` và `python tests/smoke_local.py --review`: `PASS` trên cả ba khung hình `1280×800`, `390×844`, `844×390` (xác nhận `population` trên thanh HUD trên cùng từ `3/0` → `3/2` → `3/4`, chạm mở `Thành viên`, và 4 ảnh `1280×800` tại `#phat-trien/ke-hoach/quy-mo`).
- `python tests/smoke_local.py`: `PASS` đầy đủ trên `1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, `1050×720` (không chồng lấn vùng chạm, mọi nút chính `≥ 44 × 44 px`, `webgl2.getError() === 0`).
- `npm run deploy`: backup `/var/backups/vuswaterworld-dev/20261228-143512-457345.dump`, preflight hợp lệ `1` bản lưu DEV, phát hành `/opt/vuswaterworld-dev/releases/20261228-143512` (`REVISION = ae282802eed0c05ca47d5eb752fa48d8c2f18c57`). Playwright xác minh trực tiếp HTTPS `https://vuswaterworld-dev.tail52a635.ts.net/` và `/test/info/#phat-trien/ke-hoach/quy-mo` + `#phat-trien/nhat-ky/dong-bo-leu-dan-so` không tràn ngang trên `1280×800`, `390×844`, `844×390`, `320×640`. Production `/opt/vuswaterworld-production/releases/20261224-233547` giữ nguyên.

## 5. Còn dở & Bước tiếp theo

- Không còn việc dở trong yêu cầu này. Các nhánh nâng cấp nhà gỗ đôi, giường tầng, cứu người và sinh sản giữ ở trạng thái đề xuất chờ duyệt theo lộ trình.
