# Phiên 2026-12-25-27 · Gỡ tệp xuất tham khảo `assets/characters/` khỏi Git & cập nhật `.gitignore`

- **Trạng thái**: `done`
- **Mốc Git**: `560c20d` → commit & push lên `origin/dev`
- **Bản dev**: giữ nguyên `/opt/vuswaterworld-dev/releases/20261225-200706`
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Chỉ giữ lại những gì cần thiết cho mã nguồn game, kiểm thử và script xuất; gỡ toàn bộ tệp nhị phân xem trước/xuất tham khảo (`~18 MB` trong `assets/characters/`) khỏi Git và thêm vào `.gitignore`.

## 2. Đã thực hiện
- Chạy `git rm -r assets/characters` xóa `14` tệp nhị phân không dùng bởi runtime game (`base-{male,female}.glb`, `outfits/*.glb`, `survivors.blend`, `wardrobe.blend`, `4` `.webp`, `idle-walk.mp4`).
- Thêm `assets/characters/` vào [.gitignore](../../../.gitignore) để các lần xuất cục bộ bằng `tests/avatars.py --export` hoặc `scripts/avatars-blender.py` không bị đẩy lên Git.
- Cập nhật liên kết trong [docs/avatars.md](../../avatars.md), [CHANGELOG.md](../../../CHANGELOG.md), [STATE.md](../STATE.md), [INDEX.md](../INDEX.md) để không có liên kết gãy và ghi rõ cách tạo lại cục bộ khi cần.

## 3. Quyết định & Ràng buộc mới
- Không commit thư mục `assets/characters/` (tệp xuất tham khảo `.glb`, `.blend`, `.webp`, `.mp4`) lên Git; mã nguồn Three.js trong `web/src/models/characters/` và các script kiểm thử/xuất là nguồn chuẩn duy nhất.

## 4. Kiểm thử & Xác minh
- `npm run check`: PASS (`tsc`, `check-architecture.mjs`, `12/12` JS tests, `16/16` Rust tests, Clippy `-D warnings`).
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/models.py`: PASS.
- `CHROME_PATH=/usr/bin/google-chrome /tmp/vwwtest/bin/python tests/avatars.py`: PASS (không cần thư mục `assets/characters/`).
- `git diff --check`: PASS.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở.
