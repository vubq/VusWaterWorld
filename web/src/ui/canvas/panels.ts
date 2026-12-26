import { places, structures, techs } from '../../game/catalog'
import { canAfford } from '../../game/placement'
import { percent, siteKey } from '../../game/sites'
import { day } from '../../game/time'
import type { Game } from '../../game/types'
import type { Chip, HudState, Page, Row } from './types'
import { colonyPage } from './colony'
import { depotInventory, items, icons } from '../../game/inventory'
import { workStatus, cellName } from './worksite'

const resourceIcons = ['wood', 'rope', 'metal', 'food', 'water', 'science']
const buildingIcons = ['floor', '', '', '', 'storage']
const technologyIcons = ['', '', 'map']
const titles: Record<string, [string, string]> = {
  build: ['Xây dựng', 'build'],
  bag: ['Kho đồ', 'bag'],
  depot: ['Kho đồ', 'bag'],
  team: ['Thành viên', 'team'],
  science: ['Nghiên cứu', 'science'],
  map: ['Hải đồ', 'map'],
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
const clampIndex = (value: number, count: number) => Math.min(count - 1, Math.max(0, value))

function costChips(g: Game, cost: number[]): Chip[] {
  return cost.flatMap((n, i) =>
    n
      ? [
          {
            icon: resourceIcons[i],
            text: g.stock[i] + '/' + n,
            danger: g.stock[i] < n,
          },
        ]
      : [],
  )
}

function build({ g, setup }: HudState): Page {
  const rows: Row[] = setup.buildable.map((i) => ({
    title: structures[i],
    key: 'plan' + i,
    icon: buildingIcons[i],
    layout: 'build-grid',
  }))
  while (rows.length % 4) rows.push({ title: '', layout: 'build-grid' })
  if (g.sites.length) {
    for (const s of g.sites)
      rows.push({
        title: g.sites.length > 1 ? cellName(s) : structures[s.kind],
        layout: 'site-grid',
        cell: [s.x, s.z],
        active: s.priority === 2,
        detail: workStatus(s, g),
        key: 'site' + siteKey(s),
        icon: buildingIcons[s.kind],
        value: percent(s) + '%',
        progress: percent(s),
      })
  }
  return card('build', rows)
}

function bag({ g }: HudState): Page {
  const { stacks, used, total } = depotInventory(g)
  const slotCount = Math.max(total, used)
  const rows: Row[] = Array.from({ length: slotCount }, (_, j) => {
    const stack = stacks[j]
    return stack === undefined
      ? { title: '', layout: 'bag-grid' }
      : {
          title: items[stack.item],
          icon: icons[stack.item],
          key: stack.index ? 'inspect' + stack.item + '-' + stack.index : 'inspect' + stack.item,
          layout: 'bag-grid',
          value: String(stack.n),
        }
  })
  return card('bag', rows, { icon: 'bag', text: used + ' / ' + total + ' ô' })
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
    detail: learned ? 'Đã mở Rừng Chìm và Eo Thép' : 'Mở đường tới Rừng Chìm và Eo Thép',
    chips: learned ? undefined : costChips(g, cost),
    value: learned ? 'Đã giải mã' : affordable ? 'Giải mã' : 'Thiếu vật tư',
    disabled: learned || !affordable,
  })
  return card('science', rows, { icon: 'science', text: String(g.stock[5]) })
}

const zoneIcons = ['sun', 'wood', 'metal']
const bonuses = ['Biển khởi đầu êm dịu', 'Thêm 2 gỗ mỗi lần vớt', 'Thêm 2 kim loại mỗi lần vớt']
const zoneBadges: Chip[] = [
  { icon: 'sun', text: 'Êm', accent: true },
  { icon: 'wood', text: '+2', accent: true },
  { icon: 'metal', text: '+2', accent: true },
]
const mapPins: [number, number][] = [
  [0.17, 0.62],
  [0.51, 0.36],
  [0.83, 0.67],
]
function map({ g, setup, selection }: HudState): Page {
  const selected = clampIndex(selection, places.length)
  const locked = !g.tech[2]
  const away = g.people.some((p) => p.swimming || p.target !== null)
  const affordable = canAfford(g.stock, setup.travel)
  const rows: Row[] = places.map((title, i) => ({
    title,
    icon: zoneIcons[i],
    key: 'spot' + i,
    layout: 'map-pin',
    pin: mapPins[i],
    value: g.zone === i ? 'Ở đây' : '',
    active: i === selected,
  }))
  for (let i = 0; i < places.length; i++)
    rows.push({
      title: places[i],
      icon: zoneIcons[i],
      key: 'zone' + i,
      layout: 'zone-grid',
      badge: zoneBadges[i],
      value:
        g.zone === i ? 'Ở đây' : locked ? 'Khóa' : away ? 'Chờ người' : affordable ? 'Đi tới' : 'Thiếu',
      active: g.zone === i,
      disabled: g.zone === i || locked || away || !affordable,
    })
  const current = selected === g.zone
  rows.push({
    title: places[selected],
    icon: zoneIcons[selected],
    kind: 'inspector',
    detail: locked
      ? 'Học Giải mã tín hiệu để đi xa'
      : away
        ? 'Gọi người đang thu gom về bè'
        : bonuses[selected],
    value: locked ? (current ? 'Ở đây' : 'Khóa') : 'Phí đi biển',
    chips: locked ? undefined : costChips(g, setup.travel),
  })
  return card('map', rows, { icon: zoneIcons[g.zone], text: places[g.zone] })
}

function settings({ sound, volume }: HudState): Page {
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

      {
        title: 'Water Splashes',
        breakBefore: true,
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
      title: 'Đã vớt ' + g.collected + ' kiện hàng',
      detail: 'Ưu tiên thức ăn và nước ngọt ở hành trình sau.',
      icon: 'bag',
    },
    { title: 'Chơi lại', key: 'confirm', icon: 'log' },
  ])
}

const pages: Record<string, (state: HudState, compact: boolean) => Page> = {
  build,
  bag,
  depot: () => card('depot', []),
  science,
  map,
  settings,
  restart,
  end,
}

// Declarative content: drawing, pointer dispatch, pagination and clipping belong to the canvas HUD.
export function page(state: HudState, compact = false): Page {
  return colonyPage(state) ?? pages[state.panel]?.(state, compact) ?? { title: '', rows: [] }
}
