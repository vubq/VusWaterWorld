import { day } from '../../game/time'
import { btn } from '../components/button'
import type { PanelContext } from './context'
export function settings({ g, sound, volume }: PanelContext) {
  return `<h3>Biển Vô Tận · Ngày ${day(g)}</h3><p>Ván chơi được lưu tự động trên máy chủ sau mỗi thao tác và gắn với trình duyệt này. Khi mở bảng quản lý, thời gian tự dừng.</p>
 <div class="unlock"><b>Âm thanh thao tác</b><button role="switch" aria-label="Âm thanh thao tác" aria-checked="${sound}" class="action" data-key="sound">${sound ? 'Đang bật' : 'Đã tắt'}</button></div>
 <div class="volume"><label for="volume">Âm lượng</label><input id="volume" type="range" min="0" max="100" step="5" value="${volume}" ${sound ? '' : 'disabled'}><output for="volume" id="volume-value">${volume}%</output></div>
 <h3>Điều khiển</h3><p>Chạm để vớt đồ hoặc chọn thành viên. Kéo ngang để xoay. Dùng con lăn hoặc chụm hai ngón để thu phóng. Chạm la bàn để đặt lại góc nhìn.</p><p>Phím cách để tạm dừng, 1–3 để đổi tốc độ, Esc để đóng.</p>
 <p class="credit">Hiệu ứng từ Kenney · <a href="https://opengameart.org/content/water-splashes" target="_blank" rel="noopener noreferrer">Water Splashes</a> của Michel Baradari (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>), đã cắt và lọc âm.</p>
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
  let previous = ''
  return g.log
    .map((s) => {
      const [date, entry] = s.includes(' · ') ? s.split(/ · (.*)/) : ['Ngày 1', s]
      const heading = previous === date ? '' : '<h3>' + date + '</h3>'
      previous = date
      const kind = /qua đời|mất đi/.test(entry)
        ? 'loss'
        : /vùng|đến|lại Biển/.test(entry)
          ? 'travel'
          : /học|cải tiến|giải mã/i.test(entry)
            ? 'research'
            : 'event'
      return heading + `<p class="entry ${kind}">${entry}</p>`
    })
    .join('')
}
