import { combine, dwellingLevels, lookup, type Building } from '../catalog.ts'
import { provisions } from '../provisions.ts'

// Three example sites on the initial 5×5 raft. C extends the starboard edge.
// This diagram is a design aid, independent of accounts and simulation state.
const layout = ['..... ', '.KK.CC', '.KK.CC', '.AABB ', '.AABB ']
const sites = ['A', 'B', 'C'] as const
type Placement = [number, number, number]

export function housingExample(levels: Placement, residents: number) {
  const extra = levels[2] ? 2 : 0
  const floor = (lookup.floor as Building).levels[0]
  const phases = levels.flatMap((tier) => dwellingLevels.slice(0, tier))
  const costs = combine([...phases.map((l) => l.cost), combine([floor.cost], extra)])
  const work = phases.reduce((n, l) => n + l.work, extra * floor.work)
  const beds = levels.map((tier) => dwellingLevels[tier - 1]?.beds ?? 0)
  const capacity = beds.reduce((sum, n) => sum + n, 0)
  const deck = layout.map((row) =>
    Array.from(row, (cell, x) => {
      if (cell === 'K' || cell === ' ' || cell === '.') return cell
      const i = sites.findIndex((s) => s === cell)
      return beds[i] ? cell : x < 5 ? '.' : ' '
    }).join(''),
  )
  return {
    deck,
    beds,
    capacity,
    extra,
    costs,
    work,
    free: Math.max(0, capacity - residents),
    temporary: Math.max(0, residents - capacity),
    daily: provisions(residents, 1, 0, 0),
  }
}

export function housingChart(panel: HTMLElement) {
  const options = ['Chưa xây', ...dwellingLevels.map((l) => l.name + ' · ' + l.beds + ' chỗ')]
  const select = (id: string, name: string, choices: string[], current: number) =>
    `<label>${name}<select id="${id}">${choices.map((label, i) => `<option ${i === current ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`
  panel.innerHTML = `<div class="homePreview">
    <div class="homeMap" role="img"></div>
    <div class="mixControls">
    ${sites.map((site) => select('home' + site, site === 'C' ? 'C · Nới mạn phải' : site + ' · Sàn có sẵn', options, 1)).join('')}
    ${select(
      'homePeople',
      'Số người trên bè',
      Array.from({ length: 12 }, (_, i) => i + 1 + ' người lớn'),
      2,
    )}
    </div></div>
    <div class="mixPlots" aria-live="polite"></div>
    <small>Số bên cạnh A, B, C là sức chứa. Ô vàng là lối đi. Kho có sẵn, chưa tính trạm khác. Vị trí C cần hai ô sàn mới. Chi phí tính từ đầu. Định mức ăn uống theo công cụ dự trữ DEV.</small>`
  const map = panel.querySelector<HTMLElement>('.homeMap')!
  const result = panel.querySelector<HTMLElement>('.mixPlots')!
  const index = (id: string) => panel.querySelector<HTMLSelectElement>('#' + id)!.selectedIndex
  function update() {
    const people = index('homePeople') + 1
    const model = housingExample([index('homeA'), index('homeB'), index('homeC')], people)
    const { deck, beds, costs, work, capacity, temporary, free, daily } = model
    map.setAttribute(
      'aria-label',
      'Sơ đồ bè. Kho 2×2. ' + sites.map((s, i) => s + ' có ' + beds[i] + ' chỗ').join('. '),
    )
    map.innerHTML = deck
      .map((row, y) =>
        Array.from(row, (cell, x) => {
          if (cell === ' ' || (cell !== '.' && (row[x - 1] === cell || deck[y - 1]?.[x] === cell)))
            return ''
          const label =
            cell === '.'
              ? ''
              : cell === 'K'
                ? 'Kho'
                : cell + ' · ' + beds[sites.findIndex((s) => s === cell)]
          return `<span data-site="${cell}" style="grid-area:${y + 1}/${x + 1}/span ${label ? 2 : 1}/span ${label ? 2 : 1}">${label}</span>`
        }).join(''),
      )
      .join('')
    const state = temporary
      ? 'Thiếu ' + temporary + ' chỗ ở'
      : free
        ? 'Còn ' + free + ' chỗ'
        : 'Đủ chỗ, đã kín'
    result.innerHTML = `<strong>${people} người · ${capacity} chỗ ở · ${state}</strong>
      <p>${model.extra} sàn mới · ${costs.plank ?? 0} ván · ${costs.rope ?? 0} dây · ${costs.cloth ?? 0} vải · ${costs.bamboo ?? 0} tre · ${work} công</p>
      <p>Dự trù một ngày cho ${people} người lớn · ${daily.meals} khẩu phần và ${daily.water} bình nước.</p>`
  }
  panel.onchange = update
  update()
}
