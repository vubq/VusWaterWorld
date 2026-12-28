import { housing } from '../../game/housing'
import { personName, rankInfo } from '../../game/crew'
import type { PaperFrame } from './paperFrame'
import type { Rect } from './types'
import { condition } from '../../game/condition'
import { gearArt, slots } from './equipmentArt'
import { Panel } from './rpgFrame'
import { stats, pocket, skills, social, level } from './rpgTabs'
import {
  medallion,
  text,
  dot,
  glyph,
  shape,
  ink,
  deep,
  sea,
  woodFrame,
  enamel,
  socket,
  brass,
  pale,
  paper,
  meter,
  tileFace,
  focus,
  rankBadge,
} from './paint'
import { notice } from './notice'
import { colonyPage } from './colony'

const cardTints = ['#81cbc0', '#88bdd3', '#eba45c', '#88c59e', '#9db8d4', '#dfb07c']

function roster(a: Panel) {
  const { s, w, h } = a
  const perPage = w >= 520 ? 4 : 3
  const pageCount = Math.max(1, Math.ceil(s.g.people.length / perPage))
  a.f.frame.sheetCount = pageCount
  const current = Math.min(s.sheet, pageCount - 1)
  const pagerH = pageCount > 1 ? 48 : 0
  const cardH = h - pagerH
  const slice = s.g.people.slice(current * perPage, (current + 1) * perPage)
  const cols = pageCount > 1 ? perPage : Math.max(1, slice.length)
  const cw = w / cols
  slice.forEach((p, idx) => {
    const i = p.id
    const name = personName(p)
    const job = s.setup.professions.find((t) => t.id === p.job)!
    const r = Math.min(46, cw * 0.34, cardH * 0.21)
    a.button('person' + i, name, idx * cw, 0, cw, cardH, (c) => {
      tileFace(c, 3, 1, cw - 6, cardH - 2, { warm: true })
      const mid = cw / 2
      shape(c, 7, 5, cw - 14, cardH * 0.48, 8, cardTints[i % cardTints.length], ink, 1.1)
      medallion(c, p, condition(p), mid, cardH * 0.25, r, a.redraw)
      if ((p.rank ?? 0) > 0) rankBadge(c, p.rank!, 21, 19, 11)
      dot(c, mid + r * 0.77, cardH * 0.25 + r * 0.68, 14, ink)
      dot(c, mid + r * 0.77, cardH * 0.25 + r * 0.68, 12.5, paper)
      a.icon(c, job.icon, mid + r * 0.77, cardH * 0.25 + r * 0.68, 21)
      text(c, name, mid, cardH * 0.56, 19, ink, true, 'center', cw - 14)
      text(
        c,
        p.health ? job.name + ' ' + level(p, p.job) : 'Đã mất',
        mid,
        cardH * 0.677,
        13.5,
        sea,
        true,
        'center',
        cw - 16,
      )
      a.icon(c, 'heart', 20, cardH * 0.79, 17)
      meter(c, 30, cardH * 0.79 - 3, cw - 44, p.health, '#d7bc90', '#d75b43', 6)
      text(c, p.health ? p.reason : '—', mid, cardH * 0.9, 13, ink, false, 'center', cw - 18)
    })
  })
  if (pageCount > 1) {
    const py = cardH + 4
    const bw = Math.min(116, Math.max(54, Math.floor(w * 0.26)))
    a.button(
      'prev-page',
      'Trang trước',
      4,
      py,
      bw,
      44,
      (c) => {
        tileFace(c, 1, 2, bw - 2, 40, { warm: current > 0 }, 8)
        text(c, '‹  Trước', bw / 2, 23, 14, ink, true, 'center', bw - 10)
      },
      current <= 0,
    )
    a.paint((c) => {
      text(c, 'Trang ' + (current + 1) + ' / ' + pageCount, w / 2, py + 23, 14, sea, true, 'center')
    })
    a.button(
      'next-page',
      'Trang sau',
      w - bw - 4,
      py,
      bw,
      44,
      (c) => {
        tileFace(c, 1, 2, bw - 2, 40, { warm: current < pageCount - 1 }, 8)
        text(c, 'Sau  ›', bw / 2, 23, 14, ink, true, 'center', bw - 10)
      },
      current >= pageCount - 1,
    )
  }
  a.finish('roster', [
    current,
    pageCount,
    s.g.people.map((p) => [p.id, p.job, p.health, p.reason, p.hunger, p.thirst, p.xp, p.rank]),
  ])
}
function stage(a: Panel) {
  const { s, w, h, person: p } = a
  const side = Math.min(67, Math.floor((h - 12) / 3), Math.floor(w * 0.22))
  const cx = w / 2
  a.paint((c) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#358c99')
    sky.addColorStop(0.58, '#9edac8')
    sky.addColorStop(1, '#2a777c')
    shape(c, 1, 1, w - 2, h - 2, 11, sky, ink, 2)
    const radius = Math.min(w * 0.37, h * 0.43)
    c.save()
    c.translate(cx, h * 0.45)
    c.strokeStyle = '#ffefbb66'
    c.lineWidth = 1.5
    for (const r of [radius * 0.94, radius]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    for (let k = 0; k < 32; k++) {
      c.rotate(Math.PI / 16)
      c.beginPath()
      c.moveTo(0, -radius * 0.94)
      c.lineTo(0, -radius * (k % 4 ? 0.89 : 0.77))
      c.stroke()
    }
    c.restore()
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.moveTo(5, h * (0.6 + j * 0.095))
      for (let u = 6; u < w - 5; u += 3)
        c.lineTo(u, h * (0.6 + j * 0.095) + Math.sin(u * 0.092 + j * 1.9) * 3)
      c.strokeStyle = '#ebffe677'
      c.lineWidth = 2
      c.stroke()
    }
    const deckY = h * 0.87,
      rx = Math.min((w - 2 * side - 16) * 0.5, h * 0.35)
    for (const [dy, color] of [
      [7, ink],
      [5, '#a96137'],
      [0, '#f3bd69'],
    ] as const) {
      c.beginPath()
      c.ellipse(cx, deckY + dy, rx, h * 0.076, 0, 0, 2 * Math.PI)
      c.fillStyle = color
      c.fill()
      c.strokeStyle = ink
      c.lineWidth = 1.4
      c.stroke()
    }
    c.beginPath()
    c.ellipse(cx, deckY, rx * 0.63, h * 0.04, 0, 0, Math.PI * 2)
    c.fillStyle = '#824e3f77'
    c.fill()
  })
  for (let i = 0; i < 6; i++) {
    const key = i === 5 ? 'spin' : 'slot' + i
    const name = i === 5 ? 'Xoay' : slots[i] + ' · Đã khóa'
    const left = i < 3 ? 6 : w - side - 6,
      top = 6 + (i % 3) * ((h - 12 - side) / 2)
    a.button(
      key,
      name,
      left,
      top,
      side,
      side,
      (c) => {
        if (i === 5) {
          socket(c, side / 2, side / 2, Math.min(21, side * 0.43))
          a.icon(c, 'rotate', side / 2, side / 2, 24)
          return
        }
        shape(c, 2, 2, side - 4, side - 5, 9, '#d3bf98', '#6f4c31', 1.5)
        c.save()
        c.globalAlpha *= 0.55
        const size = side * 0.68
        gearArt(c, i, null, (side - size) / 2, side * 0.1, size, a.redraw)
        c.restore()
        const x = side - 14,
          y = side - 15
        shape(c, x - 4, y - 7, 8, 11, 4, '#dfc69a', ink, 2.5)
        shape(c, x - 7, y - 1, 14, 11, 3, '#ffcf63', ink, 1.8)
        dot(c, x, y + 4, 1.8, ink)
      },
      i !== 5,
    )
  }
  a.finish('stage', [p.id, p.look ?? null])
  a.f.frame.preview = {
    person: p.id,
    angle: 0.32 + (s.facing * Math.PI) / 2,
    inset: side + 6,
    look: p.look ?? null,
  }
}
function tabs(a: Panel) {
  const { s, w, h } = a
  const buttons = [
    ['stats', 'Chỉ số', 'heart'],
    ['pocket', 'Túi', 'bag'],
    ['skills', 'Kỹ năng', 'star'],
    ['social', 'Sinh hoạt', 'moon'],
  ]
  const cw = w / buttons.length
  buttons.forEach(([key, label, icon], j) => {
    const active = s.characterTab === key
    a.button(key, label, j * cw, 0, cw, h, (c) => {
      if (active) enamel(c, 1, 1, cw - 2, h - 3, 8)
      else tileFace(c, 1, 1, cw - 2, h - 2, {}, 8)
      a.icon(c, icon, cw / 2, h * 0.32, h * 0.51)
      text(c, label, cw / 2, h * 0.77, 13, active ? pale : ink, true, 'center', cw - 6)
    })
  })
  a.finish('tabs', [s.characterTab])
}
export function character(f: PaperFrame, safe: Rect) {
  const { s } = f,
    p = s.g.people[s.person] ?? s.g.people[0],
    team = s.panel === 'team'
  const wide = safe.w >= 510 || safe.h < 390,
    compact = safe.h < 390
  const hasPager = team && s.g.people.length > (safe.w >= 560 ? 4 : 3)
  const w = Math.floor(Math.min(safe.w, team ? (s.g.people.length > 3 ? 640 : 534) : wide ? 756 : 432)),
    h = Math.floor(Math.min(safe.h, team ? (hasPager ? 354 : 306) : wide ? 427 : 665))
  const x = Math.round(safe.x + (safe.w - w) / 2),
    y = Math.round(safe.y + (safe.h - h) / 2)
  const head = compact ? 48 : 57,
    pad = compact ? 8 : 12,
    tabH = compact ? 45 : 56
  const compactNotice = !!s.notice && y < safe.y + 58
  const retry = compactNotice && !s.speed && /Mất kết nối|gián đoạn|tải lại trang/i.test(s.notice)
  const back = !team && !!s.characterBack
  const name = personName(p)
  f.frame.page = colonyPage(s)
  f.frame.sheetBody = { x, y, w, h }
  f.hit('close', 'Đóng', 0, 0, f.w, f.h, false, 'shield')
  f.hit('', team ? 'Thành viên' : name, x, y, w, h, false, 'shield')
  const frame = new Panel(f, { x, y, w, h })
  const job = s.setup.professions.find((t) => t.id === p.job)!
  const population = team ? housing(s.g) : null
  const rank = rankInfo(p.rank ?? 0)
  frame.paint((c) => {
    woodFrame(c, 1, 1, w - 2, h - 3, 15, paper)
    enamel(c, 5, 5, w - 10, head - 5, 10)
    if (compactNotice) {
      if (retry) text(c, s.notice.split('. ')[0], 56, head / 2 + 2, 14, pale, true, 'left', w - 197)
      else text(c, s.notice, w / 2, head / 2 + 2, 13, pale, true, 'center', w - 112)
      return
    }
    const cy = head / 2 + 2
    if (!back) {
      if (!team && rank.code) rankBadge(c, p.rank!, 30, cy, 15)
      else frame.icon(c, team ? 'team' : job.icon, 30, cy, 30)
    }
    const titleText = team ? 'Thành viên' : rank.code && back ? name + ' · ' + rank.code : name
    text(c, titleText, 56, cy + (!team && w < 475 ? -6 : 1), 22, pale, true, 'left', w - 220)
    if (!team && w < 475)
      text(
        c,
        p.health ? p.reason : 'Đã mất',
        56,
        cy + 12,
        12,
        '#fae4a9',
        true,
        'left',
        w - 120 - Math.min(117, w * 0.37),
      )
    if (!team) {
      const badge = job.name + '  ' + level(p, p.job)
      const bw = Math.min(117, w * 0.37)
      shape(c, w - bw - 57, cy - 13, bw, 26, 13, '#103a3f', '#d7ad5e', 1.2)
      frame.icon(c, job.icon, w - bw - 40, cy, 21)
      text(c, badge, w - 65, cy + 1, 14, '#ffe7a5', true, 'right', bw - 38)
      if (w >= 475) text(c, p.health ? p.reason : 'Đã mất', w / 2, cy, 15, pale, true, 'center', w - 375)
    } else
      text(
        c,
        (w < 320 ? '' : 'Dân số  ') + population!.residents + '/' + population!.capacity,
        w - 65,
        cy + 1,
        17,
        '#ffe7a5',
        true,
        'right',
        Math.max(44, w - 234),
      )
  })
  frame.button('close', 'Đóng', w - 51, 4, 44, 44, (c) => {
    dot(c, 22, 22, 17, ink)
    dot(c, 22, 21, 16, brass)
    dot(c, 22, 21, 14, '#cb5633')
    glyph(c, 'close', 11, 10, 22, f.redraw, pale)
  })
  if (back)
    frame.button('back', 'Quay lại', 8, 4, 44, 44, (c) => {
      socket(c, 22, 22, 18)
      frame.icon(c, 'back', 22, 22, 24)
    })
  if (retry)
    frame.button('retry', 'Tải lại game', w - 132, 4, 80, 44, (c) => {
      tileFace(c, 3, 5, 74, 34, { warm: true })
      text(c, 'Tải lại', 40, 22, 15, ink, true, 'center')
    })
  frame.finish('sheet', [
    population,
    retry,
    compactNotice ? s.notice : '',
    team,
    back,
    p.id,
    p.job,
    p.reason,
    p.xp,
    p.health,
    s.g.people.map((q) => !!q.health),
  ])
  const inner = w - pad * 2,
    body = h - head - pad - 6,
    top = y + head + 6
  if (team) roster(new Panel(f, { x: x + pad, y: top, w: inner, h: body }))
  else {
    const leftW = wide ? Math.floor(inner * 0.445) : inner
    const stageH = wide ? body : Math.floor((body - tabH) * 0.49)
    stage(new Panel(f, { x: x + pad, y: top, w: leftW, h: stageH }))
    const tx = wide ? x + pad + leftW + 10 : x + pad,
      ty = wide ? top : top + stageH + 5,
      tw = wide ? inner - leftW - 10 : inner
    tabs(new Panel(f, { x: tx, y: ty, w: tw, h: tabH }))
    const a = new Panel(f, { x: tx, y: ty + tabH + 3, w: tw, h: top + body - ty - tabH - 3 })
    ;({ stats, pocket, skills, social })[s.characterTab](a)
    a.finish('details', [
      s.characterTab,
      s.chosenSkill,
      s.sheet,
      s.mentorPage,
      p,
      s.g.people.map((q) => [q.id, q.health, q.hunger, q.thirst]),
    ])
  }
  f.frame.tabKeys = f.frame.hits.filter((b) => b.key && !b.kind && !b.disabled).map((b) => b.key)
  if (s.notice && !compactNotice) {
    const nw = Math.min(370, w)
    notice(f, x + (w - nw) / 2, y - 56, nw)
  }
}
export function npcButton(f: PaperFrame, point: { x: number; y: number }, safe: Rect) {
  const id = f.s.selectedNpc!
  const p = f.s.g.people[id]
  const name = personName(p)
  const key = 'info',
    state = f.state(key)
  const w = Math.min(126, Math.max(99, 54 + name.length * 9)),
    h = 46
  const x = Math.round(Math.min(safe.x + safe.w - w, Math.max(safe.x, point.x - w / 2)))
  let y = point.y - 59
  if (y < safe.y) y = point.y + 35
  y = Math.max(safe.y, Math.min(y, safe.y + safe.h - h))
  // Stay tappable next to the quest, speed and camera controls at extreme zoom.
  const blocked = (top: number) =>
    f.frame.hits.some((v) => v.key && v.x < x + w && x < v.x + v.w && v.y < top + h && top < v.y + v.h)
  if (blocked(y)) {
    for (let step = 1; step < safe.h; step += 6) {
      const location = [y + step, y - step].find(
        (v) => v >= safe.y && v + h <= safe.y + safe.h && !blocked(v),
      )
      if (location !== undefined) {
        y = location
        break
      }
    }
  }
  f.hit(key, 'Xem ' + name, x, y, w, h)
  f.region('npc-info', { x, y, w, h }, [id, name, state], (c) => {
    woodFrame(c, 1, 1, w - 2, h - 5, 19, deep)
    text(c, name, 12, 21, 16, pale, true, 'left', w - 48)
    socket(c, w - 23, 21, 16, state === 'pressed')
    text(c, 'i', w - 23, 22, 21, ink, true, 'center')
    focus(c, 1, 1, w - 2, h - 5, state)
  })
}
