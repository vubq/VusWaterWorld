import { storageSlotsPerDepot } from '../../game/catalog'
import { depotCount, depotPlan, depotInventory } from '../../game/inventory'
import { storagePlan } from '../assets/storagePlan'
import { notice } from './notice'
import {
  dot,
  focus,
  glyph,
  heading,
  ink,
  measureText,
  meter,
  oxide,
  pale,
  paper,
  roundBox,
  rule,
  sea,
  shape,
  text,
  tileFace,
  woodFrame,
} from './paint'
import type { PaperFrame } from './paperFrame'
import type { Rect } from './types'

function wrap(str: string, maxW: number, size: number) {
  const out: string[] = []
  let cur = ''
  for (const word of str.split(/\s+/)) {
    const next = cur ? cur + ' ' + word : word
    if (cur && measureText(next, size, false) > maxW) {
      out.push(cur)
      cur = word
    } else cur = next
  }
  if (cur) out.push(cur)
  return out
}

export function depotPanel(f: PaperFrame, safe: Rect, side: boolean, left: number) {
  const { s, redraw } = f
  const g = s.g
  const compact = safe.h < 390
  const w = Math.floor(Math.min(safe.w, side ? 392 : 376))
  const h = Math.min(safe.h, compact ? 306 : 344)
  const x = side ? safe.x + safe.w - w : Math.round(safe.x + (safe.w - w) / 2)
  f.frame.bottomAnchored = f.h > f.w || f.h < 480
  const y = f.frame.bottomAnchored ? safe.y + safe.h - h : Math.round(safe.y + (safe.h - h) / 2)
  const head = compact ? 48 : 52
  const pad = w < 350 ? 12 : 16
  const btnH = 46
  const btnY = h - btnH - 12
  const btnGap = 10
  const btnW = Math.floor((w - pad * 2 - btnGap) / 2)
  const openX = pad
  const upgX = pad + btnW + btnGap

  const rack = s.depot && g.racks.some(([x, z]) => x === s.depot![1] && z === s.depot![2])
  const depots = Math.max(1, depotCount(g))
  const { used: usedSlots, total: totalSlots, counts } = depotInventory(g)
  const { blocked, protectedItems } = depotPlan(g)
  const totalUnits = counts.reduce((a, b) => a + b, 0)
  const fillPct = Math.min(100, Math.round((usedSlots / totalSlots) * 100))

  f.frame.page = { title: 'Kho đồ', icon: 'bag', rows: [] }
  f.frame.sheetCount = 1
  f.frame.sheetBody = { x, y: y + head, w, h: h - head }

  f.hit('close', 'Trở về bè', 0, 0, f.w, f.h, false, 'shield')
  f.hit('', 'Kho đồ', x, y, w, h, false, 'shield')
  f.hit('close', 'Đóng', x + w - 53, y + 4, 48, 48)
  f.hit('open-depot', 'Mở kho đồ', x + openX, y + btnY, btnW, btnH)
  f.hit('upgrade-depot', 'Cải tạo kho', x + upgX, y + btnY, btnW, btnH)
  f.frame.tabKeys = ['close', 'open-depot', 'upgrade-depot']

  const closeSt = f.state('close')
  const openSt = f.state('open-depot')
  const upgSt = f.state('upgrade-depot')

  f.region(
    'depot-sheet',
    { x, y, w, h },
    [
      blocked,
      protectedItems,
      rack,
      depots,
      usedSlots,
      totalSlots,
      totalUnits,
      compact,
      closeSt,
      openSt,
      upgSt,
    ],
    (c) => {
      woodFrame(c, 1, 1, w - 2, h - 2, 14, paper)
      const tierLabel = rack ? 'Có kệ' : 'Cấp 1'
      const tierW = Math.ceil(measureText(tierLabel, 12.5, true)) + 18
      const tierX = w - 56 - tierW
      heading(c, w, head, 'bag', 'Kho đồ', tierX - 66, redraw)
      roundBox(c, tierX, head / 2 - 10, tierW, 22, 11, '#e8b65a', ink, 1.3)
      text(c, tierLabel, tierX + tierW / 2, head / 2 + 1.5, 12.5, ink, true, 'center')

      // Close button (top-right).
      const cx = w - 29,
        cy = head / 2 + 2 + (closeSt === 'pressed' ? 1 : 0)
      dot(c, cx, cy + 1, 17, ink)
      dot(c, cx, cy, 15.5, '#ffcf7e')
      dot(c, cx, cy, 14, '#ad422b')
      dot(c, cx, cy - 1, 13, '#ce5938')
      glyph(c, 'close', cx - 11, cy - 11, 22, redraw, pale)
      focus(c, cx - 17, cy - 17, 34, 34, closeSt)

      // Hero illustration + rustic tier-1 description.
      const heroY = head + (compact ? 10 : 14)
      const artW = Math.min(compact ? 104 : 118, Math.round(w * 0.33))
      const artH = Math.round(artW * 0.8)
      roundBox(c, pad, heroY, artW, artH, 11, '#f4e0b4', '#cfa96e', 1.4)
      storagePlan(c, pad + 3, heroY + 2, artW - 6)

      const tx = pad + artW + 12
      const tw = w - tx - pad
      text(c, 'Kho ván sơ khai', tx, heroY + 12, 16, ink, true, 'left', tw)
      const introLines = wrap('Kho lợp ván gỗ, chằng dây dù để giữ hàng.', tw, compact ? 12.5 : 13)
      introLines.slice(0, 3).forEach((line, idx) => {
        text(
          c,
          line,
          tx,
          heroY + 31 + idx * (compact ? 15 : 16.5),
          compact ? 12.5 : 13,
          '#523a2c',
          false,
          'left',
          tw,
        )
      })
      const pillY = heroY + artH - 22
      const sizeText = '4 ô bè (2×2)'
      const sizeW = Math.ceil(measureText(sizeText, 11.5, true)) + 14
      roundBox(c, tx, pillY, sizeW, 21, 7, '#f5e4be', '#cda76e', 1.2)
      text(c, sizeText, tx + sizeW / 2, pillY + 11, 11.5, ink, true, 'center')
      const bonusText = '+' + (storageSlotsPerDepot + (rack ? 25 : 0)) + ' ô kho'
      const bonusW = Math.ceil(measureText(bonusText, 11.5, true)) + 14
      if (tx + sizeW + 6 + bonusW <= w - pad) {
        roundBox(c, tx + sizeW + 6, pillY, bonusW, 21, 7, '#dff1e5', '#76a894', 1.2)
        text(c, bonusText, tx + sizeW + 6 + bonusW / 2, pillY + 11, 11.5, sea, true, 'center')
      }

      // Capacity card (total warehouse slots + live slot utilization bar).
      const capY = heroY + artH + (compact ? 10 : 14)
      const capH = Math.max(66, btnY - capY - (compact ? 10 : 14))
      roundBox(c, pad, capY, w - pad * 2, capH, 11, '#f5e4be', '#cda76e', 1.4)
      glyph(c, 'bag', pad + 10, capY + 10, 22, redraw, ink)
      text(c, 'Sức chứa kho', pad + 37, capY + 21, 14.5, ink, true, 'left', w * 0.45)
      const capText = totalSlots + ' ô' + (depots > 1 ? ' · ' + depots + ' kho' : '')
      text(c, capText, w - pad - 12, capY + 21, 15, sea, true, 'right', w * 0.48)

      const subY = capY + Math.round(capH * 0.56)
      text(
        c,
        'Đang dùng ' + usedSlots + '/' + totalSlots + ' ô',
        pad + 12,
        subY,
        12.5,
        fillPct >= 90 ? oxide : '#523a2c',
        fillPct >= 90,
        'left',
        w * 0.5,
      )
      const note = blocked.length
        ? 'Thiếu ' + blocked.length + ' ô dự trữ'
        : protectedItems.length
          ? 'Giữ ' + protectedItems.length + ' ô'
          : 'Tổng ×' + totalUnits
      text(c, note, w - pad - 12, subY, 12.5, blocked.length ? oxide : sea, true, 'right', w * 0.39)
      meter(
        c,
        pad + 12,
        capY + capH - 15,
        w - pad * 2 - 24,
        fillPct,
        '#dec99e',
        fillPct >= 95 ? oxide : fillPct >= 80 ? '#d9872b' : sea,
        6,
      )

      // Primary action: Mở kho (opens existing bag panel).
      const oy = btnY + (openSt === 'pressed' ? 2 : 0)
      shape(c, openX, oy + 3, btnW, btnH - 4, 10, '#123b38', ink)
      const fill = c.createLinearGradient(0, oy, 0, oy + btnH - 4)
      fill.addColorStop(0, '#319985')
      fill.addColorStop(1, '#176159')
      shape(c, openX, oy, btnW, btnH - 4, 10, fill, ink)
      rule(c, openX + 10, oy + 2, btnW - 20, '#87dac0')
      const openTextW = measureText('Mở kho', 16, true)
      const openStart = openX + (btnW - (22 + 6 + openTextW)) / 2
      glyph(c, 'bag', openStart, oy + 10, 22, redraw, pale)
      text(c, 'Mở kho', openStart + 28, oy + 21.5, 16, pale, true, 'left')
      focus(c, openX, oy, btnW, btnH - 2, openSt)

      tileFace(c, upgX, btnY, btnW, btnH - 1, { warm: true }, 10)
      const lockSize = 18
      const upgLabelW = measureText('Cải tạo', 14.5, true)
      const upgStart = upgX + (btnW - (lockSize + 5 + upgLabelW)) / 2
      glyph(c, 'build', upgStart, btnY + 6, lockSize, redraw, '#7d674c')
      text(c, 'Cải tạo', upgStart + lockSize + 5, btnY + 15.5, 14.5, '#6e5a42', true, 'left')
      text(
        c,
        rack ? 'Đã lắp kệ' : '+25 ô',
        upgX + btnW / 2,
        btnY + 32,
        11.5,
        '#8c7559',
        true,
        'center',
        btnW - 14,
      )
      focus(c, upgX, btnY, btnW, btnH - 2, upgSt)
    },
  )

  if (s.notice) {
    const width = side ? Math.min(380, x - left - 12) : Math.min(safe.w, 400)
    const xx = side ? left + (x - left - width) / 2 : safe.x + (safe.w - width) / 2
    const yy = side ? safe.y + safe.h - 62 : Math.max(safe.y, y - 60)
    notice(f, xx, yy, width)
  }
}
