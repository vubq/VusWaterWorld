import {
  castawayCapacity,
  craftInfo,
  MAX_CREW,
  rankInfo,
  traitDetail,
  xpLevel,
} from '../../game/crew'
import { housing } from '../../game/housing'
import { notice } from './notice'
import {
  brass,
  dot,
  enamel,
  glyph,
  ink,
  meter,
  oxide,
  pale,
  paper,
  rankBadge,
  rule,
  sea,
  shape,
  socket,
  text,
  tileFace,
  woodFrame,
} from './paint'
import type { PaperFrame } from './paperFrame'
import { Panel } from './rpgFrame'
import type { Rect } from './types'

export function castawayPanel(f: PaperFrame, safe: Rect) {
  const { s } = f
  const c = s.g.castaway
  const wide = safe.w >= 510 || safe.h < 390
  const compact = safe.h < 390
  const w = Math.floor(Math.min(safe.w, wide ? 692 : 418))
  const h = Math.floor(Math.min(safe.h, wide ? 410 : 620))
  const x = Math.round(safe.x + (safe.w - w) / 2)
  const y = Math.round(safe.y + (safe.h - h) / 2)
  const head = compact ? 48 : 56
  const pad = compact ? 8 : 12
  const compactNotice = !!s.notice && y < safe.y + 58

  f.frame.page = {
    title: c ? c.name : 'Người trôi dạt',
    icon: 'team',
    rows: [],
  }
  f.frame.sheetBody = { x, y, w, h }
  f.hit('close', 'Đóng', 0, 0, f.w, f.h, false, 'shield')
  f.hit('', c ? c.name : 'Người trôi dạt', x, y, w, h, false, 'shield')

  const frame = new Panel(f, { x, y, w, h })
  const craft = c ? craftInfo(c.kind) : craftInfo(0)
  const rank = c ? rankInfo(c.rank) : rankInfo(1)
  const pop = housing(s.g)

  frame.paint((ctx) => {
    woodFrame(ctx, 1, 1, w - 2, h - 3, 15, paper)
    enamel(ctx, 5, 5, w - 10, head - 5, 10)
    if (compactNotice) {
      text(ctx, s.notice, w / 2, head / 2 + 2, 13, pale, true, 'center', w - 112)
      return
    }
    const cy = head / 2 + 2
    if (c) {
      rankBadge(ctx, c.rank, 28, cy, 16)
      text(ctx, c.name, 52, cy - (w < 430 ? 6 : 0), 22, pale, true, 'left', w - 190)
      if (w < 430) {
        text(ctx, craft.title, 52, cy + 12, 12, '#fae4a9', true, 'left', w - 190)
      } else {
        text(ctx, craft.title, w / 2 + 12, cy + 1, 15, '#fae4a9', true, 'center', 170)
      }
      const badge = rank.xpBonus ? rank.label + ' · +' + rank.xpBonus + '% XP' : rank.label
      const bw = Math.min(134, w * 0.34)
      shape(ctx, w - bw - 56, cy - 13, bw, 26, 13, rank.badge, rank.rim, 1.3)
      text(ctx, badge, w - 62, cy + 1, 13, rank.text, true, 'right', bw - 14)
    } else {
      frame.icon(ctx, 'team', 30, cy, 28)
      text(ctx, 'Người trôi dạt', 54, cy + 1, 21, pale, true)
    }
  })

  frame.button('close', 'Đóng', w - 51, 4, 44, 44, (ctx) => {
    dot(ctx, 22, 22, 17, ink)
    dot(ctx, 22, 21, 16, brass)
    dot(ctx, 22, 21, 14, '#cb5633')
    glyph(ctx, 'close', 11, 10, 22, f.redraw, pale)
  })

  frame.finish('sheet', [
    c?.id ?? 0,
    c?.dismissed ?? true,
    pop.residents,
    pop.capacity,
    compactNotice ? s.notice : '',
  ])

  const inner = w - pad * 2
  const body = h - head - pad - 6
  const top = y + head + 6

  if (!c || c.dismissed) {
    const empty = new Panel(f, { x: x + pad, y: top, w: inner, h: body })
    empty.paint((ctx) => {
      text(ctx, 'Người trôi dạt đã rời khỏi tầm.', inner / 2, body * 0.42, 18, sea, true, 'center', inner - 20)
      text(ctx, 'Đợi đợt trôi kế tiếp trên mặt biển.', inner / 2, body * 0.56, 14, ink, false, 'center', inner - 20)
    })
    empty.action('close', 'Đóng', 'close', (inner - 150) / 2, body - 52, 150, true)
    empty.finish('castaway-empty', [c?.id ?? 0, c?.dismissed ?? true])
    f.frame.tabKeys = f.frame.hits.filter((b) => b.key && !b.kind && !b.disabled).map((b) => b.key)
    return
  }

  // 1) Live rotating 3D preview stage
  const stageW = wide ? Math.floor(inner * 0.41) : inner
  const stageH = wide ? body : Math.floor(Math.min(206, body * 0.41))
  const st = new Panel(f, { x: x + pad, y: top, w: stageW, h: stageH })
  const cx = stageW / 2
  st.paint((ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, stageH)
    sky.addColorStop(0, '#358c99')
    sky.addColorStop(0.58, '#9edac8')
    sky.addColorStop(1, '#2a777c')
    shape(ctx, 1, 1, stageW - 2, stageH - 2, 11, sky, ink, 2)
    const radius = Math.min(stageW * 0.36, stageH * 0.4)
    ctx.save()
    ctx.translate(cx, stageH * 0.45)
    ctx.strokeStyle = '#ffefbb66'
    ctx.lineWidth = 1.5
    for (const r of [radius * 0.94, radius]) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
    const deckY = stageH * 0.87
    const rx = Math.min(stageW * 0.36, stageH * 0.35)
    for (const [dy, col] of [
      [6, ink],
      [4, '#a96137'],
      [0, '#f3bd69'],
    ] as const) {
      ctx.beginPath()
      ctx.ellipse(cx, deckY + dy, rx, stageH * 0.075, 0, 0, 2 * Math.PI)
      ctx.fillStyle = col
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
  })
  st.button('spin', 'Xoay nhân vật', stageW - 50, 6, 44, 44, (ctx) => {
    socket(ctx, 22, 22, 18)
    st.icon(ctx, 'rotate', 22, 22, 22)
  })
  st.finish('stage', [c.id, c.look])
  f.frame.preview = {
    person: 99,
    angle: 0.32 + (s.facing * Math.PI) / 2,
    inset: 10,
    look: c.look,
    waving: !c.dismissed,
  }

  // 2) Info, stats, housing check, and Recruit / Skip controls
  const ix = wide ? x + pad + stageW + 10 : x + pad
  const iy = wide ? top : top + stageH + 6
  const iw = wide ? inner - stageW - 10 : inner
  const ih = wide ? body : top + body - iy
  const info = new Panel(f, { x: ix, y: iy, w: iw, h: ih })
  const job = s.setup.professions.find((p) => p.id === c.job) ?? s.setup.professions[0]
  const sec = s.setup.professions.find((p) => p.id === c.secondary)
  const [traitName, traitEffect] = traitDetail(c.trait_id)
  const cap = castawayCapacity(c)
  const atCap = s.g.people.length >= MAX_CREW
  const canRecruit = pop.free > 0 && !atCap
  const tight = ih < 255

  info.paint((ctx) => {
    // Primary profession & starting level
    tileFace(ctx, 2, 2, iw - 4, tight ? 42 : 48, { warm: true }, 9)
    const py = tight ? 23 : 26
    info.icon(ctx, job.icon, 24, py, tight ? 24 : 28)
    text(ctx, job.name + ' · Cấp ' + xpLevel(c.xp), 44, py - (sec && c.secondary_xp > 0 ? 6 : 0), 15, ink, true, 'left', iw - 56)
    if (sec && c.secondary_xp > 0) {
      text(
        ctx,
        'Phụ: ' + sec.name + ' cấp ' + xpLevel(c.secondary_xp),
        44,
        py + 10,
        12,
        sea,
        true,
        'left',
        iw - 56,
      )
    }

    // Real gameplay trait
    const ty = tight ? 50 : 58
    info.icon(ctx, 'star', 16, ty + 10, 20)
    text(ctx, traitName, 31, ty + 11, 15, sea, true)
    text(ctx, traitEffect, iw - 6, ty + 11, 13, ink, false, 'right', iw - 120)
    rule(ctx, 4, ty + 24, iw - 8)

    // 3 core stats + carry capacity
    const sy = ty + 30
    const statH = tight ? 40 : 48
    const statW = (iw - 12) / 4
    const statEntries = [
      ['Sức mạnh', String(c.traits[0])],
      ['Nhanh nhẹn', String(c.traits[1])],
      ['Khéo tay', String(c.traits[2])],
      ['Sức mang', String(cap)],
    ]
    statEntries.forEach(([label, val], idx) => {
      const bx = idx * (statW + 4)
      tileFace(ctx, bx, sy, statW, statH, {}, 8)
      text(ctx, val, bx + statW / 2, sy + statH * 0.36, tight ? 16 : 18, sea, true, 'center')
      text(ctx, label, bx + statW / 2, sy + statH * 0.76, 11, ink, true, 'center', statW - 6)
    })

    // Arrival condition bars (health, hunger, thirst + mood & fatigue on desktop)
    const cy = sy + statH + (tight ? 8 : 14)
    const condW = iw / 3
    const conds = [
      ['heart', 'Máu', c.health, '#d85640'],
      ['food', 'No', c.hunger, '#da8b29'],
      ['water', 'Nước', c.thirst, '#358cc4'],
    ] as const
    conds.forEach(([ic, lbl, val, col], idx) => {
      const bx = idx * condW + 2
      info.icon(ctx, ic, bx + 11, cy + 10, 18)
      text(ctx, lbl + ' ' + val, bx + 24, cy + 7, 12, ink, true, 'left', condW - 28)
      meter(ctx, bx + 24, cy + 16, condW - 32, val, '#dcc8a1', col, 5)
    })
    if (!tight && ih >= 295) {
      const cy2 = cy + 32
      const halfW = iw / 2
      const extra = [
        ['sun', 'Tinh thần', c.mood, '#a583bd'],
        ['moon', 'Mệt mỏi', c.fatigue, '#ab7959'],
      ] as const
      extra.forEach(([ic, lbl, val, col], idx) => {
        const bx = idx * halfW + 2
        info.icon(ctx, ic, bx + 11, cy2 + 10, 18)
        text(ctx, lbl + ' ' + val, bx + 24, cy2 + 7, 12, ink, true, 'left', halfW - 28)
        meter(ctx, bx + 24, cy2 + 16, halfW - 34, val, '#dcc8a1', col, 5)
      })
    }

    // Housing & upkeep gate banner
    const hy = ih - (tight ? 80 : 88)
    const houseBg = canRecruit ? '#e7f1df' : '#f7dfd5'
    const houseStroke = canRecruit ? '#4d8a68' : '#b34130'
    shape(ctx, 2, hy, iw - 4, 32, 8, houseBg, houseStroke, 1.3)
    info.icon(ctx, 'tent', 20, hy + 16, 20)
    const houseMsg = atCap
      ? 'Đã đạt tối đa ' + MAX_CREW + ' cư dân'
      : canRecruit
        ? 'Chỗ ở ' + pop.residents + '/' + pop.capacity + ' · Còn ' + pop.free + ' chỗ trống'
        : 'Chỗ ở ' + pop.residents + '/' + pop.capacity + ' · Cần thêm lều đôi'
    text(ctx, houseMsg, 36, hy + 17, 13, canRecruit ? sea : oxide, true, 'left', iw - 44)
  })

  const btnY = ih - 46
  const skipW = Math.max(96, Math.floor(iw * 0.36))
  const recW = iw - skipW - 8
  info.action('dismiss-castaway', 'Bỏ qua', 'close', 0, btnY, skipW, false, false)
  info.action(
    'recruit-castaway',
    canRecruit ? 'Thu nhận' : 'Thiếu chỗ ở',
    'check',
    skipW + 8,
    btnY,
    recW,
    canRecruit,
    !canRecruit,
  )

  info.finish('castaway-details', [c.id, c.rank, c.health, pop.residents, pop.capacity, s.g.people.length])
  f.frame.tabKeys = f.frame.hits.filter((b) => b.key && !b.kind && !b.disabled).map((b) => b.key)

  if (s.notice && !compactNotice) {
    const nw = Math.min(370, w)
    notice(f, x + (w - nw) / 2, y - 56, nw)
  }
}
