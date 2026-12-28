import type { PaperFrame } from './paperFrame'
import type { Rect } from './types'
import { focus, glyph, ink, pale, sea, text, tileFace, shape } from './paint'
export type C = CanvasRenderingContext2D
type Paint = (c: C) => void
// Register the target and its drawing in the same local coordinate system.
export class Panel {
  readonly layers: Paint[] = []
  readonly keys: string[] = []
  constructor(
    readonly f: PaperFrame,
    readonly box: Rect,
  ) {}
  get s() {
    return this.f.s
  }
  get person() {
    return this.s.g.people[this.s.person]
  }
  get w() {
    return this.box.w
  }
  get h() {
    return this.box.h
  }
  get redraw() {
    return this.f.redraw
  }
  icon(c: C, key: string, x: number, y: number, size: number) {
    glyph(c, key, x - size / 2, y - size / 2, size, this.redraw, ink)
  }
  paint(fn: Paint) {
    this.layers.push(fn)
  }
  button(
    key: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    paint: Paint,
    disabled = false,
  ) {
    const f = this.f,
      st = f.state(key)
    f.hit(key, label, this.box.x + x, this.box.y + y, w, h, disabled)
    this.keys.push(key)
    this.paint((c) => {
      c.save()
      c.translate(x, y + (st === 'pressed' ? 1 : 0))
      if (disabled) c.globalAlpha *= 0.82
      paint(c)
      if (!disabled) focus(c, 2, 2, w - 4, h - 4, st)
      c.restore()
    })
  }
  action(
    key: string,
    label: string,
    icon: string,
    x: number,
    y: number,
    w: number,
    active = false,
    off = false,
  ) {
    this.button(
      key,
      label,
      x,
      y,
      w,
      44,
      (c) => {
        if (active) shape(c, 2, 3, w - 4, 37, 10, sea, ink)
        else tileFace(c, 2, 3, w - 4, 38, { warm: true }, 10)
        glyph(c, icon, 22 - 12.5, 21 - 12.5, 25, this.redraw, active ? pale : ink)
        text(c, label, w / 2 + 12, 22, 15, active ? pale : ink, true, 'center', w - 48)
      },
      off,
    )
  }
  finish(name: string, stamp: unknown) {
    const layers = this.layers
    this.f.region('chart-' + name, this.box, [stamp, this.f.states(this.keys)], (c) => {
      for (const draw of layers) draw(c)
    })
  }
}
