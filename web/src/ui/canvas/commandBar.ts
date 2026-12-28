import { housing } from '../../game/housing'
import type { PaperFrame } from './paperFrame'
import { woodFrame, deep, ink, socket, glyph, shape, focus, pin, text, brass, pale } from './paint'

const tools = [
  ['build', 'Xây dựng', 'B'],
  ['bag', 'Kho đồ', 'I'],
  ['team', 'Thành viên', 'T'],
  ['science', 'Nghiên cứu', 'R'],
  ['region', 'Vùng biển', 'M'],
] as const

export function shortcut(code: string) {
  return tools.find((t) => code === 'Key' + t[2])?.[0]
}

export function commandBar(f: PaperFrame, l: number, r: number, b: number, short: boolean) {
  const sw = r - l,
    compact = sw < 710
  const cell = short ? 48 : compact ? Math.min(54, Math.floor((sw - 16) / 5)) : 62
  const w = 5 * cell + 16,
    h = short ? 50 : compact ? 56 : 64
  const x = Math.round((l + r - w) / 2),
    y = b - h
  const radius = Math.min(short ? 20 : compact ? 22 : 25, cell / 2 - 3),
    cy = Math.round(h / 2) - 1
  if (f.s.site === null && f.s.placing < 0) {
    f.region('belt', { x, y, w, h }, [cell, h], (c) => {
      const top = 6
      woodFrame(c, 1, top, w - 2, h - top - 2, Math.round((h - top) / 2), deep)
      for (const px of [8, w - 8]) pin(c, px, (h + top) / 2 - 1)
      for (let i = 1; i < 5; i++) {
        const u = 8 + i * cell
        shape(c, u - 0.5, top + 8, 1, h - top - 18, 0, '#0e3439')
      }
    })
    const { residents, capacity } = housing(f.s.g)
    tools.forEach(([key, title, letter], i) => {
      const st = f.state(key),
        cx = cell / 2,
        px = x + 8 + i * cell
      const count = key === 'team' ? residents + '/' + capacity : ''
      const label = count ? title + ' · Dân số ' + count : title
      const full = !!count && residents > capacity
      f.hit(key, label + '  ·  ' + letter, px, y, cell, h)
      f.region('tool-' + key, { x: px, y, w: cell, h }, [st, radius, count, full], (c) => {
        const press = st === 'pressed',
          lift = press ? 2 : 0
        socket(c, cx, cy + lift, radius, press)
        const size = Math.round(radius * (count ? 1.22 : 1.44))
        glyph(c, key, cx - size / 2, cy - size / 2 + lift - (count ? 4 : 0), size, f.redraw, ink)
        if (count) {
          const bw = Math.min(cell - 4, Math.max(34, count.length * 7 + 9))
          const top = h - 19 + lift
          shape(c, cx - bw / 2, top, bw, 16, 8, deep, brass, 1)
          text(c, count, cx, top + 8.5, 13, full ? '#ffbf83' : pale, true, 'center', bw - 6)
        }
        focus(c, 1, cy - radius, cell - 2, 2 * radius, st)
      })
    })
  }
  return { dockW: w, dockH: h, dy: y }
}
