import { inGroup, plans } from '../../game/buildCatalog'
import { places, structures, techs } from '../../game/catalog'
import { canAfford } from '../../game/placement'
import { percent, siteKey } from '../../game/sites'
import { day } from '../../game/time'
import type { Game } from '../../game/types'
import type { Chip, HudState, Page, Row } from './types'
import { colonyPage } from './colony'
import { depotPlan, depotInventory, items, icons } from '../../game/inventory'
import { workStatus, cellName } from './worksite'

const technologyIcons = ['', '', 'science']
const titles: Record<string, [string, string]> = {
  build: ['Xây dựng', 'build'],
  bag: ['Kho đồ', 'bag'],
  station: ['Sản xuất', 'crafting'],
  depot: ['Kho đồ', 'bag'],
  team: ['Thành viên', 'team'],
  science: ['Nghiên cứu', 'science'],
  region: ['Vùng biển', 'region'],
  settings: ['Cài đặt', 'settings'],
  restart: ['Chơi lại', 'settings'],
  end: ['Hành trình khép lại', 'log'],
}

const card = (panel: string, rows: Row[], headerChip?: Chip, subtitle?: string): Page => ({
  title: titles[panel][0],
  icon: titles[panel][1],
  headerChip,
  subtitle,
  rows,
})

function costChips(g: Game, cost: number[]): Chip[] {
  return cost.flatMap((n, i) =>
    n
      ? [
          {
            icon: icons[i],
            text: g.stock[i] + '/' + n,
            danger: g.stock[i] < n,
          },
        ]
      : [],
  )
}

function build({ g, setup, buildGroup }: HudState): Page {
  const rows: Row[] = setup.buildable
    .filter((i) => inGroup(i, buildGroup))
    .map((i) => ({
      title: structures[i],
      key: 'plan' + i,
      icon: plans[i]?.icon ?? 'build',
      layout: 'build-grid',
    }))
  while (rows.length % 4) rows.push({ title: '', layout: 'build-grid' })
  const sites = g.sites.filter((site) => inGroup(site.kind, buildGroup))
  if (sites.length) {
    for (const s of sites)
      rows.push({
        title: sites.length > 1 ? cellName(s) : structures[s.kind],
        layout: 'site-grid',
        cell: [s.x, s.z],
        active: s.priority === 2,
        detail: workStatus(s, g),
        key: 'site' + siteKey(s),
        icon: plans[s.kind]?.icon ?? 'build',
        value: percent(s) + '%',
        progress: percent(s),
      })
  }
  return card('build', rows)
}

function bag({ g }: HudState): Page {
  const { stacks, used, total } = depotInventory(g)
  const { protectedItems, blocked } = depotPlan(g)
  const slotCount = Math.max(total, used)
  const cells = [...stacks]
  for (const item of protectedItems) cells.push({ item, index: 0, n: 0 })
  cells.sort((a, b) => a.item - b.item)
  const rows: Row[] = Array.from({ length: slotCount }, (_, j) => {
    const stack = cells[j]
    return stack === undefined
      ? { title: '', layout: 'bag-grid' }
      : {
          title: (stack.n ? '' : 'Giữ chỗ · ') + items[stack.item],
          icon: icons[stack.item],
          key: stack.index ? 'inspect' + stack.item + '-' + stack.index : 'inspect' + stack.item,
          layout: 'bag-grid',
          value: stack.n ? String(stack.n) : undefined,
          reserved: !stack.n,
        }
  })
  return card('bag', rows, {
    icon: blocked.length ? 'warning' : 'bag',
    danger: !!blocked.length,
    text: used + ' / ' + total + ' ô',
  })
}

function science({ g, setup }: HudState): Page {
  const selected = 2
  const learned = g.tech[selected]
  const cost = setup.research[selected]
  const affordable = canAfford(g.stock, cost)
  const rows: Row[] = []
  rows.push({
    title: techs[selected],
    icon: technologyIcons[selected],
    key: 'tech' + selected,
    layout: 'research',
    detail: learned ? 'Mưa đến từ một thế giới khác.' : 'Tìm nguồn gốc trận mưa',
    chips: learned ? undefined : costChips(g, cost),
    value: learned ? 'Đã giải mã' : affordable ? 'Giải mã' : 'Thiếu vật tư',
    disabled: learned || !affordable,
  })
  return card('science', rows, { icon: icons[5], text: String(g.stock[5]) })
}

const waters = [
  'Sóng nhẹ, nước trong xanh',
  'Tán cây nhô khỏi mặt nước',
  'Dầm thép gỉ giữa dòng sâu',
  'Rong xanh mọc thành dải',
  'San hô hồng trong nước nông',
]

function region({ g, setup }: HudState): Page {
  const rows: Row[] = [
    { kind: 'seascape', title: places[g.zone], detail: waters[g.zone] },
    { kind: 'section', title: 'Vật tư có thể trôi đến' },
  ]
  for (const item of setup.drift_items[g.zone])
    rows.push({
      title: items[item],
      icon: icons[item],
      key: 'regionItem' + item,
      layout: 'bag-grid',
    })
  return card('region', rows)
}

function settings({ sound, volume, setup }: HudState): Page {
  return card(
    'settings',
    [
      {
        title: 'Âm thanh',
        key: 'sound',
        keepNext: true,
        value: sound ? 'Bật' : 'Tắt',
        active: sound,
        icon: 'sound',
      },
      {
        title: 'Âm lượng',
        key: 'volume',
        kind: 'slider',
        value: volume + '%',
        progress: volume,
        disabled: !sound,
      },

      ...(setup.review
        ? [{ title: 'Sổ tay sinh tồn', icon: 'map', key: 'review', value: 'DEV ↗' }]
        : []),
      {
        title: 'Trên biển',
        keepNext: true,
        detail: 'Kéo xoay · Cuộn hoặc chụm để thu phóng · Giữ nút xem gợi ý',
        icon: 'map',
      },
      {
        title: 'Bàn phím',
        detail: 'Space dừng · 1–3 tốc độ · Esc quay lại · Tab chọn · ← → lật trang',
        icon: 'settings',
      },

      { title: 'Về màn hình đầu', key: 'home', icon: 'back', breakBefore: true },
      {
        title: 'Water Splashes',
        detail: 'Kenney & Michel Baradari · Đã cắt lọc',
        key: 'license:https://opengameart.org/content/water-splashes',
        value: 'Nguồn',
      },
      {
        title: 'CC BY 3.0',
        key: 'license:https://creativecommons.org/licenses/by/3.0/',
        value: 'Giấy phép',
      },

      {
        title: 'Chơi lại',
        key: 'restart',
        icon: 'log',
        danger: true,
      },
    ],
    { icon: 'log', text: 'Tự lưu' },
  )
}

function restart(): Page {
  return card('restart', [
    {
      title: 'Xóa vĩnh viễn hành trình này?',
      detail: 'Bắt đầu lại từ ngày đầu tiên.',
      danger: true,
      kind: 'inspector',
    },
    { title: 'Xóa và chơi lại', key: 'confirm', danger: true, icon: 'log' },
  ])
}

function end({ g }: HudState): Page {
  return card('end', [
    {
      title: 'Ngày ' + day(g),
      detail: 'Người cuối cùng trên bè đã qua đời.',
      icon: 'heart',
      danger: true,
      kind: 'inspector',
    },
    {
      title: 'Đã vớt ' + g.collected + ' món đồ',
      detail: 'Ưu tiên thức ăn và nước ngọt ở hành trình sau.',
      icon: 'bag',
    },
    { title: 'Chơi lại', key: 'confirm', icon: 'log' },
  ])
}

const pages: Record<string, (state: HudState, compact: boolean) => Page> = {
  build,
  bag,
  station: () => card('station', []),
  depot: () => card('depot', []),
  science,
  region,
  settings,
  restart,
  end,
}

// Declarative content: drawing, pointer dispatch, pagination and clipping belong to the canvas HUD.
export function page(state: HudState, compact = false): Page {
  return colonyPage(state) ?? pages[state.panel]?.(state, compact) ?? { title: '', rows: [] }
}
