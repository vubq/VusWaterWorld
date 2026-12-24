import type { PanelContext } from './context'
import { places } from '../../game/catalog'
import { choice, cost } from '../components/row'
import { btn } from '../components/button'
import { canAfford } from '../../game/placement'
export function mapPanel({ g, setup }: PanelContext) {
  const locked = !g.tech[2]
  const reason = locked ? 'Đã khóa' : !canAfford(g.stock, setup.travel) ? 'Còn thiếu' : ''
  const desc = ['Vùng biển khởi đầu êm dịu', 'Thêm 2 gỗ mỗi lần vớt', 'Thêm 2 kim loại mỗi lần vớt']
  return `<div class="chart" role="group" aria-label="Hải trình qua ba vùng biển">${places.map((place, i) => `<button data-key="spot${i}" class="spot zone${i}" aria-current="${g.zone === i}" aria-label="Xem ${place}"><span>${place}</span></button>`).join('')}</div>
 ${locked ? `<div class="unlock"><p>Giải mã tín hiệu để mở hải trình.</p>${btn('science', 'Nghiên cứu', 'Nghiên cứu', 'action')}</div>` : `<div class="unlock"><b>Chi phí mỗi chuyến</b>${cost(g, setup.travel)}</div>`}
 ${places.map((s, i) => `<div class="row destination"><span class="map-index">${i + 1}</span><div><b>${s}</b><p>${desc[i]}</p></div>${choice('zone' + i, g.zone === i ? 'Ở đây' : 'Đi tới', g.zone === i, reason)}</div>`).join('')}`
}
