# Phiên 2026-12-28-131 · Đồng bộ model Lều đôi và đưa Dân số lên thanh HUD chính

- **Trạng thái**: `in_progress`
- **Mốc Git**: `2033187` (nhánh `dev`)
- **Bản dev**: `/opt/vuswaterworld-dev/releases/20261228-140502`
- **Tác nhân**: Antigravity

## 1. Mục tiêu

- Đồng bộ chất lượng mỹ thuật model 3D và hình minh họa HUD của **Lều đôi** (`ID = 11`, `2×2`, `4 ván tàu + 2 dây dù + 2 vải buồm`) với bộ model bè, kho cấp 1 và các trạm sinh tồn của phiên 114, xóa cảm giác phẳng / đồ chơi của mái lều chưa có vân vải.
- Đưa chỉ số **Dân số / Sức chứa chung** (`3/4`, `3/0`,...) lên thẳng **thanh tổng quát trên cùng của HUD chính** để người chơi luôn nhìn thấy ngay khi quan sát bè mà không phải bấm vào từng lều mới xem được; tách rõ trạng thái ngủ cục bộ trong cửa sổ chi tiết từng lều.
- Cập nhật đầy đủ Info DEV (`#phat-trien/ke-hoach/quy-mo` và các mục liên quan), kiểm thử tự động đa màn hình và triển khai lên DEV.

## 2. Đã thực hiện (đang tiến hành)

- Đã đọc `STATE.md`, phiên `2026-12-28-130-occupancy.md`, `tent.ts`, `timber.ts`, `deck.ts`, `commandBar.ts`, `housing.ts`, `buildPlan.ts`, `docs/hud.md`, Info DEV và bộ kiểm thử `models.py`, `housing.py`, `smoke.py`, `review.py`.
- Đang chụp ảnh hiện trạng trước khi sửa (`Before`) và cập nhật kế hoạch phân tích trên Info DEV.
