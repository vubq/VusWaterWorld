# Phiên 2026-12-25-19 · Ghi chép chi tiết định hướng hệ thống Dân cư, Gacha RPG, Trang bị/Mùa và AI tự chủ

- **Trạng thái**: `done`
- **Mốc Git**: `3ce4780` → commit trên `dev` (`Document modular NPC lifecycle, RPG gacha, equipment, autonomous AI, and naming roadmap`)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261225-123245` (không đổi mã chạy, không deploy lại)
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Đánh giá model 3D nhân vật hiện tại (`~5.8/10`) và ghi chép chi tiết toàn bộ tầm nhìn thiết kế tương lai cho hệ thống NPC mà chủ dự án vừa chốt (chưa triển khai code gameplay).

## 2. Đã thực hiện
- [docs/world.md](../../world.md): thay mục `Chiều sâu nhân vật hướng tới` bằng mục chi tiết `Hệ thống dân cư, chỉ số, trang bị và AI sinh hoạt (định hướng tương lai, chưa triển khai)` gồm 5 phần:
  1. Mở rộng dân số qua hai nguồn (**Cứu vớt trên biển** với 3 lựa chọn *nhận / tiếp tế / bỏ qua* và **Sinh sản tự nhiên nam × nữ** theo sức chứa/dự trữ).
  2. Tuổi tác & vòng đời nén theo "năm biển" (bảng **Trẻ em / Trưởng thành / Cao tuổi truyền nghề**) và cơ chế chống xoáy chết già đồng loạt.
  3. **Gacha chỉ số RPG + LV + Tính cách** (*Evil Hunter Tycoon × RimWorld*): áp dụng từ thành viên thứ 4 (Minh, An, Hải giữ nền cân bằng); bảng 2 tầng hiển thị (*sinh tồn* vs *RPG: LV, HP, Mana/Năng lượng dị thường, ATK, DEF, Tốc độ, May mắn/LUCK* kèm bậc `C → B → A → S`); nhóm tính cách ưu thế & hai mặt/tật.
  4. **Trang bị riêng (`5` ô), độ bền & tác động mùa/thời tiết**: tách *trang bị thường* (tự lấy từ kho khi hỏng/đổi mùa) và *trang bị đặc biệt* (người chơi điều phối); cảnh báo sớm trước khi giảm chỉ số/tử vong vì sai đồ theo mùa.
  5. **AI tự chủ sinh hoạt kiểu *Evil Hunter Tycoon***: tự đi tới bếp/hàng ăn, máy lọc/thùng nước, lều/khu giải trí, kho trang bị; bắt buộc **đặt chỗ nguyên tử (*Atomic Reservation*)** và **ngưỡng hồi đầy (*Hysteresis*)**; **kiến trúc Avatar 3D lắp ghép 3 lớp** (base `male`/`female` mặc đồ lót với hình thể & màu da khác nhau — chưa làm model trẻ em; đa dạng mặt/tóc/râu; trang bị tách rời lắp ghép theo khớp) và thu gọn HUD mobile khi đông dân.
  6. **Hệ thống sinh tên đa văn hóa**: lấy tên **Việt, Anh, Hàn, Trung...** bằng **phiên âm chữ cái Latinh/tiếng Việt chuẩn** (không dùng Hán tự/Hangul/Kana), phân giới tính và chống trùng tên để khớp font `Baloo 2 + Signika`.
- [docs/roadmap.md](../../roadmap.md): cập nhật dòng `Đời sống trên bè` (AI tự chủ, đặt chỗ nguyên tử, ngưỡng hồi đầy), thêm 2 mốc `Dân cư, vòng đời và gacha RPG` (kèm hệ thống sinh tên đa văn hóa phiên âm chữ cái chuẩn) và `Trang bị, độ bền và mùa vụ`, thêm 2 câu hỏi mở về tỷ lệ nén "năm biển" và ngưỡng dân số mượt trên mobile WebGL2.
- [docs/assets.md](../../assets.md): thêm ghi chú định hướng nâng cấp nhân vật 3D theo kiến trúc lắp ghép 3 lớp (2 base trưởng thành `male`/`female` mặc đồ lót — chưa làm trẻ em, hình thể/màu da, mặt/tóc/râu và trang bị tách rời đồng bộ chân dung SVG).

## 3. Quyết định & Ràng buộc mới
- Chỉ ghi tài liệu định hướng, **không** thay đổi code Rust/TypeScript/build/deploy trong phiên này.
- Phân tách rõ ranh giới giữa bản chơi được `0.1.0` (3 người cố định) và tầm nhìn mở rộng dài hạn.

## 4. Kiểm thử & Xác minh
- Rà soát `git status --short`, `git diff --stat` và kiểm tra liên kết/định dạng Markdown giữa `docs/world.md`, `docs/roadmap.md`, `docs/assets.md` (chỉ sửa `.md`, không ảnh hưởng build hay runtime).

## 5. Còn dở & Bước tiếp theo
- Đã commit/push lên `origin/dev`; chuyển sang dựng model 3D nhân vật lắp ghép 3 lớp.
