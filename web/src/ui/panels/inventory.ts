import type { PanelContext } from './context'
import { art, resources } from '../assets/art'
import { units } from '../../game/catalog'
export function inventoryPanel({ g }: PanelContext) {
  return (
    '<p>Tối đa 99 đơn vị mỗi loại. Khi kho đầy, phần dư từ vật trôi sẽ mất.</p>' +
    units
      .map(
        (s, i) =>
          `<div class="row item">${art(resources[i])}<div><b>${s}</b><p>${['Ghép sàn và chế tạo', 'Buộc ván, đan lưới', 'Chế tạo và nghiên cứu', 'Tự ăn khi độ no ≤ 60', 'Tự uống khi độ đủ nước ≤ 60', 'Mở công nghệ mới'][i]}</p></div><b>${g.stock[i]} / 99</b></div>`,
      )
      .join('')
  )
}
