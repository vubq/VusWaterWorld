import type { PanelContext } from './context'
import { Check } from 'lucide'
import { crew, jobs, traits } from '../../game/catalog'
import { condition, progress, urgent } from '../../game/condition'
import { portrait } from '../assets/portrait'
import { art } from '../assets/art'
import { icon, badges } from '../components/icons'
import { btn } from '../components/button'
import { bar } from '../components/indicators'
export function teamPanel({ g, person }: PanelContext) {
  const p = g.people[person]
  const equipment = ['Móc vớt', 'Cần câu', 'Bình lọc', 'Sổ nghiên cứu']
  return `<div class="tabs">${crew.map((name, i) => btn('person' + i, name, portrait(i, condition(g.people[i])) + name, person === i ? 'selected' : '')).join('')}</div>
 <section class="crew-sheet">
 <div><div class="identity"><b class="${urgent(p) ? 'alert' : ''}">${condition(p)}</b><p>${traits[person]}</p></div>
 ${[p.health, p.hunger, p.thirst].map((v, i) => `<div class="need">${['Sức khỏe', 'Độ no', 'Đủ nước'][i]}${bar(v)}<b>${v}</b></div>`).join('')}
 ${p.health && p.job !== 4 ? `<div class="work">${art(badges[p.job])}<b>${jobs[p.job]}</b> ${progress(p)}% ${bar(progress(p))}</div><p class="tool">Dụng cụ · ${equipment[p.job]}</p>` : ''}</div>
 ${
   !p.health
     ? '<p>Thành viên đã qua đời.</p>'
     : `<div><h3>Phân công</h3>
 ${jobs.map((name, i) => btn('job' + i, name, art(badges[i]) + name + '<small>' + (i === 4 ? 'Hồi sức' : 'Cấp ' + Math.min(5, Math.floor(p.xp[i] / 5))) + '</small>' + (p.job === i ? icon(Check) : ''), 'job ' + (p.job === i ? 'selected' : ''))).join('')}
 <p>Đổi việc sẽ mất tiến độ lượt này. Mỗi 5 lượt tăng 1 cấp, tối đa cấp 5.</p></div>`
 }</section>`
}
