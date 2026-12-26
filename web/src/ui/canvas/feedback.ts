import type { PaperFrame } from './paperFrame'
import type { Rect } from './types'
import { icons } from '../../game/inventory'
import { glyph, text, measureText, shape, deep, pale, brass, ink } from './paint'

// Read-only feedback never owns a pointer. Keep it clear of the preview model
// (drawn after the HUD), the clock and the control being inspected.
export function contextualHint(f: PaperFrame, safe: Rect) {
  const { s } = f
  const key = s.hover || s.focus
  const hit = f.frame.hits.find((h) => h.key === key && h.kind !== 'shield')
  if (!hit || !key || s.notice || key === 'info') return
  if (
    s.panel &&
    !hit.disabled &&
    !/^(plan|inspect|regionItem|driftItem|learn|spin|skill\d|cargo|staff|speed|found)/.test(key)
  )
    return
  const w = Math.min(safe.w, Math.max(64, Math.ceil(measureText(hit.label, 14, true)) + 24))
  const x = Math.round(Math.min(safe.x + safe.w - w, Math.max(safe.x, hit.x + (hit.w - w) / 2)))
  const top = hit.y - 36,
    bottom = hit.y + hit.h + 4
  const locations = hit.y < safe.y + safe.h / 2 ? [bottom, top] : [top, bottom]
  if (s.panel === 'character') {
    const stage = f.frame.regions.find((r) => r.id === 'chart-stage')
    if (stage) locations.push(stage.y - 34, stage.y + stage.h + 2)
  }
  const y = locations.find(
    (y) =>
      y >= safe.y &&
      y + 32 <= safe.y + safe.h &&
      !f.frame.regions.some(
        (r) =>
          (r.id === 'skipper-clock' || r.id === 'chart-stage' || r.id === 'notice') &&
          x < r.x + r.w &&
          x + w > r.x &&
          y < r.y + r.h &&
          y + 32 > r.y,
      ),
  )
  if (y === undefined) return
  f.region('hint', { x, y, w, h: 32 }, hit.label, (c) => {
    shape(c, 1, 2, w - 2, 29, 10, ink, ink)
    shape(c, 1, 1, w - 2, 28, 10, deep, brass)
    text(c, hit.label, w / 2, 16, 14, pale, true, 'center', w - 14)
  })
}

export function delivery(f: PaperFrame, mid: number, top: number, max: number) {
  const gains = f.s.gains
  if (!gains?.length) return
  const w = Math.min(gains.length * 55 + 12, max)
  const cell = (w - 12) / gains.length
  f.region('delivery', { x: mid - w / 2, y: top - 40, w, h: 36 }, gains, (c) => {
    shape(c, 1, 2, w - 2, 32, 13, deep, brass, 2)
    gains.forEach(([k, n], i) => {
      const x = 6 + i * cell
      const sz = Math.min(24, cell * 0.48)
      glyph(c, k < 0 ? 'bag' : icons[k], x, 18 - sz / 2, sz, f.redraw)
      text(c, '+' + n, x + sz + 1, 19, 15, '#b9f9ca', true, 'left', cell - sz - 1)
    })
  })
}
