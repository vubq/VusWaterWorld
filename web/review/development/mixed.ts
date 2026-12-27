import report from './mixed.json' with { type: 'json' }

const plans = [
  ['WaterFirst', 'Nước trước · Dùng cành'],
  ['FishFirst', 'Cá trước · Dùng cành'],
  ['WaterWithPlanks', 'Nước trước · Bù bằng ván'],
  ['FishWithPlanks', 'Cá trước · Bù bằng ván'],
  ['Singles', 'Nước trước · Từng món lẻ'],
  ['Gather', 'Chỉ thu gom'],
] as const
type Row = (typeof report.rows)[number]
const metrics: [keyof Omit<Row, 'plan' | 'nets' | 'paired'>, string][] = [
  ['water', 'Bình nước đã đun'],
  ['meals', 'Khẩu phần đã nấu'],
  ['fish', 'Cá đã câu'],
  ['kitchen', 'Mẻ nấu đã giao'],
  ['still', 'Mẻ đun đã giao'],
  ['fuel', 'Bó nhiên liệu đã làm'],
  ['planks', 'Ván đã chẻ làm nhiên liệu'],
  ['haul', 'Món vớt về kho'],
  ['swim', 'Bước bơi của cả nhóm'],
  ['stockWater', 'Bình còn ở kho'],
  ['stockMeals', 'Khẩu phần còn ở kho'],
  ['fuelOnly', 'Bước chỉ thiếu nhiên liệu'],
  ['bottleWait', 'Bước nồi thiếu vỏ bình'],
  ['fishWait', 'Bước bếp thiếu cá'],
]
const options = (pairs: readonly (readonly [string, string])[]) =>
  pairs.map(([key, label]) => `<option value="${key}">${label}</option>`).join('')
const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

export function mixedChart(panel: HTMLElement) {
  panel.innerHTML = `<div class="mixControls"><label>Cách vận hành<select id="mixPlan">${options(plans)}</select></label><label>Chỉ số<select id="mixMetric">${options(metrics)}</select></label></div>
  <div class="mixPlots" aria-live="polite"></div>
  <small>Mỗi thanh biểu thị trung bình của ${report.groups} nhóm trong ${report.days} ngày. Các bước chờ tính riêng từng trạm. Một bước tương ứng 3 phút trong game.</small>`
  const plan = panel.querySelector<HTMLSelectElement>('#mixPlan')!
  const metric = panel.querySelector<HTMLSelectElement>('#mixMetric')!
  const plot = panel.querySelector<HTMLElement>('.mixPlots')!
  function draw() {
    const rows = report.rows.filter((r) => r.plan === plan.value)
    const [k, title] = metrics[metric.selectedIndex]
    const peak = Math.max(1, ...rows.map((r) => r[k]))
    const base = rows[0][k]
    plot.innerHTML =
      rows
        .map((row) => {
          const delta = base ? ((row[k] - base) * 100) / base : 0
          const diff = row.nets && base ? (delta > 0 ? '+' : '') + number.format(delta) + '%' : ''
          return `<div class="mixPlot"><span>${row.nets} lưới</span>
      <div><i style="width:${(row[k] * 100) / peak}%"></i></div>
      <strong>${number.format(row[k] / report.groups)}</strong><span>${diff}</span></div>`
        })
        .join('') + `<p>${title} · Chênh lệch so với nhóm không đặt lưới.</p>`
  }
  plan.onchange = metric.onchange = draw
  draw()
}
