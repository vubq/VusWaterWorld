import { places, storageStackLimit } from '../../game/catalog'
import { personName } from '../../game/crew'
import {
  committed,
  depotPlan,
  depotInventory,
  descriptions,
  icons,
  inventory,
  items,
} from '../../game/inventory'
import { ink, sea, text, rule } from './paint'
import { itemSlot } from './inventorySlots'
import { detailWindow } from './detailWindow'
import type { PaperFrame } from './paperFrame'
import type { HudState, ItemWindow, Rect } from './types'

function details(s: HudState, layer: ItemWindow) {
  const { g } = s,
    { source, item: k, index } = layer
  if (source === 'net') {
    const net = g.scoops.find((n) => n.x === s.station?.x && n.z === s.station?.z)
    const n = net?.items.filter((v) => v.item === k).length ?? 0
    return {
      title: 'Lưới đón vật trôi',
      n,
      summary: n ? 'Trong lưới  ×' + n : 'Đã dỡ khỏi lưới',
      note: 'Hàng được chuyển về kho sau khi dỡ.',
    }
  }
  if (source === 'region') {
    return {
      title: places[g.zone],
      n: undefined,
      summary: s.setup.drift_items[g.zone].includes(k) ? 'Vật tư trôi nổi' : 'Ngoài vùng này',
      note: '',
    }
  }
  if (source === 'pocket') {
    const p = g.people[s.person]
    const { counts, caps, stacks } = inventory(p)
    const n = stacks.find((a) => a.item === k && a.index === index)?.n ?? 0
    return {
      title: 'Túi của ' + personName(p),
      n,
      summary: n ? 'Trong ô  ' + n + ' / ' + caps[k] : 'Đã rời ô này',
      note: p.cargo[k]
        ? 'Cả túi  ×' + counts[k] + '   ·   Đang chuyển  ×' + p.cargo[k]
        : n
          ? k === 3
            ? 'Hồi 50 độ no'
            : k === 4
              ? 'Hồi 34 nước, giữ lại bình rỗng'
              : ''
          : '',
    }
  }
  if (source === 'float') {
    const slot = g.objects.findIndex((o) => o.id === s.floatId)
    const n = slot >= 0 && g.drift[slot] <= g.ticks ? g.objects[slot].goods[k] : 0
    return { title: 'Vật trôi', n, summary: n ? 'Trên biển  ×' + n : 'Không còn trên biển', note: '' }
  }
  const { stacks, counts } = depotInventory(g)
  if (!counts[k] && (k === 3 || k === 4)) {
    const plan = depotPlan(g)
    if (plan.blocked.includes(k))
      return {
        title: 'Kho đồ',
        n: undefined,
        summary: 'Thiếu ô dự trữ',
        note: 'Dùng bớt hàng hoặc lắp kệ kho.',
      }
    return {
      title: 'Kho đồ',
      n: undefined,
      summary: plan.counts[k] ? 'Đang chờ giao' : 'Ô dự trữ trống',
      note: 'Giữ chỗ cho chồng đầu tiên khi hết hàng.',
    }
  }
  const total = counts[k]
  const n = stacks.find((a) => a.item === k && a.index === index)?.n ?? 0
  const slots = stacks.filter((a) => a.item === k).length
  const extra = g.drops.reduce((v, [, , goods]) => v + goods[k], 0)
  const used = committed(g, k)
  return {
    title: 'Kho đồ',
    n,
    summary: n ? 'Trong ô  ' + n + ' / ' + storageStackLimit(k) : 'Ô đã trống',
    note: [
      slots > 1 ? 'Tổng kho  ×' + total + ' (' + slots + ' ô)' : '',
      extra ? 'Bãi tạm  ×' + extra : '',
      used ? 'Đã chuyển đến trạm hoặc công trường  ×' + used : '',
    ]
      .filter(Boolean)
      .join('   ·   '),
  }
}

export function itemWindow(base: PaperFrame, safe: Rect, layer: ItemWindow) {
  const { s, redraw } = base
  const { title, n, summary, note } = details(s, layer)
  const item = layer.item
  const policy =
    layer.source === 'stock' && s.setup.drift_items.some((ids) => ids.includes(item))
      ? s.g.collection[item]
      : undefined
  detailWindow(base, safe, {
    id: 'window-item',
    title: items[item],
    icon: layer.source === 'region' ? 'region' : layer.source === 'float' ? 'hook' : 'bag',
    stamp: [item, title, n, summary, note, policy],
    width: 320,
    height: (note ? 201 : 172) + (policy ? 48 : 0),
    controls: policy
      ? (a) => {
          const title = {
            auto: 'Tự động',
            stop: 'Tạm dừng',
            always: 'Ưu tiên',
            limit: 'Giới hạn',
            reserve: 'Ưu tiên dưới',
          }[policy.mode]
          a.action(
            'edit-rule',
            'Thu gom · ' + title + ('amount' in policy ? ' ' + policy.amount : ''),
            'hook',
            14,
            a.h - 53,
            a.w - 28,
          )
        }
      : undefined,
    draw(c, w) {
      c.save()
      c.translate(16, 59)
      itemSlot(c, 70, redraw, icons[item])
      c.restore()
      text(c, title, 100, 78, 16, sea, true, 'left', w - 116)
      text(c, summary, 100, 105, 18, ink, true, 'left', w - 116)
      rule(c, 16, 134, w - 32)
      text(c, descriptions[item], w / 2, 150, 14, ink, false, 'center', w - 28)
      if (note) text(c, note, w / 2, 177, 14, sea, true, 'center', w - 26)
    },
  })
}
