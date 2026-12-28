import { deckLimit, deckBudget } from '../../src/game/placement.ts'
import { combine, dwellingLevels, lookup, type Building } from '../catalog.ts'

// Full rectangles are test fixtures. They are not new game boundaries.
const footprints = [
  [5, 5],
  [11, 11],
  [7, 17],
  [15, 15],
  [21, 21],
  [31, 31],
  [41, 41],
] as const
const floor = (lookup.floor as Building).levels[0]
const frame = { cost: { plank: 8, rope: 4 }, work: 40 }
const stair = { cost: { plank: 4, rope: 2, bamboo: 2 }, work: 28 }
const upper = { cost: { plank: 3, rope: 1 }, work: 14 }

export function deckEstimate(
  width: number,
  length: number,
  from: number,
  loft: boolean,
  house: boolean,
) {
  const total = width * length
  const extra = total - from * from
  const parts = [{ cost: combine([floor.cost], extra), work: floor.work * extra }]
  // The stair opening replaces two out of nine deck panels.
  if (loft) parts.push(frame, stair, { cost: combine([upper.cost], 7), work: upper.work * 7 })
  if (loft && house) parts.push(dwellingLevels[0])
  return {
    total,
    extra,
    fits: width <= deckLimit * 2 + 1 && length <= deckLimit * 2 + 1 && total <= deckBudget,
    costs: combine(parts.map((p) => p.cost)),
    work: parts.reduce((sum, p) => sum + p.work, 0),
  }
}

const number = (n: number) => n.toLocaleString('vi-VN')

export function deckChart(panel: HTMLElement) {
  panel.innerHTML = `<div class="mixControls">
    <label>Sàn nổi sau mở rộng<select id="deckSize">${footprints.map(([w, l], i) => `<option ${i === 4 ? 'selected' : ''}>${w} × ${l}</option>`).join('')}</select></label>
    <label>Sàn đã ghép kín<select id="deckFrom"><option value="5">5 × 5 · 25 ô</option><option value="11">11 × 11 · 121 ô</option></select></label>
    <label>Tầng trên · đề xuất<select id="deckLoft"><option>Chỉ nới sàn nổi</option><option>Thêm một gác 3×3</option><option>Gác 3×3 và một lều đôi</option></select></label>
    </div><div class="mixPlots" aria-live="polite"></div>
    <small>Giả định ghép kín hình chữ nhật. Dự toán từ vật tư rời, chưa tính công vận chuyển. Gác cần chín ô nền phù hợp và lối tiếp cận. DEV cho ghép đến 1.681 ô sàn nổi, mỗi trục từ −40 đến 40. Gác và lều mới là dự toán.</small>`
  const size = panel.querySelector<HTMLSelectElement>('#deckSize')!
  const start = panel.querySelector<HTMLSelectElement>('#deckFrom')!
  const loft = panel.querySelector<HTMLSelectElement>('#deckLoft')!
  const out = panel.querySelector<HTMLElement>('.mixPlots')!
  function draw() {
    const [width, length] = footprints[size.selectedIndex]
    start.options[1].disabled = Math.min(width, length) < 11
    if (start.selectedOptions[0].disabled) start.selectedIndex = 0
    const from = Number(start.value)
    const upstairs = loft.selectedIndex > 0
    const house = loft.selectedIndex === 2
    const { total, extra, fits, costs, work } = deckEstimate(width, length, from, upstairs, house)
    const space = 220 / Math.max(width, length)
    const figure = `<div class="deckDiagram" aria-hidden="true">
    <div class="deckArea" style="--cell:${space}px;width:${width * space}px;height:${length * space}px"><span style="width:${from * space}px;height:${from * space}px"></span></div>
    </div>`
    out.innerHTML = `<div class="deckSummary">${figure}<div><strong>${number(total)} ô sàn nổi · Thêm ${number(extra)} ô</strong>
    <p>${fits ? 'Trong giới hạn DEV.' : 'Vượt giới hạn DEV.'} Nâu là nền đã có, xanh là ô ghép thêm.</p>
    <strong>${number(costs.plank)} ván · ${number(costs.rope)} dây${costs.bamboo ? ' · ' + costs.bamboo + ' tre' : ''}${costs.cloth ? ' · ' + costs.cloth + ' vải' : ''} · ${number(work)} công</strong></div></div>
    ${
      upstairs
        ? `<div class="deckSummary"><div class="deckUpper" aria-label="Mặt bằng gác 3×3" role="img"><span>${house ? 'Lều đôi' : '4 ô trống'}</span><b>Thang</b><i>Lối đi</i></div>
    <div><strong>Gác thử · 7 ô lát + 2 ô thông tầng</strong><p>Thang chiếm 2 ô bên dưới. Trên gác chừa 3 ô đi lại, còn vùng 2×2 ${house ? 'cho 2 người ở.' : 'để đặt nhà. Gác trống chưa có chỗ ở.'}</p></div></div>`
        : ''
    }`
  }
  panel.onchange = draw
  draw()
}
