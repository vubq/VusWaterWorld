import type { PanelContext } from './context'
import { structures } from '../../game/catalog'
import { choice, cost } from '../components/row'
import { projects } from '../components/icons'
import { art } from '../assets/art'
import { availableCells, canAfford } from '../../game/placement'
export function buildPanel({ g, setup }: PanelContext) {
  const free = availableCells(g.buildings, 1).length
  const floor = availableCells(g.buildings, 0).length
  const info = [
    'Ghép thêm một ô cạnh bè',
    '+' + (2 + Number(g.tech[0])) + ' nước mỗi 3 giờ',
    '+' + (1 + Number(g.tech[1])) + ' thức ăn mỗi 3 giờ',
    'Cả nhóm nghiên cứu nhanh hơn',
  ]
  return `<p>${free ? 'Có ' + free + ' ô sàn trống. Mỗi ô đặt được một công trình.' : 'Ghép thêm sàn để có chỗ đặt công trình.'}</p>
 <section class="plans">${structures
   .map((s, i) => {
     const price = setup.build[i]
     const reason = !(i ? free : floor)
       ? i
         ? 'Cần sàn'
         : 'Đã đầy'
       : !canAfford(g.stock, price)
         ? 'Còn thiếu'
         : ''
     return `<div class="plan"><div class="illustration">${art(projects[i])}</div><b>${s}</b><p>${info[i]}</p>${cost(g, price)}${choice('place' + i, 'Xây', false, reason)}</div>`
   })
   .join('')}</section>`
}
