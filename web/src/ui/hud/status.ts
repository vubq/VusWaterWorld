import { ChevronRight } from 'lucide'
import { query } from '../dom'
import { btn } from '../components/button'
import { icon, badges } from '../components/icons'
import { bar } from '../components/indicators'
import { art } from '../assets/art'
import { portrait } from '../assets/portrait'
import { crew, jobs } from '../../game/catalog'
import { day, minuteOfDay } from '../../game/time'
import { quest } from '../../game/quests'
import type { Game } from '../../game/types'
const pad = (n: number) => String(n).padStart(2, '0')

export function createStatus() {
  let lastCrew = ''
  return (g: Game) => {
    const m = minuteOfDay(g)
    query('#clock').innerHTML =
      `<b>Ngày ${day(g)}</b><span>${pad(Math.floor(m / 60))}:${pad(m % 60)}</span>`
    query('#sky').innerHTML = art(m >= 360 && m < 1110 ? 'sun' : 'moon')
    document.querySelectorAll('.resources b').forEach((b, i) => (b.textContent = String(g.stock[i])))
    const [title, n, total] = quest(g)
    const questView = `<span>${art('star')}Nhiệm vụ ${icon(ChevronRight)}</span><div>${title} <b>${n}/${total}</b></div>${bar((n / total) * 100)}`
    if (query('#quest').dataset.state !== title + n + total) {
      query('#quest').innerHTML = questView
      query('#quest').dataset.state = title + n + total
    }
    const crewKey = g.people.map((p) => p.job + '-' + p.health).join(',')
    if (crewKey !== lastCrew) {
      lastCrew = crewKey
      query('.portraits').innerHTML = g.people
        .map((p, i) =>
          btn(
            'person' + i,
            crew[i] + ' · ' + jobs[p.job],
            `<div>${portrait(i)}</div><i>${icon(badges[p.job])}</i>${bar(p.health)}`,
            p.health ? '' : 'lost',
          ),
        )
        .join('')
    }
  }
}
