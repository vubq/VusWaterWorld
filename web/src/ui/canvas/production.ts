import { plans } from '../../game/buildCatalog'
import { hasCell, structures } from '../../game/catalog'
import { personName } from '../../game/crew'
import { depotPlan, occupiedSlots, provisions } from '../../game/inventory'
import { condition } from '../../game/condition'
import { icons, items } from '../../game/materials'
import type { Action, Production, Recipe } from '../../game/types'
import { detailWindow } from './detailWindow'
import { itemSlot } from './inventorySlots'
import type { PaperFrame } from './paperFrame'
import {
  dot,
  glyph,
  heading,
  ink,
  medallion,
  meter,
  oxide,
  pale,
  paper,
  sea,
  text,
  tileFace,
  woodFrame,
} from './paint'
import { Panel } from './rpgFrame'
import type { HudState, RecipeWindow, Rect } from './types'

function current(s: HudState) {
  return s.g.production.find((o) => o.x === s.station?.x && o.z === s.station.z)
}
function needs(r: Recipe, n: number) {
  const bill = r.input == null ? [] : [[r.input, Math.ceil(n / r.batch)]]
  if (r.unit != null) bill.push([r.unit, n])
  return bill
}
function status(s: HudState, o: Production) {
  if (o.delivery !== null) return personName(s.g.people[o.delivery]) + ' · Giao thành phẩm'
  if (o.paused) return 'Đang tạm dừng'
  if (o.worker !== null) return personName(s.g.people[o.worker]) + ' · ' + s.g.people[o.worker].reason
  if (!o.loaded) {
    const stock = [...s.g.stock, ...s.g.extra]
    const size = Math.min(o.quantity - o.completed, o.recipe.batch)
    const bill = needs(o.recipe, size)
    const missing = bill.find(([i, n]) => stock[i] < n)
    if (missing) return 'Chờ ' + items[missing[0]].toLowerCase()
    // Match the depot reservation for this batch and the other active trays.
    const { counts, capacity } = depotPlan(s.g)
    const waterFirst = o.recipe.item === 4 && !counts[4] && !counts[3]
    for (const [item, n] of bill) counts[item] -= n
    counts[o.recipe.item] += size
    if (o.recipe.byproduct != null) counts[o.recipe.byproduct] += size
    const used = occupiedSlots(counts)
    if (used > capacity) return 'Kho hết chỗ'
    if (used + provisions.filter((k) => !counts[k]).length > capacity + Number(waterFirst))
      return 'Kho giữ ô dự trữ'
  }
  if (s.g.people.every((p) => !p.health || !p.priorities[o.recipe.skill]) && o.assigned === null)
    return 'Chưa bật nghề'
  return o.assigned === null ? 'Chờ người nhận việc' : 'Chờ ' + personName(s.g.people[o.assigned])
}
const progress = (o: Production) =>
  Math.floor((100 * (o.completed * o.recipe.work + o.work)) / (o.quantity * o.recipe.work))

export function stationInput(s: HudState, key: string, send: (a: Action) => void) {
  if (!s.station) return false
  const { x, z, kind } = s.station
  const top = s.layers.at(-1)
  const o = current(s)
  if (!top && /^recipe\d+$/.test(key)) {
    const item = Number(key.slice(6))
    const recipe = s.setup.recipes.find((r) => r.item === item && r.station === kind)
    if (!recipe || (o && o.recipe.item !== item)) return false
    s.layers.push({
      kind: 'recipe',
      returnFocus: key,
      item,
      quantity: recipe.batch,
      person: null,
      confirm: false,
    })
    if (s.focus) s.focus = 'dismiss'
    return true
  }
  if (top?.kind !== 'recipe') return false
  if (top.confirm) {
    if (key === 'discard' && o) send({ type: 'cancel_production', x, z })
    else if (['keep', 'back', 'dismiss', 'close'].includes(key)) top.confirm = false
    else return false
  } else if (key === 'op-prev' || key === 'op-next') {
    const perPage = s.g.people.length > 3 ? 2 : 3
    const pages = Math.max(1, Math.ceil(s.g.people.length / perPage))
    s.opPage = (s.opPage + (key === 'op-next' ? 1 : pages - 1)) % pages
  } else if (key === 'operator-auto' || /^operator\d+$/.test(key)) {
    const person = key === 'operator-auto' ? null : Number(key.slice(8))
    if (person !== null && !s.g.people[person]) return false
    if (o) send({ type: 'assign_production', x, z, person })
    else top.person = person
  } else if (!o && (key === 'less' || key === 'more')) {
    top.quantity = Math.max(1, Math.min(99, top.quantity + (key === 'more' ? 1 : -1)))
  } else if (!o && key === 'produce') {
    send({ type: 'produce', x, z, item: top.item, quantity: top.quantity, person: top.person })
  } else if (o && key === 'toggle-run') send({ type: 'pause_production', x, z, paused: !o.paused })
  else if (o && key === 'stop-run') top.confirm = true
  else return false
  return true
}

export function stationPanel(f: PaperFrame, safe: Rect, side: boolean) {
  const { s, redraw } = f
  const { kind } = s.station!
  const o = current(s)
  const net = s.g.scoops.find((n) => n.x === s.station?.x && n.z === s.station?.z)
  const recipes = s.setup.recipes.filter((r) => r.station === kind)
  const w = Math.min(368, safe.w),
    h = Math.min(o || net ? 218 : 186, safe.h)
  const x = side ? safe.x + safe.w - w : Math.round(safe.x + (safe.w - w) / 2)
  f.frame.bottomAnchored = f.h > f.w || f.h < 480
  const y = f.frame.bottomAnchored ? safe.y + safe.h - h : Math.round(safe.y + (safe.h - h) / 2)
  const name = structures[kind],
    icon = plans[kind].icon
  f.frame.page = { title: name, icon, rows: [] }
  f.hit('close', 'Trở về bè', 0, 0, f.w, f.h, false, 'shield')
  f.hit('', name, x, y, w, h, false, 'shield')
  const a = new Panel(f, { x, y, w, h })
  const end = net && hasCell(s.g.turned, net.x, net.z)
  const rim = net && (end ? net.x : net.z)
  const recessed =
    rim && s.g.buildings.some(([k, x, z]) => k === 0 && (end ? x : z) * Math.sign(rim) > Math.abs(rim))
  const unloading = net?.worker != null ? s.g.people[net.worker] : null
  const store = net ? depotPlan(s.g) : null
  const blocked =
    net && store && net.items.length > 0 && net.items.every(({ item }) => !store.canStore(item))
  const disabled = net && net.items.length > 0 && s.g.people.every((p) => !p.health || !p.priorities[0])
  const msg = net
    ? unloading
      ? personName(unloading) + ' · ' + unloading.reason
      : blocked
        ? store.protectedItems.length
          ? 'Kho giữ ô dự trữ'
          : 'Kho hết chỗ'
        : disabled
          ? 'Chưa bật Thu gom'
          : net.items.length === 4
            ? 'Đầy · Chờ dỡ hàng'
            : recessed
              ? 'Sàn nhô ra · Khó đón hàng'
              : net.items.length
                ? 'Chờ người thu gom'
                : 'Chờ vật chạm lưới'
    : o
      ? status(s, o)
      : kind === 6
        ? 'Tối đa 3 bình mỗi mẻ'
        : kind === 8
          ? 'Tối đa 2 cá mỗi mẻ'
          : kind === 7
            ? 'Chọn cá để đặt lệnh'
            : 'Chọn món cần làm'
  a.paint((c) => {
    woodFrame(c, 1, 1, w - 2, h - 2, 14, paper)
    heading(c, w, 49, icon, name, w - 108, redraw)
    if (net) {
      const loading = net.items[0]?.work ?? 0
      meter(
        c,
        20,
        h - 54,
        w - 94,
        loading ? Math.floor(loading / 3) : net.items.length * 25,
        '#93694c',
        sea,
        9,
      )
      text(
        c,
        loading ? Math.floor(loading / 3) + '%' : net.items.length + ' / 4',
        w - 16,
        h - 49,
        15,
        sea,
        true,
        'right',
        52,
      )
    }
    if (o) {
      meter(c, 20, h - 54, w - 94, progress(o), '#93694c', sea, 9)
      text(c, progress(o) + '%', w - 16, h - 49, 15, sea, true, 'right', 52)
    }
    text(c, msg, w / 2, h - 23, 15, o?.paused ? oxide : sea, true, 'center', w - 34)
  })
  a.button('close', 'Đóng', w - 52, 3, 48, 46, (c) => {
    dot(c, 24, 23, 17, ink)
    dot(c, 24, 23, 15, '#be482d')
    glyph(c, 'close', 13, 12, 22, redraw, pale)
  })
  const slots = net ? 4 : Math.max(3, recipes.length)
  const spacing = slots > 3 ? 6 : 12
  const sideLen = Math.min(78, (w - 24 - (slots - 1) * spacing) / slots, h - (o || net ? 129 : 101))
  const gap = sideLen + spacing
  if (net)
    for (let i = 0; i < 4; i++) {
      const bx = (w - sideLen) / 2 + (i - 1.5) * gap
      const k = net.items[i]?.item
      if (k == null)
        a.paint((c) => {
          c.save()
          c.translate(bx, 61)
          itemSlot(c, sideLen, redraw)
          c.restore()
        })
      else
        a.button('netItem' + k + '-' + i, items[k], bx, 61, sideLen, sideLen, (c) =>
          itemSlot(c, sideLen, redraw, icons[k]),
        )
    }
  recipes.forEach((r, i) => {
    const active = o?.recipe.item === r.item
    const bx = (w - sideLen) / 2 + (i - (recipes.length - 1) / 2) * gap
    a.button(
      'recipe' + r.item,
      items[r.item],
      bx,
      61,
      sideLen,
      sideLen,
      (c) => {
        if (active) tileFace(c, -4, -4, sideLen + 8, sideLen + 8, { active: true })
        if (o && !active) c.globalAlpha = 0.4
        itemSlot(c, sideLen, redraw, icons[r.item], active ? o.quantity - o.completed : undefined)
      },
      !!o && !active,
    )
  })
  a.finish('station', [kind, msg, o, net])
  f.frame.tabKeys = f.frame.hits.filter((h) => !h.kind && !h.disabled).map((h) => h.key)
}

export function recipeWindow(f: PaperFrame, safe: Rect, layer: RecipeWindow) {
  const { s } = f
  const o = current(s)
  const r =
    o?.recipe ?? s.setup.recipes.find((r) => r.item === layer.item && r.station === s.station?.kind)!
  const stock = [...s.g.stock, ...s.g.extra]
  const n = o?.quantity ?? layer.quantity
  const msg = o ? status(s, o) : ''
  const person = o ? o.assigned : layer.person
  const confirm = !!o && layer.confirm
  detailWindow(f, safe, {
    id: 'window-recipe',
    title: items[r.item],
    icon: icons[r.item],
    width: 350,
    height: Math.min(safe.h, confirm ? 218 : 310),
    stamp: [layer, o, stock, msg, s.opPage, s.g.people.map((p) => [p.id, condition(p), p.health > 0])],
    draw() {},
    controls(a) {
      const { w, h } = a
      const half = (w - 24) / 2
      if (confirm) {
        a.paint((c) => {
          text(c, 'Hủy phần chưa làm?', w / 2, 83, 18, oxide, true, 'center', w - 28)
          text(c, 'Giữ thành phẩm và vật tư chưa dùng.', w / 2, 116, 14, ink, false, 'center', w - 28)
        })
        a.action('keep', 'Giữ lệnh', 'back', 12, h - 58, half, true)
        a.action('discard', 'Hủy lệnh', 'trash', 12 + half, h - 58, half)
        return
      }
      const compact = h < 290
      const crewY = h - 105
      const middle = (crewY + 54) / 2
      if (o) {
        const pct = progress(o)
        const total = o.completed + (o.delivery !== null ? Math.min(r.batch, n - o.completed) : o.tray)
        a.paint((c) => {
          text(c, 'Đã làm  ' + total + ' / ' + n, 16, 71, 16, ink, true)
          text(c, pct + '%', w - 16, 71, 17, sea, true, 'right')
          meter(c, 16, 88, w - 32, pct, '#a7764c', sea, 11)
          text(c, msg, w / 2, middle + 12, 16, sea, true, 'center', w - 30)
          if (!compact)
            text(
              c,
              'Vào kho  ' + o.completed + ' / ' + n,
              w / 2,
              middle + 36,
              14,
              ink,
              true,
              'center',
              w - 28,
            )
        })
        a.action(
          'toggle-run',
          o.paused ? 'Tiếp tục' : 'Tạm dừng',
          o.paused ? 'play' : 'pause',
          12,
          h - 55,
          half,
          true,
        )
        a.action('stop-run', 'Hủy lệnh', 'trash', 12 + half, h - 55, half)
      } else {
        const top = compact ? 50 : 58
        for (const dir of [-1, 1]) {
          const key = dir < 0 ? 'less' : 'more'
          a.button(
            key,
            dir < 0 ? 'Giảm số lượng' : 'Tăng số lượng',
            w / 2 + dir * 74 - 23,
            top,
            46,
            44,
            (c) => {
              tileFace(c, 2, 3, 42, 38, { warm: true })
              text(c, dir < 0 ? '−' : '+', 23, 23, 24, ink, true, 'center')
            },
            dir < 0 ? n === 1 : n === 99,
          )
        }
        const bill = needs(r, n)
        a.paint((c) => {
          text(c, String(n), w / 2, top + 23, 24, sea, true, 'center')
          if (!bill.length)
            text(c, 'Dùng mồi gỗ có sẵn trên giá', w / 2, top + 63, 15, ink, true, 'center', w - 30)
          const col = (w - 26) / Math.max(1, bill.length)
          bill.forEach(([k, num], i) => {
            const cx = 13 + col * (i + 0.5),
              cy = top + (compact ? 61 : 71)
            const lack = stock[k] < num
            a.icon(c, icons[k], cx - 33, cy, compact ? 27 : 35)
            text(
              c,
              stock[k] + ' / ' + num,
              cx + 16,
              cy + 1,
              16,
              lack ? oxide : ink,
              true,
              'center',
              col - 52,
            )
            if (!compact && r.unit != null)
              text(c, items[k], cx, cy + 27, 13, ink, true, 'center', col - 6)
          })
          text(
            c,
            (r.byproduct != null
              ? '+' + n + ' ' + items[r.byproduct] + ' · '
              : r.unit != null
                ? Math.ceil(n / r.batch) + ' mẻ · '
                : r.input == null
                  ? 'Thu gom · '
                  : items[r.input] + ' · ') +
              n * r.work +
              ' công',
            w / 2,
            crewY - 13,
            14,
            sea,
            true,
            'center',
            w - 24,
          )
        })
        a.action(
          'produce',
          r.station === 6
            ? 'Đun ' + n + ' bình'
            : r.station === 7
              ? 'Câu ' + n + ' cá'
              : r.station === 8
                ? 'Nấu ' + n + ' phần'
                : 'Làm ' + n + ' món',
          'play',
          12,
          h - 55,
          w - 24,
          true,
        )
      }
      const paged = s.g.people.length > 3
      const perPage = paged ? 2 : 3
      const pages = Math.max(1, Math.ceil(s.g.people.length / perPage))
      const page = s.opPage % pages
      const shown = s.g.people.slice(page * perPage, (page + 1) * perPage)
      const pagerW = paged ? 44 : 0
      const slotsCount = shown.length + 1
      const innerW = w - 28 - pagerW * 2
      const step = innerW / slotsCount
      if (paged) {
        a.button('op-prev', 'Thành viên trước', 14, crewY, 44, 46, (c) => {
          tileFace(c, 2, 4, 40, 38, { warm: true }, 8)
          text(c, '‹', 22, 24, 20, ink, true, 'center')
        })
        a.button('op-next', 'Thành viên tiếp', w - 58, crewY, 44, 46, (c) => {
          tileFace(c, 2, 4, 40, 38, { warm: true }, 8)
          text(c, '›', 22, 24, 20, ink, true, 'center')
        })
      }
      shown.forEach((p, idx) => {
        const selected = p.id === person
        const label = personName(p)
        a.button(
          'operator' + p.id,
          label,
          14 + pagerW + idx * step,
          crewY,
          step,
          46,
          (c) => {
            const cx = step / 2
            if (selected) dot(c, cx, 23, 22, sea)
            medallion(c, p, condition(p), cx, 23, 18, a.redraw)
            if (selected) {
              dot(c, cx + 14, 36, 8, sea)
              glyph(c, 'check', cx + 7, 29, 14, a.redraw, pale)
            }
          },
          !p.health,
        )
      })
      const autoSelected = person === null
      a.button(
        'operator-auto',
        'Tự chọn',
        14 + pagerW + shown.length * step,
        crewY,
        step,
        46,
        (c) => {
          const cx = step / 2
          if (autoSelected) dot(c, cx, 23, 22, sea)
          else dot(c, cx, 23, 21, '#e3bb82')
          text(c, 'Tự', cx, 17, 12, autoSelected ? pale : ink, true, 'center')
          text(c, 'chọn', cx, 29, 12, autoSelected ? pale : ink, true, 'center')
          if (autoSelected) {
            dot(c, cx + 14, 36, 8, sea)
            glyph(c, 'check', cx + 7, 29, 14, a.redraw, pale)
          }
        },
        false,
      )
    },
  })
}
