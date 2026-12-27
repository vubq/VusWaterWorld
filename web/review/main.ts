import '../src/ui/styles/fonts.css'
import './style.css'
import { development } from './development/view'
import { handbook } from './handbook'
import { art, symbol as ico } from './art'
import { lookup, items, buildings, groups, classes, pools, type Building } from './catalog'
import { details, sample, structure, costs, woodReport } from './details'
import { crops, farmCargo } from './farm'
import { balance, projection } from './balance'

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const nav = [
  ['vat-tu', 'Vật tư', 'PackageOpen'],
  ['cong-trinh', 'Công trình', 'Hammer'],
  ['nong-nghiep', 'Vườn bè', 'Sprout'],
  ['can-bang', 'Cân bằng', 'Scale'],
  ['gameplay', 'Luật chơi', 'Compass'],
  ['phat-trien', 'Phát triển', 'BookOpen'],
] as const
const mobile = matchMedia('(max-width: 820px)')
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll('đ', 'd')
const farmSections: Record<string, string[]> = {
  'Cây trồng': crops.map((c) => c.id),
  'Đất & phân': items.filter((e) => e.group === groups[7]).map((e) => e.id),
  'Dụng cụ': items.filter((e) => e.group === groups[10]).map((e) => e.id),
  'Công trình': buildings.filter((e) => e.group === classes[6]).map((e) => e.id),
  'Kiện kín': farmCargo,
  'Nông sản': ['veg', ...items.filter((e) => e.group === groups[9]).map((e) => e.id)],
  'Vật trôi': ['rootmat', 'floatingPot', 'coconut'],
  'Hạt giống': ['treeSeed', ...crops.filter((c) => c.name.startsWith('Hạt ')).map((c) => c.id)],
}
const farmIds = [...new Set(Object.values(farmSections).flat())]
const farmEntries = farmIds.map((id) => lookup[id])
const byPlant = new Map(crops.map((c) => [c.id, c]))
const memory = [0, 1, 2].map(() => ({ q: '', group: 'Tất cả', page: 0 }))
memory[2].group = 'Cây trồng'
let tab = 0,
  selected = '',
  end = 1,
  start = 0,
  n = 1,
  view = false
const state = () => memory[tab]
const collection = () => (tab === 0 ? items : tab === 2 ? farmEntries : buildings)
function list() {
  const s = state(),
    q = normalize(s.q.trim())
  return collection().filter(
    (e) =>
      (s.group === 'Tất cả' ||
        (tab === 2 ? farmSections[s.group].includes(e.id) : s.group === e.group)) &&
      normalize(e.name + ' ' + e.group + ' ' + (byPlant.get(e.id)?.plant ?? '')).includes(q),
  )
}
const pageSize = () => (tab === 2 ? 16 : 12)
function grid() {
  const limit = pageSize()
  const s = state(),
    results = list()
  const pages = Math.max(1, Math.ceil(results.length / limit))
  s.page = Math.min(s.page, pages - 1)
  const visible = results.slice(s.page * limit, (s.page + 1) * limit)
  if (!visible.some((e) => e.id === selected)) {
    selected = visible[0]?.id ?? ''
    end = 1
    start = 0
    n = 1
  }
  $('tiles').innerHTML =
    visible
      .map(
        (e) =>
          `<button class="tile" data-go="${e.id}" aria-pressed="${selected === e.id}">${art(e.id)}<span>${tab === 2 && s.group === 'Cây trồng' && byPlant.has(e.id) ? byPlant.get(e.id)!.plant : e.name}</span>${tab === 2 && s.group === 'Cây trồng' && byPlant.has(e.id) ? '<small>' + byPlant.get(e.id)!.days.toLocaleString('vi-VN') + ' ngày</small>' : ''}${e.later ? '<i title="Đề xuất mở rộng">◇</i>' : ''}</button>`,
      )
      .join('') ||
    '<p class="none">Không tìm thấy mục phù hợp. <button class="link" id="clear">Xóa bộ lọc</button></p>'
  $('paging').innerHTML =
    `<span>${results.length} ${tab === 1 ? 'công trình' : 'mục'}</span>${pages > 1 ? `<div><button data-turn="-1" aria-label="Trang trước" ${s.page ? '' : 'disabled'}>${ico('ChevronLeft')}</button><strong>${s.page + 1} / ${pages}</strong><button data-turn="1" aria-label="Trang sau" ${s.page === pages - 1 ? 'disabled' : ''}>${ico('ChevronRight')}</button></div>` : ''}`
  $('detail').innerHTML = selected
    ? details(lookup[selected], end, start, n)
    : '<p class="none">Chọn một ô để xem chi tiết.</p>'
  $('clearQ').hidden = !s.q
  document
    .querySelectorAll<HTMLElement>('[data-filter]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === s.group)))
}
function render() {
  const [section, key, id] = location.hash.slice(1).split('/')
  tab = Math.max(
    0,
    nav.findIndex(([id]) => id === (section || 'gameplay')),
  )
  const entry = tab >= 3 ? undefined : collection().find((e) => e.id === key)
  selected = entry?.id ?? ''
  view = !!entry
  n = tab === 3 ? 25 : 1
  end = 1
  start = 0
  $('tabs').innerHTML =
    [nav[4], nav[5], ...nav.slice(0, 4)]
      .map(
        ([id, label, icon]) =>
          `<a href="#${id}" ${id === nav[tab][0] ? 'aria-current="page"' : ''}>${ico(icon, 21)}${label}</a>`,
      )
      .join('') +
    '<span class="proposal">' +
    (tab >= 4 ? 'Tài liệu DEV' : 'Bản đề xuất') +
    '</span>'
  document.body.classList.toggle('view', view)
  document.body.classList.toggle('proposals', tab < 4)
  document.title = (entry?.name ?? nav[tab][1]) + ' · Sổ tay sinh tồn'
  if (tab === 5) return development($('main'), key, id)
  if (tab === 4) {
    handbook($('main'), key, id)
    return
  }
  if (tab === 3) {
    $('main').innerHTML = balance()
    return
  }
  const s = state()
  if (tab === 0 && key === 'kien-kin') {
    s.group = groups[2]
    s.page = 0
    s.q = ''
  }
  if (entry) {
    if (!list().includes(entry)) {
      s.group =
        tab === 2
          ? (Object.keys(farmSections).find((k) => farmSections[k].includes(entry.id)) ?? 'Tất cả')
          : 'Tất cả'
      s.q = ''
    }
    s.page = Math.floor(list().indexOf(entry) / pageSize())
  }
  const options =
    tab === 2 ? [...Object.keys(farmSections), 'Tất cả'] : ['Tất cả', ...(tab ? classes : groups)]
  $('main').innerHTML = `<div class="book"><aside>
 ${tab === 2 ? '<button class="woodShortcut" data-go="sapling">' + art('sapling') + '<span>Tính lượng gỗ tự cung</span>' + ico('ArrowRight') + '</button>' : ''}
 <div class="search">${ico('Search', 21)}<input id="find" type="search" aria-label="Tìm kiếm" placeholder="Tìm ${tab === 2 ? 'cây, đất, công trình' : tab ? 'công trình' : 'vật tư'}…" autocomplete="off"><button id="clearQ" aria-label="Xóa tìm kiếm">${ico('X')}</button></div>
 <div class="filters">${options.map((g) => `<button data-filter="${g}">${g}</button>`).join('')}</div>
 <div id="tiles"></div><div id="paging"></div>
 </aside><article id="sheet"><a class="return" href="#${nav[tab][0]}">${ico('ChevronLeft')} ${nav[tab][1]}</a><div id="detail"></div></article></div>`
  $<HTMLInputElement>('find').value = s.q
  grid()
}
function resetHash() {
  document.title = nav[tab][1] + ' · Sổ tay sinh tồn'
  if (view || location.hash === '#vat-tu/kien-kin') {
    history.replaceState(null, '', '#' + nav[tab][0])
    view = false
    document.body.classList.remove('view')
  }
}
function update() {
  if (tab === 3) {
    const lucky = $<HTMLInputElement>('lucky')
    lucky.max = String(n)
    if (+lucky.value > n) lucky.value = String(n)
    $('projection').innerHTML = projection(
      n,
      +$<HTMLSelectElement>('rate').value,
      Math.max(0, Math.floor(+lucky.value)),
    )
  } else $('costs').innerHTML = costs(lookup[selected] as Building, start, end, n)
  document
    .querySelectorAll<HTMLButtonElement>('[data-step]')
    .forEach(
      (b) => (b.disabled = +b.dataset.step! > 0 ? n >= +$<HTMLInputElement>('quantity').max : n <= 1),
    )
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button')
  if (!b) return
  const { go, turn, filter, step, level } = b.dataset
  if (b.classList.contains('woodShortcut')) {
    if (location.hash !== '#nong-nghiep/sapling') {
      history.pushState(null, '', '#nong-nghiep/sapling')
      render()
    }
    $('trees').closest('section')?.scrollIntoView({ block: 'start' })
    return
  }
  if (go) {
    const hash =
      '#' +
      (tab === 2 && farmIds.includes(go)
        ? 'nong-nghiep'
        : 'levels' in lookup[go]
          ? 'cong-trinh'
          : 'vat-tu') +
      '/' +
      go
    if (hash !== location.hash) location.hash = hash
    else $('sheet').scrollIntoView({ block: 'start' })
  } else if (filter || turn || ['clear', 'clearQ'].includes(b.id)) {
    resetHash()
    const s = state()
    if (filter) {
      s.group = filter
      if (tab === 2) {
        s.q = ''
        $<HTMLInputElement>('find').value = ''
      }
    }
    if (b.id === 'clear' || b.id === 'clearQ') {
      s.q = ''
      $<HTMLInputElement>('find').value = ''
      if (b.id === 'clear') s.group = 'Tất cả'
    }
    s.page = turn ? s.page + Number(turn) : 0
    grid()
    if (turn && mobile.matches) $('main').scrollIntoView()
  } else if (level) {
    end = +level
    start = end - 1
    $('body').innerHTML = structure(lookup[selected] as Building, end, start, n)
    document.querySelector<HTMLElement>('[data-level="' + end + '"]')?.focus({ preventScroll: true })
  } else if (step) {
    const el = $<HTMLInputElement>('quantity')
    n = Math.min(+el.max, Math.max(1, n + Number(step)))
    el.value = String(n)
    update()
  } else if (b.id === 'roll' && pools[selected]) {
    $('sample').innerHTML = sample(selected)
  }
})
document.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement
  if (el.id === 'find') {
    resetHash()
    if (!state().q || tab === 2) state().group = 'Tất cả'
    state().q = el.value
    state().page = 0
    grid()
  }
  if (['trees', 'rainShare', 'distiller'].includes(el.id)) {
    $('timberResults').innerHTML = woodReport(
      Math.max(1, Math.min(25, Math.trunc(+$<HTMLInputElement>('trees').value))),
      +$<HTMLSelectElement>('rainShare').value,
      +$<HTMLSelectElement>('distiller').value,
    )
  }
  if (el.id === 'quantity' && el.value) {
    n = Math.min(+el.max, Math.max(1, Math.floor(+el.value)))
    update()
  }
  if (el.id === 'rate' || el.id === 'lucky') update()
  if (el.id === 'start') {
    start = +el.value
    update()
  }
})
document.addEventListener('change', (e) => {
  const el = e.target as HTMLInputElement
  if (el.id === 'trees') el.value = String(Math.max(1, Math.min(25, Math.trunc(+el.value))))
  if (el.id === 'quantity') el.value = String(n)
  if (el.id === 'lucky') el.value = String(Math.min(n, Math.max(0, Math.floor(+el.value))))
})
window.addEventListener('hashchange', () => {
  const top = window.scrollY
  render()
  // Sticky navigation stays at y=0 even when following a link deep in a long article.
  const threshold = $('main').getBoundingClientRect().top + window.scrollY - $('tabs').offsetHeight
  if (mobile.matches || top > threshold) window.scrollTo(0, threshold)
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && view) location.hash = nav[tab][0]
})
render()
