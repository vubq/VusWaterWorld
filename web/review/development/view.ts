import { art, symbol } from '../art'
import { iconUrl } from '../../src/ui/assets/art'
import { connections, entry, search, shelves, tag, type Result } from './library'
import { openingChart } from './opening'
import { mixedChart } from './mixed'
import { housingChart } from './housing'
import { deckChart } from './decks'
import './style.css'

const charts = new Map([
  ['van-hanh', mixedChart],
  ['khoi-dau', openingChart],
  ['quy-mo', housingChart],
  ['mo-rong-be', deckChart],
])

const states = new Map(shelves.map((s) => [s.key, { filter: '', offset: 0, query: '' }]))
const image = (icon: string, proposal = false) =>
  proposal || !iconUrl(icon) ? art(icon) : '<img src="' + iconUrl(icon) + '" alt="">'
const badge = (title: string) => '<span class="docTag" data-tag="' + title + '">' + title + '</span>'
const links = (list: [string, string][]) =>
  '<div class="docLinks">' +
  list
    .map(([path, label]) => '<a href="#' + path + '">' + label + ' ' + symbol('ArrowRight', 16) + '</a>')
    .join('') +
  '</div>'

function comparison(id: string) {
  const shot = (name: string, label: string, width = 1280, height = 800) => {
    const src = './art/' + name + '.webp'
    return `<figure class="raftComparison"><figcaption>${label}</figcaption>
      <a href="${src}" target="_blank" rel="noopener"><img width="${width}" height="${height}" alt="${label}" src="${src}"></a></figure>`
  }
  switch (id) {
    case 'cuu-ho-gacha':
      return [
        shot(
          'castaway-132-islet',
          'Đảo nổi nhỏ bán hiện thực chở người trôi dạt vẫy tay ngoài mạn bè, ghim Hải đồ hiện hạng S và bọt sóng bám mép bờ',
        ),
        shot(
          'castaway-132-card',
          'Thẻ chiêu mộ Hải đồ với nhân vật 3D xoay được, hạng S (+60% XP), đặc điểm thật, chỉ số nền, kiểm tra chỗ ở và nút Bỏ qua / Thu nhận',
        ),
        '<details><summary>Hai cụm trôi còn lại (mảnh bè gỗ, xuồng cứu sinh) và bảng Thành viên phân trang nhiều dân</summary>',
        shot('castaway-132-raft', 'Mảnh bè gỗ nhỏ buộc dây gai, cột cờ vải buồm phất phơ cùng người sống sót hạng A'),
        shot('castaway-132-boat', 'Xuồng cứu sinh hai mũi có đèn bão, cuộn dây mũi và người trôi dạt hạng B'),
        shot(
          'castaway-132-roster',
          'Bảng Thành viên với 5 cư dân, chân dung SVG procedural đồng bộ 3D, huy hiệu hạng và phân trang tại chỗ Trang 1/2',
        ),
        '</details>',
      ].join('')
    case 'quy-mo':
      return [
        shot(
          'tent-131-before',
          'Trước phiên 131 · Mái lều màu phẳng chưa áp vân vải và thanh tổng quát trên cùng chưa có dân số',
        ),
        shot(
          'tent-131-after',
          'Sau phiên 131 · Vải buồm dệt khâu dọc đồng bộ kho/trạm và dân số 3/4 ngay trên thanh HUD chính',
        ),
        '<details><summary>Cận cảnh chất liệu lều đôi và trạng thái ngủ trong lều</summary>',
        shot(
          'tent-131-close',
          'Cận cảnh lều đôi (0° và 90°) cạnh kho và trạm · khung chữ A chằng dây gai, vải buồm dệt và sạp gỗ',
        ),
        shot('tent-130', 'Hai người đang ngủ trong lều · Chạm chân dung để mở hồ sơ nhân vật'),
        '</details>',
      ].join('')
    case 'chat-lieu-be':
      return (
        shot('raft-112-before', 'Bè khởi đầu · Trước hiệu chỉnh') +
        shot('raft-112-after', 'Bè khởi đầu · Sau hiệu chỉnh')
      )
    case 'dong-bo-do-hoa':
      return [
        shot(
          'raft-113-developed',
          'Trước nâng cấp (phiên 113) · trạm và kệ còn màu gỗ cam, thiếu bóng chân và bọt phao lưới',
        ),
        shot(
          'raft-114-developed',
          'Sau nâng cấp (phiên 114) · đồng bộ gỗ tận dụng, kim loại xước, 4 dáng kiện, bóng trạm và bọt phao lưới',
        ),
        shot('raft-114-close', 'Cận cảnh các trạm, kho, kệ kho và vật liệu sau nâng cấp'),
        shot(
          'raft-114-night',
          'Cảnh đêm sau nâng cấp · quầng lửa ấm dưới buồng đốt bếp kín và nồi ngưng tụ',
        ),
      ].join('')
    case 'ban-tay-ban-chan':
      return [
        shot('crew-127-front', 'Trước · Đầu 0,74 và tay chân B', 1350, 650),
        shot('crew-128-front', 'Sau · Đầu 0,70 và tay chân B', 1350, 650),
        shot('crew-126-live-detail0', 'Cận cảnh tay chân B · Phiên 126', 1350, 720),
        '<details><summary>Góc nghiêng, cầm búa và bước đi</summary>',
        shot('crew-127-angle', 'Trước · Góc nghiêng 0,74', 1350, 650),
        shot('crew-128-angle', 'Sau · Góc nghiêng 0,70', 1350, 650),
        shot('crew-126-live-action0', 'Tư thế cầm búa và bước đi · Phiên 126', 1350, 720),
        '</details>',
        '<details><summary>Các mẫu tay tròn C, D trước đây</summary>',
        shot('hands-125-detail0', 'Chính diện và nghiêng · Bản cũ / C tròn gọn / D tròn đầy', 1350, 720),
        shot('hands-125-body0', 'Toàn thân · Bản cũ / C / D', 1350, 720),
        shot('hands-125-action0', 'Cầm búa và bước đi · Bản cũ / C / D', 1350, 720),
        shot('hands-125-crew1', 'C tròn gọn · Minh, An và Hải', 1350, 720),
        shot('hands-125-crew2', 'D tròn đầy · Minh, An và Hải', 1350, 720),
        '</details>',
        '<details><summary>So lại các mẫu tay và chân A, B trước đây</summary>',
        shot('crew-126-old-front', 'Đầu 0,79 và tay chân cũ', 1350, 650),
        shot('crew-126-new-front', 'Đầu 0,76 và tay chân B', 1350, 650),
        shot('crew-126-new-angle', 'Góc nghiêng 0,76', 1350, 650),
        shot('limbs-124-detail0', 'Minh nhìn nghiêng · Bản cũ / A / B', 1350, 720),
        shot('limbs-124-body0', 'Toàn thân · Bản cũ / A / B', 1350, 720),
        shot('limbs-124-front0', 'Minh nhìn thẳng · Bản cũ / A / B', 1350, 720),
        shot('limbs-124-action0', 'Cầm búa và bước đi · Bản cũ / A / B', 1350, 720),
        shot('limbs-124-detail1', 'An · Bản cũ / A / B', 1350, 720),
        shot('limbs-124-detail2', 'Hải · Bản cũ / A / B', 1350, 720),
        '</details>',
      ].join('')
    case 'net-mat':
      return [
        shot('face-122-a-front', 'Nét mặt A · Minh, An và Hải ở phiên 123', 1350, 366),
        shot('face-123-all', 'Sáu kiểu mặt · Tám tông da và các kiểu tóc, râu', 1500, 492),
        '<details><summary>Chớp mắt, góc nghiêng và so với các mẫu cũ</summary>',
        shot('face-123-blink', 'A · Ở giữa nhịp chớp mắt', 1500, 492),
        shot('face-122-orig-front', 'Trước khi áp dụng A · Minh, An và Hải', 1350, 366),
        shot('face-122-b-front', 'B · Mắt chấm, bỏ mày và điểm sáng', 1350, 366),
        shot('face-122-a-angle', 'A · Góc nghiêng', 1350, 366),
        shot('face-122-b-angle', 'B · Góc nghiêng', 1350, 366),
        shot('face-122-a1280-close', 'A · Góc chơi khi phóng gần'),
        shot('face-122-b1280-close', 'B · Góc chơi khi phóng gần'),
        '</details>',
      ].join('')
    case 'ti-le-nhan-vat':
      return [
        shot('stance-121-before', 'Trước · Minh, An và Hải', 1350, 650),
        shot('stance-121-after', 'Sau · Cùng góc máy, ánh sáng và nhịp đứng', 1350, 650),
        '<details><summary>Góc nghiêng và so sánh trên bè</summary>',
        shot('stance-121-angle', 'Sau · Cổ áo, cằm và vị trí hai chân', 1350, 650),
        shot('stance-121-before-deck', 'Trên bè · Trước'),
        shot('stance-121-after-deck', 'Trên bè · Sau'),
        '</details>',
      ].join('')
    default:
      return ''
  }
}

export function development(main: HTMLElement, key: string, id: string) {
  const shelf = shelves.find((s) => s.key === key) ?? shelves[0]
  const root = 'phat-trien/' + shelf.key
  const state = states.get(shelf.key)!
  let selected = shelf.pages.find((p) => p.id === id)
  const filters = shelf.filters.length ? ['', ...shelf.filters] : []
  const base = shelf.pages.map((p) => entry(shelf.key, p))
  const heading = selected?.title ?? shelf.name
  document.title = heading + ' · Phát triển · Sổ tay sinh tồn'
  main.innerHTML = `<div class="docs ${selected ? 'reading' : ''}">
 <div class="docTabs">${shelves.map((s) => `<a href="#phat-trien/${s.key}" ${s === shelf ? 'aria-current="page"' : ''}>${symbol(s.icon)}${s.name}</a>`).join('')}</div>
 <div class="docIndex">
 <div class="docFind">${symbol('Search', 20)}<input id="docSearch" type="search" autocomplete="off" aria-label="Tìm trong toàn bộ Info" placeholder="Tìm trong toàn bộ Info…"><button aria-label="Xóa tìm kiếm" id="docClear">${symbol('X')}</button></div>
 <div class="docFilters">${filters.map((v) => `<button data-status="${v}">${v || 'Tất cả'}</button>`).join('')}</div>
 <div class="docSummary" role="status"></div>
 <div class="docRows"></div></div>
 <div class="docPage"></div></div>`
  const box = main.querySelector<HTMLInputElement>('#docSearch')!
  const rows = main.querySelector<HTMLElement>('.docRows')!
  const filterBar = main.querySelector<HTMLElement>('.docFilters')!
  const reader = main.querySelector<HTMLElement>('.docPage')!
  const reset = main.querySelector<HTMLButtonElement>('#docClear')!
  function read(row?: Result) {
    const page = selected ?? shelf.pages.find((p) => root + '/' + p.id === row?.path)
    if (!page) {
      reader.innerHTML = `<div class="docEmpty">${symbol('Search', 32)}<h2>${row ? 'Chọn một kết quả' : 'Chưa tìm thấy mục phù hợp'}</h2><p>${row ? 'Mở từng kết quả để xem luật chơi, tài liệu hoặc thiết kế tương ứng.' : 'Thử một từ ngắn hơn hoặc xóa tìm kiếm.'}</p></div>`
      return
    }
    const more = connections(page)
    reader.innerHTML = `<a class="docReturn" href="#${root}">${symbol('ChevronLeft')} ${shelf.name}</a>
  <div class="docHeading"><div class="docSeal">${image(page.icon)}</div><div>${badge(tag(page))} ${'date' in page ? '<time>' + page.date + '</time>' : ''}<h2>${page.title}</h2></div></div>
  <p class="docLead">${page.lead}</p>
  ${comparison(page.id)}
  ${charts.has(page.id) ? '<div class="mixChart"></div>' : ''}
  <div class="docText ${page.id === 'lenh' ? 'docCommands' : ''}">${page.text.map(([name, desc]) => `<div><h3>${name}</h3><p>${desc}</p></div>`).join('')}</div>
  <div class="docCheck"><h3>${symbol('Shield')} Cách kiểm chứng</h3><p>${page.check}</p></div>
  ${links(page.links)}
  ${more.length ? '<h3>Liên kết phát triển</h3>' + links(more) : ''}
  ${page.sources?.length ? '<details><summary>Tệp đối chiếu trong dự án</summary>' + page.sources.map((f) => '<code>' + f + '</code>').join('') + '</details>' : ''}`
    const plot = reader.querySelector<HTMLElement>('.mixChart')
    if (plot) charts.get(page.id)?.(plot)
  }
  function show(restore = false) {
    const query = state.query.trim()
    const results = query ? search(query) : base.filter((r) => !state.filter || r.label === state.filter)
    filterBar.hidden = !!query || !filters.length
    reset.hidden = !state.query
    filterBar
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.status === state.filter)))
    main.querySelector('.docSummary')!.textContent = query
      ? results.length + ' kết quả trong Info'
      : results.length + ' mục · ' + shelf.intro
    const current = selected ? root + '/' + selected.id : results[0]?.path
    rows.innerHTML =
      results
        .map(
          (
            r,
          ) => `<a href="#${r.path}" ${r.path === current && r.path.startsWith(root + '/') ? 'aria-current="page"' : ''}>
  <span class="docPin">${image(r.icon, r.proposal)}</span>
  <span>${badge(r.label)}<strong>${r.title}</strong></span>${symbol('ChevronRight', 17)}</a>`,
        )
        .join('') || '<p>Không có kết quả. Hãy thử từ khác hoặc xóa tìm kiếm.</p>'
    read(results[0])
    rows.scrollTop = restore ? state.offset : 0
    const active = rows.querySelector<HTMLElement>('[aria-current]')
    if (selected && active && rows.clientHeight) {
      const diff = active.getBoundingClientRect().top - rows.getBoundingClientRect().top
      if (diff < 0 || diff + active.offsetHeight > rows.clientHeight)
        rows.scrollTop += diff - rows.clientHeight / 3
    }
  }
  function update() {
    state.query = box.value
    if (selected) {
      history.replaceState(null, '', '#' + root)
      selected = undefined
      main.querySelector('.docs')!.classList.remove('reading')
      document.title = shelf.name + ' · Phát triển · Sổ tay sinh tồn'
    }
    show()
  }
  box.value = state.query
  box.oninput = update
  reset.onclick = () => {
    box.value = ''
    box.focus()
    update()
  }
  filterBar.onclick = (e) => {
    const b = (e.target as Element).closest('button')
    if (b) {
      state.filter = b.dataset.status ?? ''
      update()
    }
  }
  rows.onscroll = () => {
    state.offset = rows.scrollTop
  }
  show(true)
}
