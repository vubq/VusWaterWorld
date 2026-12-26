# Phiên 2026-12-26-40 · Bổ sung hoạt ảnh thi công tay không (Build, không cầm dụng cụ)

- **Trạng thái**: `done`
- **Mốc Git**: `31289a8` → commit trên `dev` & push `origin/dev`
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261226-102119` · <https://vuswaterworld-dev.tail52a635.ts.net/>
- **Tác nhân**: Antigravity

## 1. Mục tiêu
- Bổ sung hoạt ảnh thi công công trình tự nhiên, dễ nhận diện ở góc nhìn isometric **hoàn toàn bằng tay không (không cầm dụng cụ)** thay cho tư thế giơ hai tay đối xứng cũ.
- Xuất kèm clip `Build` vào hệ kiểm thử/xuất GLB & Blender, kiểm thử đầy đủ trên đủ 8 thể hình và triển khai lên DEV để người dùng xem trực tiếp.

## 2. Đã thực hiện
- **Tạo mô-đun hoạt ảnh thi công tay không** [build.ts](../../../web/src/models/characters/animation/build.ts):
  - Chu kỳ lặp kín `buildSeconds = 2.4` giây (`bump` raised-cosine tuần hoàn trên `[0, 1)`), gồm 4 nhịp tay không bất đối xứng rõ ràng: (1) tay trái giữ ổn định – tay phải căn đặt ván/khung, (2) tay phải kéo siết dây buộc kèm xoay ngực & nhấc vai, (3) tay trái luân phiên kéo/ghim phía đối diện, (4) ép chặt hai lòng bàn tay về phía trước–dưới để cố định khớp (đồng bộ thêm nhịp nhấn `strike` khi Rust ghi nhận lắp bộ phận).
  - Hỗ trợ `low` (`0..1`): cúi khuỵu thấp hơn khi ghép sàn bè (`kind = 0`) và đứng khuỵu nhẹ ở tầm hông/ngực khi dựng máy lọc nước, lưới cá, bàn nghiên cứu (`kind >= 1`), bù góc nghiêng thân `torsoPitch` để hai cánh tay luôn vươn ra công trường phía trước, giữ mặt/mắt dễ nhìn từ góc isometric và không xuyên tay áo trên cả dáng `broad`.
- **Nâng cấp IK chân bám sàn & hòa chuyển tư thế** tại [walk.ts](../../../web/src/models/characters/animation/walk.ts), [motion.ts](../../../web/src/models/characters/motion.ts), [survivor.ts](../../../web/src/models/characters/survivor.ts) và [builder.ts](../../../web/src/scene/builder.ts):
  - Mở rộng `plant()` nhận `stanceZ` (bù dịch chuyển `Hips.position.z` khi đứng/cúi xây), giữ cả hai bàn chân trụ so le bám sát `y = 0` trong suốt chu kỳ cúi/kéo/ép mà không ảnh hưởng bước `Walk`.
  - Tách trạng thái **đang thi công** (`working: true`) và **chờ vật tư tại công trường** (`working: false`, hạ tay nghỉ thoải mái, nhìn quan sát công trình thay vì đứng đơ tay trên không); tự dừng khi game tạm dừng (`speed = 0`) và tăng nhịp êm theo tốc độ `1×–3×`.
  - Cho phép model GLB nhập ngoài tự động phát clip `'Build'` khi đang thi công nếu có.
- **Kiểm thử, Blender & tài liệu**:
  - [tests/animation.ts](../../../tests/animation.ts) & [tests/avatars.ts](../../../tests/avatars.ts): xuất clip `'Build'` (`2,4s @ 60fps`), bổ sung `checkBuild(rig)` kiểm tra cả 8 thể hình (`low = 0` & `low = 1`: bàn chân bám sàn `< 0,002m`, khuỷu tay không gập ngược, chuyển động tay bất đối xứng, trạng thái chờ hạ tay, hai tay luôn trống).
  - [tests/client.test.mjs](../../../tests/client.test.mjs): thêm test đơn vị cho tính tuần hoàn, bất đối xứng, độ cúi sàn và giới hạn khuỷu tay của `buildPose`.
  - [scripts/avatars-blender.py](../../../scripts/avatars-blender.py): cập nhật kiểm tra 3 action `{'Idle', 'Walk', 'Build'}` (`360 / 48 / 144` khung hình).
  - [tests/smoke.py](../../../tests/smoke.py): thêm `wait_for_timeout(210)` sau `s.sheet !== arg` trong `hit()` để tránh chạm hụt `next-page` giữa lúc thân bảng đang co giãn `175 ms` trên khổ ngang `844×390`.
  - [docs/avatars.md](../../avatars.md): cập nhật bảng và hướng dẫn 3 clip `Idle`, `Walk`, `Build`.

## 3. Quyết định & Ràng buộc mới
- Giữ nguyên nguyên tắc **hai tay hoàn toàn trống** (`Socket_LeftGrip`, `Socket_RightGrip` rỗng ở mọi nghề kể cả thi công); không đụng tới mô phỏng Rust, API hay cấu trúc lưu ván.
- Dùng `push = Math.min(1, press * 0.72 + hit)` để nhịp ép trong chu kỳ và xung `strike` khi lắp bộ phận không cộng dồn quá đà làm gập đầu xuống sàn.

## 4. Kiểm thử & Xác minh
- `npm run check`: **PASS** (`tsc -p web`, `check-architecture.mjs`, `16/16` test client, `16/16` test Rust, `cargo clippy --all-targets --locked -- -D warnings`).
- `npm run build`: **PASS**.
- `tests/avatars.py` & `tests/models.py`: **PASS** (`87.484` tam giác; toàn bộ `checkBuild`, `checkFootwork`, 3 clip GLB `Idle`/`Walk`/`Build` đạt).
- Ảnh đối chiếu 6 mốc động tác trên 3 dáng (Minh `athletic`, An `balanced`, Hải `broad`) đã kiểm tra trực tiếp: chân bám sàn, tay vươn tự nhiên, không xuyên lưới, không cầm dụng cụ.
- `tests/smoke_local.py`: **PASS 7/7 cổng** (`1440×900`, `390×844`, `844×390`, `320×640`, `667×375`, phục hồi `409`/offline/WebGL, lỗi boot).
- `npm run deploy`: **PASS** — backup `/var/backups/vuswaterworld-dev/20261226-102119-238119.sqlite`, xác thực `27 saves (dev)`, release `/opt/vuswaterworld-dev/releases/20261226-102119`; HTTP nội bộ và HTTPS DEV trả `200 OK`; `git diff --check` sạch.

## 5. Còn dở & Bước tiếp theo
- Không còn việc dở. Đã commit và push lên `origin/dev`.
