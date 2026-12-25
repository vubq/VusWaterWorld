import { notice } from './notice'
import type { HudState, Rect, Tags } from './types'
import { PaperFrame } from './paperFrame'
import {
  art,
  version,
  plate,
  woodFrame,
  tileFace,
  glyph,
  text,
  shape,
  dot,
  focus,
  enamel,
  socket,
  deep,
  meter,
  medallion,
  measureText,
  ink,
  jade,
  paper,
  pale,
  brass,
  red,
  oxide,
  sea,
} from './paint'
import { modal } from './chartPage'
import { workCard } from './workCard'
import { condition, progress, urgent } from '../../game/condition'
import { day, minuteOfDay } from '../../game/time'
import { quest } from '../../game/quests'
import { percent, siteKey } from '../../game/sites'
import { workStatus } from './worksite'
import { crew, units, structures, jobs } from '../../game/catalog'
import { resources } from '../assets/art'

const badges = ['hook', 'fish', 'water', 'log', 'moon']
const pageKeys = ['build', 'bag', 'team', 'science', 'map'],
  labels = ['Xây dựng', 'Kho đồ', 'Thành viên', 'Nghiên cứu', 'Hải đồ']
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

export function deck(s: HudState, w: number, h: number, tags: Tags, redraw: () => void) {
  const f = new PaperFrame(s, w, h, redraw, version(redraw)),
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

  // World tags are beneath fixed HUD; translating them doesn't dirty their texture.
  if (!s.panel)
    for (const site of s.g.sites) {
      const id = siteKey(site),
        p = tags.get(id)
      if (!p || !Number.isFinite(p.x + p.y) || p.x < 0 || p.x > w || p.y < 0 || p.y > h) continue
      const key = 'site' + id,
        n = percent(site),
        x = Math.round(p.x) - 24,
        y = Math.round(p.y) - 38,
        state = f.state(key)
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

  const hh = short || skinny ? 44 : 50,
    dd = day(s.g),
    minute = minuteOfDay(s.g),
    time = String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
  const sky = s.rain ? 'rain' : minute < 360 || minute >= 1110 ? 'moon' : 'sun'
  const squeeze = sw < 640,
    step = 44,
    clockW = squeeze ? Math.min(short ? 252 : 280, sw - 50) : skinny ? 264 : 288,
    timeW = clockW - 4 * step,
    speeds = [0, 1, 2, 3].map((i) => 'speed' + i)
  if (s.panel) {
    const side = sw >= clockW + (short ? 302 : 358)
    const left = side ? l + clockW + 10 : l
    const top = side ? t : t + hh + 6
    modal(f, { x: left, y: top, w: r - left, h: b - top }, side, l)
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
      text(c, time, tx, cy + 7, 12.5, '#b4e1d6')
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
        else glyph(c, 'pause', cx - 10, cy - 10, 20, redraw, on ? ink : pale)
        focus(c, cx - 18, cy - 15, 36, 30, f.state(speeds[i]))
      }
    },
  )
  if (s.panel) return f.frame

  const cell = squeeze ? clockW / 5 : skinny ? 52 : sw < 960 ? 58 : 68,
    resourceX = squeeze ? l : Math.max(l + clockW + 8, Math.round((l + r - 5 * cell) / 2)),
    resourceY = squeeze ? t + hh + 4 : t
  const resourceKeys = resources.slice(0, 5).map((_, i) => 'item' + i),
    counts = s.g.stock.slice(0, 5)
  resourceKeys.forEach((key, i) =>
    f.hit(
      key,
      units[i] + ' · ' + counts[i] + (i >= 3 && counts[i] <= 5 ? ' · Sắp cạn' : ''),
      resourceX + i * cell,
      resourceY,
      cell,
      hh,
    ),
  )
  f.region(
    'cargo',
    { x: resourceX, y: resourceY, w: 5 * cell, h: hh },
    [counts, f.states(resourceKeys)],
    (c) => {
      woodFrame(c, 1, 1, 5 * cell - 2, hh - 3, hh / 2, paper)
      counts.forEach((n, i) => {
        const x = i * cell,
          low = i >= 3 && n <= 5
        const cy = hh / 2 - 1
        if (i) {
          c.fillStyle = '#d6b27b'
          c.fillRect(x, cy - 9, 1, 18)
        }
        const iconSize = cell < 55 ? 21 : cell < 64 ? 24 : 27
        const cx = x + cell / 2 + (i === 0 ? 2 : i === 4 ? -2 : 0)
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
        if (low) dot(c, x + cell - 12, 9, 3.3, red)
        focus(c, x + 3, cy - 15, cell - 6, 30, f.state(resourceKeys[i]))
      })
    },
  )

  smallTool(f, 'settings', 'Cài đặt', { x: r - 44, y: t, w: 44, h: hh })
  smallTool(f, 'log', 'Nhật ký', {
    x: squeeze ? r - 44 : r - 94,
    y: squeeze ? resourceY : t,
    w: 44,
    h: hh,
  })

  const [goal, n, total] = quest(s.g),
    gy = resourceY + hh + 6,
    gw = short || (squeeze && sw < 360) ? 44 : skinny ? 175 : 218,
    gx = r - gw
  f.hit('goals', 'Nhiệm vụ · ' + goal + ' ' + n + '/' + total, gx, gy, gw, 44)
  f.region('objective', { x: gx, y: gy, w: gw, h: 44 }, [goal, n, total, f.state('goals')], (c) => {
    if (gw > 60) {
      woodFrame(c, 9, 3, gw - 10, 38, 12, deep)
      text(c, goal, 48, 17, 14, pale, true, 'left', gw - 92)
      text(c, n + '/' + total, gw - 13, 17, 13, '#ffda82', true, 'right', 32)
      meter(c, 48, 27, gw - 61, (100 * n) / total, '#112f37', '#ffd371', 4)
    }
    socket(c, 22, 21, 20)
    glyph(c, 'star', 10, 9, 24, redraw)
    if (gw <= 60 && n > 0) meter(c, 11, 33, 22, (100 * n) / total, ink, jade, 3)
    focus(c, 1, 2, gw - 2, 38, f.state('goals'))
  })

  const portraitY = gy,
    ps = short ? 44 : skinny ? 54 : 62,
    pd = ps - 9
  s.g.people.forEach((p, i) => {
    const key = 'person' + i,
      mood = condition(p),
      site = s.g.sites.find((a) => a.worker === i),
      badge = site ? 'build' : badges[p.job],
      work = site ? percent(site) : progress(p),
      urgentNow = urgent(p)
    const x = l,
      y = portraitY + i * ps
    if (s.site !== null && sw < 418 + ps * 2 && y + ps > b - 148) return
    f.hit(key, crew[i] + ' · ' + (site ? 'Thi công' : jobs[p.job]) + ' · ' + mood, x, y, ps, ps)
    f.region(
      'crew' + i,
      { x, y, w: ps, h: ps },
      [mood, urgentNow, p.health, site?.kind, badge, work, f.state(key)],
      (c) => {
        const rad = pd / 2 - 1,
          cx = ps / 2,
          cy = ps / 2 - 3
        dot(c, cx, cy + 1, rad + 1.5, deep)
        medallion(c, i, mood, cx, cy, rad, redraw)
        if (work > 0) {
          c.beginPath()
          c.strokeStyle = jade
          c.lineWidth = 2.4
          c.lineCap = 'round'
          c.arc(cx, cy, rad - 1, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(100, work)) / 100)
          c.stroke()
        }
        // Cream-backed high-contrast job badge matching dark SVG outlines.
        const br = short ? 8 : 10
        const bx = ps - br - 2,
          by = ps - br - 4
        meter(c, ps * 0.19, ps - 6, ps * 0.62, p.health, '#173a3e', p.health < 35 ? red : '#6ce0a9', 4)
        dot(c, bx, by, br + 1, ink)
        dot(c, bx, by, br - 0.5, paper)
        glyph(c, badge, bx - br + 0.8, by - br + 0.8, br * 2 - 1.6, redraw, ink)
        if (urgentNow) {
          dot(c, 8.5, 9.5, 8.2, ink)
          dot(c, 8.5, 9.5, 6.8, red)
          text(c, '!', 8.5, 9.5, 11.5, pale, true, 'center')
        }
        focus(c, 1, 1, ps - 2, ps - 2, f.state(key))
      },
    )
  })

  // Five brass sockets share a single rail, with the same centres for paint and input.
  const dockH = short ? 54 : skinny ? 62 : 72,
    cellW = short ? 50 : skinny ? Math.min(56, Math.floor((sw - 22) / 5)) : 66,
    padX = 10,
    dockW = 5 * cellW + padX * 2,
    dx = Math.round((l + r - dockW) / 2),
    dy = b - dockH
  if (s.site === null && s.placing < 0) {
    pageKeys.forEach((k, i) => f.hit(k, labels[i], dx + padX + i * cellW, dy, cellW, dockH))
    f.region('belt', { x: dx, y: dy, w: dockW, h: dockH }, cellW, (c) => {
      const cy = dockH / 2 - 1
      const radius = Math.min(cellW / 2 - 2.5, cy - 2)
      woodFrame(c, 1, cy - radius + 4, dockW - 2, radius * 2 - 6, radius - 3, deep)
      for (let i = 1; i < 5; i++) {
        const x = padX + i * cellW
        dot(c, x, cy, 2.6, ink)
        dot(c, x, cy - 0.5, 1.8, brass)
      }
    })
    pageKeys.forEach((key, i) => {
      const st = f.state(key)
      const radius = Math.min(cellW / 2 - 2.5, dockH / 2 - 3)
      f.region('tool-' + key, { x: dx + padX + i * cellW, y: dy, w: cellW, h: dockH }, st, (c) => {
        const cx = cellW / 2,
          cy = dockH / 2 - 1
        socket(c, cx, cy, radius, st === 'pressed')
        const size = Math.round(radius * 1.34)
        glyph(c, key, cx - size / 2, cy - size / 2, size, redraw, ink)
        focus(c, cx - radius, cy - radius, 2 * radius, 2 * radius, st)
      })
    })
  }

  const stacked = sw < dockW + 272
  const camY = s.site !== null || s.placing >= 0 ? -1 : stacked ? dy - 48 : b - 44
  if (camY >= 0) {
    // Bottom-left: restored 32-tick compass rose with live rotating needle.
    const crKey = 'reset'
    const crSt = f.state(crKey)
    const compassY = camY < portraitY + 3 * ps ? dy : camY
    f.hit(crKey, 'Đặt lại góc nhìn', l, compassY, 44, 44)
    f.region(
      crKey,
      { x: l, y: compassY, w: 44, h: 44 },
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

    // Keep camera controls on the right, away from the belt.
    const camKeys = ['rotate', 'plus', 'minus']
    const camLabels = ['Xoay bè', 'Phóng to', 'Thu nhỏ']
    const camX = r - 132
    camKeys.forEach((k, i) => f.hit(k, camLabels[i], camX + i * 44, camY, 44, 44))
    f.region('camera-bar', { x: camX, y: camY, w: 132, h: 44 }, f.states(camKeys), (c) => {
      woodFrame(c, 1, 1, 130, 41, 20, deep)
      camKeys.forEach((k, i) => {
        const sx = i * 44
        if (i) {
          c.fillStyle = '#487173'
          c.fillRect(sx, 9, 1, 23)
        }
        glyph(c, k, sx + 12 + (1 - i) * 2, 11, 20, redraw, pale)
        focus(c, sx + 3, 5, 38, 32, f.state(k))
      })
    })
  }

  if (s.placing >= 0) {
    const cw = Math.min(sw, 332),
      x = (l + r - cw) / 2,
      y = b - 49
    f.hit('', 'Đang đặt', x, y, cw, 49, false, 'shield')
    f.hit('close', 'Hủy xây', x + cw - 45, y, 45, 49)
    f.region('placement', { x, y, w: cw, h: 49 }, [s.placing, f.state('close')], (c) => {
      plate(c, cw, 49, true)
      glyph(c, ['floor', 'filter', 'net', 'bench'][s.placing] ?? 'build', 11, 10, 26, redraw, ink)
      text(c, structures[s.placing], 45, 17, 16, ink, true, 'left', cw - 102)
      text(c, 'Chạm ô xanh để đặt', 45, 33, 12, sea, false, 'left', cw - 102)
      tileFace(c, cw - 40, 8, 30, 30, { danger: false }, 7)
      glyph(c, 'close', cw - 34, 13, 18, redraw, ink)
      focus(c, cw - 43, 6, 36, 34, f.state('close'))
    })
  }

  if (s.site !== null) workCard(f, { x: l, y: t, w: sw, h: b - t })
  if (s.notice) {
    const rw = Math.min(sw - 12, 420),
      x = (l + r - rw) / 2,
      y = Math.max(
        t + hh + 4,
        b - (s.site !== null ? 215 : s.placing >= 0 ? 101 : stacked ? dockH + 102 : dockH + 52),
      )
    notice(f, x, y, rw)
  }

  const hintKey = s.focus || s.hover
  if (hintKey && !s.notice && s.placing < 0 && s.site === null) {
    const hit = f.frame.hits.find((a) => a.key === hintKey && !a.disabled)
    if (hit) {
      const ww = Math.min(sw - 8, Math.max(52, Math.ceil(measureText(hit.label, 12.5, true) + 20)))
      const portrait = hintKey.startsWith('person')
      const below = hit.y < h * 0.52
      const xx = Math.round(
        Math.min(r - ww, Math.max(l, portrait ? hit.x + hit.w + 4 : hit.x + (hit.w - ww) / 2)),
      )
      let yy = portrait ? hit.y + hit.h / 2 - 14 : below ? hit.y + hit.h + 3 : hit.y - 31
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
