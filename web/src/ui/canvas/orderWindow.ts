import type { Action, CollectionRule } from '../../game/types'
import { personName } from '../../game/crew'
import { items, icons } from '../../game/inventory'
import { detailWindow } from './detailWindow'
import { itemSlot } from './inventorySlots'
import { dot, enamel, ink, pale, sea, text, tileFace, rule } from './paint'
import type { PaperFrame } from './paperFrame'
import type { Panel } from './rpgFrame'
import type { HudState, OrderWindow, Rect } from './types'

const levels = ['Tắt', 'Thấp', 'Vừa', 'Cao']
const modes = ['auto', 'stop', 'limit', 'reserve', 'always'] as const
const names = ['Tự động', 'Dừng', 'Giới hạn', 'Dự trữ', 'Ưu tiên']
const symbols = ['hook', 'close', 'bag', 'reserve', 'star']
const shifts = ['Linh hoạt', 'Ca ngày', 'Ca đêm']
const instructions = {
  auto: 'Chọn theo nhu cầu của bè',
  stop: 'Ngừng vớt loại này',
  limit: 'Ngừng vớt khi đủ',
  reserve: 'Ưu tiên khi ít hơn',
  always: 'Luôn ưu tiên vớt',
}

function option(
  a: Panel,
  key: string,
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
  selected: boolean,
  icon?: string,
  disabled = false,
) {
  a.button(
    key,
    label,
    x,
    y,
    w,
    h,
    (c) => {
      if (selected) enamel(c, 2, 3, w - 4, h - 6, 9)
      else tileFace(c, 2, 3, w - 4, h - 6, {}, 9)
      const color = selected ? pale : ink
      if (icon) a.icon(c, icon, w / 2, h * 0.34, Math.min(26, h * 0.44))
      if (selected) {
        dot(c, w - 9, 9, 5, ink)
        dot(c, w - 9, 9, 3.6, '#ffcf66')
      }
      text(c, label, w / 2, icon ? h * 0.73 : h / 2 + 1, icon ? 13 : 14, color, true, 'center', w - 9)
    },
    disabled,
  )
}

function jobs(a: Panel, page = 0) {
  const { s, w, person: p, h } = a
  const short = h < 350
  const cell = (w - 24) / 3
  shifts.forEach((name, i) =>
    option(a, 'schedule' + i, name, 12 + i * cell, 53, cell, 44, p.shift === i, undefined, !p.health),
  )
  if (!short)
    a.paint((c) => {
      text(
        c,
        ['Tự nghỉ khi mệt', '06:00 – 22:00', '16:00 – 08:00'][p.shift],
        w / 2,
        109,
        14,
        sea,
        true,
        'center',
      )
      rule(c, 16, 122, w - 32)
    })
  const start = Math.min(106, w - 12 - 4 * 45)
  const cw = (w - start - 12) / 4
  const split = h < 284
  const startAt = split ? page * 2 : 0
  if (split) {
    option(
      a,
      'jobs-page',
      page ? '‹  Thu gom · Xây dựng' : 'Chế tác · Bếp nước  ›',
      12,
      h - 51,
      w - 24,
      44,
      false,
    )
  }
  s.setup.professions
    .slice(startAt, split ? startAt + 2 : undefined)
    .forEach(({ id, name, icon }, i) => {
      const y = short ? 98 + i * 44 : 128 + i * 48
      a.paint((c) => {
        a.icon(c, icon, 28, y + 22, 24)
        text(c, name, 44, y + 23, 14, ink, true, 'left', start - 46)
      })
      levels.forEach((label, level) =>
        option(
          a,
          'priority-' + id + '-' + level,
          label,
          start + cw * level,
          y,
          cw,
          44,
          p.priorities[id] === level,
          undefined,
          !p.health,
        ),
      )
    })
  if (!short)
    a.paint((c) =>
      text(c, 'Giao đích danh được ưu tiên hơn', w / 2, h - 20, 13, sea, false, 'center', w - 29),
    )
}

function catalog(a: Panel) {
  const { s, w, h } = a
  const cols = Math.max(4, Math.ceil(new Set(s.setup.drift_items.flat()).size / 3)),
    cw = (w - 24) / cols,
    ch = (h - 68) / 3
  const available = new Set(s.setup.drift_items.flat())
  Array.from(available)
    .sort((a, b) => a - b)
    .forEach((k, i) => {
      const mode = s.g.collection[k].mode
      a.button(
        'policy' + k,
        items[k] + ' · ' + names[modes.indexOf(mode)],
        12 + (i % cols) * cw,
        55 + Math.floor(i / cols) * ch,
        cw,
        ch,
        (c) => {
          const side = Math.min(cw, ch) - 5
          c.translate((cw - side) / 2, (ch - side) / 2)
          itemSlot(c, side, a.redraw, icons[k])
          if (mode !== 'auto') {
            dot(c, side - 8, side - 8, 11, ink)
            dot(c, side - 8, side - 8, 10, '#ffe1a0')
            a.icon(c, symbols[modes.indexOf(mode)], side - 8, side - 8, 16)
          }
        },
      )
    })
}

type Draft = Extract<OrderWindow, { kind: 'rule' }>
function asRule({ mode, amount }: Draft): CollectionRule {
  return mode === 'limit' || mode === 'reserve' ? { mode, amount } : { mode }
}

function editor(a: Panel, draft: Draft) {
  const { w, h, s } = a
  const { mode, amount, item } = draft
  const value = asRule(draft)
  const current = s.g.collection[item]
  const saved = current.mode === mode && (!('amount' in current) || current.amount === amount)
  const ch = h < 282 ? 50 : 62
  const cw = (w - 20) / 5
  const top = h - ch - 110
  const count = [...s.g.stock, ...s.g.extra][item]
  a.paint((c) => {
    const mid = (50 + top) / 2
    a.icon(c, icons[item], 41, mid, Math.min(48, top - 53))
    text(c, 'Trong kho  ×' + count, 75, mid - 9, 14, sea, true)
    text(c, instructions[mode], 75, mid + 10, 15, ink, true, 'left', w - 88)
  })
  modes.forEach((m, i) =>
    option(a, 'mode-' + m, names[i], 10 + cw * i, top, cw, ch, mode === m, symbols[i]),
  )
  const y = h - 106
  if ('amount' in value) {
    const step = Math.min(56, (w - 76) / 4)
    ;[-10, -1, 1, 10].forEach((n, i) => {
      option(
        a,
        'delta' + n,
        (n > 0 ? '+' : '') + n,
        i < 2 ? 12 + i * step : w - 12 - (4 - i) * step,
        y,
        step,
        46,
        false,
        undefined,
        n < 0 ? amount <= 1 : amount >= 999,
      )
    })
    a.paint((c) => text(c, String(amount), w / 2, y + 24, 21, sea, true, 'center'))
  } else {
    a.paint((c) => {
      rule(c, 25, y + 21, w - 50)
      dot(c, w / 2, y + 21, 15, '#f6e5b6')
      a.icon(c, symbols[modes.indexOf(mode)], w / 2, y + 21, 23)
    })
  }
  a.action('save-rule', saved ? 'Đang áp dụng' : 'Áp dụng', 'check', 14, h - 55, w - 28, !saved, saved)
}

export function orderWindow(base: PaperFrame, safe: Rect, layer: OrderWindow) {
  const { s } = base
  const person = s.g.people[s.person]
  const work = layer.kind === 'jobs'
  const edit = layer.kind === 'rule'
  detailWindow(base, safe, {
    id: 'window-' + layer.kind,
    title: edit ? items[layer.item] : work ? 'Phân việc · ' + personName(person) : 'Thu gom',
    icon: work ? 'team' : 'hook',
    width: work ? 380 : 348,
    height: Math.min(safe.h, work ? 356 : edit ? 292 : 278),
    stamp: work
      ? [layer, person.priorities, person.shift, person.health]
      : [layer, s.g.collection, s.g.stock, s.g.extra],
    draw() {},
    controls(a) {
      if (edit) editor(a, layer)
      else if (work) jobs(a, layer.page)
      else catalog(a)
    },
  })
}

// Only Apply sends a collection order. Dismiss always discards the local draft.
export function orderInput(s: HudState, key: string, send: (a: Action) => void) {
  const top = s.layers.at(-1)
  if (
    !top &&
    ((key === 'jobs' && s.panel === 'character') || (key === 'policies' && s.panel === 'bag'))
  ) {
    s.layers.push({ kind: key, returnFocus: key })
    return 'open'
  }
  if (top?.kind === 'jobs') {
    if (key === 'jobs-page') {
      top.page = top.page ? 0 : 1
      return 'click'
    }
    const priority = /^priority-(\d+)-([0-3])$/.exec(key)
    if (priority)
      send({ type: 'job_priority', person: s.person, skill: +priority[1], level: +priority[2] })
    else if (/^schedule[0-2]$/.test(key))
      send({ type: 'shift', person: s.person, shift: Number(key.slice(-1)) })
    else return
    return 'sent'
  }
  if (top?.kind === 'rule') {
    const mode = modes.find((m) => key === 'mode-' + m)
    if (mode) top.mode = mode
    else if (/^delta-?1(0)?$/.test(key))
      top.amount = Math.min(999, Math.max(1, top.amount + Number(key.slice(5))))
    else if (key === 'save-rule') {
      send({ type: 'collection', item: top.item, rule: asRule(top) })
      return 'sent'
    } else return
    return 'click'
  }
  const item =
    top?.kind === 'item' && top.source === 'stock' && key === 'edit-rule'
      ? top.item
      : top?.kind === 'policies' && /^policy\d+$/.test(key)
        ? Number(key.slice(6))
        : -1
  if (item < 0 || !s.setup.drift_items.some((ids) => ids.includes(item))) return
  const rule = s.g.collection[item]
  s.layers.push({
    kind: 'rule',
    item,
    mode: rule.mode,
    amount: 'amount' in rule ? rule.amount : 15,
    returnFocus: key,
  })
  return 'open'
}
