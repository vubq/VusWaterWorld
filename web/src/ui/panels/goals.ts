import type { PanelContext } from './context'
import { quest } from '../../game/quests'
import { bar } from '../components/indicators'
import { btn } from '../components/button'
import { pages } from './pages'
export function goalsPanel({ g }: PanelContext) {
  const [name, n, total, desc, next] = quest(g)
  return `<h3>${name} · ${n}/${total}</h3>${bar((100 * n) / total)}<p>${desc}</p>${btn(next || 'close', 'Tiếp tục', next ? pages[next][1] : 'Tiếp tục', 'action')}`
}
