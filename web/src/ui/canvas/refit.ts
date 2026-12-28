import { hasCell, structures } from '../../game/catalog'
import { plans } from '../../game/buildCatalog'
import { icons } from '../../game/inventory'
import { orientation } from '../../game/placement'
import type { Alter, Tile } from '../../game/types'
import { detailWindow } from './detailWindow'
import { planSlot } from './buildPlan'
import { glyph, ink, sea, oxide, text, rule } from './paint'
import type { PaperFrame } from './paperFrame'
import type { Rect } from './types'

export type RefitWindow = { kind: 'refit'; tile: Tile; mode: Alter; returnFocus: string }
export function refitWindow(f: PaperFrame, safe: Rect, layer: RefitWindow) {
  const { g, setup } = f.s
  const { tile, mode } = layer
  const [kind, x, z] = tile
  const rack = hasCell(g.racks, x, z)
  const choices: [Alter, string, string][] = []
  if (kind) choices.push(['move', 'Chuyển', 'arrow'])
  if (kind === 4 && !rack) choices.push(['upgrade', 'Lắp kệ', 'plus'])
  if (kind !== 4 || g.buildings.filter(([k]) => k === 4).length > 1)
    choices.push(['dismantle', 'Tháo', 'trash'])
  const busy =
    g.production.some((o) => o.x === x && o.z === z) ||
    g.scoops.some((o) => o.x === x && o.z === z && o.items.length)
  const blocked = g.sites.some((s) => s.change)
    ? 'Đang cải tạo bè'
    : busy
      ? 'Chờ trạm trống'
      : mode === 'move' && orientation(g, kind, tile) === null
        ? 'Hết chỗ chuyển'
        : ''
  const label =
    blocked || (mode === 'move' ? 'Chọn vị trí' : mode === 'upgrade' ? 'Giao lắp kệ' : 'Giao tháo dỡ')
  const goods = setup.build[kind].flatMap((n, i) => {
    const k = setup.rack_cost[i]
    const qty = mode === 'upgrade' ? k : mode === 'dismantle' ? Math.floor((n + (rack ? k : 0)) / 2) : 0
    return qty ? [{ i, qty }] : []
  })
  const sub =
    kind === 11
      ? mode === 'move'
        ? 'Tạm nghỉ ngoài lều'
        : 'Mất 2 chỗ ở'
      : mode === 'move'
        ? 'Tháo · chuyển · lắp lại'
        : mode === 'upgrade'
          ? '50 → 75 ô kho'
          : 'Thu hồi về kho'
  detailWindow(f, safe, {
    id: 'window-refit',
    title: structures[kind] + (rack ? ' · Có kệ' : ''),
    icon: 'build',
    stamp: [tile, mode, blocked, rack],
    width: 352,
    height: Math.min(252, safe.h),
    controls(p) {
      const step = (p.w - 24) / choices.length
      choices.forEach(([id, name, icon], j) =>
        p.action('edit-' + id, name, icon, 12 + step * j, 53, step, mode === id),
      )
      p.action(
        'edit-confirm',
        label,
        blocked ? 'lock' : 'check',
        12,
        p.h - 57,
        p.w - 24,
        !blocked,
        !!blocked,
      )
    },
    draw(c, w, h) {
      const cy = (h + 39) / 2,
        size = Math.min(73, h - 166)
      c.save()
      c.translate(15, cy - size / 2)
      planSlot(c, plans[kind].icon, size, f.redraw)
      c.restore()
      const left = 24 + size,
        width = w - left - 12
      text(c, sub, left + width / 2, cy - 15, 16, sea, true, 'center', width)
      rule(c, left + 5, cy, width - 10, '#d4b47f')
      if (!goods.length)
        text(
          c,
          mode === 'move' ? 'Dùng lại vật tư cũ' : 'Không thu hồi',
          left + width / 2,
          cy + 17,
          14,
          ink,
          false,
          'center',
          width,
        )
      goods.forEach(({ i, qty }, j) => {
        const step = width / goods.length
        const a = left + step * (j + 0.5)
        glyph(c, icons[i], a - 25, cy + 3, 28, f.redraw, ink)
        text(
          c,
          '×' + qty,
          a + 5,
          cy + 18,
          16,
          mode === 'upgrade' && g.stock[i] < qty ? oxide : ink,
          true,
        )
      })
    },
  })
}
