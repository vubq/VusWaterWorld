import { Check } from 'lucide'
import { icon } from './icons'
import { btn } from './button'
import { stock } from './indicators'
import { canAfford } from '../../game/placement'
import type { Game } from '../../game/types'
export const costRow =
  (g: Game) =>
  (title: string, desc: string, cost: number[], key: string, label: string, done = false) =>
    `<div class="row"><div><b>${title}</b><p>${desc}</p>${done ? '' : stock(cost)}</div>${done ? '<strong>' + icon(Check) + label + '</strong>' : btn(key, label, label, canAfford(g.stock, cost) ? 'action' : 'poor')}</div>`
