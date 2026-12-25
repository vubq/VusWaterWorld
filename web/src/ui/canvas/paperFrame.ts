import type { Frame, Hit, HudState, Rect, Region } from './types'
export class PaperFrame {
  readonly frame: Frame = { hits: [], regions: [], sheetCount: 1 }
  constructor(
    readonly s: HudState,
    readonly w: number,
    readonly h: number,
    readonly redraw: () => void,
    readonly epoch: number,
  ) {}
  state(key: string) {
    return this.s.pressed === key
      ? 'pressed'
      : this.s.focus === key
        ? 'focus'
        : this.s.hover === key
          ? 'hover'
          : ''
  }
  states(keys: string[]) {
    return keys.map((k) => this.state(k)).join('/')
  }
  hit(
    key: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    disabled = false,
    kind?: Hit['kind'],
  ) {
    if (w <= 0 || h <= 0) return
    this.frame.hits.push({ key, label, x, y, w, h, disabled, kind })
  }
  region(id: string, r: Rect, stamp: unknown, paint: Region['paint'], textureHeight = r.h) {
    if (r.w <= 0 || r.h <= 0) return
    this.frame.regions.push({
      id,
      ...r,
      textureHeight,
      stamp: JSON.stringify([this.epoch, r.w, textureHeight, stamp]),
      paint,
    })
  }
}
