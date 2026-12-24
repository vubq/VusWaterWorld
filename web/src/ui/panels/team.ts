import type { PanelContext } from './context'
import { Check } from 'lucide'
import { crew, jobs, traits } from '../../game/catalog'
import { portrait } from '../assets/portrait'
import { icon, badges } from '../components/icons'
import { btn } from '../components/button'
import { bar } from '../components/indicators'
export function teamPanel({ g, person }: PanelContext) {
  const p = g.people[person]
  return `<div class="tabs">${crew.map((name, i) => btn('person' + i, name, portrait(i) + name, person === i ? 'selected' : '')).join('')}</div><p>${traits[person]}</p>
 ${[p.health, p.hunger, p.thirst].map((v, i) => `<div class="need">${['Sức khỏe', 'Độ no', 'Đủ nước'][i]}${bar(v)}<b>${v}</b></div>`).join('')}
 ${p.health && p.job !== 4 ? '<p>' + jobs[p.job] + ' · ' + Math.floor((100 * p.progress) / [360, 400, 350, 320][p.job]) + '% lượt hiện tại</p>' : ''}
 ${!p.health ? '<p>Đã qua đời.</p>' : '<h3>Phân công</h3><p>Đổi việc sẽ đặt lại tiến độ lượt hiện tại. Mỗi 5 lượt tăng 1 cấp, tối đa cấp 5.</p>' + jobs.map((name, i) => btn('job' + i, name, icon(badges[i]) + name + '<small>' + (i === 4 ? 'Hồi sức' : 'Cấp ' + Math.min(5, Math.floor(p.xp[i] / 5))) + '</small>' + (p.job === i ? icon(Check) : ''), 'job ' + (p.job === i ? 'selected' : ''))).join('')}`
}
