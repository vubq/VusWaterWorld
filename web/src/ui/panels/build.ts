import type { PanelContext } from './context'
import { structures } from '../../game/catalog'
import { choice, cost } from '../components/row'
import { projects } from '../components/icons'
import { art } from '../assets/art'
import { availableCells, canAfford } from '../../game/placement'
export function buildPanel({ g, setup }: PanelContext) {
  const free = availableCells(g.buildings, 1).length
  const floor = availableCells(g.buildings, 0).length
  const water = 2 + Number(g.tech[0])
  const food = 1 + Number(g.tech[1])
  const benches = g.buildings.filter(([k]) => k === 3).length
  const boost = Math.min(10, (benches + 1) * 4) - Math.min(10, benches * 4)
  const stats: [string, string, string][] = [
    ['floor', '+1 ô', 'Ghép thêm một ô sàn cạnh bè'],
    ['water', `+${water}/3h`, `+${water} nước ngọt mỗi 3 giờ`],
    ['food', `+${food}/3h`, `+${food} thức ăn mỗi 3 giờ`],
    [
      'science',
      boost ? `+${boost * 10}%` : 'Tối đa',
      boost
        ? `Cả nhóm nghiên cứu nhanh hơn (+${boost * 10}%, tối đa +100%)`
        : 'Đã đạt mức tăng tốc nghiên cứu tối đa (+100%)',
    ],
  ]
  const slotTip = free
    ? `Có ${free} ô sàn trống. Mỗi ô đặt được một công trình.`
    : 'Ghép thêm sàn để có chỗ đặt công trình.'
  return `<div class="slots ${free ? '' : 'empty'}" title="${slotTip}" aria-label="${slotTip}">${art('floor')}<b>${free}</b><span>ô trống</span></div>
 <section class="plans">${structures
   .map((s, i) => {
     const price = setup.build[i]
     const [badge, metric, tip] = stats[i]
     const reason = !(i ? free : floor)
       ? i
         ? 'Cần sàn'
         : 'Đã đầy'
       : !canAfford(g.stock, price)
         ? 'Còn thiếu'
         : ''
     return `<div class="plan"><div class="illustration">${art(projects[i])}</div><b>${s}</b><span class="stat" title="${tip}" aria-label="${tip}">${art(badge)}<span>${metric}</span></span>${cost(g, price)}${choice('place' + i, 'Xây', false, reason)}</div>`
   })
   .join('')}</section>`
}
