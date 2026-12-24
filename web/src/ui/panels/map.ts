import type { PanelContext } from './context'
import { places } from '../../game/catalog'
import { costRow } from '../components/row'
export function mapPanel({ g, setup }: PanelContext) {
  const row = costRow(g)
  return (
    '<p>' +
    (g.tech[2]
      ? 'Mỗi chuyến đi cần 2 thức ăn và 2 nước ngọt.'
      : 'Cần nghiên cứu Giải mã tín hiệu để di chuyển.') +
    '</p>' +
    places
      .map((s, i) =>
        row(
          s,
          ['Vùng biển khởi đầu êm dịu', 'Thêm 2 gỗ mỗi lần vớt', 'Thêm 2 kim loại mỗi lần vớt'][i],
          setup.travel,
          'zone' + i,
          g.zone === i ? 'Ở đây' : g.tech[2] ? 'Đi tới' : 'Đã khóa',
          g.zone === i,
        ),
      )
      .join('')
  )
}
