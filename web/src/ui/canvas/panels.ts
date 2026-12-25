import { crew, jobs, places, structures, techs, traits, units } from '../../game/catalog'
import { condition, progress, urgent } from '../../game/condition'
import { availableCells, canAfford } from '../../game/placement'
import { milestones, quest } from '../../game/quests'
import { percent, siteKey } from '../../game/sites'
import { day } from '../../game/time'
import type { Game } from '../../game/types'
import type { Chip, HudState, Page, Row } from './types'
import { workStatus } from './worksite'

const resourceIcons = ['wood', 'rope', 'metal', 'food', 'water', 'science']
const buildingIcons = ['floor', 'filter', 'net', 'bench']
const jobIcons = ['hook', 'fish', 'water', 'log', 'moon']
const technologyIcons = ['filter', 'net', 'map']
const titles: Record<string, [string, string]> = {
  build: ['Xây dựng', 'build'],
  bag: ['Kho đồ', 'bag'],
  team: ['Thành viên', 'team'],
  science: ['Nghiên cứu', 'science'],
  map: ['Hải đồ', 'map'],
  log: ['Nhật ký', 'log'],
  goals: ['Nhiệm vụ', 'star'],
  settings: ['Cài đặt', 'settings'],
  restart: ['Chơi lại', 'settings'],
  end: ['Hành trình khép lại', 'log'],
}

const section = (title: string): Row => ({ title, kind: 'section' })
const card = (panel: string, rows: Row[], headerChip?: Chip, subtitle?: string): Page => ({
  title: titles[panel][0],
  icon: titles[panel][1],
  headerChip,
  subtitle,
  rows,
})
const clampIndex = (value: number, count: number) => Math.min(count - 1, Math.max(0, value))

function costChips(g: Game, cost: number[], showHave = false, compact = false): Chip[] {
  return cost.flatMap((n, i) =>
    n
      ? [
          {
            icon: resourceIcons[i],
            text: !compact && (showHave || g.stock[i] < n) ? g.stock[i] + '/' + n : String(n),
            danger: g.stock[i] < n,
          },
        ]
      : [],
  )
}

function build({ g, setup }: HudState): Page {
  const free = availableCells(g.buildings, 1, g.sites).length
  const floor = availableCells(g.buildings, 0, g.sites).length
  const water = 2 + Number(g.tech[0])
  const food = 1 + Number(g.tech[1])
  const benches = g.buildings.filter(([k]) => k === 3).length
  const boost = (Math.min(10, (benches + 1) * 4) - Math.min(10, benches * 4)) * 10
  const badges: Chip[] = [
    { icon: 'floor', text: '+1 ô', accent: true },
    { icon: 'water', text: '+' + water + '/3h', accent: true },
    { icon: 'food', text: '+' + food + '/3h', accent: true },
    { icon: 'build', text: boost ? '+' + boost + '%' : 'Tối đa', accent: true },
  ]
  const rows: Row[] = []
  if (g.sites.length) {
    rows.push(section('Đang xây'))
    for (const s of g.sites)
      rows.push({
        title: structures[s.kind],
        detail: workStatus(s, g),
        key: 'site' + siteKey(s),
        icon: buildingIcons[s.kind],
        value: percent(s) + '%',
        progress: percent(s),
      })
  }
  for (let i = 0; i < structures.length; i++) {
    const cost = setup.build[i]
    const blocked = !(i ? free : floor)
    const missing = !canAfford(g.stock, cost)
    rows.push({
      title: structures[i],
      key: 'place' + i,
      icon: buildingIcons[i],
      layout: 'build-grid',
      badge: badges[i],
      chips: costChips(g, cost, false, true),
      value: blocked ? (i ? 'Cần sàn' : 'Đầy') : '',
      disabled: blocked,
      danger: missing && !blocked,
    })
  }
  return card('build', rows, { icon: 'floor', text: free + ' ô trống' })
}

const resourceDescriptions = [
  'Ghép sàn và chế tạo công trình',
  'Buộc ván và đan lưới câu cá',
  'Chế tạo và nghiên cứu công nghệ',
  'Tự ăn khi độ no giảm dưới 60',
  'Tự uống khi mức nước dưới 60',
  'Dùng mở khóa công nghệ mới',
]
function bag({ g, selection }: HudState): Page {
  const selected = clampIndex(selection, units.length)
  const rows: Row[] = units.map((title, i) => ({
    title,
    icon: resourceIcons[i],
    key: 'inspect' + i,
    layout: 'bag-grid',
    value: String(g.stock[i]),
    progress: (g.stock[i] * 100) / 99,
    active: i === selected,
    danger: ((i === 3 || i === 4) && g.stock[i] <= 5) || g.stock[i] >= 95,
  }))
  rows.push({
    title: units[selected],
    detail: resourceDescriptions[selected] + (g.stock[selected] >= 95 ? ' · Sắp đầy kho!' : ''),
    icon: resourceIcons[selected],
    kind: 'inspector',
    value: g.stock[selected] + ' / 99',
    progress: (g.stock[selected] * 100) / 99,
    danger: g.stock[selected] >= 95,
  })
  return card('bag', rows, { icon: 'bag', text: 'Tối đa 99' })
}

const equipment = ['Móc vớt', 'Cần câu', 'Bình lọc', 'Sổ nghiên cứu']
function team({ g, person }: HudState): Page {
  const selected = clampIndex(person, g.people.length)
  const p = g.people[selected]
  const site = g.sites.find((s) => s.worker === selected)
  const work = progress(p)
  const rows: Row[] = g.people.map((member, i) => ({
    key: 'person' + i,
    layout: 'crew-tab',
    icon: g.sites.some((s) => s.worker === i) ? 'build' : jobIcons[member.job],
    title: crew[i],
    value: condition(member),
    active: i === selected,
    danger: urgent(member) || !member.health,
  }))
  rows.push({
    kind: 'vitals',
    title: traits[selected],
    vitals: [
      { icon: 'heart', value: p.health, danger: p.health < 35 },
      { icon: 'food', value: p.hunger, danger: p.hunger < 30 },
      { icon: 'water', value: p.thirst, danger: p.thirst < 30 },
    ],
  })
  if (!p.health) {
    rows.push({ title: 'Đã qua đời', icon: 'heart', danger: true })
    return card('team', rows)
  }
  if (site) {
    rows.push({
      title: structures[site.kind],
      key: 'site' + siteKey(site),
      icon: 'build',
      progress: percent(site),
      value: percent(site) + '%',
    })
  }
  jobs.forEach((title, i) => {
    const level = i < 4 ? Math.min(5, Math.floor(p.xp[i] / 5)) : 0
    rows.push({
      title,
      icon: jobIcons[i],
      key: 'job' + i,
      layout: 'job-grid',
      active: !site && p.job === i,
      value: i === 4 ? '+HP' : 'Lv.' + level,
      pips: i < 4 && level < 5 ? [p.xp[i] % 5, 5] : undefined,
    })
  })
  rows.push({
    kind: 'inspector',
    icon: site ? 'build' : jobIcons[p.job],
    title: site ? 'Đang xây · ' + structures[site.kind] : p.job === 4 ? 'Nghỉ ngơi' : equipment[p.job],
    detail: site
      ? 'Chọn nghề để rời công trường'
      : p.job === 4
        ? 'Hồi máu nhanh hơn khi nghỉ'
        : 'Tiến độ ' + work + '%' + (work ? ' · Đổi nghề mất lượt' : ''),
    progress: site ? percent(site) : p.job < 4 ? work : undefined,
  })
  return card('team', rows)
}

const techDescriptions = [
  'Thêm 1 nước ngọt mỗi lượt lọc',
  'Thêm 1 thức ăn mỗi lượt đánh cá',
  'Mở hải trình đến Rừng Chìm và Eo Thép',
]
function science({ g, setup, selection }: HudState): Page {
  const selected = clampIndex(selection, techs.length)
  const learned = g.tech[selected]
  const cost = setup.research[selected]
  const affordable = canAfford(g.stock, cost)
  const rows: Row[] = techs.map((title, i) => ({
    title,
    icon: technologyIcons[i],
    key: 'inspect' + i,
    layout: 'tech-grid',
    value: g.tech[i] ? '✓' : '',

    active: i === selected,
  }))
  rows.push({
    title: techs[selected],
    icon: technologyIcons[selected],
    key: 'tech' + selected,
    kind: 'inspector',
    detail: techDescriptions[selected],
    chips: learned ? undefined : costChips(g, cost, true),
    value: learned ? 'Đã học ✓' : affordable ? 'Học' : 'Thiếu',
    disabled: learned || !affordable,
  })
  if (!learned && g.stock[5] < cost[5] && !g.people.some((p) => p.health && p.job === 3)) {
    rows.push({
      title: 'Phân người nghiên cứu',
      icon: 'log',
      key: 'team',
      value: 'Đội',
    })
  }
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
      value: g.zone === i ? 'Ở đây' : locked ? 'Khóa' : affordable ? 'Đi tới' : 'Thiếu',
      active: g.zone === i,
      disabled: g.zone === i || locked || !affordable,
    })
  if (locked)
    rows.push({
      title: places[selected],
      icon: 'science',
      kind: 'inspector',
      detail:
        selected === 0
          ? 'Biển khởi đầu êm dịu · Học Giải mã tín hiệu để đi biển xa'
          : bonuses[selected] + ' · Cần Giải mã tín hiệu',
      key: 'science',
      value: 'Mở khóa',
    })
  else
    rows.push({
      title: places[selected],
      icon: zoneIcons[selected],
      kind: 'inspector',
      detail: bonuses[selected],
      chips: costChips(g, setup.travel),
    })
  return card('map', rows, { icon: zoneIcons[g.zone], text: places[g.zone] })
}

function goals({ g }: HudState): Page {
  const [name, n, total, description, next] = quest(g)
  const active = milestones.indexOf(name)
  const rows: Row[] = milestones.map((title, i) => ({
    title,
    icon: i < active ? 'check' : i === active ? 'star' : 'milestone',
    value: i === active ? n + '/' + total : '',
    progress: i === active ? (n * 100) / total : undefined,
    active: i === active,
  }))
  rows[active].detail = description
  rows.push({
    title: next ? titles[next][0] : 'Tiếp tục',
    key: next || 'resume',
    icon: next ? titles[next][1] : 'star',
  })
  return card('goals', rows)
}

function log({ g }: HudState): Page {
  const rows: Row[] = []
  let previous = ''
  for (const item of g.log) {
    const [date, entry] = item.includes(' · ') ? item.split(/ · (.*)/) : ['Ngày 1', item]
    if (date !== previous) rows.push(section(date))
    previous = date
    const loss = /qua đời|mất đi/.test(entry)
    const icon = loss
      ? 'heart'
      : /vùng|đến|lại Biển/.test(entry)
        ? 'map'
        : /học|cải tiến|giải mã/i.test(entry)
          ? 'science'
          : 'log'
    rows.push({ title: entry, danger: loss, icon })
  }
  if (!rows.length) rows.push({ title: 'Chưa có ghi chép.' })
  return card('log', rows)
}

function settings({ sound, volume }: HudState, compact: boolean): Page {
  return card(
    'settings',
    [
      {
        title: 'Âm thanh thao tác',
        key: 'sound',
        keepNext: true,
        value: sound ? 'Bật' : 'Tắt',
        active: sound,
        icon: 'settings',
      },
      {
        title: 'Âm lượng',
        key: 'volume',
        kind: 'slider',
        value: volume + '%',
        progress: volume,
        disabled: !sound,
      },
      section('Điều khiển'),
      {
        title: 'Chuột / cảm ứng',
        keepNext: true,
        detail: 'Kéo để xoay, chụm để thu nhỏ. Vuốt ngang trong bảng để lật trang.',
        icon: 'map',
      },
      {
        title: 'Bàn phím',
        detail: 'Space tạm dừng · 1–3 tốc độ · Esc đóng · Tab chọn · ← → lật trang',
        icon: 'settings',
      },
      ...(compact ? [] : [{ ...section('Ghi công'), breakBefore: true }]),
      {
        title: 'Water Splashes',
        breakBefore: compact,
        detail: 'Kenney & Michel Baradari · Đã cắt lọc',
        key: 'license:https://opengameart.org/content/water-splashes',
        value: 'Nguồn',
      },
      {
        title: 'CC BY 3.0',
        key: 'license:https://creativecommons.org/licenses/by/3.0/',
        value: 'Giấy phép',
      },
      section('Hành trình'),
      ...(compact ? [] : [{ title: 'Tự lưu trên máy chủ', icon: 'log', keepNext: true }]),
      {
        title: 'Chơi lại',
        detail: compact ? undefined : 'Xóa ván này và trở về ngày đầu tiên.',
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
      title: 'Xóa vĩnh viễn hành trình hiện tại?',
      detail: 'Bắt đầu lại từ ngày đầu tiên.',
      danger: true,
      kind: 'inspector',
    },
    { title: 'Xóa và chơi lại', key: 'confirm', danger: true, icon: 'log' },
    { title: 'Quay lại', key: 'settings', icon: 'settings' },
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
  team,
  science,
  map,
  goals,
  log,
  settings,
  restart,
  end,
}

// Declarative content: drawing, pointer dispatch, pagination and clipping belong to the canvas HUD.
export function page(state: HudState, compact = false): Page {
  return pages[state.panel]?.(state, compact) ?? { title: '', rows: [] }
}
