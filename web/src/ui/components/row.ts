import { Check, LockKeyhole } from 'lucide'
import { icon } from './icons'
import { btn } from './button'
import { art, resources } from '../assets/art'
import { units } from '../../game/catalog'
import type { Game } from '../../game/types'
export function cost(g: Game, price: number[]) {
  return (
    '<div class="cost">' +
    price
      .map((n, i) =>
        n
          ? `<span class="price ${g.stock[i] < n ? 'missing' : ''}" title="${units[i]} · Có ${g.stock[i]}, cần ${n}">${art(resources[i])}${g.stock[i] < n ? g.stock[i] + '/' : ''}${n}</span>`
          : '',
      )
      .join('') +
    '</div>'
  )
}
export function choice(key: string, label: string, done = false, reason = '') {
  if (done) return '<strong>' + icon(Check) + label + '</strong>'
  if (reason) return `<button class="poor" disabled>${icon(LockKeyhole)}${reason}</button>`
  return btn(key, label, label, 'action')
}
