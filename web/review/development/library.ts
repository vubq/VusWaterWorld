import { roadmap, stages } from './roadmap.ts'
import { plans } from './plans.ts'
import { guides } from './guides.ts'
import { history } from './history.ts'
import { crops } from '../farm.ts'
import { entities, recipes, lookup } from '../catalog.ts'
import rules from '../rules.json' with { type: 'json' }
import { items, descriptions, icons } from '../../src/game/materials.ts'
import { places, structures } from '../../src/game/catalog.ts'
import { plans as blueprints } from '../../src/game/buildCatalog.ts'

export const shelves = [
  {
    key: 'lo-trinh',
    name: 'Lộ trình',
    icon: 'Compass',
    intro: 'Thứ tự phát triển dự kiến. Các mốc này không giới hạn người chơi theo ngày hay chương.',
    filters: [...stages],
    pages: roadmap,
  },
  {
    key: 'ke-hoach',
    name: 'Kế hoạch & phân tích',
    icon: 'Scale',
    intro: 'Căn cứ, phương án và kết quả. Những mục chờ duyệt chưa được áp dụng vào game.',
    filters: [...new Set(plans.map((p) => p.status))],
    pages: plans,
  },
  {
    key: 'tai-lieu',
    name: 'Tài liệu kỹ thuật',
    icon: 'Cog',
    intro:
      'Quy chuẩn thiết kế, kiến trúc, quy trình tích hợp và kiểm thử. Đường dẫn tệp tính từ thư mục gốc dự án.',
    filters: [],
    pages: guides,
  },
  {
    key: 'nhat-ky',
    name: 'Nhật ký',
    icon: 'BookOpen',
    intro: 'Các mốc thay đổi của game và tài liệu. Danh mục hiện hành lấy từ bản dựng DEV.',
    filters: [],
    pages: history,
  },
] as const
type Page = (typeof shelves)[number]['pages'][number]
export function tag(p: Page) {
  return 'stage' in p ? p.stage : 'status' in p ? p.status : 'milestone' in p ? p.milestone : 'Tài liệu'
}
export const pathFor = (key: string, id: string) => 'phat-trien/' + key + '/' + id
export function connections(page: Page): [string, string][] {
  const result: [string, string][] = []
  const related = (title: string, id: string) => {
    const track = roadmap.find((t) => t.id === id)!
    result.push([pathFor('lo-trinh', id), title + track.title])
  }
  if ('needs' in page) {
    page.needs.forEach((id) => related('Cần trước · ', id))
    roadmap.filter((t) => t.needs.includes(page.id)).forEach((t) => related('Mở đường cho · ', t.id))
    plans
      .filter((p) => p.tracks.includes(page.id))
      .forEach((p) => result.push([pathFor('ke-hoach', p.id), 'Phân tích · ' + p.title]))
  }
  if ('tracks' in page) page.tracks.forEach((id) => related('Lộ trình · ', id))
  return result
}
const fold = (s: string) =>
  s
    .normalize('NFD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .trim()
function row(
  path: string,
  title: string,
  icon: string,
  label: string,
  detail: string,
  proposal = false,
) {
  return {
    path,
    title,
    icon,
    label,
    proposal,
    heading: fold(title),
    body: fold([title, label, detail].join(' ')),
  }
}
export function entry(key: string, p: Page) {
  return row(
    pathFor(key, p.id),
    p.title,
    p.icon,
    tag(p),
    [
      p.lead,
      ...p.text.flat(),
      p.check,
      ...p.links.map((l) => l[1]),
      ...(p.sources ?? []),
      'date' in p ? p.date : '',
    ].join(' '),
  )
}
function buildIndex() {
  const rows = shelves.flatMap((s) => s.pages.map((p) => entry(s.key, p)))
  rows.push(
    row(
      'gameplay/bat-dau',
      'Khởi đầu',
      'floor',
      'Luật chơi',
      'kho ban đầu điều khiển cách chơi nghiên cứu Giải mã tín hiệu',
    ),
    row(
      'gameplay/du-tru',
      'Tính dự trữ',
      'reserve',
      'Dự toán',
      'ước tính nhu cầu khẩu phần nước cá nhiên liệu số người số ngày',
    ),
    row('gameplay/doi', 'Thành viên', 'team', 'Luật chơi', 'Minh An Hải kỹ năng túi sinh hoạt'),
    row('gameplay/tram', 'Xây & sản xuất', 'build', 'Luật chơi', 'công thức lệnh mẫu thi công'),
    row('gameplay/vat-lieu', 'Kho hiện tại', 'bag', 'Luật chơi', 'vật liệu tồn kho'),
    row('gameplay/bien', 'Biển & thu gom', 'region', 'Luật chơi', 'vùng biển kiện'),
    row('gameplay/ke-hoach', 'Hướng mở rộng', 'star', 'Đề xuất', 'mở rộng công nghệ hậu cần'),
    row('can-bang', 'Cân bằng', 'metal', 'Đề xuất', 'ước tính tốc độ tích lũy sàn thép kim loại'),
    row(
      'nong-nghiep',
      'Vườn bè',
      'wood',
      'Đề xuất',
      'cây trồng nông nghiệp giống nước tưới phân bón dự toán gỗ',
    ),
  )
  for (const c of crops)
    rows.push(
      row('nong-nghiep/' + c.id, c.plant, c.id, 'Đề xuất · Cây trồng', c.name + ' ' + c.note, true),
    )
  items.forEach((title, id) =>
    rows.push(row('gameplay/vat-lieu/' + id, title, icons[id], 'DEV · Vật tư', descriptions[id])),
  )
  rules.buildings.forEach(({ id }) => {
    const inputs = rules.recipes
      .filter((r) => r.station === id)
      .flatMap((r) => [r.item, r.input, r.unit, r.byproduct].map((k) => (k === null ? '' : items[k])))
    rows.push(
      row(
        'gameplay/tram/' + id,
        structures[id],
        blueprints[id].icon,
        'DEV · Xây dựng',
        inputs.join(' '),
      ),
    )
  })
  rules.jobs.forEach((j) =>
    rows.push(
      row('gameplay/doi', j.name, j.icon, 'DEV · Nghề', [...j.talents, ...j.benefits].join(' ')),
    ),
  )
  rules.parcels.forEach((p) =>
    rows.push(
      row('gameplay/bien', p.name, 'reserve', 'DEV · Kiện', p.pool.map((k) => items[k]).join(' ')),
    ),
  )
  places.forEach((name, i) =>
    rows.push(
      row(
        'gameplay/bien',
        name,
        'region',
        'DEV · Vùng biển',
        rules.zones[i].map((k) => items[k]).join(' '),
      ),
    ),
  )
  for (const e of entities) {
    const building = 'levels' in e
    const terms = building ? e.levels.map((l) => l.name + ' ' + l.effect) : [e.source, ...e.zones]
    for (const r of recipes)
      if (r.host === e.id || e.id in r.into) {
        terms.push(
          r.trade,
          ...[...Object.keys(r.from), ...Object.keys(r.into)].map((k) => lookup[k].name),
        )
      }
    rows.push(
      row(
        (building ? 'cong-trinh/' : 'vat-tu/') + e.id,
        e.name,
        e.id,
        'Đề xuất · ' + e.group,
        [e.note, ...terms].join(' '),
        true,
      ),
    )
  }
  return rows
}
export type Result = ReturnType<typeof row>
let index: Result[] | undefined
export function search(query: string) {
  const q = fold(query)
  if (!q) return []
  const terms = q.split(/\s+/)
  const rank = (r: Result) =>
    r.heading === q ? 0 : r.heading.startsWith(q) ? 1 : r.heading.includes(q) ? 2 : 3
  return (index ??= buildIndex())
    .filter((r) => terms.every((t) => r.body.includes(t)))
    .sort((a, b) => rank(a) - rank(b))
}
