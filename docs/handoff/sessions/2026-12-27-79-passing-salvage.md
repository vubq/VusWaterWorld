# Phiên 2026-12-27-79 · Bè vượt qua vật tư

- **Trạng thái**: `done`
- **Mốc Git**: `dev` · `810911b` → chưa commit, tiếp nối thay đổi 77–78
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261227-001731`

## 1. Mục tiêu
- Đồ trôi qua hai mạn theo chuyển động của bè, mất cơ hội thu khi đã tuột lại phía sau.

## 2. Đã thực hiện
- Sửa `crates/simulation/src/salvage.rs` để sinh vật tư trước mũi, vượt qua mạn, giải phóng mục tiêu khi lỡ, tính hướng đón ở bước sau và đi hết lối bơi qua sàn mở rộng. Bổ sung bốn kiểm thử Rust và chỉnh ca giữ khoảng cách.
- Sửa `web/src/scene/voyage.ts`, `world.ts` và `drift.ts` để nội suy theo thời gian hải trình. Tách model đã trôi qua khỏi vùng bấm, dùng lại model đó cho đoạn trôi khuất. Món được vớt rời mặt biển ngay. Kiểm tra bằng `tests/models.py`.
- Cập nhật `docs/gameplay.md`, `docs/materials.md`, `docs/assets.md`, `docs/handoff/STATE.md`, `docs/handoff/INDEX.md` và tạo nhật ký này. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Dòng mặt khoảng 35 cm/bước. Vật tư trôi theo +X với tốc độ 30–34 cm/bước, vẫn chừa 110 cm giữa tâm. Ván cũ đổi tốc độ 5–9 khi chuẩn bị dữ liệu, giữ ID, ưu tiên và vật tư đang có. Không thay schema hoặc định dạng lưu.
- Giới hạn tính từ mép sau sàn hoàn thành cộng 1,5 ô. Đến hạn thì mất cả quyền chọn lẫn quyền thu gom. NPC giữ đồ đã vớt. Món bị lỡ nhường vị trí sau 6 bước, món được lấy sau 48 bước theo cấu hình mặc định. Đợt tiếp theo dùng ID mới và bảng vật tư vùng hiện tại.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt 18 bài client, 41 bài Rust, TypeScript, kiến trúc và Clippy. `npm run build` đạt, còn cảnh báo kích thước gói Vite trên 500 kB.
- `node scripts/cargo.mjs test -p simulation --release --locked salvage_balance_sweep -- --ignored --nocapture` đạt 64/64 ván × 30 ngày. Không mất thành viên, tồn thấp nhất 3 thức ăn và 6 nước. Cả 64 ván đạt mốc hộp dữ liệu.
- `/tmp/vwwtest/bin/python tests/models.py` đạt, gồm nhịp trôi, dừng, vớt, mất tương tác và thay ID. `tests/smoke_local.py` đạt năm kích thước cùng thử lỗi mạng, xung đột và WebGL. Quay 14,3 giây ở 1× trong thư mục tạm. Sau đó tinh chỉnh riêng đường bơi qua sàn nhô và chặn xuống nước quá muộn, chạy lại check, cân bằng và build.
- `python3 /tmp/vww79/miss.py` với SQLite cục bộ mới kiểm tra vật tư từ x=295 tới 427 cm, mất ở bước 4, tải lại giữ nguyên, ID mới ở −605 cm. Cả hai lần dùng ID cũ trả HTTP 422.
- `npm run deploy` sao lưu và kiểm tra bản sao 27 ván DEV. HTTP cục bộ đạt sau lần thử lại lúc khởi động. Dịch vụ active, HTTPS khớp bản build. `/tmp/vwwtest/bin/python /tmp/vww79/live.py` đạt trên Chrome 1280×800, 390×844 và 844×390, gồm vận tốc mới, khoảng cách vật tư và mở kho. Chưa thử trên điện thoại thật.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Chưa commit hoặc push. Production giữ nguyên.
