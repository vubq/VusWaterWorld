import type { PanelContext } from './context'
import { art, resources } from '../assets/art'
import { units } from '../../game/catalog'
import { bar } from '../components/indicators'
export function inventoryPanel({ g }: PanelContext) {
  const desc = [
    'Ghép sàn và chế tạo',
    'Buộc ván và đan lưới',
    'Chế tạo và nghiên cứu',
    'Tự ăn khi độ no ≤ 60',
    'Tự uống ở mức ≤ 60',
    'Mở công nghệ mới',
  ]
  return `<p>Mỗi loại chứa tối đa 99 đơn vị. Vật phẩm dư khi vớt sẽ mất.</p>
 <section class="inventory">${units
   .map(
     (s, i) => `<div class="row item">
 ${art(resources[i])}<b>${s}</b><div>${g.stock[i]} <small>/ 99</small></div>
 ${bar((g.stock[i] * 100) / 99)}<p>${desc[i]}</p></div>`,
   )
   .join('')}</section>`
}
