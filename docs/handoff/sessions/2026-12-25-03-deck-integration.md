# Phiên 2026-12-25-03 · Áp dụng sàn ván ghép vào game

- **Trạng thái** `done`
- **Mốc Git** `dev` từ `5298582` → chưa commit
- **Bản dev** `/opt/vuswaterworld-dev/releases/20261225-001940`
- **Tác nhân** Codex

## 1. Mục tiêu
- Dùng mẫu 1×1 đã duyệt cho sàn khởi đầu và ô mở rộng. Khôi phục cảnh chơi đầy đủ.

## 2. Đã thực hiện
- Trong `web/src/models/raft/`, cập nhật `plankTile.ts` để giảm số tam giác và điều chỉnh thanh kê theo mực nước. Vân gỗ dùng chung từ `timber.ts`. Thay cách ghép trong `floor.ts` và `hull.ts` bằng hai InstancedMesh. `starter.ts` giữ công trình và vật dụng, ngừng gọi cột cờ. Lan can, phao và thang cũ vẫn còn trong source.
- `web/src/models/buildings/registry.ts`, `models/library/batch.ts` và `scene/construction.ts` gom sàn khởi đầu và sàn mở rộng khi bố cục đổi, thu hồi bộ đệm từng nhóm khi dựng lại. Giữ ánh xạ GLB thủ công.
- `web/src/scene/raft.ts`, `terrain/ocean/waves.ts`, `terrain/ocean/hull.ts` và `terrain/ocean/water.frag.glsl` hạ sàn, giới hạn độ nhô theo đỉnh sóng và chỉnh viền bọt.
- Gỡ `web/src/scene/raftPreview.ts` và các chỉnh sửa tạm cho chế độ mẫu trong Vite, deploy, main, world, drift, viewport, surface và smoke test. Lệnh chạy và deploy mặc định đều dùng sàn mới.
- Cập nhật `tests/client.test.mjs`, `tests/models.py`, `docs/assets.md`, `docs/development.md`, `docs/handoff/STATE.md`, `INDEX.md` và nhật ký này.

## 3. Quyết định & Ràng buộc mới
- Mỗi ô giữ bốn ván, hai thanh kê và tám đinh. Đảo đầu ván và điều chỉnh sáng tối nhẹ theo tọa độ. Cả bè dùng chung chuyển động, mặt sàn luôn liền. Không đổi mô phỏng Rust, HUD, dữ liệu hoặc chi phí xây.
- Dùng `npm run deploy` cho DEV. Production giữ nguyên bản 20261224-233547.

## 4. Kiểm thử & Xác minh
- `npm run check` đạt 11 JS, 12 Rust và Clippy. Đã bỏ kiểm thử chuyển động ô đơn của chế độ mẫu. `npm run build` đạt, cảnh báo gói Three.js lớn hơn 500 kB.
- `tests/models.py` đạt cho 25, 26 và 121 ô, đặt công trình, khởi tạo lại, giải phóng bộ đệm, GLB và dự phòng. `tests/smoke.py` trên DB tạm đạt ở PC 1440×900 và điện thoại mô phỏng dọc/ngang. Đã xem hình ở nhiều góc và mức zoom. Chưa thử điện thoại thật.
- `npm run deploy` sao lưu và xác nhận 23 ván DEV. So khớp HTML và mở HTTPS DEV ở mạng nội bộ cùng Funnel công khai qua Chrome PC và mobile mô phỏng. HUD, camera và các bảng hoạt động, không lỗi console. Thử trực tuyến chỉ đọc.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Chưa commit hoặc push.
