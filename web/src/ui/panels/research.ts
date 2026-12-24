import type { PanelContext } from './context'
import { techs } from '../../game/catalog'
import { art } from '../assets/art'
import { choice, cost } from '../components/row'
import { canAfford } from '../../game/placement'
export function researchPanel({ g, setup }: PanelContext) {
  const desc = [
    'Thêm 1 nước mỗi lượt lọc',
    'Thêm 1 thức ăn mỗi lượt đánh cá',
    'Mở hải trình đến Rừng Chìm và Eo Thép',
  ]
  return `<div class="root-tech">${art('science')}<b>${g.stock[5]} tri thức</b></div>
 <section class="tech-tree">${techs
   .map(
     (
       s,
       i,
     ) => `<div class="row branch ${g.tech[i] ? 'learned' : ''}">${art(['filter', 'net', 'map'][i])}<div><b>${s}</b><p>${desc[i]}</p>${g.tech[i] ? '' : cost(g, setup.research[i])}</div>
 ${choice('tech' + i, g.tech[i] ? 'Đã học' : 'Học', g.tech[i], canAfford(g.stock, setup.research[i]) ? '' : 'Còn thiếu')}</div>`,
   )
   .join('')}</section>
 <p>Phân công người nghiên cứu để tích lũy tri thức. Bạn có thể học theo thứ tự bất kỳ.</p>`
}
