import { footprint, hasCell } from '../../game/catalog'
import type { Game } from '../../game/types'
import type { Row } from './types'
import { itemSlot } from './inventorySlots'
import {
  meter,
  glyph,
  tileFace,
  dot,
  shape,
  text,
  enamel,
  ink,
  deep,
  pale,
  oxide,
  sea,
  brass,
  paper,
} from './paint'

type C = CanvasRenderingContext2D

// Stock, drift cargo and rescue orders share one item silhouette at every size.
export function goodsTile(c: C, r: Row, w: number, h: number, redraw: () => void) {
  const cx = w / 2
  if (r.layout === 'order-grid') {
    if (r.active) enamel(c, 0, 0, w, h - 2, 10)
    else tileFace(c, 0, 0, w, h, { warm: r.key === 'mark' })
    glyph(c, r.icon!, cx - 13, 6, 26, redraw, r.active ? pale : ink)
    text(c, r.title, cx, h - 15, 15, r.active ? pale : ink, true, 'center', w - 10)
    if (r.active) glyph(c, 'check', w - 20, 4, 17, redraw, '#ffe181')
    return
  }
  const size = Math.min(w, h)
  c.translate((w - size) / 2, (h - size) / 2)
  if (r.reserved) {
    itemSlot(c, size, redraw)
    c.save()
    c.globalAlpha = 0.5
    glyph(c, r.icon!, size * 0.17, size * 0.1, size * 0.66, redraw, ink)
    c.restore()
    const radius = size * 0.168
    dot(c, size - radius - 3, size - radius - 4, radius + 1, brass)
    dot(c, size - radius - 3, size - radius - 4, radius, deep)
    glyph(c, 'lock', size - radius * 1.76 - 3, size - radius * 1.76 - 4, radius * 1.52, redraw, pale)
    return
  }
  itemSlot(c, size, redraw, r.icon, r.value === undefined ? undefined : Number(r.value))
}

export function planTile(c: C, r: Row, w: number, h: number, redraw: () => void) {
  const wide = w >= 242
  const size = wide ? 56 : 34
  const tx = wide ? 80 : 50
  tileFace(c, 0, 0, w, h, {}, 11)
  const cy = 38
  dot(c, tx / 2, cy, size / 2 + 2, deep)
  dot(c, tx / 2, cy, size / 2, brass)
  dot(c, tx / 2, cy, size / 2 - 2, '#a1dcd0')
  glyph(c, r.icon!, tx / 2 - size * 0.4, cy - size * 0.4, size * 0.8, redraw, ink)
  text(c, r.title, tx, cy - 9, wide ? 19 : 15, ink, true, 'left', w - tx - 8)
  text(c, r.detail!, tx, cy + 11, 13, deep, false, 'left', w - tx - 10)
  const chips = r.chips ?? [],
    top = 76
  const cols = Math.min(chips.length, 3)
  chips.forEach((chip, i) => {
    const width = (w - 16) / cols
    const x = 8 + (i % cols) * width,
      y = top + Math.floor(i / cols) * 36
    shape(
      c,
      x + 2,
      y,
      width - 4,
      32,
      8,
      chip.danger ? '#f8cdc0' : paper,
      chip.danger ? oxide : '#bd8a4c',
      1.1,
    )
    const mid = x + width / 2
    const sz = Math.min(25, width * 0.34)
    glyph(c, chip.icon, mid - width * 0.4, y + 16 - sz / 2, sz, redraw)
    text(
      c,
      chip.text,
      mid - width * 0.38 + sz,
      y + 17,
      15,
      chip.danger ? oxide : ink,
      true,
      'left',
      width * 0.77 - sz,
    )
    if (width > 95)
      glyph(
        c,
        chip.danger ? 'warning' : 'check',
        x + width - 24,
        y + 7,
        18,
        redraw,
        chip.danger ? oxide : sea,
      )
  })
  const ready = !r.disabled
  shape(
    c,
    10,
    h - 45,
    w - 20,
    34,
    9,
    ready ? sea : chips.length ? '#ebd1a2' : deep,
    ready ? ink : '#b58b52',
  )
  text(c, r.value!, w / 2, h - 27, 16, ready || !chips.length ? pale : ink, true, 'center')
}

// A plan view keeps adjacent worksites distinguishable even at identical progress.
export function siteTile(c: C, r: Row, w: number, h: number, g: Game) {
  tileFace(c, 0, 0, w, h, { active: r.active })
  const cx = 27,
    cy = h / 2 - 1
  shape(c, cx - 22, cy - 22, 44, 44, 8, deep, ink, 1)
  const pitch = 3.45
  const square = (x: number, z: number, colour: string) => {
    c.fillStyle = colour
    c.fillRect(cx + x * pitch - 1.5, cy + z * pitch - 1.5, 3, 3)
  }
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) square(x, z, '#ffcd78')
  for (const [kind, x, z] of g.buildings) {
    if (!kind) square(x, z, '#ffcd78')
    else {
      const [fw, fd] = footprint(kind, hasCell(g.turned, x, z))
      for (let dx = 0; dx < fw; dx++) for (let dz = 0; dz < fd; dz++) square(x + dx, z + dz, '#b8763b')
    }
  }
  for (const { kind, x, z, turned } of g.sites) {
    const [fw, fd] = footprint(kind, turned)
    for (let dx = 0; dx < fw; dx++) for (let dz = 0; dz < fd; dz++) square(x + dx, z + dz, '#7eb2a6')
  }
  const [x, z] = r.cell!
  const active = g.sites.find((s) => s.x === x && s.z === z)
  const [fw, fd] = footprint(active?.kind ?? 0, active?.turned)
  const mx = cx + (x + (fw - 1) / 2) * pitch,
    my = cy + (z + (fd - 1) / 2) * pitch
  dot(c, mx, my, 4.6, pale)
  dot(c, mx, my, 3.4, '#c73b25')
  text(c, r.title, 55, 16, 15, ink, true, 'left', w - 96)
  text(c, r.value!, w - 7, 16, 14, sea, true, 'right', 34)
  text(c, r.detail!, 55, 34, 12, deep, false, 'left', w - 62)
  meter(c, 55, h - 14, w - 64, r.progress!, '#d4bb89', sea, 6)
}
