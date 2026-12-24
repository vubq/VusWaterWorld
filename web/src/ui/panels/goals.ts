import type { PanelContext } from './context'
import { quest, milestones as steps } from '../../game/quests'
import { bar } from '../components/indicators'
import { btn } from '../components/button'
import { pages } from './pages'
import { art } from '../assets/art'
import { Check } from 'lucide'
import { icon } from '../components/icons'
export function goalsPanel({ g }: PanelContext) {
  const [name, n, total, desc, next] = quest(g)
  const active = steps.indexOf(name)
  const benefits = [
    'Mở manh mối trong nhật ký',
    'Thêm chỗ đặt công trình',
    'Tự tạo nước ngọt mỗi 3 giờ',
    'Mở hai hải trình',
    'Vớt thêm tài nguyên theo vùng',
    '',
  ]
  return (
    steps
      .map(
        (step, i) =>
          `<div class="milestone ${i === active ? 'current' : ''}"><span>${i < active ? icon(Check) : i === active ? art('star') : i + 1}</span><div><b>${step}</b>${i === active ? ` · ${n}/${total}${bar((100 * n) / total)}<p>${desc}</p><small>${benefits[i]}</small>` : ''}</div></div>`,
      )
      .join('') + btn(next || 'close', 'Tiếp tục', next ? pages[next][1] : 'Tiếp tục', 'action')
  )
}
