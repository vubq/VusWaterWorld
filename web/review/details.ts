import { crops, bedFill, daySteps } from './farm'
import { woodBudget } from './farmBudget'
import { art, symbol as ico } from './art'
import {
  atLevel,
  buildings,
  combine,
  consuming,
  draw,
  expand,
  hostJobs,
  limits,
  lookup,
  pools,
  producing,
  sizes,
  station,
  type Bill,
  type Building,
  type Item,
  type Recipe,
} from './catalog'

export const button = (id: string, extra = '') =>
  `<button class="part" data-go="${id}">${art(id)}<span>${lookup[id].name}</span>${extra ? `<b>${extra}</b>` : ''}</button>`
export const parts = (b: Bill) =>
  `<div class="parts">${Object.entries(b)
    .map(([id, n]) => button(id, '×' + n))
    .join('')}</div>`
const link = (id: string) =>
  id === 'hand' ? 'Làm bằng tay' : `<button class="link" data-go="${id}">${station(id)} ↗</button>`
function section(title: string, body: string, icon: Parameters<typeof ico>[0] = 'Hammer') {
  return body ? `<section><h3>${ico(icon, 19)}${title}</h3>${body}</section>` : ''
}
function step(r: Recipe, byHost = false) {
  return `<div class="formula"><div class="byline"><strong>${byHost ? 'Mở từ cấp ' + r.level : link(r.host) + (r.level > 1 ? ' · Cấp ' + r.level : '')}</strong> · ${r.trade} · ${r.work} công${r.wait ? ' + chờ ' + (r.wait >= daySteps / 2 ? (r.wait / daySteps).toLocaleString('vi-VN') + ' ngày' : r.wait + ' bước') : ''}${r.later ? ' · Sau này' : ''}</div>
 <div class="flow">${parts(r.from)}${ico('ArrowRight')}${parts(r.into)}</div>
 ${r.note ? `<p>${r.note}</p>` : ''}</div>`
}
const join = (b: string[]) => (b.length ? `<div class="parts">${b.join('')}</div>` : '')
function sources(i: Item) {
  const zones = i.zones.length === 5 ? 'Cả 5 vùng biển' : i.zones.join(' · ')
  const inBoxes = Object.keys(pools).filter((id) => pools[id].picks.some(([k]) => k === i.id))
  return section(
    'Nguồn tìm thấy',
    (i.source ? `<p>${i.source}</p>` : '') +
      (zones ? `<div class="ocean">${ico('Waves')} ${zones}</div>` : '') +
      (inBoxes.length ? `<h4>Có thể nằm trong</h4>${join(inBoxes.map((k) => button(k)))}` : ''),
    'Compass',
  )
}
export function sample(id: string) {
  const b = draw(pools[id])
  const heavy = b.wreck ?? 0
  const light = Object.values(b).reduce((a, n) => a + n, 0) - heavy
  return `<h4>Lần mở thử · ${Object.keys(b).length} loại</h4>${parts(b)}<p>${Math.ceil(light / 3)} chuyến bơi nếu mang 3 món mỗi lần${heavy ? ' và ' + heavy + ' lượt tời riêng cho dầm' : ''}. Chỉ lấy hàng, để lại vỏ.</p>`
}
function loot(id: string) {
  const pool = pools[id]
  const [size, m] = sizes[id]
  const [low, high] = limits(pool)
  return section(
    'Mở ngay trên biển',
    `<p>${size} · khoảng ${String(m).replace('.', ',')} m · ${pool.work} công Thu gom</p>
 <p>${pool.access}. Chọn món mang về trước khi thùng trôi xa.</p>
 <div class="loot"><b>${[...new Set(pool.slots)].join('–')} loại · ${[...new Set([low, high])].join('–')} món</b><button class="primary" id="roll">${ico('Dices')} Mở thử</button></div><div id="sample" aria-live="polite"></div>
 <h4>Các món có thể gặp</h4>${join(pool.picks.map(([id, , low, high]) => button(id, low === high ? '×' + low : low + '–' + high)))}
 <p class="muted">Số bên cạnh là lượng nếu gặp món đó. Mở thử chỉ minh họa trong sổ tay.</p>`,
    'PackageOpen',
  )
}
function material(i: Item) {
  if (pools[i.id]) return sources(i) + loot(i.id)
  const made = producing(i.id)
  const fills = Object.entries(bedFill)
    .filter(([, inputs]) => inputs[i.id])
    .map(([host, inputs]) => button(host, '×' + inputs[i.id]))
  const crop = crops.find((c) => c.id === i.id)
  const summary = crop
    ? `<div class="farmStats"><span><b>${crop.days.toLocaleString('vi-VN')}</b>ngày</span><span><b>${crop.water}</b>nước tưới</span><span><b>${crop.feed}</b>phân bón</span><span><b>${crop.work}</b>công</span></div>
    <div class="plotLine">${button(crop.host, 'Cấp ' + hostJobs(crop.host).find((r) => r.from[crop.id])!.level)}${bedFill[crop.host] ? '<span>Nạp một lần</span>' + parts(bedFill[crop.host]) : '<span>Trồng trên xơ, không cần đất</span>'}</div>`
    : ''

  const use = consuming(i.id)
  const usedBy = buildings.flatMap((b) => {
    const levels = b.levels.flatMap((l, j) => (l.cost[i.id] || l.tool === i.id ? [j + 1] : []))
    return levels.length ? [button(b.id, 'C' + levels.join(', '))] : []
  })
  const split = use.filter((r) => r.host === 'split' || r.host === 'saw')
  const other = use.filter((r) => !split.includes(r))
  return (
    summary +
    sources(i) +
    section('Nạp khi chuẩn bị luống', join(fills), 'Sprout') +
    section('Cách thu được', made.map((r) => step(r)).join(''), 'Pickaxe') +
    section('Tháo hoặc sơ chế', split.map((r) => step(r)).join(''), 'Axe') +
    section('Xây và nâng cấp', join(usedBy)) +
    section(
      crop ? 'Trồng và thu hoạch' : 'Công thức sử dụng',
      other.map((r) => step(r)).join(''),
      crop ? 'Sprout' : 'Cog',
    ) +
    (i.id === 'sapling' ? timberPanel() : '') +
    (crop
      ? section(
          'Chăm vườn trên bè',
          '<p>Chọn số vụ hoặc trồng liên tục. NPC giữ phần giống cần thiết, tưới và bón dần theo tiến độ. Thiếu nước thì giữ dự trữ uống và tạm dừng sinh trưởng. Tưới xong trả vỏ chai.</p><p>Thời gian trên là thời gian cây lớn trong điều kiện đủ sáng. Tay nghề giảm công thao tác. Mưa có thể thay nước tưới, tán cây che luống làm vụ lâu hơn. Ưu tiên giữ giống chịu mặn ở nơi thường có sóng tạt.</p>',
          'Sprout',
        )
      : '')
  )
}
export function counter(n: number, max = 99) {
  return `<div class="counter"><button data-step="-1" aria-label="Giảm số lượng" ${n === 1 ? 'disabled' : ''}>−</button><input type="number" id="quantity" min="1" max="${max}" value="${n}" aria-label="Số lượng"><button data-step="1" aria-label="Tăng số lượng" ${n === max ? 'disabled' : ''}>+</button></div>`
}
export function costs(b: Building, start: number, end: number, n: number) {
  const range = b.levels.slice(start, end)
  const need = combine(
    range.map((l) => l.cost),
    n,
  )
  const work = range.reduce((t, l) => t + l.work * n, 0)
  const tools = [...new Set(range.map((l) => l.tool).filter(Boolean))]
  const raw = expand(need)
  const fill = bedFill[b.id]
  const beds = b.id === 'glasshouse' ? end - start : start === 0 ? 1 : 0
  const preparation =
    fill && beds
      ? `<h4>Nạp một lần sau khi xây</h4>${parts(combine([fill], beds * n))}<p class="muted">Thu hồi đất khi tháo. Mỗi vụ chỉ bù dinh dưỡng và nước.</p>`
      : ''
  return `<h4>Chi phí trực tiếp · ${work.toLocaleString('vi-VN')} công xây</h4>${parts(need)}${preparation}
 ${tools.length ? '<p>Mượn rồi trả ' + tools.map(link).join(', ') + '</p>' : ''}
 ${
   raw.work
     ? `<div class="base"><h4>Quy đổi đầu vào · thêm ${raw.work.toLocaleString('vi-VN')} công chế tác</h4>${parts(raw.roots)}
 <p>Qua ${raw.stations.map(link).join(', ')}${raw.wait ? ' · Chờ cộng dồn ' + raw.wait.toLocaleString('vi-VN') + ' bước' : ''}.</p>
 <p class="muted">Gộp phần dư cùng sản phẩm giữa các bước. Dùng công thức cơ bản, dừng ở vật tư thu hồi có nhiều nguồn. Chưa trừ phụ phẩm hoặc tính chi phí trạm, di chuyển và tháo đồ.</p></div>`
     : ''
 }`
}
export function structure(b: Building, end: number, start: number, n: number) {
  const l = b.levels[end - 1]
  const jobs = hostJobs(b.id)
    .filter((r) => r.level <= end)
    .map((r) => atLevel(r, end))
  const plants = crops.filter((c) => c.host === b.id)
  const available = plants.filter((c) => jobs.some((r) => r.from[c.id]))
  const otherJobs = jobs.filter((r) => !plants.some((c) => r.from[c.id]))

  const cap = end > 1 ? 'Nâng lên cấp ' + end : 'Dựng cấp 1'
  return (
    `<section><div class="levels">${b.levels.map((_, j) => `<button data-level="${j + 1}" aria-pressed="${j + 1 === end}">Cấp ${j + 1}</button>`).join('')}</div>
 <h3>${ico('ChevronsUp')}${l.name}</h3><p>${l.effect}</p>
 <div class="budget"><label>${cap} ${
   end > 1
     ? `<select id="start" aria-label="Cấp hiện tại">${b.levels
         .slice(0, end)
         .map(
           (_, j) =>
             `<option value="${j}" ${j === start ? 'selected' : ''}>${j ? 'Từ cấp ' + j : 'Từ đầu'}</option>`,
         )
         .join('')}</select>`
     : ''
 }</label>${counter(n)}</div>
 <div id="costs">${costs(b, start, end, n)}</div>
 ${b.id === 'dwelling' || b.id === 'bunk' ? '<a href="#phat-trien/ke-hoach/quy-mo">Thử bố trí nhà và tính chỗ trống →</a>' : ''}
 </section>` +
    section(
      'Chọn giống để xem vụ trồng',
      join(
        available.map((c) => {
          const job = jobs.filter((r) => r.from[c.id]).at(-1)!
          return button(c.id, c.days.toLocaleString('vi-VN') + ' ngày · ' + job.from.fresh + ' nước')
        }),
      ),
      'Sprout',
    ) +
    section('Việc có thể giao', otherJobs.map((r) => step(r, true)).join(''), 'Cog') +
    (hostJobs(b.id).some((r) => r.level > end)
      ? '<p class="muted">Chọn cấp cao hơn để xem thêm công thức.</p>'
      : '')
  )
}
export function details(e: Building | Item, end: number, start: number, n: number) {
  const building = 'levels' in e
  return `<div class="overview"><div class="specimen">${art(e.id)}</div><div><div class="kind">${e.group}${building ? ' · ' + e.size : ''}${e.later ? ' · Mở rộng' : ''}</div>
 <h2>${e.name}</h2><p>${e.note}</p></div></div>
 <div id="body">${building ? structure(e, end, start, n) : material(e)}</div>`
}

function timberPanel() {
  return section(
    'Tự cung cấp gỗ',
    `<p>Thử một vụ với bồn cấp 1. Số ô chỉ tính bồn, chưa gồm lối đi, giá xẻ, nồi cất và thùng ủ.</p>
 <div class="budget"><label for="trees">Số bồn</label><input id="trees" type="number" value="1" min="1" max="25"></div>
 <div class="budget"><label for="rainShare">Nước mưa trong tổng lượng tưới</label><select id="rainShare">${[0, 25, 50, 75, 100].map((k) => '<option value="' + k + '">' + k + '%</option>').join('')}</select></div>
 <div class="budget"><label for="distiller">Nồi cất</label><select id="distiller"><option value="1">Cấp 1</option><option value="2">Cấp 2</option></select></div>
 <div id="timberResults" aria-live="polite">${woodReport(1, 0, 1)}</div>`,
    'Sprout',
  )
}
export function woodReport(count: number, rain: number, level: number) {
  const t = woodBudget(count, rain, level)
  return `<div class="figures"><div><b>${t.area}</b>ô sàn cấp 2+</div><div><b>${t.boards}</b>gỗ xẻ / ${t.days} ngày</div><div><b>${t.burn}</b>bó đun nước</div><div><b>${t.spare}</b>bó củi dư</div></div>
 <h4>Dựng bồn và nạp đất một lần</h4>${parts(t.start)}
 <h4>Chuẩn bị cho vụ đầu</h4>${parts(t.first)}
 <p>Cần ${t.water} phần nước trong vụ, gồm ${t.rain} phần mưa và ${t.water - t.rain} phần nước cất. Chừa riêng nước uống cho cả nhóm.</p>
 <div class="base"><h4>Dành cho vụ kế tiếp</h4>
 <p>Từ ${t.logs} khúc gỗ, chọn xẻ ${t.boards} gỗ chuẩn hoặc ${t.planks} ván thô để ghép sàn. Phần gỗ thừa và cành cho ${t.fuel} bó củi. Đun ${t.water - t.rain} phần nước mất ${t.burn} bó. Lá và mùn đủ ủ ${t.compost} phần phân. Giữ ${count} cây con để trồng lại.</p>
 <p>Khoảng ${t.work} công cho trồng, thu, xẻ, bó, ủ và cất nước. Mỗi mẻ phân chờ ${t.wait} ngày. Muốn theo kịp chu kỳ cần ít nhất ${t.bins} ngăn ủ, tương ứng ${t.bins} thùng cấp 1 hoặc ${Math.ceil(t.bins / 2)} thùng cấp 2, ngoài diện tích bồn cây. Mẻ đầu cần sẵn ${t.burn} bó đun trước khi thu hoạch. Muốn trồng lại ngay cần phân dự phòng. Chưa tính xây trạm, hứng mưa, di chuyển hay thiệt hại.</p></div>
 <h4>Trạm cần dùng</h4>${join(['grove', 'saw', 'composter', 'still', 'rain'].map((k) => button(k)))}`
}
