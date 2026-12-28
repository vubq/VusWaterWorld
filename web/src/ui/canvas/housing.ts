import { crew, structures } from '../../game/catalog'
import { bedsPerTent, sleepingAt, housing, tentKind, unavailable } from '../../game/housing'
import { condition } from '../../game/condition'
import {
  dot,
  glyph,
  heading,
  ink,
  medallion,
  pale,
  paper,
  sea,
  text,
  tileFace,
  woodFrame,
  oxide,
} from './paint'
import type { PaperFrame } from './paperFrame'
import { Panel } from './rpgFrame'
import type { Rect } from './types'

export function housingPanel(f: PaperFrame, safe: Rect, side: boolean) {
  const { s, redraw } = f
  const { x: tx, z: tz } = s.station!
  const sleepers = s.g.people.filter((p) => sleepingAt(s.g, p, tx, tz))
  const stats = housing(s.g)
  const shut = unavailable(s.g, tx, tz)
  const title = structures[tentKind]
  const w = Math.min(342, safe.w),
    h = Math.min(218, safe.h)
  f.frame.bottomAnchored = f.h > f.w || f.h < 480
  const x = side ? safe.x + safe.w - w : Math.round(safe.x + (safe.w - w) / 2)
  const y = f.frame.bottomAnchored ? safe.y + safe.h - h : Math.round(safe.y + (safe.h - h) / 2)
  f.frame.page = { title, icon: 'tent', rows: [] }
  f.hit('close', 'Trở về bè', 0, 0, f.w, f.h, false, 'shield')
  f.hit('', title, x, y, w, h, false, 'shield')
  const panel = new Panel(f, { x, y, w, h })
  panel.paint((c) => {
    woodFrame(c, 1, 1, w - 2, h - 2, 14, paper)
    heading(c, w, 49, 'tent', title, w - 108, redraw)
    const night = 'Đang ngủ ' + sleepers.length + '/' + bedsPerTent
    text(c, shut ? 'Tạm ngưng sử dụng' : night, w / 4 + 6, h - 24, 14, sea, true, 'center', w / 2 - 16)
    text(
      c,
      'Dân số ' + stats.residents + '/' + stats.capacity,
      w * 0.75 - 6,
      h - 24,
      14,
      stats.residents > stats.capacity ? oxide : sea,
      true,
      'center',
      w / 2 - 16,
    )
  })
  panel.button('close', 'Đóng', w - 52, 3, 48, 46, (c) => {
    dot(c, 24, 23, 17, ink)
    dot(c, 24, 23, 15, '#be482d')
    glyph(c, 'close', 13, 12, 22, redraw, pale)
  })
  const step = (w - 24) / bedsPerTent,
    ch = h - 98
  for (let i = 0; i < bedsPerTent; i++) {
    const p = sleepers[i],
      bx = 12 + step * i,
      mid = step / 2
    if (!p) {
      panel.paint((c) => {
        tileFace(c, bx + 4, 56, step - 8, ch - 5, { warm: false }, 12)
        c.save()
        c.globalAlpha = 0.48
        panel.icon(c, 'tent', bx + mid, 54 + ch * 0.38, Math.min(ch * 0.48, 49))
        c.restore()
        text(c, 'Chỗ trống', bx + mid, 54 + ch * 0.74, 15, sea, true, 'center', step - 18)
      })
      continue
    }
    const label = 'Đang ngủ'
    panel.button('person' + p.id, crew[p.id] + ' · ' + label, bx, 53, step, ch, (c) => {
      tileFace(c, 4, 3, step - 8, ch - 5, { warm: true }, 12)
      const r = Math.min(26, ch * 0.225)
      medallion(c, p.id, condition(p), mid, ch * 0.31, r, redraw)
      dot(c, mid + r * 0.8, ch * 0.31 + r * 0.58, 12, sea)
      panel.icon(c, 'moon', mid + r * 0.8, ch * 0.31 + r * 0.58, 20)
      text(c, crew[p.id], mid, ch * 0.65, 16, ink, true, 'center', step - 12)
      text(c, label, mid, ch * 0.84, 14, sea, false, 'center', step - 12)
    })
  }
  panel.finish('housing', [tx, tz, stats, shut, sleepers.map((p) => [p.id, condition(p)])])
}
