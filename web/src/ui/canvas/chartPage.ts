import { paginate, type Band } from './pagination'
import { notice } from './notice'
import type { Chip, Rect, Row } from './types'
import { PaperFrame } from './paperFrame'
import { page } from './panels'
import { condition } from '../../game/condition'
import {
  art,
  woodFrame,
  tileFace,
  roundBox,
  drawChip,
  chipWidth,
  glyph,
  text,
  focus,
  meter,
  rule,
  dot,
  heading,
  socket,
  measureText,
  medallion,
  paper,
  ink,
  pale,
  oxide,
  sea,
  jade,
} from './paint'

function lines(s: string, width: number, title = false) {
  if (!s) return []
  const ls: string[] = []
  let line = ''
  for (const word of s.split(/\s+/)) {
    const t = line ? line + ' ' + word : word
    if (line && measureText(t, title ? 15.5 : 13.5, title) > width) {
      ls.push(line)
      line = word
    } else line = t
  }
  if (line) ls.push(line)
  return ls
}

// Use the very same measured runs for both layout and drawing. Short prices in
// the construction catalogue; owned / needed in the detailed recipe.
function prices(chips: Chip[] | undefined, max: number) {
  const runs: { chip: Chip; x: number; y: number }[] = []
  let x = 0,
    y = 0
  for (const chip of chips ?? []) {
    const w = 21 + Math.ceil(measureText(chip.text, 13, true))
    if (x && x + w > max) {
      x = 0
      y += 22
    }
    runs.push({ chip, x, y })
    x += w + 8
  }
  return { runs, height: runs.length ? y + 22 : 0 }
}

interface Entry {
  row: Row
  x: number
  y: number
  w: number
  h: number
  lead: number
  title: string[]
  detail: string[]
  valueW: number
  cost?: ReturnType<typeof prices>
}

export function modal(f: PaperFrame, safe: Rect, side: boolean, left: number) {
  const { s, redraw } = f
  const w = Math.floor(Math.min(safe.w, side ? 462 : 442)),
    pad = w < 360 ? 12 : 16,
    compact = safe.h < 390,
    head = compact ? 50 : 54,
    top = head + (compact ? 6 : 10)
  const p = page(s, compact)
  f.frame.page = p
  const rowW = w - 2 * pad,
    entries: Entry[] = []
  const bands: Band[] = []
  let total = 0,
    mapBanner: Rect | undefined

  const rows = p.rows
  for (let i = 0; i < rows.length;) {
    const row = rows[i]
    if (row.layout === 'map-pin') {
      const group: Row[] = []
      while (i < rows.length && rows[i].layout === 'map-pin') group.push(rows[i++])
      const mapH = Math.max(
        110,
        Math.min(side ? Math.min(156, safe.h - 246) : 156, Math.round((rowW * 172) / 480)),
      )
      mapBanner = { x: pad, y: total, w: rowW, h: mapH }
      const pinSize = 48
      group.forEach((r) => {
        const [nx = 0.5, ny = 0.5] = r.pin ?? []
        const px = Math.max(
          pad + 2,
          Math.min(pad + rowW - pinSize - 2, Math.round(pad + nx * rowW - pinSize / 2)),
        )
        const py = Math.max(
          total + 2,
          Math.min(total + mapH - pinSize - 2, Math.round(total + ny * mapH - pinSize / 2)),
        )
        entries.push({
          row: r,
          x: px,
          y: py,
          w: pinSize,
          h: pinSize,
          lead: 0,
          title: [r.title],
          detail: [],
          valueW: 0,
        })
      })
      bands.push({ y: total, h: mapH })
      total += mapH + 8
      continue
    }
    if (row.layout) {
      const layout = row.layout
      const group: Row[] = []
      while (i < rows.length && rows[i].layout === layout) group.push(rows[i++])
      const gap = layout === 'job-grid' && w < 400 ? 4 : compact ? 5 : 8
      const cols = layout === 'job-grid' ? 5 : layout === 'build-grid' ? 2 : 3
      const cw = (rowW - gap * (cols - 1)) / cols
      for (let start = 0; start < group.length; start += cols) {
        const slice = group.slice(start, start + cols)
        const costs = slice.map((r) => prices(r.chips, cw - 18))
        const cellH =
          layout === 'build-grid'
            ? 69 + Math.max(...costs.map((v) => v.height))
            : {
                'crew-tab': compact ? 72 : 76,
                'job-grid': compact ? 82 : 84,
                'tech-grid': 82,
                'bag-grid': 76,
                'zone-grid': 74,
              }[layout]
        slice.forEach((r, idx) =>
          entries.push({
            row: r,
            x: pad + idx * (cw + gap),
            y: total,
            w: cw,
            h: cellH,
            lead: 0,
            title: [r.title],
            detail: [],
            valueW: 0,
            cost: costs[idx],
          }),
        )
        bands.push({
          y: total,
          h: cellH,
          keepNext:
            layout === 'job-grid' ||
            layout === 'zone-grid' ||
            layout === 'tech-grid' ||
            layout === 'crew-tab',
        })
        total += cellH + gap
      }
      continue
    }
    if (row.kind === 'vitals') {
      entries.push({
        row,
        x: pad,
        y: total,
        w: rowW,
        h: compact ? 49 : 59,
        lead: 0,
        title: [row.title],
        detail: [],
        valueW: 0,
      })
      bands.push({ y: total, h: compact ? 49 : 59 })
      total += compact ? 54 : 67
      i++
      continue
    }
    if (row.kind === 'inspector') {
      const lead = row.icon ? 48 : 10
      const vw = row.value ? Math.ceil(measureText(row.value, 13, true)) + 20 : 0
      const contentW = rowW - lead - 12
      const tit = lines(row.title, contentW - vw, true)
      const detail = lines(row.detail ?? '', contentW - (row.key && !row.disabled ? vw : 0))
      const cost = prices(row.chips, contentW - (row.key && !row.disabled ? vw : 0))
      const h = Math.max(
        58,
        18 + 18 * tit.length + 17 * detail.length + cost.height + (row.progress !== undefined ? 10 : 0),
      )
      entries.push({ row, x: pad, y: total, w: rowW, h, lead, title: tit, detail, valueW: vw, cost })
      bands.push({ y: total, h })
      total += h + 6
      i++
      continue
    }
    const section = row.kind === 'section',
      lead = row.icon ? 40 : 12
    const vw = row.value
      ? Math.min(rowW * 0.36, Math.ceil(measureText(row.value, 13, true)) + 10)
      : row.key
        ? 19
        : 5
    const tit = lines(row.title, Math.max(50, rowW - lead - vw - 12), true),
      detail = lines(row.detail ?? '', rowW - lead - 12)
    const h = section
      ? 26
      : row.kind === 'slider'
        ? 62
        : Math.max(
            row.key ? 46 : 38,
            16 + 18 * tit.length + 17 * detail.length + (row.progress !== undefined ? 8 : 0),
          )
    entries.push({ row, x: pad, y: total, w: rowW, h, lead, title: tit, detail, valueW: vw })
    bands.push({
      y: total,
      h,
      keepNext: section || row.keepNext,
      breakBefore: row.breakBefore,
    })
    total += h + (section ? 2 : 4)
    i++
  }

  const maxH = side ? safe.h : Math.max(146, safe.h - (s.notice || !compact ? 64 : 0))
  const footer = 50
  const sheets = paginate(bands, maxH - top - 10, footer)
  const count = sheets.length
  f.frame.sheetCount = count
  const index = Math.min(s.sheet, count - 1)
  const { start: off, end } = sheets[index]
  const nav = count > 1 ? footer : 0
  // Anchor the header for the entire chapter. Reserve enough texture space for
  // the largest page, but lay out the footer immediately below the current rows.
  const heightFor = (rows: number) => Math.min(maxH, Math.max(146, top + rows + nav + 10))
  const capacity = heightFor(Math.max(...sheets.map((v) => v.end - v.start)))
  const h = heightFor(end - off)
  const x = side ? safe.x + safe.w - w : Math.round(safe.x + (safe.w - w) / 2)
  const y =
    !side && f.h > f.w ? safe.y + safe.h - capacity : Math.round(safe.y + (safe.h - capacity) / 2)
  const view = h - top - nav - 8
  const scale = Math.min(1, view / Math.max(1, end - off))
  const inset = (w * (1 - scale)) / 2
  f.frame.sheetBody = { x, y: y + top, w, h: view }
  const visible = entries.filter((e) => e.y >= off && e.y < end)
  const detail = entries.find((e) => e.row.kind === 'inspector')
  if (detail) f.frame.detailSheet = sheets.findIndex((v) => detail.y >= v.start && detail.y < v.end)

  if (count > 1 && s.panel === 'team') {
    const member = p.rows.find((r) => r.layout === 'crew-tab' && r.active)
    if (member) p.headerChip = { icon: member.key!, text: member.title }
  }
  const closable = s.panel !== 'end'
  f.hit(closable ? 'close' : '', 'Trở về bè', 0, 0, f.w, f.h, false, 'shield')
  f.hit('', 'Hải đồ', x, y, w, h, false, 'shield')
  if (closable) f.hit('close', 'Đóng', x + w - 53, y + 5, 48, 48)
  const tabs: string[] = closable ? ['close'] : []
  for (const e of visible) {
    const r = e.row
    if (!r.key) continue
    if (!r.disabled) tabs.push(r.key)
    const slider = r.kind === 'slider'
    const gap = slider ? 14 : 0
    f.hit(
      r.key,
      r.title + (r.value ? ' · ' + r.value : ''),
      x + inset + (e.x + gap) * scale,
      y + top + (e.y - off) * scale,
      (e.w - gap * 2) * scale,
      e.h * scale,
      r.disabled,
      slider ? 'slider' : undefined,
    )
  }
  const arrows = [
    { key: 'prev-page', label: 'Trang trước', dir: -1, disabled: index === 0 },
    { key: 'next-page', label: 'Trang sau', dir: 1, disabled: index === count - 1 },
  ]
  const navY = h - 31
  if (nav)
    for (const a of arrows) {
      if (!a.disabled) tabs.push(a.key)
      f.hit(a.key, a.label, x + w / 2 + a.dir * 74 - 24, y + navY - 23, 48, 46, a.disabled)
    }
  f.frame.tabKeys = tabs

  const moods = s.panel === 'team' ? s.g.people.map(condition) : []
  f.region(
    'chart-sheet',
    { x, y, w, h: top - 2 },
    [p.title, p.icon, p.headerChip, closable, f.state('close'), capacity],
    (c) => {
      woodFrame(c, 1, 1, w - 2, capacity - 2, 14, paper)
      const chipW = p.headerChip ? chipWidth(p.headerChip, 24, 12) : 0
      const chipX = w - (closable ? 57 : 15) - chipW
      heading(c, w, head, p.icon ?? 'map', p.title, chipX - 69, redraw)
      if (p.headerChip) drawChip(c, chipX, head / 2 - 10, 24, p.headerChip, redraw, 12)
      if (closable) {
        const cx = w - 29,
          cy = head / 2 + 2 + (f.state('close') === 'pressed' ? 1 : 0)
        dot(c, cx, cy + 1, 17, ink)
        dot(c, cx, cy, 15.5, '#ffcf7e')
        dot(c, cx, cy, 14, '#ad422b')
        dot(c, cx, cy - 1, 13, '#ce5938')
        glyph(c, 'close', cx - 11, cy - 11, 22, redraw, pale)
        focus(c, cx - 17, cy - 17, 34, 34, f.state('close'))
      }
    },
  )

  const bodyY = top - 2
  const footerH = nav ? nav + 8 : 0
  f.region(
    'chart-body',
    { x, y: y + bodyY, w, h: h - bodyY - footerH },
    [
      s.panel,
      visible,
      compact,
      off,
      end,
      scale,
      visible.map((e) => e.row.key && f.state(e.row.key)),
      moods,
    ],
    (c) => {
      c.translate(0, -bodyY)
      woodFrame(c, 1, 1, w - 2, capacity - 2, 14, paper)
      c.save()
      c.beginPath()
      c.rect(pad - 2, top - 1, rowW + 4, view + 1)
      c.clip()

      c.translate(inset, top * (1 - scale))
      c.scale(scale, scale)
      if (mapBanner && mapBanner.y >= off && mapBanner.y < end) {
        const my = top + mapBanner.y - off
        if (my + mapBanner.h >= top && my <= top + view) {
          c.save()
          roundBox(c, mapBanner.x, my, mapBanner.w, mapBanner.h, 11, '#5caaa6', ink, 1.8)
          c.beginPath()
          c.roundRect(mapBanner.x + 1, my + 1, mapBanner.w - 2, mapBanner.h - 2, 10)
          c.clip()
          const chart = art('sea-chart', redraw)
          if (chart) c.drawImage(chart, mapBanner.x, my, mapBanner.w, mapBanner.h)
          c.restore()
          roundBox(c, mapBanner.x, my, mapBanner.w, mapBanner.h, 11, 'rgba(0,0,0,0)', '#8c5328', 1.6)
        }
      }

      for (const e of visible) {
        const ry = top + e.y - off,
          r = e.row
        const rx = e.x,
          rw = e.w,
          rh = e.h,
          st = r.key ? f.state(r.key) : ''

        if (r.layout === 'map-pin') {
          const cx = rx + rw / 2,
            cy = ry + rh / 2
          dot(c, cx, cy + 2, 18.5, 'rgba(28,20,12,0.34)')
          if (r.active) dot(c, cx, cy, 22, '#ffd866')
          dot(c, cx, cy, 18, ink)
          dot(c, cx, cy, 16, r.value === 'Ở đây' ? sea : r.active ? '#f6c065' : paper)
          glyph(c, r.icon ?? 'map', cx - 11, cy - 11, 22, redraw, ink)
          if (r.value === 'Ở đây') dot(c, cx + 12, cy - 12, 4.8, jade)
          if (r.key && !r.disabled) focus(c, rx + 2, ry + 2, rw - 4, rh - 4, st)
          continue
        }

        const cost = (x: number, y: number) => {
          for (const run of e.cost?.runs ?? []) {
            glyph(c, run.chip.icon, x + run.x, y + run.y, 18, redraw)
            text(
              c,
              run.chip.text,
              x + run.x + 21,
              y + run.y + 10,
              13,
              run.chip.danger ? oxide : ink,
              true,
            )
          }
        }
        if (r.layout === 'build-grid') {
          tileFace(c, rx, ry, rw, rh, { disabled: r.disabled, danger: r.danger }, 10)
          glyph(c, r.icon ?? 'build', rx + 8, ry + 5, 36, redraw, ink)
          if (r.value) text(c, r.value, rx + rw - 10, ry + 23, 12, '#6d553a', true, 'right', rw - 60)
          else if (r.badge) {
            const bw = chipWidth(r.badge, 21, 11.5)
            drawChip(c, rx + rw - bw - 9, ry + 12, 21, r.badge, redraw, 11.5)
          }
          text(c, r.title, rx + 10, ry + 51, 15, r.disabled ? '#655239' : ink, true, 'left', rw - 20)
          cost(rx + 10, ry + 62)
          if (!r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.layout === 'bag-grid') {
          tileFace(c, rx, ry, rw, rh, { active: r.active, danger: r.danger && !r.active }, 10)
          const cx = rx + rw / 2
          glyph(c, r.icon ?? 'bag', cx - 20, ry + 6, 40, redraw, ink)
          text(c, r.value ?? '', cx, ry + 59, 17, r.danger ? oxide : ink, true, 'center', rw - 10)

          if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.layout === 'crew-tab') {
          const id = Number(r.key!.slice(6))
          tileFace(c, rx, ry, rw, rh, { active: r.active, danger: r.danger && !r.active }, 10)
          const cx = rx + rw / 2
          medallion(c, id, moods[id], cx, ry + 28, 21, redraw)
          dot(c, cx + 17, ry + 41, 10, ink)
          dot(c, cx + 17, ry + 41, 8.5, paper)
          glyph(c, r.icon ?? 'hook', cx + 10, ry + 34, 14, redraw, ink)
          if (r.danger) dot(c, rx + rw - 12, ry + 12, 4.5, oxide)
          text(c, r.title, cx, ry + rh - 14, 15, ink, true, 'center', rw - 8)
          if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.layout === 'job-grid') {
          tileFace(c, rx, ry, rw, rh, { active: r.active }, 9)
          const cx = rx + rw / 2
          glyph(c, r.icon ?? 'hook', cx - 14, ry + 5, 28, redraw, ink)
          text(c, r.title, cx, ry + 43, rw < 70 ? 12 : 13, ink, true, 'center', rw - 6)
          if (r.value)
            text(c, r.value, cx, ry + 58, 12, r.active ? sea : '#735435', true, 'center', rw - 8)
          if (r.pips) {
            const [filled, count] = r.pips
            for (let k = 0; k < count; k++)
              dot(c, cx + (k - (count - 1) / 2) * 7, ry + 70, 2.3, k < filled ? sea : '#c6a873')
          }
          if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.layout === 'tech-grid') {
          tileFace(c, rx, ry, rw, rh, { active: r.active }, 10)
          const cx = rx + rw / 2
          glyph(c, r.icon ?? 'science', cx - 21, ry + 7, 42, redraw, ink)
          text(c, r.title, cx, ry + 62, 14, ink, true, 'center', rw - 8)
          if (r.value === '✓') {
            dot(c, rx + rw - 12, ry + 12, 8.5, sea)
            glyph(c, 'check', rx + rw - 17, ry + 7, 10, redraw, pale)
          }
          if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.layout === 'zone-grid') {
          tileFace(c, rx, ry, rw, rh, { active: r.active, disabled: r.disabled && !r.active }, 9)
          const cx = rx + rw / 2
          text(c, r.title, cx, ry + 16, 13, ink, true, 'center', rw - 8)
          if (r.badge) {
            const bw = chipWidth(r.badge, 18, 10.5)
            drawChip(c, cx - bw / 2, ry + 26, 18, r.badge, redraw, 10.5)
          }
          text(
            c,
            r.value ?? '',
            cx,
            ry + 54,
            11.5,
            r.active ? sea : r.disabled ? '#72604c' : oxide,
            true,
            'center',
            rw - 8,
          )
          if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.kind === 'vitals') {
          const vitals = r.vitals ?? []
          const vw = rw / vitals.length
          vitals.forEach((v, idx) => {
            const vx = rx + vw * idx
            glyph(c, v.icon, vx + 5, ry + 2, 24, redraw, ink)
            text(c, String(v.value), vx + vw - 7, ry + 10, 15, v.danger ? oxide : ink, true, 'right')
            meter(
              c,
              vx + 33,
              ry + 20,
              vw - 40,
              v.value,
              '#ddc499',
              v.danger ? oxide : [jade, '#df9240', '#4198bb'][idx],
              5,
            )
          })
          glyph(c, 'star', rx + 7, ry + (compact ? 30 : 35), 17, redraw)
          text(c, r.title, rx + 30, ry + (compact ? 39 : 44), 13, sea, true, 'left', rw - 34)
          continue
        }

        if (r.kind === 'inspector') {
          if (r.key) {
            tileFace(
              c,
              rx,
              ry,
              rw,
              rh,
              { warm: !r.disabled && !r.danger, disabled: r.disabled, danger: r.danger },
              11,
            )
          } else {
            roundBox(c, rx, ry, rw, rh, 11, '#f5e4be', '#cda76e', 1.4)
          }
          if (r.icon) {
            glyph(c, r.icon, rx + 8, ry + Math.round((rh - 32) / 2) - 1, 32, redraw, ink)
          }
          const tx = rx + e.lead
          const textH =
            e.title.length * 18 +
            e.detail.length * 17 +
            (e.cost?.height ?? 0) +
            (r.progress !== undefined ? 10 : 0)
          const first = ry + Math.round((rh - textH) / 2) + 8
          e.title.forEach((v, i) =>
            text(
              c,
              v,
              tx,
              first + i * 18,
              15.5,
              r.danger ? oxide : ink,
              true,
              'left',
              Math.max(40, rw - e.lead - e.valueW - 14),
            ),
          )
          const dStart = first + e.title.length * 18
          e.detail.forEach((v, i) =>
            text(
              c,
              v,
              tx,
              dStart + i * 17,
              13,
              r.disabled ? '#6c5a44' : '#4a3529',
              false,
              'left',
              rw - e.lead - 14,
            ),
          )
          cost(tx, dStart + e.detail.length * 17 - 7)
          if (r.value) {
            if (r.key && !r.disabled) {
              const bw = e.valueW
              roundBox(c, rx + rw - bw - 8, ry + Math.round((rh - 30) / 2) - 1, bw, 28, 8, sea, ink, 1.2)
              text(c, r.value, rx + rw - bw / 2 - 8, ry + rh / 2 - 2, 12.5, pale, true, 'center', bw - 8)
            } else {
              text(c, r.value, rx + rw - 10, first, 13, r.danger ? oxide : sea, true, 'right', e.valueW)
            }
          }
          if (r.progress !== undefined) {
            meter(c, tx, ry + rh - 9, rw - e.lead - 14, r.progress, '#dec99e', r.danger ? oxide : sea, 4)
          }
          if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
          continue
        }

        if (r.kind === 'section') {
          text(c, r.title, rx + 2, ry + 14, 13.5, sea, true, 'left', rw - 4)
          rule(c, rx + 2, ry + 24, rw - 4, '#cfa96e')
          continue
        }

        if (r.key) {
          tileFace(c, rx, ry, rw, rh, { active: r.active, disabled: r.disabled, danger: r.danger }, 9)
        } else {
          rule(c, rx + 2, ry + rh - 1, rw - 4, '#e0cca1')
        }
        if (r.icon === 'milestone') {
          dot(c, rx + 20, ry + rh / 2, 5, '#c5995b')
          dot(c, rx + 20, ry + rh / 2, 3, paper)
        } else if (r.icon) {
          glyph(c, r.icon, rx + 9, ry + Math.min(11, (rh - 24) / 2), 23, redraw, ink)
        }
        const tx = rx + e.lead,
          first = ry + (e.detail.length || e.title.length > 1 ? 17 : Math.min(21, (rh - 3) / 2))
        e.title.forEach((v, i) =>
          text(
            c,
            v,
            tx,
            first + i * 18,
            15,
            r.danger ? oxide : ink,
            true,
            'left',
            Math.max(34, rw - e.lead - e.valueW - 10),
          ),
        )
        e.detail.forEach((v, i) =>
          text(
            c,
            v,
            tx,
            first + e.title.length * 18 + i * 17,
            13,
            r.disabled ? '#6c5a44' : '#533c2e',
            false,
            'left',
            rw - e.lead - 10,
          ),
        )
        if (r.value)
          text(
            c,
            r.value,
            rx + rw - 10,
            first,
            13,
            r.danger ? oxide : r.active ? sea : ink,
            true,
            'right',
            e.valueW,
          )
        else if (r.key && r.kind !== 'slider') glyph(c, 'arrow', rx + rw - 20, ry + 13, 13, redraw, sea)
        if (r.progress !== undefined) {
          const xx = rx + (r.kind === 'slider' ? 14 : e.lead),
            trackW = rw - (r.kind === 'slider' ? 28 : e.lead + 12),
            my = ry + rh - (r.kind === 'slider' ? 19 : 7)
          meter(
            c,
            xx,
            my,
            trackW,
            r.progress,
            '#d8c39b',
            r.danger ? oxide : sea,
            r.kind === 'slider' ? 6 : 3.5,
          )
          if (r.kind === 'slider') {
            dot(c, xx + (trackW * r.progress) / 100, my + 3, 8, r.disabled ? '#9c927d' : ink)
            dot(c, xx + (trackW * r.progress) / 100, my + 3, 6.2, r.disabled ? '#c4bca9' : '#f6c065')
          }
        }
        if (r.key && !r.disabled) focus(c, rx, ry, rw, rh - 2, st)
      }
      c.restore()
    },
    capacity - bodyY - footerH,
  )

  if (nav)
    f.region(
      'chart-footer',
      { x, y: y + h - footerH, w, h: footerH },
      [index, count, h, f.states(arrows.map((a) => a.key))],
      (c) => {
        c.translate(0, footerH - h)
        woodFrame(c, 1, 1, w - 2, h - 2, 14, paper)
        rule(c, pad, navY, w - pad * 2, '#d0a769')
        roundBox(c, w / 2 - 76, navY - 15, 152, 30, 14, '#204951', ink, 1.7)
        text(c, index + 1 + ' / ' + count, w / 2, navY + 1, 16, pale, true, 'center', 80)
        for (const a of arrows) {
          const cx = w / 2 + a.dir * 74,
            st = f.state(a.key)
          const cy = navY + (st === 'pressed' ? 1 : 0)
          socket(c, cx, cy, 19, st === 'pressed')
          c.save()
          c.translate(cx, cy)
          c.scale(a.dir, 1)
          c.beginPath()
          c.moveTo(-5, -8)
          c.lineTo(6, 0)
          c.lineTo(-5, 8)
          c.lineTo(-3, 0)
          c.closePath()
          c.fillStyle = a.disabled ? '#c0ad87' : sea
          c.fill()
          c.strokeStyle = a.disabled ? '#aa8c60' : ink
          c.lineWidth = 1.5
          c.stroke()
          c.restore()
          focus(c, cx - 21, cy - 18, 42, 36, st)
        }
      },
    )

  if (s.notice) {
    const width = side ? Math.min(380, x - left - 12) : Math.min(safe.w, 400)
    const xx = side ? left + (x - left - width) / 2 : safe.x + (safe.w - width) / 2
    const yy = side ? safe.y + safe.h - 62 : Math.max(safe.y, y - 60)
    notice(f, xx, yy, width)
  }
}
