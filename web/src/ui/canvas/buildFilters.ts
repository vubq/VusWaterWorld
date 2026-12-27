import { buildGroups } from '../../game/buildCatalog'
import { focus, glyph, ink, pale, sea, text, tileFace, enamel, rule } from './paint'
import type { PaperFrame } from './paperFrame'

const tabs = [
  ...buildGroups,
  { id: 'edit', title: 'Chọn công trình để cải tạo', icon: 'build', label: 'Sửa bè' },
]
export const filterKeys = tabs.map(({ id }) => 'filter-' + id)
export const filterHeight = 60

// The tabs are part of the fixed header. Turning the page only changes the slots below.
export function buildFilters(f: PaperFrame, x: number, y: number, w: number, pad: number, head: number) {
  const cw = (w - 2 * pad + 4) / tabs.length
  const left = pad - 2
  const top = head + 3
  tabs.forEach(({ title }, i) =>
    f.hit(filterKeys[i], title, x + left + i * cw, y + top, cw, filterHeight - 4),
  )
  return (c: CanvasRenderingContext2D) => {
    tabs.forEach(({ id, label, icon }, i) => {
      const active = f.s.buildGroup === id
      const st = f.state(filterKeys[i])
      const bx = left + i * cw + 2
      const by = top + 1 + (st === 'pressed' ? 1 : 0)
      const bw = cw - 4
      const cx = bx + bw / 2
      if (active) enamel(c, bx, by, bw, 53, 10)
      else tileFace(c, bx, by, bw, 53, {}, 10)
      glyph(c, icon, cx - 14, by + 3, 28, f.redraw)
      text(c, label, cx, by + 40, 13, active ? pale : ink, true, 'center', bw - 4)
      if (active) rule(c, cx - 10, by + 49, 20, '#ffcf63')
      focus(c, bx, by, bw, 53, st)
    })
  }
}
export function emptyGroup(c: CanvasRenderingContext2D, f: PaperFrame, w: number, y: number, h: number) {
  const label = buildGroups.find((b) => b.id === f.s.buildGroup)?.label.toLowerCase()
  const cy = y + h / 2
  rule(c, w * 0.23, cy - 12, w * 0.16, '#c69d61')
  rule(c, w * 0.61, cy - 12, w * 0.16, '#c69d61')
  glyph(c, 'pennants', w / 2 - 19, cy - 31, 38, f.redraw)
  text(c, 'Chưa có mẫu ' + label, w / 2, cy + 17, 15, sea, true, 'center', w - 28)
}
