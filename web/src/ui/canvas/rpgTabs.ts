import type { Person } from '../../game/types'
import { items, icons, equipment, inventory, pocketSize } from '../../game/inventory'
import { personName, personTrait, personXpBonus, rankInfo } from '../../game/crew'
import { condition } from '../../game/condition'
import { itemSlot } from './inventorySlots'
import { Panel } from './rpgFrame'
import { ink, sea, text, meter, medallion, tileFace, rule } from './paint'
export const level = (p: Person, k: number) => Math.floor((Math.sqrt(1 + 0.4 * p.xp[k]) - 1) / 2)
export function stats(a: Panel) {
  const { w, h, person: p } = a
  const short = h < 235
  const values = [p.health, p.hunger, p.thirst, p.stamina, p.mood, p.fatigue, 100 - p.cold, p.injury]
  const gap = (h - 44 - (short ? 21 : 54)) / 4
  a.paint((c) => {
    const [trait, effect] = personTrait(p)
    const xpBonus = personXpBonus(p)
    const rank = rankInfo(p.rank ?? 0)
    const note = xpBonus && rank.code ? effect + ' · +' + xpBonus + '% XP' : effect
    if (!short) {
      a.icon(c, 'star', 17, 14, 22)
      text(c, trait, 34, 15, 15, sea, true, 'left', 112)
      text(c, note, w - 7, 15, 13, ink, false, 'right', w - 140)
      rule(c, 6, 29, w - 12)
    }
    const y0 = short ? 0 : 35
    const cw = w / 2
    values.forEach((v, i) => {
      const x = (i % 2) * cw + 5,
        y = y0 + Math.floor(i / 2) * gap,
        sz = Math.min(28, gap - 2)
      const color = [
        '#d85640',
        '#da8b29',
        '#358cc4',
        '#4da382',
        '#a583bd',
        '#ab7959',
        '#428da2',
        '#bf513e',
      ][i]
      a.icon(
        c,
        ['heart', 'food', 'water', 'hook', 'sun', 'moon', 'temperature', 'bandage'][i],
        x + sz / 2,
        y + gap / 2,
        sz,
      )
      const tx = x + sz + 4
      text(
        c,
        ['Sức khỏe', 'Độ no', 'Nước', 'Thể lực', 'Tinh thần', 'Mệt mỏi', 'Thân nhiệt', 'Thương tích'][i],
        tx,
        y + gap / 2 - 4,
        short ? 12 : 14,
        ink,
        true,
        'left',
        cw - sz - 44,
      )
      text(c, String(v), x + cw - 12, y + gap / 2 - 4, short ? 12 : 15, sea, true, 'right')
      meter(c, tx, y + gap / 2 + 5, cw - sz - 16, v, '#dcc8a1', color, short ? 4 : 7)
    })
    const bottom = h - 44
    const rowH = bottom - y0 - 4 * gap
    for (let i = 0; i < 3; i++) {
      const x = (i * w) / 3
      text(
        c,
        ['Sức mạnh', 'Nhanh nhẹn', 'Khéo tay'][i],
        x + 4,
        bottom - rowH / 2,
        12,
        ink,
        false,
        'left',
        w / 3 - 28,
      )
      text(c, String(p.traits[i]), x + w / 3 - 7, bottom - rowH / 2, 16, sea, true, 'right')
    }
  })
  const bw = Math.min(148, w * 0.48)
  a.paint((c) => {
    const on = condition(p)
    a.icon(c, short ? 'star' : 'heart', 15, h - 22, 22)
    text(
      c,
      short && on === 'Khỏe mạnh' ? personTrait(p)[0] : on,
      32,
      h - 21,
      15,
      sea,
      true,
      'left',
      w - bw - 36,
    )
  })
  a.action(
    'recall',
    p.returning ? 'Đang về' : 'Gọi về',
    'hook',
    w - bw,
    h - 44,
    bw,
    p.returning,
    !p.health,
  )
}
export function pocket(a: Panel) {
  const { w, h, person: p } = a
  const { stacks, weight, limit } = inventory(p)
  // Also show surplus stacks from pre-lock saves until the carrier unloads.
  const cols = h >= 214 && stacks.length <= pocketSize ? 2 : 4
  const rows = Math.ceil(Math.max(pocketSize, stacks.length) / cols)
  const gap = w < 300 ? 5 : 8
  const side = Math.floor(
    Math.min(90, (w - gap * (cols - 1)) / cols, (h - 42 - gap * (rows - 1)) / rows),
  )
  const gridW = (side + gap) * cols - gap,
    gridH = (side + gap) * rows - gap
  const left = (w - gridW) / 2,
    top = Math.floor((h - gridH + 32) / 2)
  a.paint((c) => {
    const y = top - 18
    a.icon(c, 'bag', left + 12, y, 23)
    text(c, stacks.length + ' / ' + pocketSize, left + 28, y + 1, 16, sea, true)
    text(c, 'Tải  ' + weight + ' / ' + limit, w - left, y + 1, 15, ink, true, 'right')
  })
  for (let j = 0; j < rows * cols; j++) {
    const x = left + (j % cols) * (side + gap),
      y = top + Math.floor(j / cols) * (side + gap)
    const stack = stacks[j]
    if (!stack) {
      a.paint((c) => {
        c.save()
        c.translate(x, y)
        itemSlot(c, side, a.redraw)
        c.restore()
      })
      continue
    }
    const { item, n, index } = stack
    const legacy = item < 0
    a.button(
      legacy ? 'found' : 'cargo' + item + '-' + index,
      legacy ? equipment[p.found!] + ' · Đã khóa' : items[item] + ' ×' + n,
      x,
      y,
      side,
      side,
      (c) => itemSlot(c, side, a.redraw, legacy ? 'bag' : icons[item], n),
      legacy,
    )
  }
}
export function skills(a: Panel) {
  const { s, w, h, person: p } = a,
    k = s.chosenSkill,
    spec = s.setup.professions.find((q) => q.id === k)!,
    l = level(p, k),
    b = p.branches[k]
  const compact = h < 198
  const count = s.setup.professions.length
  s.setup.professions.forEach(({ name, icon, id }, i) => {
    const cw = w / count
    a.button('skill' + id, name, i * cw, 0, cw, 44, (c) => {
      tileFace(c, 2, 2, cw - 4, 39, { active: k === id })
      a.icon(c, icon, 20, 21, 26)
      if (cw >= 118) text(c, name, 37, 22, 14, ink, true, 'left', cw - 66)
      text(c, String(level(p, id)), cw - 12, 22, 16, sea, true, 'right')
    })
  })
  const base = l * (l + 1) * 10,
    target = (l + 1) * (l + 2) * 10
  const top = compact ? 44 : 80
  if (compact)
    a.paint((c) =>
      meter(c, 5, 39, w - 10, (100 * (p.xp[k] - base)) / (target - base), '#dec597', sea, 4),
    )
  if (!compact)
    a.paint((c) => {
      text(
        c,
        (w / count < 118 ? spec.name + '  ·  ' : '') +
          'Cấp ' +
          l +
          '  ·  +' +
          Math.floor((80 * l) / (l + 10)) +
          '%',
        6,
        56,
        15,
        sea,
        true,
      )
      text(c, p.xp[k] + ' / ' + target + ' XP', w - 6, 56, 13, ink, true, 'right')
      meter(c, 6, 68, w - 12, (100 * (p.xp[k] - base)) / (target - base), '#dec597', sea, 6)
    })
  const talentH = h - top - 44
  for (let j = 1; j <= 3; j++) {
    const chosen = b === j || (j === 1 && b > 0) || (j > 1 && b === j + 2)
    const up = j > 1 && b === j,
      gate = j === 1 ? 5 : up ? 15 : 10
    const other = j > 1 && b >= 2 && !chosen
    const locked = l < gate || (j > 1 && b !== 1 && !up) || (j === 1 && b !== 0)
    const status = up
      ? 'Nâng 15'
      : chosen
        ? 'Đã học'
        : other
          ? 'Khác nhánh'
          : l >= gate && !locked
            ? 'Học ngay'
            : 'Cấp ' + gate
    const cw = w / 3
    a.button(
      'learn' + j,
      spec.benefits[j - 1] + ' · ' + status,
      (j - 1) * cw,
      top,
      cw,
      talentH,
      (c) => {
        const big = talentH >= 83,
          sz = Math.min(39, talentH - 48)
        tileFace(c, 2, 3, cw - 4, talentH - 6, { active: chosen, warm: !locked })
        if (big)
          a.icon(c, [spec.icon, 'star', k === 0 ? 'heart' : icons[0]][j - 1], cw / 2, sz / 2 + 7, sz)
        text(
          c,
          spec.talents[j - 1],
          cw / 2,
          big ? sz + 16 : talentH * 0.36,
          13,
          ink,
          true,
          'center',
          cw - 12,
        )
        text(
          c,
          status,
          cw / 2,
          big ? sz + 32 : talentH * 0.66,
          12,
          locked ? ink : sea,
          true,
          'center',
          cw - 10,
        )
        if (talentH > 113) {
          const words = spec.benefits[j - 1].split(' ')
          const half = words.length > 4 ? Math.ceil(words.length / 2) : words.length
          text(
            c,
            words.slice(0, half).join(' '),
            cw / 2,
            talentH - (words.length > half ? 29 : 21),
            12,
            ink,
            false,
            'center',
            cw - 12,
          )
          text(c, words.slice(half).join(' '), cw / 2, talentH - 15, 12, ink, false, 'center', cw - 12)
        }
      },
      locked || !p.health,
    )
  }
  const bw = w / 2
  a.action('jobs', 'Phân việc', 'team', 0, h - 44, bw, false, !p.health)
  a.action(
    'job' + k,
    p.job === k ? 'Nghề chính' : 'Ưu tiên nghề',
    'star',
    w - bw,
    h - 44,
    bw,
    p.job === k,
    !p.health,
  )
}
export function social(a: Panel) {
  const { s, w, h, person: p } = a
  const others = s.g.people.filter((q) => q.id !== p.id)
  const compact = h < 212
  const perPage = Math.max(2, Math.min(3, Math.floor(w / 92)))
  const pages = Math.max(1, Math.ceil(others.length / perPage))
  const page = Math.min(s.mentorPage, pages - 1)
  const shown = others.slice(page * perPage, (page + 1) * perPage)
  a.action(
    'jobs',
    'Phân việc · Ca ' + ['linh hoạt', 'ngày', 'đêm'][p.shift],
    p.shift === 2 ? 'moon' : 'sun',
    0,
    0,
    w,
    false,
    !p.health,
  )
  const paged = pages > 1
  const headerY = paged ? 66 : 57
  if (paged) {
    a.button(
      'mentor-prev',
      'Người hướng dẫn trước',
      0,
      46,
      44,
      44,
      (c) => {
        tileFace(c, 2, 4, 40, 36, { warm: page > 0 }, 8)
        text(c, '‹', 22, 23, 20, ink, true, 'center')
      },
      page <= 0,
    )
    a.button(
      'mentor-next',
      'Người hướng dẫn tiếp',
      w - 44,
      46,
      44,
      44,
      (c) => {
        tileFace(c, 2, 4, 40, 36, { warm: page < pages - 1 }, 8)
        text(c, '›', 22, 23, 20, ink, true, 'center')
      },
      page >= pages - 1,
    )
  }
  a.paint((c) => {
    text(
      c,
      paged ? 'Người hướng dẫn  ' + (page + 1) + '/' + pages : 'Người hướng dẫn',
      w / 2,
      headerY,
      14,
      sea,
      true,
      'center',
      paged ? w - 96 : w - 12,
    )
    if (!compact && p.memory) text(c, p.memory, w / 2, h - 14, 14, ink, false, 'center', w - 6)
  })
  const topY = paged ? 92 : 69
  const ch = h - topY - (compact ? 0 : 28),
    cols = paged ? perPage : Math.max(1, shown.length),
    cw = w / cols
  shown.forEach((other, i) => {
    const { id, health } = other
    const name = personName(other)
    a.button(
      'mentor' + id,
      name,
      i * cw,
      topY,
      cw,
      ch,
      (c) => {
        const r = Math.min(34, (ch - 49) / 2)
        tileFace(c, 3, 2, cw - 6, ch - 4, { active: p.mentor === id })
        if (r >= 15) medallion(c, other, condition(other), cw / 2, r + 7, r, a.redraw)
        text(c, (id === p.mentor ? '✓ ' : '') + name, cw / 2, ch - 26, 14.5, ink, true, 'center', cw - 12)
        text(c, 'Tin cậy ' + (p.trust[id] ?? 0), cw / 2, ch - 12, 12, sea, true, 'center')
      },
      !health || !p.health,
    )
  })
}
