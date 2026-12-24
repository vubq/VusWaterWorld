import { day } from '../../game/time'
import { btn } from '../components/button'
import type { PanelContext } from './context'
export function settings({ g }: PanelContext) {
  return `<h3>Biển Vô Tận · Ngày ${day(g)}</h3><p>Ván chơi được lưu tự động trên máy chủ sau mỗi thao tác và gắn với trình duyệt này. Khi mở bảng quản lý, thời gian tự dừng.</p>
 <h3>Điều khiển</h3><p>Chạm để vớt đồ hoặc chọn thành viên. Kéo ngang để xoay. Dùng con lăn hoặc chụm hai ngón để thu phóng. Chạm la bàn để đặt lại góc nhìn.</p><p>Phím cách để tạm dừng, 1–3 để đổi tốc độ, Esc để đóng.</p>
 ${btn('restart', 'Chơi lại', 'Chơi lại', 'danger')}`
}
export function restart() {
  return (
    '<p>Hành trình hiện tại sẽ bị xóa vĩnh viễn. Bắt đầu lại từ ngày đầu tiên?</p>' +
    btn('confirm', 'Xóa và chơi lại', 'Xóa và chơi lại', 'danger') +
    btn('settings', 'Quay lại', 'Quay lại', 'action')
  )
}
export function end({ g }: PanelContext) {
  return (
    `<p>Ngày ${day(g)}, người cuối cùng trên bè đã qua đời. Nhóm đã vớt ${g.collected} kiện hàng. Hãy ưu tiên thức ăn và nước ngọt trong hành trình sau.</p>` +
    btn('confirm', 'Chơi lại', 'Chơi lại', 'action')
  )
}
export function log({ g }: PanelContext) {
  return g.log.map((s) => `<p class="entry">${s}</p>`).join('')
}
