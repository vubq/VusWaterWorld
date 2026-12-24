import type { PanelContext } from './context'
import { structures } from '../../game/catalog'
import { costRow } from '../components/row'
export function buildPanel({ g, setup }: PanelContext) {
  const row = costRow(g)
  return (
    '<p>Ghép thêm sàn trước khi đặt công trình. Mỗi ô mở rộng chứa một công trình.</p>' +
    structures
      .map((s, i) =>
        row(
          s,
          [
            'Thêm một ô cạnh bè',
            '+2 nước mỗi 3 giờ',
            '+1 thức ăn mỗi 3 giờ',
            'Tăng tốc nghiên cứu của cả nhóm',
          ][i],
          setup.build[i],
          'place' + i,
          'Xây',
        ),
      )
      .join('')
  )
}
