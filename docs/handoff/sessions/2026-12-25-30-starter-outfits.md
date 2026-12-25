# Phiên 2026-12-25-30 · Đồ vải khởi đầu của người trên bè

- **Trạng thái**: `done`
- **Mốc Git**: `10ceae2` → chưa commit
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-224030` (đã đưa lên DEV theo yêu cầu).
- **Tác nhân**: Vếc cùng các nhánh triển khai, mỹ thuật, kiểm dáng, QA, save và rà soát.

## 1. Mục tiêu
- Làm hai mẫu sinh tồn miễn phí, một nam và một nữ, cùng bậc thấp nhất; lớp ngoài rời khỏi cơ thể.

## 2. Đã thực hiện
- Hai preset trong `wardrobe/catalog.ts`; dùng lại rập thân/tay trong `wardrobe/tops.ts` và quần trong `wardrobe/bottoms.ts`. `body.ts` chỉ thêm mã quần vào vùng da đã che. `survivor.ts` chọn bộ theo giới; không sửa rig, khuôn mặt hay hoạt ảnh.
- Duy trì các ID cũ, catalog năm bộ mẫu cũ và ưu tiên model nhập ngoài. Ảnh HUD không thay. Cập nhật `tests/avatars.ts`, `scripts/avatars-blender.py`, `docs/{avatars,assets,world}.md`, `docs/handoff/{STATE,INDEX}.md`.

## 3. Quyết định & Ràng buộc mới
- Đồ vải bạc, may vá đơn giản, chân trần. Không biến “bậc miễn phí” thành cơ chế kinh tế: không kho đồ, vật phẩm, giá, tài nguyên, bonus hay schema mới. Không xuất mẫu đè vào asset cá nhân.
- Ván cũ không lưu outfit. Client mới sẽ hiện cùng hai mẫu cho cả ván cũ và mới; không đọc hay ghi DB để đổi trang phục.

## 4. Kiểm thử & Xác minh
- Bản sao sạch từ 375 tệp của checkout (bao gồm các sửa đổi chưa commit của phiên 28–29). Đối chiếu trước khi nhập local, giữ nguyên các thay đổi ngoài phạm vi; không đọc bản lưu thật.
- `npm run check`: TypeScript, kiến trúc, 12/12 test JS, 16/16 test Rust, Clippy đạt. `npm run build`: Vite và server release đạt (cảnh báo chunk Three >500 kB như trước); gói client kiểm thử `index-Dm6-ELcD.js` SHA-256 `51cd408b32b332bc538cff55f9e51663b4b4e0fb7c1ffbc8b07764e26a4ac281`.
- Chromium/WebGL2 `tests/avatars.py --export`: ánh xạ thật Minh/Hải→nam, An→nữ; 8 dáng mặc/tháo đồ, lượt vẽ ghép, lớp áo/quần tách được, 55 xương / 14 socket, các món cũ và GLB đạt. Blender headless `scripts/avatars-blender.py -- --wardrobe` nhập 7/7 bộ: 2 bộ mới có đúng 2 lớp áo/quần; giữ Idle/Walk. Không ghi GLB vào checkout.
- Kiểm hình học: chỉnh mép vạt áo nữ và miếng vá đầu gối ôm theo đúng các đỉnh/đường chia của vải. Kiểm 4.800 điểm vạt, 1.920 điểm vá qua 6 tư thế: không bị chìm trong các mẫu đo. 32.760 phép đo tọa độ/trọng số, 8 dáng × 14 lượt tư thế/rig đạt. Không phải bằng chứng cho tất cả góc máy hay tư thế bất kỳ.
- `tests/models.py` và `tests/smoke.py` trên SQLite tạm: đạt 1440×900, 390×844, 844×390; camera khi chạm chọn đúng người cả 6/6 lần ở hai chiều mobile giả lập. So sánh hình trên cảnh bè thử; không phải thử iPhone thật. Chân dung SVG trên HUD không thay theo áo.
- 19 mã cũ, 5 bộ cũ, 2 base giữ tương thích; 48/48 cặp buffer hình học trùng từng byte (8 dáng × 6 cấu hình). Mã Rust, migration, cấu hình, save và model bindings giữ nguyên.

- DEV đã triển khai lúc 22:40:30 (+07) từ đúng gói kiểm thử độc lập. Không build lại hoặc lấy binary mới: `server` và `dev-admin` giống từng byte bản trước `/opt/vuswaterworld-dev/releases/20261225-222747`. Sau mở release mới, dịch vụ PID 1468842 active/running, 0 restart lỗi; 13/13 asset không nén khớp SHA qua cả HTTP localhost và HTTPS công khai, 16/16 tệp static khớp trong thư mục release; QA xác minh lại độc lập. Server không có route /health riêng.
- Gate không hoạt động ghi DB ≥90 giây trước/sau tạo backup DEV (SQLite snapshot nhất quán kiểm integrity), xác thực 25/25 ván trên bản sao bằng `server --check-db`, số lượng và digest mọi hàng save trước/sau trùng nhau. Không đăng nhập ván người dùng, không ghi đè backup lên DB. Production giữ nguyên release, PID và asset.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở trong phạm vi hai bộ đồ local. Đã deploy DEV để đại ca xem; chưa commit/push. Production giữ nguyên.
