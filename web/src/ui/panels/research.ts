import type { PanelContext } from './context'
import { Check } from 'lucide'
import { techs } from '../../game/catalog'
import { art } from '../assets/art'
import { icon } from '../components/icons'
import { choice, cost } from '../components/row'
import { canAfford } from '../../game/placement'

const descriptions = [
  'Thêm 1 nước mỗi lượt lọc',
  'Thêm 1 thức ăn mỗi lượt đánh cá',
  'Mở hải trình đến Rừng Chìm và Eo Thép',
]
export function researchPanel({ g, setup, selection }: PanelContext) {
  const selected = Math.min(selection, techs.length - 1)
  const learned = g.tech[selected]
  const price = setup.research[selected]
  return `<div class="root-tech">${art('science')}<b>${g.stock[5]} tri thức</b></div>
    <section class="picker tech-tree">${techs
      .map(
        (name, i) =>
          `<button class="branch ${g.tech[i] ? 'learned' : ''}" data-key="inspect${i}" aria-pressed="${i === selected}" title="${name}${g.tech[i] ? ' · Đã học' : ''}" aria-label="${name}${g.tech[i] ? ' · Đã học' : ''}">
        ${art(['filter', 'net', 'map'][i])}<b>${name}</b>${g.tech[i] ? icon(Check) : ''}
      </button>`,
      )
      .join('')}</section>
    <div class="research-detail" aria-live="polite">
      <p>${descriptions[selected]}</p>
      <div class="row">
        ${learned ? '' : cost(g, price)}
        ${choice('tech' + selected, learned ? 'Đã học' : 'Học', learned, canAfford(g.stock, price) ? '' : 'Còn thiếu')}
      </div>
      ${!learned && g.stock[5] < price[5] && !g.people.some((p) => p.health && p.job === 3) ? '<small>Phân công nghiên cứu để tích lũy tri thức.</small>' : ''}
    </div>`
}
