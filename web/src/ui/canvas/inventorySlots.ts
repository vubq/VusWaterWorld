import { glyph, ink, pale, roundBox, text } from './paint'

// A dark upper wall and a highlight below the lip make the opening read as
// inset, including when there is no item. The count stays off the silhouette.
export function itemSlot(
  c: CanvasRenderingContext2D,
  side: number,
  redraw: () => void,
  icon?: string,
  count?: number,
) {
  const r = Math.round(side * 0.15)
  roundBox(c, 1, 3, side - 2, side - 4, r, '#fff6cf')
  roundBox(c, 1, 1, side - 2, side - 4, r, '#734325', '#986331', 1)
  const lining = c.createLinearGradient(0, 4, 0, side - 4)
  lining.addColorStop(0, '#99663d')
  lining.addColorStop(0.32, '#c18e57')
  lining.addColorStop(1, '#ebc985')
  roundBox(c, 3, 5, side - 6, side - 10, r - 2, lining)
  if (!icon) return
  const size = side * 0.69
  c.save()
  c.shadowColor = '#4f2a1b88'
  c.shadowOffsetY = 2
  c.shadowBlur = 3
  glyph(c, icon, (side - size) / 2, (side - size) / 2 - 3, size, redraw, ink)
  c.restore()
  if (count == null) return
  const font = Math.min(17, Math.max(12, side * 0.22))
  const h = font + 3,
    w = Math.max(h, String(count).length * font * 0.59 + 9)
  const x = side - w - 3,
    y = side - h - 5
  roundBox(c, x, y, w, h, 6, '#3d271dee', '#ffe19b', 1)
  text(c, String(count), x + w / 2, y + h / 2 + 1, font, pale, true, 'center', w - 3)
}
