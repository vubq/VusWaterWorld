# Phiên 2026-12-26-43 · Hạng dân cư và lệnh sản xuất

- **Trạng thái**: `done`
- **Mốc Git**: `dev` tại `632930e`, tài liệu phiên 42 chưa commit
- **Bản dev**: Không đổi
- **Tác nhân**: Codex

## 1. Mục tiêu
- Bổ sung hạng ngẫu nhiên có ưu thế bảo đảm, cấp nhân vật, điểm tự phân bổ, cây kỹ năng nghề và lệnh sản xuất theo tiến độ do NPC thực hiện.

## 2. Đã thực hiện
- Cập nhật `docs/crew-design.md` các mục 3, 6, 8, 10, 12 và các đoạn liên quan. Đối chiếu tài liệu chính thức Hunter và Hunter Traits của Evil Hunter Tycoon. Sửa đề xuất cũ từng cho máy chạy khi người vận hành rời đi.
- Đồng bộ `docs/world.md` và `docs/roadmap.md`. Cập nhật `docs/handoff/STATE.md`, `docs/handoff/INDEX.md` và tạo nhật ký này. Không xóa tệp.

## 3. Quyết định & Ràng buộc mới
- Hạng cao hơn có lợi thế bảo đảm về thuộc tính gốc và XP cho cùng đóng góp. LV do người chơi phân điểm, cấp nghề và cây kỹ năng riêng. Xác suất, khoảng chỉ số, nhánh và công thức XP là đề xuất để thử.
- Người chơi duyệt số lượng sản xuất tại từng công trình. NPC thực hiện theo trình độ. Máy lọc chờ khi thiếu lệnh hoặc thợ, tiêu vật tư theo mốc và trả từng chai. Công thức 10 chai chỉ minh họa.

## 4. Kiểm thử & Xác minh
- Dùng Python kiểm tra khoảng hạng, tổng xác suất, XP, 101 mức công nguyên của ví dụ 10 chai, thời gian khi đổi thợ và liên kết tài liệu. `git diff --check` đạt.
- Chỉ thay thiết kế, chưa triển khai hay chạy thử trong game. Không đổi DB, không build, deploy, commit hoặc push.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở trong phạm vi bổ sung thiết kế.
