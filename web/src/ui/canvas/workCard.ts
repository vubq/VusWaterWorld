import type { Rect } from './types'
import { PaperFrame } from './paperFrame'
import { workStatus, cellName } from './worksite'
import { percent, siteKey } from '../../game/sites'
import { structures } from '../../game/catalog'
import { personName } from '../../game/crew'
import { resources } from '../assets/art'
import { condition } from '../../game/condition'
import {
  woodFrame,
  enamel,
  tileFace,
  socket,
  dot,
  pale,
  text,
  glyph,
  ink,
  deep,
  brass,
  paper,
  oxide,
  rule,
  shape,
  focus,
  medallion,
  meter,
  sea,
} from './paint'

const art = ['floor', '', '', '', 'bag', 'crafting', 'still', 'rod', 'stove', 'split', 'scoop', 'tent']

export function workCard(f: PaperFrame, safe: Rect) {
  const { s, redraw } = f,
    g = s.g,
    site = g.sites.find((v) => siteKey(v) === s.site)
  if (!site) return
  // In landscape keep the middle of the raft visible above the orders.
  const compact = safe.h < 480 && safe.w >= 470
  const summaryW = compact ? 170 : 0
  const w = Math.min(safe.w, compact ? 490 : 418),
    h = compact ? 110 : 148,
    x = Math.round(safe.x + (safe.w - w) / 2),
    y = safe.y + safe.h - h
  f.hit('', 'Công trường', x, y, w, h, false, 'shield')
  f.hit('hide-work', 'Đóng công trường', x + w - 46, y, 46, 44)
  const keys = ['hide-work'],
    used = site.cost.map((v, i) => ({ i, v })).filter((a) => a.v > 0)
  type Button = {
    key: string
    label: string
    name: string
    start: number
    width: number
    off: boolean
    person?: number
    icon?: string
    danger?: boolean
  }
  const list: Button[] = []
  if (s.confirmSite) {
    const bw = (w - summaryW - 22) / 2
    list.push(
      {
        key: 'keep-work',
        name: 'Giữ lại',
        label: 'Giữ lại công trường',
        start: summaryW + 8,
        width: bw,
        off: false,
      },
      {
        key: 'remove-work',
        name: 'Hủy xây',
        label: 'Hủy xây · mất vật tư đã dùng',
        start: summaryW + 13 + bw,
        width: bw,
        off: false,
        danger: true,
      },
    )
  } else {
    const actionsX = w - 7 - 44 * 3
    const stripW = actionsX - summaryW - 21
    const maxDirect = Math.max(1, Math.floor(stripW / 46))
    const paged = g.people.length > maxDirect
    const perPage = paged ? Math.max(1, Math.floor((stripW - 44) / 46)) : g.people.length
    const pages = Math.max(1, Math.ceil(g.people.length / perPage))
    const page = s.workCrewPage % pages
    const slice = g.people.slice(page * perPage, (page + 1) * perPage)
    const crewSpan = paged ? stripW - 44 : stripW
    const personW = crewSpan / Math.max(1, slice.length)
    slice.forEach((p, idx) => {
      const i = p.id
      const name = personName(p)
      const busy =
          !p.health || p.swimming || g.sites.some((other) => other !== site && other.worker === i),
        selected = site.worker === i
      list.push({
        key: 'staff' + i,
        name,
        label: name + ' · ' + (selected ? 'Đang xây' : busy ? 'Không sẵn sàng' : 'Phân công'),
        person: i,
        start: summaryW + 9 + personW * idx,
        width: personW,
        off: busy || selected,
      })
    })
    if (paged) {
      list.push({
        key: 'work-crew-next',
        name: (page + 1) + '/' + pages,
        label: 'Xem thêm thành viên (' + (page + 1) + '/' + pages + ')',
        start: summaryW + 9 + crewSpan,
        width: 44,
        off: false,
      })
    }
    list.push({
      key: 'priority-work',
      name: '',
      label: site.priority === 2 ? 'Bỏ ưu tiên' : 'Ưu tiên thi công',
      icon: 'star',
      start: actionsX,
      width: 44,
      off: false,
    })
    list.push({
      key: 'pause-work',
      name: '',
      label: site.priority ? 'Tạm dừng thi công' : 'Tiếp tục thi công',
      icon: site.priority ? 'pause' : 'play',
      start: actionsX + 44,
      width: 44,
      off: false,
    })
    list.push({
      key: 'trash-work',
      name: '',
      label: 'Hủy công trường',
      icon: 'trash',
      start: w - 51,
      width: 44,
      off: false,
      danger: true,
    })
  }
  list.forEach((b) => {
    keys.push(b.key)
    f.hit(b.key, b.label, x + b.start, y + h - 52, b.width, 48, b.off)
  })
  const n = percent(site),
    status = workStatus(site, g),
    spent = used.map((q) => site.spent[q.i] + '/' + q.v)
  f.region(
    'work-detail',
    { x, y, w, h },
    [
      site.kind,
      siteKey(site),
      g.sites.length,
      site.worker,
      site.priority,
      n,
      status,
      s.confirmSite,
      s.workCrewPage,
      g.people.length,
      list.map((b) => [b.key, b.off]),
      g.people.map(condition),
      spent,
      f.states(keys),
    ],
    (c) => {
      woodFrame(c, 1, 1, w - 2, h - 2, 12, paper)
      enamel(c, 5, 5, w - 10, 44, 9)
      glyph(c, art[site.kind], 14, 11, 31, redraw, ink)
      text(
        c,
        site.change
          ? { move: 'Chuyển', upgrade: 'Lắp kệ', dismantle: 'Tháo dỡ' }[site.change.mode]
          : structures[site.kind],
        51,
        28,
        18,
        pale,
        true,
        'left',
        w * 0.24,
      )
      text(c, cellName(site), w * 0.4, 28, 14, '#ffda85', true, 'center')
      const track = w * 0.46,
        trackW = w - track - 96
      meter(c, track, 22, trackW, n, '#112e31', '#7ce2b4', 10)
      text(c, n + '%', w - 49, 28, 16, pale, true, 'right', 40)
      socket(c, w - 26, 26, 16, f.state('hide-work') === 'pressed')
      glyph(c, 'close', w - 36, 16, 20, redraw, ink)
      focus(c, w - 44, 8, 36, 36, f.state('hide-work'))
      if (s.confirmSite) {
        if (site.change && site.change.mode !== 'upgrade')
          text(
            c,
            'Hủy và giữ nguyên chỗ cũ?',
            compact ? summaryW / 2 : w / 2,
            74,
            14,
            oxide,
            true,
            'center',
            compact ? summaryW - 15 : w - 26,
          )
        else if (compact) {
          text(c, 'Hủy xây sẽ mất', summaryW / 2, 70, 14, oxide, true, 'center')
          text(c, 'vật tư đã dùng.', summaryW / 2, 87, 14, oxide, true, 'center')
        } else text(c, 'Hủy xây sẽ mất vật tư đã dùng.', w / 2, 70, 15, oxide, true, 'center', w - 26)
      } else {
        const step = Math.min(
          67,
          (compact ? summaryW - 24 : w * (used.length > 3 ? 0.62 : 0.46)) / Math.max(1, used.length),
        )
        const start = compact ? 15 : w - 10 - step * used.length
        const cy = compact ? 89 : 69
        text(
          c,
          status,
          15,
          compact ? 65 : 70,
          15,
          site.priority ? ink : oxide,
          true,
          'left',
          compact ? summaryW - 21 : start - 21,
        )
        used.forEach(({ i, v }, j) => {
          const x = start + j * step,
            size = Math.min(compact ? 22 : 27, step * 0.43)
          glyph(c, resources[i], x, cy - size / 2, size, redraw, ink)
          text(
            c,
            spent[j],
            x + size + 3,
            cy + 1,
            15,
            site.spent[i] >= v ? sea : ink,
            true,
            'left',
            step - size - 6,
          )
        })
      }
      if (compact) shape(c, summaryW, 61, 1, 35, 0, '#cca36b')
      else rule(c, 13, 89, w - 26, '#d5ba8a')
      if (!s.confirmSite) shape(c, w - 146, h - 49, 1, 33, 0, '#cca36b')
      for (const b of list) {
        const by = h - 53,
          bw = b.width,
          bx = b.start,
          cx = bx + bw / 2,
          st = f.state(b.key)
        const cy = by + 20 + (st === 'pressed' ? 2 : 0)
        const chosen =
          (b.person !== undefined && site.worker === b.person) ||
          (b.key === 'priority-work' && site.priority === 2) ||
          (b.key === 'pause-work' && !site.priority)
        c.save()
        if (b.off && !chosen) c.globalAlpha = 0.5
        if (b.person !== undefined) {
          const named = bw >= 76
          const px = named ? bx + 22 : cx
          if (chosen) dot(c, px, cy, 22, sea)
          medallion(c, g.people[b.person], condition(g.people[b.person]), px, cy, 19, redraw)
          if (chosen) {
            dot(c, px + 14, cy + 12, 8, sea)
            glyph(c, 'check', px + 7, cy + 5, 14, redraw, pale)
          }
          if (named) text(c, b.name, bx + 45, cy + 1, 14, chosen ? sea : ink, true, 'left', bw - 47)
        } else if (b.icon) {
          if (chosen) {
            dot(c, cx, cy, 20, ink)
            dot(c, cx, cy, 18, brass)
            dot(c, cx, cy, 16, deep)
          } else socket(c, cx, cy, 19, st === 'pressed')
          glyph(c, b.icon, cx - 11, cy - 11, 22, redraw, b.danger ? oxide : chosen ? pale : ink)
        } else {
          tileFace(c, bx + 2, by + 1, bw - 4, 40, { danger: b.danger }, 8)
          text(c, b.name, cx, cy + 1, 15, b.danger ? oxide : ink, true, 'center', bw - 10)
        }
        if (!b.off) focus(c, bx + 1, by, bw - 2, 42, st)
        c.restore()
      }
    },
  )
  return h
}
