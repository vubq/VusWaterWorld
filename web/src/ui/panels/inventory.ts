import type { PanelContext } from './context'
import { art, resources } from '../assets/art'
import { units } from '../../game/catalog'
import { bar } from '../components/indicators'

const descriptions = [
  'Ghép sàn và chế tạo',
  'Buộc ván và đan lưới',
  'Chế tạo và nghiên cứu',
  'Tự ăn khi độ no ≤ 60',
  'Tự uống khi mức nước ≤ 60',
  'Mở công nghệ mới',
]
export function inventoryPanel({ g, selection }: PanelContext) {
  const selected = Math.min(selection, units.length - 1)
  const count = g.stock[selected]
  return `<section class="inventory picker">${units
    .map(
      (name, i) =>
        `<button class="item" data-key="inspect${i}" aria-pressed="${i === selected}" title="${name} · ${g.stock[i]}/99" aria-label="${name} · ${g.stock[i]}">
      ${art(resources[i])}<b>${g.stock[i]}</b>
    </button>`,
    )
    .join('')}</section>
  <div class="stock-detail" aria-live="polite">
    <div><b>${units[selected]}</b><b>${count} / 99</b></div>
    ${bar((count * 100) / 99)}
    <p>${descriptions[selected]}</p>
    ${count >= 95 ? '<small class="alert">Vật phẩm vượt giới hạn sẽ mất.</small>' : ''}
  </div>`
}
