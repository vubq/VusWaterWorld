import { dot, enamel, focus, glyph, ink, pale, paper, text, woodFrame } from './paint'
import { Panel } from './rpgFrame'
import { PaperFrame } from './paperFrame'
import type { Rect } from './types'

interface Detail {
  id: string
  title: string
  icon: string
  stamp: unknown
  width: number
  height: number
  controls?(panel: Panel): void
  action?: { key: string; label: string; disabled: boolean }
  draw(c: CanvasRenderingContext2D, w: number, h: number, buttonState: string): void
}

// Draw above the parent and any 3D preview. The clock stays live, while
// pointer and keyboard input to the covered sheet is suspended.
export function detailWindow(base: PaperFrame, safe: Rect, detail: Detail) {
  const { s, frame, redraw } = base
  const shell = frame.hits.find((hit) => hit.kind === 'shield' && !hit.key)!
  const { title, icon, action } = detail
  const w = Math.min(detail.width, shell.w - 18)
  const h = detail.height
  const beside = action && shell.x - w - 12 >= safe.x
  const x = beside ? shell.x - w - 12 : Math.round(shell.x + (shell.w - w) / 2)
  const centered = Math.round(shell.y + (shell.h - h) / 2)
  const above = shell.y - h - 10
  const y =
    action && !beside && above >= safe.y
      ? above
      : Math.max(safe.y, Math.min(centered, safe.y + safe.h - h))
  const top = new PaperFrame(s, base.w, base.h, redraw, base.epoch)
  top.region('window-shade', { x: shell.x, y: shell.y, w: shell.w, h: shell.h }, null, (c) => {
    c.fillStyle = 'rgba(30,25,23,.34)'
    c.beginPath()
    c.roundRect(1, 1, shell.w - 2, shell.h - 2, 14)
    c.fill()
  })
  const key = 'dismiss',
    state = top.state(key)
  const button = action ? top.state(action.key) : ''
  top.region(detail.id, { x, y, w, h }, [title, icon, detail.stamp, state, button], (c) => {
    woodFrame(c, 1, 1, w - 2, h - 2, 14, paper)
    enamel(c, 5, 5, w - 10, 44, 10)
    glyph(c, icon, 16, 14, 26, redraw, pale)
    text(c, title, 51, 29, 21, pale, true, 'left', w - 111)
    const cx = w - 28,
      cy = 27 + (state === 'pressed' ? 1 : 0)
    dot(c, cx, cy + 1, 17, ink)
    dot(c, cx, cy, 15.5, '#ffcf7e')
    dot(c, cx, cy, 14, '#bc492d')
    glyph(c, 'close', cx - 11, cy - 11, 22, redraw, pale)
    focus(c, cx - 18, cy - 18, 36, 36, state)
    detail.draw(c, w, h, button)
  })
  top.hit(key, 'Trở về', 0, 0, base.w, base.h, false, 'shield')
  top.hit('', title, x, y, w, h, false, 'shield')
  top.hit(key, 'Đóng thông tin', x + w - 52, y + 3, 48, 48)
  if (action) top.hit(action.key, action.label, x + 14, y + h - 58, w - 28, 48, action.disabled)
  if (detail.controls) {
    const panel = new Panel(top, { x, y, w, h })
    detail.controls(panel)
    panel.finish(detail.id + '-controls', detail.stamp)
  }
  frame.overlay = top.frame.regions
  frame.hits = [...top.frame.hits, ...frame.hits.filter((v) => v.key.startsWith('speed'))]
  frame.tabKeys = frame.hits.filter((hit) => !hit.kind && !hit.disabled).map((hit) => hit.key)
}
