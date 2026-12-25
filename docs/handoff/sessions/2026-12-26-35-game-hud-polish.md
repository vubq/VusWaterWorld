# Phiên 2026-12-26-35 · Nâng cấp thẩm mỹ HUD Canvas Hải đồ (gỗ ấm – giấy kem – lưới icon)

- **Trạng thái**: `done`
- **Mốc Git**: `a88ce33` (+ thay đổi phiên 34 chưa commit) → chưa commit (chờ người dùng xem trực tiếp trên DEV)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-011139` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Đồng bộ thẩm mỹ HUD WebGL2 Canvas với phong cách **Stylized Low-Poly / Hải đồ gỗ mật ong ấm – giấy kem – nét mực nâu `#3d271d`** thay vì hộp bát giác xanh đen `#173b45` trước đó.
- Tối ưu theo tư duy game sinh tồn ít chữ (**lưới icon + số + chip chỉ số**, chỉ hiện mô tả chi tiết ở **1 khung Inspector** của mục đang chọn), tận dụng lại la bàn SVG 32 vạch [compass.ts](../../../web/src/ui/assets/compass.ts) và bản đồ biển minh họa [chart.svg](../../../web/src/ui/assets/chart.svg).
- Sửa lỗi trễ `matrixWorld` khi đặt công trình mới trên FPS thấp, kiểm thử toàn diện và triển khai lên DEV.

## 2. Đã thực hiện
- **Mở rộng kiểu dữ liệu HUD khai báo** tại [types.ts](../../../web/src/ui/canvas/types.ts): thêm `Chip`, `Vital`, `headerChip`, `layout` (`build-grid`, `bag-grid`, `crew-tab`, `job-grid`, `tech-grid`, `map-pin`, `zone-grid`), `kind: 'vitals' | 'inspector'`, `pips`, `pin`.
- **Hệ vẽ gỗ ấm – giấy kem & tải sẵn SVG** tại [art.ts](../../../web/src/ui/assets/art.ts) và [paint.ts](../../../web/src/ui/canvas/paint.ts):
  - Đổi bảng màu mực sang nâu espresso `#3d271d` (đồng bộ nét vẽ icon SVG, đồng thời thỏa điều kiện kiểm màu `r < 80` của `tests/smoke.py`).
  - Thêm `roundBox`, `woodFrame` (viền gỗ mật ong 2 lớp nổi khối nhẹ + bóng ấm), `tileFace` (ô nút giấy kem/xanh ngọc/cảnh báo có gờ dưới), `drawChip`, `chipWidth`, `measureText`.
  - Xuất `iconNames` từ [art.ts](../../../web/src/ui/assets/art.ts), tải sẵn 23 icon SVG + `compass-dial` + `sea-chart` (`chart.svg?raw`) ngay trong `version()` và gộp lượt vẽ lại bằng `queueMicrotask` để không còn khung trống 1 frame khi mở bảng lần đầu.
  - Làm mới `medallion` (nền kem, viền đồng) và các glyph nét tròn dày (`pause`, `rotate`, `plus`, `minus`, `close`, `trash`, `arrow`).
- **HUD ngoài màn chơi** tại [deck.ts](../../../web/src/ui/canvas/deck.ts), [workCard.ts](../../../web/src/ui/canvas/workCard.ts) và [notice.ts](../../../web/src/ui/canvas/notice.ts):
  - Thanh menu dưới (`belt`): chuyển sang **5 ô gỗ vuông 100% icon lớn** (bỏ chữ `"Xây"` thường trực, chỉ hiện tooltip giấy kem khi hover/nhấn giữ).
  - Góc trái dưới: khôi phục **la bàn 32 vạch** `compass.ts` có kim xoay thật theo góc camera.
  - Góc phải dưới: gom `rotate`, `plus`, `minus` thành **1 thanh con nhộng gỗ–giấy kem** liền khối (`132×44`).
  - Đồng bộ khung gỗ/giấy kem cho đồng hồ, thanh tài nguyên (`cargo`), nút `settings`/`log` (nền kem nổi rõ nét icon), nhiệm vụ, huy hiệu nghề nền kem trên chân dung, nhãn tiến độ trên công trường, thẻ phân công `workCard` (chip vật tư `[icon đã dùng/tổng]`), và thông báo `notice`.
- **Thiết kế lại bảng Hải đồ theo mô hình Lưới Icon + 1 Inspector** tại [panels.ts](../../../web/src/ui/canvas/panels.ts) và [chartPage.ts](../../../web/src/ui/canvas/chartPage.ts):
  - Thu gọn header còn `52px` ván gỗ ấm, bỏ dòng chữ in hoa `BIỂN VÔ TẬN / HẢI TRÌNH` và các câu phụ đề hướng dẫn thừa; hiển thị `headerChip` gọn bên phải.
  - **Xây dựng**: lưới 2×2 ô công trình kèm chip `[icon số]` cho chi phí & hiệu quả (`+1 ô`, `+nước/3h`, `+đồ ăn/3h`, `+%`).
  - **Kho đồ**: lưới 3×2 ô icon lớn + số lượng + vạch đầy; 1 khung mô tả đáy bảng cho vật phẩm đang chọn.
  - **Thành viên**: 3 thẻ chân dung gọn (icon nghề + chấm trạng thái, bỏ chữ `"Khỏe mạnh"` lặp), 1 thanh chỉ số ngang không chữ (`❤️` / `🍗` / `💧`) kèm đặc tính, lưới 5 ô nghề có chấm XP (`pips`) và 1 khung chi tiết đáy.
  - **Nghiên cứu**: 3 ô công nghệ gọn kèm chip số chi phí rút gọn tự xuống dòng (`drawChipRow` căn giữa đa dòng, hết tràn ở `390×844` và `320×640`) và 1 thẻ hành động/mô tả chi tiết phía dưới.
  - **Hải đồ**: hiển thị bản đồ minh họa [chart.svg](../../../web/src/ui/assets/chart.svg) giữ đúng tỷ lệ với 3 ghim chạm trực tiếp (`spot0..2`), 3 thẻ điểm đến gọn (`zone0..2`) và 1 khung thông tin đáy (ghi rõ `"Biển khởi đầu êm dịu · Học Giải mã tín hiệu để đi biển xa"` khi đang khóa ở Biển Lặng).
  - Rút gọn chữ mô tả thừa trong **Nhiệm vụ** và **Cài đặt**; giữ nguyên toàn bộ khóa/luồng tương tác (`sound`, `volume` slider, bản quyền, `restart`).
- **Sửa lỗi pick ô đặt công trình ở FPS thấp** tại [construction.ts](../../../web/src/scene/construction.ts): gọi `deck.updateMatrixWorld(true)` ngay cuối `preview(kind)` để các ô xanh mới tạo có `matrixWorld` hợp lệ ngay khi người chơi bấm đặt trước khi khung hình tiếp theo kịp chạy.

## 3. Quyết định & Ràng buộc mới
- Giữ `ink = '#3d271d'` (`r = 61 < 80`) để vừa ăn nhập nét nâu SVG vừa vượt kiểm tra tương phản `color_bins` trong `tests/smoke.py`.
- Không đưa `.webp` cũ từ `web/src/ui/assets/paint/` hay `.glb` vào bản build (`web/dist/assets/` chỉ giữ JS/CSS/font/MP3; SVG/compass/chart được Vite đóng gói sạch).
- Giữ nguyên thay đổi phiên 34 chưa commit (`canvasUi.ts`, `input.ts`, `controller.ts`, `boot.ts`, `smoke.py`, `smoke_local.py`).

## 4. Kiểm thử & Xác minh
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, `13/13` test client, `16/16` test Rust, `cargo clippy --all-targets --locked -- -D warnings`).
- `npm run build`: **PASS** (`web/dist/assets/` sạch, không chứa `.webp` hay `.glb`).
- `tests/smoke_local.py`: **PASS 7/7 cổng** (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, `409/offline/WebGL recovery`, `boot error retry`).
- Chụp và kiểm tra trực tiếp ảnh render (`1440×900`, `390×844` DPR 2, `320×640` DPR 2): xác nhận hết tràn chip ở `Nghiên cứu`, `chart.svg` và icon `heart`/`moon` hiện ngay từ lần mở đầu trên PC & mobile.
- `tests/models.py` & `tests/avatars.py`: **PASS** (`87484 triangles`).
- `npm run deploy`: **PASS** — backup `/var/backups/vuswaterworld-dev/20261226-011139-750975.sqlite`, xác thực `27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-011139`. Kiểm `http://127.0.0.1:19091/` và <https://vuswaterworld-dev.tail52a635.ts.net/> trả `HTTP 200 OK`; `git diff --check` sạch.

## 5. Còn dở & Bước tiếp theo
- Đang chờ chủ dự án chơi thử và duyệt thẩm mỹ HUD mới trên DEV; toàn bộ thay đổi phiên 34 và 35 đang để chưa commit/push.
