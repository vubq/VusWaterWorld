import { refitWindow } from './refit'
import { EDIT } from '../../game/placement'
import { rotatable } from '../../game/catalog'
import { buildWindow } from './buildPlan'
import { housingPanel } from './housing'
import { housing } from '../../game/housing'
import { stationPanel, recipeWindow } from './production'
import { orderWindow } from './orderWindow'
import { itemWindow } from './itemWindow'
import { contextualHint, delivery } from './feedback'
import { character, npcButton } from './character'
import { castawayPanel } from './castaway'
import { craftInfo, rankInfo } from '../../game/crew'
import { committed } from '../../game/inventory'
import { notice } from './notice'
import type { HudState, Rect, Tags } from './types'
import { PaperFrame } from './paperFrame'
import {
  art,
  version,
  woodFrame,
  glyph,
  text,
  shape,
  dot,
  focus,
  enamel,
  socket,
  deep,
  meter,
  measureText,
  ink,
  paper,
  pale,
  brass,
  oxide,
  sea,
  rankBadge,
} from './paint'
import { modal } from './chartPage'
import { depotPanel } from './depot'
import { workCard } from './workCard'
import { day, minuteOfDay } from '../../game/time'
import { percent, siteKey } from '../../game/sites'
import { workStatus } from './worksite'
import { units, structures } from '../../game/catalog'
import { resources } from '../assets/art'
import { commandBar } from './commandBar'

let safeAt = '',
  safe = [0, 0, 0, 0]
function insets(w: number, h: number) {
  if (typeof document !== 'undefined' && safeAt !== w + ',' + h) {
    safeAt = w + ',' + h
    const st = getComputedStyle(document.documentElement)
    safe = ['left', 'right', 'top', 'bottom'].map((k) =>
      Math.max(0, parseFloat(st.getPropertyValue('--hud-safe-' + k)) || 0),
    )
  }
  return safe
}

function smallTool(f: PaperFrame, key: string, label: string, r: Rect, icon = key) {
  const st = f.state(key)
  f.hit(key, label, r.x, r.y, r.w, r.h)
  f.region(key, r, st, (c) => {
    const y = r.h / 2 - 1 + (st === 'pressed' ? 1 : 0)
    socket(c, r.w / 2, y, 20, st === 'pressed')
    glyph(c, icon, r.w / 2 - 12, y - 12, 24, f.redraw, ink)
    focus(c, 1, 0, r.w - 2, r.h - 2, st)
  })
}

export function deck(
  s: HudState,
  w: number,
  h: number,
  tags: Tags,
  redraw: () => void,
  selected?: { x: number; y: number },
  castawayTag?: { id: number; x: number; y: number; inView: boolean } | null,
) {
  const f = new PaperFrame(s, w, h, redraw, version()),
    [sl, sr, st, sb] = insets(w, h)
  const m = w >= 900 ? 18 : 6,
    l = m + sl,
    r = w - m - sr,
    t = (h >= 550 ? 10 : 4) + st,
    b = h - (h >= 550 ? 10 : 4) - sb,
    sw = r - l
  if (sw < 80 || b - t < 70) return f.frame
  const skinny = sw < 710,
    short = h < 480

  const hh = short || skinny ? 44 : 50,
    dd = day(s.g),
    minute = minuteOfDay(s.g),
    time = String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
  const sky = s.rain ? 'rain' : minute < 360 || minute >= 1110 ? 'moon' : 'sun'
  const squeeze = sw < (short ? 592 : 656),
    step = 44,
    clockW = squeeze ? Math.min(short ? 252 : 320, sw - 50) : short ? 248 : skinny ? 264 : 288,
    timeW = clockW - 4 * step,
    speeds = [0, 1, 2, 3].map((i) => 'speed' + i)
  if (s.panel) {
    const side = sw >= clockW + (short ? 302 : 358)
    const left = side ? l + clockW + 10 : l
    const top = side ? t : t + hh + 6
    if (s.panel === 'team' || s.panel === 'character')
      character(f, { x: l, y: t + hh + 6, w: sw, h: b - t - hh - 6 })
    else if (s.panel === 'castaway')
      castawayPanel(f, { x: l, y: t + hh + 6, w: sw, h: b - t - hh - 6 })
    else if (s.panel === 'station')
      (s.station?.kind === 11 ? housingPanel : stationPanel)(
        f,
        { x: left, y: top, w: r - left, h: b - top },
        side,
      )
    else if (s.panel === 'depot') depotPanel(f, { x: left, y: top, w: r - left, h: b - top }, side, l)
    else modal(f, { x: left, y: top, w: r - left, h: b - top }, side, l)
    if (s.panel === 'end') return f.frame
    f.frame.tabKeys?.push(...speeds)
    f.hit('', 'Đồng hồ', l, t, timeW, hh, true, 'shield')
  }
  speeds.forEach((k, i) =>
    f.hit(
      k,
      i ? 'Tốc độ ' + i + '×' : s.speed ? 'Tạm dừng' : 'Tiếp tục',
      l + timeW + i * step,
      t,
      step,
      hh,
    ),
  )
  f.region(
    'skipper-clock',
    { x: l, y: t, w: clockW, h: hh },
    [sky, dd, time, s.speed, f.states(speeds)],
    (c) => {
      woodFrame(c, 1, 1, clockW - 2, hh - 3, hh / 2, deep)
      enamel(c, 5, 5, clockW - 10, hh - 12, hh / 2 - 6)
      const cy = hh / 2 - 1
      const radius = hh / 2 - 7
      dot(c, cy + 2, cy, radius, '#102f35')
      glyph(c, sky, cy + 2 - radius + 2, cy - radius + 2, 2 * radius - 4, redraw)
      const tx = hh - 2
      text(c, 'Ngày ' + dd, tx, cy - 6.5, skinny ? 13 : 15, pale, true, 'left', timeW - tx - 3)
      text(c, time, tx, cy + 7, 12.5, '#b4e1d6', false, 'left', timeW - tx - 2)
      for (let i = 0; i < 4; i++) {
        const x = timeW + i * step,
          cx = x + step / 2 - 3,
          on = s.speed === i
        if (on) {
          dot(c, cx, cy, 15.5, '#102d30')
          dot(c, cx, cy, 14.3, '#e99d41')
          dot(c, cx, cy - 1, 13.3, '#ffda79')
        }
        if (i) text(c, i + '×', cx, cy + 1, 15.5, on ? ink : pale, true, 'center')
        else glyph(c, on ? 'play' : 'pause', cx - 10, cy - 10, 20, redraw, on ? ink : pale)
        focus(c, cx - 18, cy - 15, 36, 30, f.state(speeds[i]))
      }
    },
  )
  const safe = { x: l, y: t, w: sw, h: b - t }
  if (s.panel) {
    const layer = s.layers.at(-1)
    const bounds = { x: l, y: t + hh + 6, w: sw, h: b - t - hh - 6 }
    if (layer?.kind === 'refit') refitWindow(f, bounds, layer)
    else if (layer?.kind === 'build') buildWindow(f, bounds, layer)
    else if (layer?.kind === 'item') itemWindow(f, bounds, layer)
    else if (layer?.kind === 'recipe') recipeWindow(f, bounds, layer)
    else if (layer) orderWindow(f, bounds, layer)
    else contextualHint(f, safe)
    return f.frame
  }

  const fitW = Math.min(sw, 430),
    popW = squeeze
      ? Math.max(58, Math.round(fitW * 0.21))
      : short && sw < 700
        ? 68
        : skinny
          ? 72
          : sw < 980
            ? 76
            : 86,
    cell = squeeze
      ? Math.floor((fitW - popW) / 5)
      : short && sw < 700
        ? 52
        : skinny
          ? 54
          : sw < 980
            ? 58
            : 66,
    barW = popW + 5 * cell,
    resourceX = squeeze
      ? Math.round((l + r - barW) / 2)
      : Math.min(r - 50 - barW, Math.max(l + clockW + 8, Math.round((l + r - barW) / 2))),
    resourceY = squeeze ? t + hh + 4 : t
  const { residents, capacity, free } = housing(s.g),
    popText = residents + '/' + capacity,
    shortHousing = residents > capacity,
    popLabel =
      'Dân số · ' +
      popText +
      (shortHousing
        ? ' · Thiếu ' + (residents - capacity) + ' chỗ ở'
        : free
          ? ' · Còn ' + free + ' chỗ trống'
          : ' · Đủ chỗ ở')
  f.hit('population', popLabel, resourceX, resourceY, popW, hh)
  const resourceKeys = resources.slice(0, 5).map((_, i) => 'item' + i),
    counts = s.g.stock.slice(0, 5).map((n, k) => n + committed(s.g, k))
  resourceKeys.forEach((key, i) =>
    f.hit(
      key,
      units[i] + ' · ' + counts[i] + (i >= 3 && counts[i] <= 5 ? ' · Sắp cạn' : ''),
      resourceX + popW + i * cell,
      resourceY,
      cell,
      hh,
    ),
  )
  f.region(
    'cargo',
    { x: resourceX, y: resourceY, w: barW, h: hh },
    [popText, shortHousing, counts, f.state('population'), f.states(resourceKeys)],
    (c) => {
      woodFrame(c, 1, 1, barW - 2, hh - 3, hh / 2, paper)
      const cy = hh / 2 - 1
      const popIcon = popW < 68 ? 19 : popW < 78 ? 22 : 25
      const popNumSize = popW < 70 ? 14 : 15.5
      const popNumW = popW - popIcon - 11
      const popShift = Math.min(popNumW, measureText(popText, popNumSize, true)) / 2
      const popCx = popW / 2 + 1
      glyph(c, 'team', popCx - popShift - popIcon / 2 - 2, cy - popIcon / 2, popIcon, redraw)
      text(
        c,
        popText,
        popCx + popIcon / 2 + 1.5,
        cy + 1,
        popNumSize,
        shortHousing ? oxide : ink,
        true,
        'center',
        popNumW,
      )
      focus(c, 4, cy - 15, popW - 7, 30, f.state('population'))
      c.fillStyle = '#c89e63'
      c.fillRect(popW - 1.5, cy - 11, 1, 22)
      c.fillStyle = '#dfc08e'
      c.fillRect(popW + 0.5, cy - 11, 1, 22)
      counts.forEach((n, i) => {
        const x = popW + i * cell,
          low = i >= 3 && n <= 5
        if (i) {
          c.fillStyle = '#d6b27b'
          c.fillRect(x, cy - 9, 1, 18)
        }
        const iconSize = cell < 50 ? 18 : cell < 56 ? 21 : cell < 64 ? 24 : 26
        const cx = x + cell / 2 + (i === 4 ? -2 : 0)
        const numberW = cell - iconSize - 10
        const numSize = cell < 55 ? 14 : 16
        const shift = Math.min(numberW, measureText(String(n), numSize, true)) / 2
        glyph(c, resources[i], cx - shift - iconSize / 2 - 1.5, cy - iconSize / 2, iconSize, redraw)
        text(
          c,
          String(n),
          cx + iconSize / 2 + 1.5,
          cy + 1,
          numSize,
          low ? oxide : ink,
          true,
          'center',
          numberW,
        )
        if (low) {
          dot(c, x + cell - 10, 9, 7, oxide)
          text(c, '!', x + cell - 10, 9, 12, pale, true, 'center')
        }
        focus(c, x + 3, cy - 15, cell - 6, 30, f.state(resourceKeys[i]))
      })
    },
  )

  smallTool(f, 'settings', 'Cài đặt', { x: r - 44, y: t, w: 44, h: hh })

  const { dockW, dockH, dy } = commandBar(f, l, r, b, short)
  const stacked = sw < dockW + 104
  const camY = s.site !== null || s.placing >= 0 ? -1 : stacked ? dy - 48 : b - 44
  if (camY >= 0) {
    // Bottom-left: 32-tick compass rose with live rotating needle (tap to reset view).
    const crKey = 'reset'
    const crSt = f.state(crKey)
    f.hit(crKey, 'Đặt lại góc nhìn', l, camY, 44, 44)
    f.region(
      crKey,
      { x: l, y: camY, w: 44, h: 44 },
      [crSt, Math.round((s.angle * 180) / Math.PI)],
      (c) => {
        dot(c, 22, 23.5, 19.5, 'rgba(28,20,12,0.28)')
        const dial = art('compass-dial', redraw)
        if (dial) c.drawImage(dial, 2, 1, 40, 40)
        else {
          dot(c, 22, 21, 19, ink)
          dot(c, 22, 21, 17, brass)
          dot(c, 22, 21, 14, paper)
        }
        c.save()
        c.translate(22, 21)
        c.rotate(s.angle)
        c.beginPath()
        c.moveTo(0, -12)
        c.lineTo(3.4, 0)
        c.lineTo(-3.4, 0)
        c.closePath()
        c.fillStyle = '#ef5633'
        c.fill()
        c.strokeStyle = ink
        c.lineWidth = 0.8
        c.stroke()
        c.beginPath()
        c.moveTo(0, 12)
        c.lineTo(3.4, 0)
        c.lineTo(-3.4, 0)
        c.closePath()
        c.fillStyle = '#318194'
        c.fill()
        c.stroke()
        dot(c, 0, 0, 2.4, '#ffd45c')
        c.restore()
        if (crSt) focus(c, 1, 0, 42, 42, crSt)
      },
    )
  }

  if (s.placing >= 0) {
    const cw = Math.min(sw, 302),
      x = (l + r - cw) / 2,
      y = b - 49
    f.hit('', 'Đang đặt', x, y, cw, 49, false, 'shield')
    if (s.placing !== 10 && rotatable(s.placing)) f.hit('rotate-build', 'Xoay 90°', x, y, 48, 49)
    f.hit('close', 'Hủy xây', x + cw - 45, y, 45, 49)
    f.region(
      'placement',
      { x, y, w: cw, h: 49 },
      [s.placing, s.turned, f.state('rotate-build'), f.state('close')],
      (c) => {
        woodFrame(c, 1, 1, cw - 2, 46, 22, deep)
        socket(c, 26, 23, 19)
        glyph(
          c,
          s.placing !== 10 && rotatable(s.placing)
            ? 'rotate'
            : s.placing === 0
              ? 'floor'
              : s.placing === 4
                ? 'bag'
                : 'build',
          13,
          10,
          26,
          redraw,
          ink,
        )
        if (s.placing !== 10 && rotatable(s.placing)) focus(c, 5, 3, 41, 41, f.state('rotate-build'))
        text(
          c,
          s.placing === EDIT
            ? 'Chọn công trình, sàn'
            : s.placing === 11
              ? s.turned
                ? 'Lều 2×2 · Cửa ↔'
                : 'Lều 2×2 · Cửa ↕'
              : s.placing === 10
                ? 'Chọn cạnh đặt lưới'
                : s.turned
                  ? 'Chọn 2 ô dọc'
                  : s.placing === 0
                    ? 'Chọn ô xanh cạnh bè'
                    : s.placing === 4
                      ? 'Chọn 4 ô sàn (2×2)'
                      : s.placing === 6
                        ? 'Chọn 2 ô sát biển'
                        : s.placing === 7
                          ? 'Chọn 1 ô sát biển'
                          : s.placing === 8
                            ? 'Chọn 1 ô sàn'
                            : 'Chọn 2 ô sàn ngang',
          cw / 2,
          25,
          16,
          pale,
          true,
          'center',
          cw - 102,
        )
        socket(c, cw - 26, 23, 17, f.state('close') === 'pressed')
        glyph(c, 'close', cw - 36, 13, 20, redraw, ink)
        focus(c, cw - 45, 4, 38, 38, f.state('close'))
      },
    )
  }

  const workHeight = s.site !== null ? workCard(f, { x: l, y: t, w: sw, h: b - t }) : 0
  if (s.selectedNpc !== null && selected)
    npcButton(f, selected, {
      x: l,
      y: t + hh + (squeeze ? 50 : 3),
      w: sw,
      h: b - t - hh - dockH - (squeeze ? 105 : 14),
    })
  if (s.notice) {
    const rw = Math.min(sw - 12, 420),
      x = (l + r - rw) / 2,
      y = Math.max(
        t + hh + 4,
        b - (workHeight ? workHeight + 60 : s.placing >= 0 ? 101 : stacked ? dockH + 102 : dockH + 52),
      )
    notice(f, x, y, rw)
  }

  if (s.site !== null || s.placing >= 0) contextualHint(f, safe)
  else if (!s.notice && !s.hover && !s.focus && s.selectedNpc === null)
    delivery(f, (l + r) / 2, stacked ? dy - 48 : dy, sw - 12)

  // Floating offshore castaway rescue pin (or edge pill when zoomed in / off-screen).
  if (s.placing < 0 && s.g.castaway && !s.g.castaway.dismissed) {
    const c = s.g.castaway
    const key = 'castaway-open'
    const state = f.state(key)
    const rank = rankInfo(c.rank)
    const craft = craftInfo(c.kind)
    const label = 'Người trôi dạt · ' + c.name + ' · ' + rank.label + ' · ' + craft.title
    const collides = (rx: number, ry: number, rw: number, rh: number) =>
      rx < l ||
      rx + rw > r ||
      ry < t ||
      ry + rh > b ||
      f.frame.regions.some((v) => rx < v.x + v.w && rx + rw > v.x && ry < v.y + v.h && ry + rh > v.y)
    let placedPin = false
    if (castawayTag?.inView && castawayTag.id === c.id) {
      const pw = 58,
        ph = 48
      const px = Math.round(castawayTag.x - pw / 2)
      const py = Math.round(castawayTag.y - ph)
      if (!collides(px, py, pw, ph)) {
        placedPin = true
        f.hit(key, label, px, py, pw, ph)
        f.region(key, { x: px, y: py, w: pw, h: ph }, [c.id, c.rank, state], (ctx) => {
          woodFrame(ctx, 1, 1, pw - 2, 36, 11, paper)
          glyph(ctx, 'team', 8, 7, 22, redraw, ink)
          rankBadge(ctx, c.rank, pw - 16, 18, 11)
          ctx.beginPath()
          ctx.moveTo(pw / 2 - 6, 35)
          ctx.lineTo(pw / 2, 43)
          ctx.lineTo(pw / 2 + 6, 35)
          ctx.fillStyle = ink
          ctx.fill()
          ctx.beginPath()
          ctx.moveTo(pw / 2 - 4.5, 34)
          ctx.lineTo(pw / 2, 40.5)
          ctx.lineTo(pw / 2 + 4.5, 34)
          ctx.fillStyle = '#c5753a'
          ctx.fill()
          focus(ctx, 2, 1, pw - 4, 34, state)
        })
      }
    }
    if (!placedPin) {
      const pw = Math.min(148, Math.max(114, sw - 12)),
        ph = 44
      const px = r - pw
      const py = (squeeze ? resourceY + hh + 6 : t + hh + 6)
      if (!collides(px, py, pw, ph)) {
        f.hit(key, label, px, py, pw, ph)
        f.region(key, { x: px, y: py, w: pw, h: ph }, ['pill', c.id, c.rank, c.name, state], (ctx) => {
          woodFrame(ctx, 1, 1, pw - 2, ph - 3, 18, deep)
          rankBadge(ctx, c.rank, 21, ph / 2 - 1, 13)
          text(ctx, c.name, 40, ph / 2 - 6, 14, pale, true, 'left', pw - 50)
          text(ctx, craft.title, 40, ph / 2 + 8, 11, '#fae4a9', true, 'left', pw - 50)
          focus(ctx, 2, 1, pw - 4, ph - 4, state)
        })
      }
    }
  }

  // Prefer the selected site at distant zoom. All sites remain pickable on
  // the raft and in the build list even if their percentage tags would collide.
  if (s.placing < 0)
    for (const site of s.site === null
      ? s.g.sites
      : [...s.g.sites].sort((a, b) => Number(siteKey(b) === s.site) - Number(siteKey(a) === s.site))) {
      const id = siteKey(site),
        p = tags.get(id)
      if (!p || !Number.isFinite(p.x + p.y) || p.x < 0 || p.x > w || p.y < 0 || p.y > h) continue
      const key = 'site' + id,
        n = percent(site),
        x = Math.round(p.x) - 24,
        y = Math.round(p.y) - 38,
        state = f.state(key)
      if (
        x < l ||
        x + 48 > r ||
        y < t ||
        y + 44 > b ||
        f.frame.regions.some((v) => x < v.x + v.w && x + 48 > v.x && y < v.y + v.h && y + 44 > v.y)
      )
        continue
      f.hit(key, structures[site.kind] + ' · ' + workStatus(site, s.g) + ' · ' + n + '%', x, y, 48, 44)
      f.region(key, { x, y, w: 48, h: 44 }, [n, site.worker !== null, state], (c) => {
        woodFrame(c, 1, 1, 46, 31, 8, paper)
        text(c, n + '%', 24, 14, 13, ink, true, 'center')
        meter(c, 8, 23, 32, n, '#e2cca1', sea, 3.5)
        c.beginPath()
        c.moveTo(19, 30)
        c.lineTo(24, 37)
        c.lineTo(29, 30)
        c.fillStyle = ink
        c.fill()
        c.beginPath()
        c.moveTo(20.5, 29)
        c.lineTo(24, 34.5)
        c.lineTo(27.5, 29)
        c.fillStyle = '#c5753a'
        c.fill()
        focus(c, 2, 1, 44, 30, state)
      })
    }

  const hintKey = s.focus || s.hover
  if (hintKey && hintKey !== 'info' && !s.notice && s.placing < 0 && s.site === null) {
    const hit = f.frame.hits.find((a) => a.key === hintKey && !a.disabled)
    if (hit) {
      const ww = Math.min(sw - 8, Math.max(52, Math.ceil(measureText(hit.label, 12.5, true) + 20)))
      const below = hit.y < h * 0.52
      const xx = Math.round(Math.min(r - ww, Math.max(l, hit.x + (hit.w - ww) / 2)))
      let yy = below ? hit.y + hit.h + 3 : hit.y - 31
      // Move a tooltip past adjacent fixed controls, leaving all tappable targets visible.
      for (const reg of f.frame.regions) {
        if (reg.x >= xx + ww || reg.x + reg.w <= xx || reg.y >= yy + 28 || reg.y + reg.h <= yy) continue
        if (reg.id.startsWith('site') || reg.id === 'belt' || reg.id.startsWith('tool-')) continue
        yy = below ? reg.y + reg.h + 2 : reg.y - 30
      }
      yy = Math.max(t, Math.min(yy, b - 28))
      f.region('hint', { x: xx, y: yy, w: ww, h: 28 }, hit.label, (c) => {
        shape(c, 1, 2, ww - 2, 24, 8, 'rgba(28,20,12,0.2)')
        shape(c, 1, 1, ww - 2, 24, 8, '#fff8e4', ink, 1.4)
        text(c, hit.label, ww / 2, 13, 12.5, ink, true, 'center', ww - 12)
      })
    }
  }
  return f.frame
}
