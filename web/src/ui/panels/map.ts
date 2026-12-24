import type { PanelContext } from './context'
import { places } from '../../game/catalog'
import { choice, cost } from '../components/row'
import { btn } from '../components/button'
import { art } from '../assets/art'
import { canAfford } from '../../game/placement'
export function mapPanel({ g, setup }: PanelContext) {
  const locked = !g.tech[2]
  const reason = locked ? 'Đã khóa' : !canAfford(g.stock, setup.travel) ? 'Còn thiếu' : ''
  const bonuses: [string, string, string][] = [
    ['sun', 'Êm dịu', 'Vùng biển khởi đầu êm dịu'],
    ['wood', '+2 / vớt', 'Thêm 2 gỗ mỗi lần vớt'],
    ['metal', '+2 / vớt', 'Thêm 2 kim loại mỗi lần vớt'],
  ]
  return `<div class="chart" role="group" aria-label="Hải trình qua ba vùng biển">${places.map((place, i) => `<button data-key="spot${i}" class="spot zone${i}" aria-current="${g.zone === i}" aria-label="Xem ${place}"><span>${place}</span></button>`).join('')}</div>
 ${locked ? `<div class="unlock"><p>Cần <b>Giải mã tín hiệu</b></p>${btn('science', 'Nghiên cứu', 'Nghiên cứu', 'action')}</div>` : `<div class="unlock"><b>Chuyến đi</b>${cost(g, setup.travel)}</div>`}
 ${places
   .map((s, i) => {
     const [img, label, tip] = bonuses[i]
     return `<div class="row destination"><span class="map-index">${i + 1}</span><div><b>${s}</b><span class="stat" title="${tip}" aria-label="${tip}">${art(img)}<span>${label}</span></span></div>${choice('zone' + i, g.zone === i ? 'Ở đây' : 'Đi tới', g.zone === i, reason)}</div>`
   })
   .join('')}`
}
