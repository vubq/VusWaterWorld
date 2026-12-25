import type { Rect } from './types'
import { PaperFrame } from './paperFrame'
import { workStatus } from './worksite'
import { percent, siteKey } from '../../game/sites'
import { structures, crew } from '../../game/catalog'
import { resources } from '../assets/art'
import { condition } from '../../game/condition'
import {
  woodFrame,
  enamel,
  tileFace,
  drawChip,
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

const art = ['floor', 'filter', 'net', 'bench']

export function workCard(f: PaperFrame, safe: Rect) {
  const { s, redraw } = f,
    g = s.g,
    site = g.sites.find((v) => siteKey(v) === s.site)
  if (!site) return
  const w = Math.min(safe.w, 418),
    h = 148,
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
    const bw = (w - 22) / 2
    list.push(
      {
        key: 'keep-work',
        name: 'Giữ lại',
        label: 'Giữ lại công trường',
        start: 8,
        width: bw,
        off: false,
      },
      {
        key: 'remove-work',
        name: 'Hủy xây',
        label: 'Hủy xây · mất vật tư đã dùng',
        start: 13 + bw,
        width: bw,
        off: false,
        danger: true,
      },
    )
  } else {
    const extra = site.worker === null ? 1 : 2,
      personW = (w - 14 - 44 * extra) / g.people.length
    g.people.forEach((p, i) => {
      const busy = !p.health || g.sites.some((other) => other !== site && other.worker === i),
        selected = site.worker === i
      list.push({
        key: 'staff' + i,
        name: crew[i],
        label: crew[i] + ' · ' + (selected ? 'Đang xây' : busy ? 'Không sẵn sàng' : 'Phân công'),
        person: i,
        start: 7 + personW * i,
        width: personW,
        off: busy || selected,
      })
    })
    const start = 7 + personW * g.people.length
    if (site.worker !== null)
      list.push({
        key: 'pause-work',
        name: '',
        label: 'Dừng xây và trở lại nghề cũ',
        icon: 'pause',
        start,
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
      site.worker,
      n,
      status,
      s.confirmSite,
      list.map((b) => [b.key, b.off]),
      g.people.map(condition),
      spent,
      f.states(keys),
    ],
    (c) => {
      woodFrame(c, 1, 1, w - 2, h - 2, 12, paper)
      enamel(c, 5, 5, w - 10, 36, 9)
      tileFace(c, 10, 8, 28, 28, { warm: true }, 7)
      glyph(c, art[site.kind], 13, 11, 22, redraw, ink)
      text(c, structures[site.kind], 45, 21.5, 17.5, '#fff9e8', true, 'left', w - 150)
      text(c, n + '%', w - 52, 21.5, 14.5, '#ffe59c', true, 'right')
      tileFace(c, w - 38, 9, 26, 26, {}, 7)
      glyph(c, 'close', w - 33, 14, 16, redraw, ink)
      focus(c, w - 42, 6, 34, 32, f.state('hide-work'))
      meter(c, 12, 48, w - 24, n, '#dfcca2', sea, 5)
      text(
        c,
        s.confirmSite ? 'Vật tư đã dùng sẽ mất.' : status,
        12,
        64,
        13.5,
        s.confirmSite ? oxide : ink,
        true,
        'left',
        w - 24,
      )
      let cx = 12
      used.forEach((v, j) => {
        const done = site.spent[v.i] >= v.v
        cx +=
          drawChip(c, cx, 73, 20, { icon: resources[v.i], text: spent[j], accent: done }, redraw, 11.5) +
          5
      })
      rule(c, 10, 96, w - 20, '#d5ba8a')
      for (const b of list) {
        const by = h - 49,
          bw = b.width,
          bx = b.start,
          chosen = b.person !== undefined && site.worker === b.person
        c.save()
        if (b.off && !chosen) c.globalAlpha = 0.56
        if (chosen) shape(c, bx + 2, by + 1, bw - 4, 39, 8, deep, brass, 1.6)
        else tileFace(c, bx + 2, by + 1, bw - 4, 40, { danger: b.danger }, 8)
        if (b.person !== undefined) {
          const nameW = bw >= 65 ? bw - 31 : bw - 6
          if (bw >= 65)
            medallion(c, b.person, condition(g.people[b.person]), bx + 16, by + 20, 11, redraw)
          text(
            c,
            b.name,
            bw >= 65 ? bx + 29 : bx + bw / 2,
            by + 21,
            13,
            chosen ? paper : ink,
            true,
            bw >= 65 ? 'left' : 'center',
            nameW,
          )
        } else if (b.icon)
          glyph(c, b.icon, bx + (bw - 20) / 2, by + 10, 20, redraw, b.danger ? oxide : ink)
        else text(c, b.name, bx + bw / 2, by + 21, 14.5, b.danger ? oxide : ink, true, 'center', bw - 10)
        if (!b.off) focus(c, bx + 1, by, bw - 2, 41, f.state(b.key))
        c.restore()
      }
    },
  )
}
