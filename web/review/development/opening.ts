import report from './opening.json' with { type: 'json' }

type Row = (typeof report.rows)[number]
const times = [
  ['meal', 'Giao phần ăn đầu'],
  ['water', 'Giao nước đầu'],
  ['both', 'Đã giao cả hai'],
  ['stations', 'Đủ năm trạm'],
  ['netReady', 'Đủ lưới đã đặt'],
] as const
const average = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
const elapsed = (ticks: number | null) => {
  if (ticks == null) return 'Chưa đạt'
  const minutes = (ticks * 1440) / report.dayTicks
  return Math.floor(minutes / 60) + 'g ' + String(minutes % 60).padStart(2, '0') + 'p'
}

export function openingChart(panel: HTMLElement) {
  panel.innerHTML = `<div class="mixControls">
    <label>Xây trước<select id="openingStart"><option value="Water">Bàn ghép và nồi</option><option value="Fish">Giá câu và bếp</option></select></label>
    <label>Lưới sau khi có trạm<select id="openingNets"><option value="0">Không đặt</option><option value="1">Một mạn</option><option value="2">Hai mạn</option></select></label>
  </div>
  <fieldset class="openingRange"><legend>Đến khi bao nhiêu nhóm đạt mốc?</legend>
    <label><input type="radio" name="openingRank" value="median" checked> 50%</label>
    <label><input type="radio" name="openingRank" value="p90"> 90%</label>
  </fieldset>
  <div class="openingResults" aria-live="polite"></div>
  <small>Thời gian đã trôi trong game. Số lượng tính trung bình mỗi nhóm sau ${report.days} ngày. Hàng cuối đếm số lần trễ trong ${report.groups * report.floorLimit} lần hẹn xây sàn.</small>`
  const start = panel.querySelector<HTMLSelectElement>('#openingStart')!
  const nets = panel.querySelector<HTMLSelectElement>('#openingNets')!
  const result = panel.querySelector<HTMLElement>('.openingResults')!
  function draw() {
    const rows = report.rows.filter(
      (r) => r.plan.startsWith(start.value) && r.nets === Number(nets.value),
    )
    const rank = panel.querySelector<HTMLInputElement>('input[value="p90"]')!.checked ? 'p90' : 'median'
    const pair = (label: string, metric: (row: Row) => string, key: string) =>
      `<tr data-measure="${key}"><th scope="row">${label}</th>${rows.map((row) => `<td>${metric(row)}</td>`).join('')}</tr>`
    const measures = times.filter(([key]) => key !== 'netReady' || nets.value !== '0')
    const max = Math.max(1, ...measures.flatMap(([key]) => rows.map((r) => r[key][rank] ?? 0)))
    const milestones = measures
      .map(([key, label]) =>
        pair(
          label,
          (row) => {
            const ticks = row[key][rank]
            return `<strong>${elapsed(ticks)}</strong><i style="width:${(100 * (ticks ?? 0)) / max}%"></i>`
          },
          key,
        ),
      )
      .join('')
    const mean = (label: string, k: 'meals' | 'bottles' | 'planks') =>
      pair(label, (r) => average.format(r[k] / report.groups), k)
    result.innerHTML = `<table><thead><tr><th scope="col">Mốc</th><th scope="col">Chỉ cành</th><th scope="col">Bù ván</th></tr></thead>
      <tbody>${milestones}</tbody>
      <tbody>${mean('Phần ăn đã nấu', 'meals')}${mean('Bình đã đun', 'bottles')}${mean('Ván làm chất đốt', 'planks')}${pair('Ô sàn trễ hẹn', (r) => String(r.late), 'late')}</tbody></table>`
  }
  panel.onchange = draw
  draw()
}
