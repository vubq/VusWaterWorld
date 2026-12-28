import { storageSlotsPerDepot, structures, units } from '../../game/catalog'
import { orientation } from '../../game/placement'
import { icons } from '../../game/inventory'
import { floorPlan } from '../assets/floorPlan'
import { storagePlan } from '../assets/storagePlan'
import { tentPlan } from '../assets/tentPlan'
import { detailWindow } from './detailWindow'
import { itemSlot } from './inventorySlots'
import { glyph, text, ink, sea, pale, oxide, shape, tileFace, rule, focus } from './paint'
import type { PaperFrame } from './paperFrame'
import type { BuildWindow, Rect } from './types'

type C = CanvasRenderingContext2D

function illustration(c: C, icon: string, x: number, y: number, w: number, redraw: () => void) {
  if (icon === 'floor') floorPlan(c, x, y, w)
  else if (icon === 'storage') storagePlan(c, x, y, w)
  else if (icon === 'tent') tentPlan(c, x, y, w)
  else glyph(c, icon, x + w * 0.1, y, w * 0.8, redraw)
}

export function planSlot(c: C, icon: string | undefined, side: number, redraw: () => void) {
  itemSlot(c, side, redraw)
  if (icon) illustration(c, icon, side * 0.05, side * 0.14, side * 0.9, redraw)
}

export function buildWindow(base: PaperFrame, safe: Rect, layer: BuildWindow) {
  const { s, redraw } = base
  const { g, setup } = s
  const kind = layer.building
  const name = structures[kind]
  const icon = base.frame.page?.rows.find((r) => r.key === layer.returnFocus)?.icon ?? 'build'
  const free = orientation(g, kind) !== null
  const costs = setup.build[kind].flatMap((need, i) =>
    need ? [{ i, need, have: [...g.stock, ...g.extra][i] }] : [],
  )
  const label = free ? 'Đặt xây' : 'Hết vị trí đặt'
  const rows = Math.max(1, Math.ceil(costs.length / 3))
  const height = Math.min(safe.h, 266 + (rows - 1) * 48)

  detailWindow(base, safe, {
    id: 'window-plan',
    title: name,
    icon: 'build',
    stamp: [kind, free, costs],
    width: 348,
    height,
    action: { key: 'place' + kind, label, disabled: !free },
    draw(c, w, h, state) {
      const costH = Math.min(45, (h - 176) / rows)
      const top = h - 66 - costH * rows
      const cy = (top + 30) / 2
      const size = Math.min(w * 0.36, (top - 82) / 0.8)
      illustration(c, icon, 12, cy - size * 0.4, size, redraw)
      const left = size + 23
      text(
        c,
        kind === 11
          ? '2 chỗ · Hồi mệt +10%'
          : kind === 0
            ? 'Mở rộng bè thêm 1 ô.'
            : kind === 4
              ? 'Kho cấp 1 · +' + storageSlotsPerDepot + ' ô.'
              : kind === 5
                ? 'Ép, uốn nhôm và chẻ gỗ.'
                : kind === 7
                  ? 'Câu cá tươi theo lệnh.'
                  : kind === 8
                    ? 'Nấu cá thành khẩu phần.'
                    : kind === 9
                      ? 'Tách đồ buộc và lưới.'
                      : kind === 10
                        ? 'Hứng tối đa 4 món.'
                        : 'Đun nước biển thành nước uống.',
        left,
        cy - 11,
        16,
        ink,
        true,
        'left',
        w - left - 14,
      )
      text(
        c,
        kind === 11
          ? '2×2 · Chừa lối vào lều.'
          : kind === 0
            ? 'Đặt sát một cạnh sàn.'
            : kind === 4
              ? 'Đặt trên 4 ô sàn trống (2×2).'
              : kind === 6
                ? '2 ô sát biển · Cần bàn ghép.'
                : kind === 7
                  ? '1 ô trống sát mặt biển.'
                  : kind === 8
                    ? 'Đặt trên 1 ô sàn trống.'
                    : kind === 10
                      ? '2 ô liền ở cạnh ngoài.'
                      : 'Xoay trên 2 ô sàn.',
        left,
        cy + 11,
        14,
        sea,
        false,
        'left',
        w - left - 14,
      )
      rule(c, 15, top - 28, w - 30, '#d3ae76')
      text(c, 'Nguyên liệu', 16, top - 12, 15, ink, true)
      text(c, 'Có / Cần', w - 16, top - 12, 13, sea, true, 'right')
      const cols = Math.ceil(costs.length / rows) || 1
      const step = (w - 26) / cols
      costs.forEach(({ i, need, have }, j) => {
        const x = 13 + (j % cols) * step
        const y = top + (Math.floor(j / cols) + 0.5) * costH
        const short = have < need
        const size = Math.min(34, costH - 4, step * 0.29)
        const names = costH >= 39 && step >= 113
        const tx = x + size + 6
        const room = step - size - 33
        glyph(c, icons[i], x + 1, y - size / 2, size, redraw, ink)
        if (names) text(c, units[i], tx, y - 9, 13, ink, false, 'left', step - size - 12)
        text(
          c,
          have + ' / ' + need,
          tx,
          y + (names ? 9 : 1),
          16,
          short ? oxide : sea,
          true,
          'left',
          room,
        )
        glyph(c, short ? 'warning' : 'check', x + step - 23, y - 9, 18, redraw, short ? oxide : sea)
      })
      const by = h - 56 + (state === 'pressed' ? 2 : 0)
      if (!free) tileFace(c, 14, by, w - 28, 43, { disabled: true })
      else {
        shape(c, 14, by + 3, w - 28, 40, 10, '#123b38', ink)
        const fill = c.createLinearGradient(0, by, 0, by + 40)
        fill.addColorStop(0, '#319985')
        fill.addColorStop(1, '#176159')
        shape(c, 14, by, w - 28, 40, 10, fill, ink)
        rule(c, 24, by + 2, w - 48, '#87dac0')
        glyph(c, 'arrow', w - 43, by + 11, 18, redraw, pale)
        focus(c, 14, by, w - 28, 42, state)
      }
      text(c, label, w / 2, by + 21, 18, free ? pale : ink, true, 'center', w - 82)
    },
  })
}
