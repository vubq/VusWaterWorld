import type { PanelContext } from './context'
import { percent, siteKey } from '../../game/sites'
import { Check } from 'lucide'
import { crew, jobs, traits } from '../../game/catalog'
import { condition, progress, urgent } from '../../game/condition'
import { portrait } from '../assets/portrait'
import { art } from '../assets/art'
import { icon, badges } from '../components/icons'
import { btn } from '../components/button'
import { bar } from '../components/indicators'
const equipment = ['Móc vớt', 'Cần câu', 'Bình lọc', 'Sổ nghiên cứu']
const perks = ['×2 vớt đồ', 'Lâu khát hơn', 'Nghiên cứu nhanh']
const starPath = 'M12 2.4l2.9 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17l-5.8 3 1.1-6.4-4.6-4.5 6.4-.9Z'

function rank(level: number, xp: number) {
  const tip = `Cấp ${level}/5` + (level < 5 ? ` · ${xp % 5}/5 lượt lên cấp` : ' · Tối đa')
  const stars = Array.from(
    { length: 5 },
    (_, k) =>
      `<svg viewBox="0 0 24 24" aria-hidden="true" class="${k < level ? 'lit' : ''}"><path d="${starPath}"/></svg>`,
  ).join('')
  return `<span class="rank" title="${tip}" aria-label="${tip}">${stars}</span>`
}

export function teamPanel({ g, person }: PanelContext) {
  const p = g.people[person]
  const needs: [string, string, number][] = [
    ['heart', 'Sức khỏe', p.health],
    ['food', 'Độ no', p.hunger],
    ['water', 'Đủ nước', p.thirst],
  ]
  const currentProgress = progress(p)
  const site = g.sites.find((s) => s.worker === person)
  return `<div class="tabs">${crew.map((name, i) => btn('person' + i, name, portrait(i, condition(g.people[i])) + name, person === i ? 'selected' : '')).join('')}</div>
 <section class="crew-sheet">
 <div><div class="identity"><b class="${urgent(p) ? 'alert' : ''}">${condition(p)}</b><span class="perk" title="${traits[person]}">${perks[person]}</span></div>
 ${needs.map(([img, label, v]) => `<div class="need" title="${label} · ${v}/100" aria-label="${label} ${v}/100">${art(img)}${bar(v)}<b>${v}</b></div>`).join('')}
 ${site ? btn('site' + siteKey(site), 'Xem công trường', art('build') + 'Thi công · ' + percent(site) + '%', 'site-jump') + '<small>Chọn nghề để rời công trường.</small>' : p.health && p.job !== 4 ? `<div class="work" title="Dụng cụ · ${equipment[p.job]}">${art(badges[p.job])}<b>${jobs[p.job]}</b><span>${currentProgress}%</span>${bar(currentProgress)}</div>` : ''}</div>
 ${
   !p.health
     ? '<p class="alert">Đã qua đời.</p>'
     : `<div class="jobs" role="group" aria-label="Phân công">${jobs
         .map((name, i) => {
           const lvl = i < 4 ? Math.min(5, Math.floor(p.xp[i] / 5)) : 0
           const switchNote = currentProgress && p.job !== i ? ' · Đổi việc mất tiến độ lượt này' : ''
           const tip =
             i === 4
               ? `${name} · Hồi sức nhanh hơn${switchNote}`
               : `${name} · Cấp ${lvl}/5${lvl < 5 ? ` (${p.xp[i] % 5}/5 lượt)` : ' (Tối đa)'}${switchNote}`
           const badge =
             i === 4
               ? `<span class="rest" title="Hồi sức nhanh hơn" aria-label="Hồi sức">${art('heart')}+</span>`
               : rank(lvl, p.xp[i])
           return btn(
             'job' + i,
             tip,
             art(badges[i]) + `<span>${name}</span>` + badge + (!site && p.job === i ? icon(Check) : ''),
             !site && p.job === i ? 'job selected' : 'job',
           )
         })
         .join('')}</div>`
 }</section>`
}
