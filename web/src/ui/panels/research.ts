import type { PanelContext } from './context'
import { techs } from '../../game/catalog'
import { stock } from '../components/indicators'
import { costRow } from '../components/row'
export function researchPanel({ g, setup }: PanelContext) {
  const row = costRow(g)
  return (
    `<p>Hiện có ${stock([0, 0, 0, 0, 0, g.stock[5]]) || '0'} tri thức. Phân công người nghiên cứu để tích lũy thêm.</p>` +
    techs
      .map((s, i) =>
        row(
          s,
          [
            'Thêm 1 nước mỗi lượt lọc',
            'Thêm 1 thức ăn mỗi lượt đánh cá',
            'Mở đường đến Rừng Chìm và Eo Thép',
          ][i],
          setup.research[i],
          'tech' + i,
          g.tech[i] ? 'Đã học' : 'Học',
          g.tech[i],
        ),
      )
      .join('')
  )
}
