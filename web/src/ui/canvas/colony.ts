import { personName } from '../../game/crew'
import type { Action } from '../../game/types'
import type { HudState, Page, Row } from './types'
import { items, icons } from '../../game/inventory'
const row = (key: string, title: string, icon: string, value = '', detail = ''): Row => ({
  key,
  title,
  icon,
  value,
  detail,
})
const panel = (title: string, icon: string, rows: Row[], tag = ''): Page => ({
  title,
  icon,
  rows,
  headerChip: tag ? { icon, text: tag } : undefined,
})
export function colonyPage(s: HudState): Page | undefined {
  const { g, panel: name } = s
  if (name === 'character') return panel(personName(g.people[s.person]), 'team', [])
  if (name === 'team')
    return panel(
      'Thành viên',
      'team',
      g.people.map((p, j) => row('person' + j, personName(p), 'person' + j)),
    )
  if (name === 'float') {
    const slot = g.objects.findIndex((f) => f.id === s.floatId),
      f = g.objects[slot]
    if (!f || g.drift[slot] > g.ticks)
      return panel('Vật trôi', 'hook', [row('', 'Đã trôi qua hoặc được vớt', 'map')])
    const by = g.people.find((p) => p.target === slot)
    const rows: Row[] = f.goods.flatMap((v, j) =>
      v
        ? [
            {
              title: items[j],
              icon: icons[j],
              key: 'driftItem' + j,
              value: String(v),
              layout: 'haul-grid' as const,
            },
          ]
        : [],
    )
    for (const [key, title, icon, mode] of [
      ['mark', 'Ưu tiên', 'star', 1],
      ['neutral', 'Tự chọn', 'hook', 0],
      ['skip', 'Bỏ qua', 'close', -1],
    ] as const)
      rows.push({ key, title, icon, layout: 'order-grid', active: f.priority === mode })
    return panel(
      ['Vật trôi', 'Hộp cứu sinh', 'Hòm tiếp tế', 'Kiện tàu buôn', 'Hòm ngư cụ'][f.parcel] ?? 'Vật trôi',
      'hook',
      rows,
      by ? personName(by) : 'Trên biển',
    )
  }
}
export function colonyIntent(
  s: HudState,
  key: string,
  show: (p: string) => void,
  send: (a: Action) => void,
) {
  const n = Number(key.match(/\d+$/)?.[0]),
    person = s.person,
    p = s.g.people[person]
  if (key === 'stats' || key === 'pocket' || key === 'skills' || key === 'social') {
    s.characterTab = key
    s.sheet = 0
  } else if (key === 'spin') s.facing = (s.facing + 1) % 4
  else if (/^float\d+$/.test(key)) {
    s.floatId = s.g.objects[n].id
    show('float')
  } else if (['mark', 'skip', 'neutral'].includes(key)) {
    const slot = s.g.objects.findIndex((f) => f.id === s.floatId)
    if (slot >= 0)
      send({ type: 'target', slot, id: s.floatId, mode: key === 'mark' ? 1 : key === 'skip' ? -1 : 0 })
  } else if (key === 'recall') send({ type: 'recall', person })
  else if (/^skill\d+$/.test(key)) {
    s.chosenSkill = n
    s.sheet = 0
  } else if (/^job\d+$/.test(key)) send({ type: 'preference', skill: n, person })
  else if (/^learn\d+$/.test(key)) send({ type: 'learn', person, skill: s.chosenSkill, branch: n })
  else if (/^mentor\d+$/.test(key)) send({ type: 'teach', person, mentor: p.mentor === n ? null : n })
  else return false
  return true
}
