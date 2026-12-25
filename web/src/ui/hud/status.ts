import { percent } from '../../game/sites'
import { query } from '../dom'
import { btn } from '../components/button'
import { badges } from '../components/icons'
import { bar } from '../components/indicators'
import { art } from '../assets/art'
import { portrait } from '../assets/portrait'
import { crew, jobs, units } from '../../game/catalog'
import { condition, progress, urgent } from '../../game/condition'
import { day, minuteOfDay } from '../../game/time'
import { quest } from '../../game/quests'
import type { Game } from '../../game/types'
const pad = (n: number) => String(n).padStart(2, '0')

export function createStatus() {
  let lastCrew = '',
    lastQuest = '',
    night = false,
    raining = false
  function sky(rain: boolean) {
    raining = rain
    const target = query('#sky'),
      key = raining ? 'rain' : night ? 'moon' : 'sun'
    if (target.dataset.icon === key) return
    target.dataset.icon = key
    target.title = raining ? 'Trời mưa' : night ? 'Ban đêm' : 'Ban ngày'
    target.innerHTML = art(key)
  }
  function update(g: Game) {
    const m = minuteOfDay(g)
    night = m < 360 || m >= 1110
    sky(raining)
    query('#clock').classList.toggle('long', day(g) >= 10)
    query('#clock').innerHTML =
      `<b>Ngày ${day(g)}</b><span>${pad(Math.floor(m / 60))}:${pad(m % 60)}</span>`
    document.querySelectorAll<HTMLElement>('.resources button').forEach((button, i) => {
      const count = g.stock[i]
      const low = (i === 3 || i === 4) && count <= 5
      button.classList.toggle('low', low)
      button.title = units[i] + ' · ' + count + (low ? ' · Sắp cạn' : '')
      button.setAttribute('aria-label', button.title)
      const amount = button.querySelector('b')!
      if (amount.textContent !== String(count)) amount.textContent = String(count)
    })
    const [title, n, total] = quest(g)
    const key = title + '-' + n + '-' + total
    if (lastQuest !== key) {
      lastQuest = key
      const task = query('#quest')
      task.setAttribute('aria-label', `Nhiệm vụ · ${title} ${n}/${total}`)
      task.innerHTML = `${art('star')}<span>${title}</span><b>${n}/${total}</b>${bar((n / total) * 100)}`
    }
    const tasks = g.people.map((_, i) => g.sites.find((site) => site.worker === i))
    const crewKey = g.people
      .map((p, i) => [p.job, p.health, condition(p), !!tasks[i]].join('-'))
      .join(',')
    if (lastCrew !== crewKey) {
      lastCrew = crewKey
      const focused = document.activeElement?.closest('.portraits button')?.getAttribute('data-key')
      query('.portraits').innerHTML = g.people
        .map((p, i) => {
          const mood = condition(p),
            warning = urgent(p)
          const state = warning ? (p.thirst < 30 ? 'water' : p.hunger < 30 ? 'food' : '') : ''
          const label =
            crew[i] + ' · ' + (tasks[i] ? 'Thi công' : jobs[p.job]) + (warning ? ' · ' + mood : '')
          return btn(
            'person' + i,
            label,
            `<div>${portrait(i, mood)}</div><i>${art(tasks[i] ? 'build' : badges[p.job])}</i>${bar(p.health)}${warning ? '<em>' + (state ? art(state) : '!') + '</em>' : ''}`,
            !p.health ? 'lost' : warning ? 'urgent' : '',
          )
        })
        .join('')
      if (focused) query('.portraits button[data-key="' + focused + '"]').focus({ preventScroll: true })
    }
    document
      .querySelectorAll<HTMLElement>('.portraits button')
      .forEach((el, i) =>
        el.style.setProperty(
          '--work',
          (tasks[i] ? percent(tasks[i]) : progress(g.people[i])) * 3.6 + 'deg',
        ),
      )
  }
  return { update, sky }
}
