import { lookup, combine, expand, type Building } from './catalog'
import { symbol as ico } from './art'
import { parts, counter } from './details'
export function projection(n: number, rate: number, found: number) {
  const floor = lookup.floor as Building
  const raw = expand(
    combine(
      floor.levels.slice(1).map((l) => l.cost),
      n,
    ),
  )
  const steel = raw.roots.steel || 0
  const bearings = raw.roots.bearingpart / 5
  const direct = Math.min(found, bearings)
  const missing = (bearings - direct) * 5
  const beams = steel * 2 + Math.ceil(missing / 2)
  const labor = n * floor.levels.slice(1).reduce((t, l) => t + l.work, 0) + raw.work - 20 * direct
  const pulls = 24 * beams + 20 * steel + 14 * Math.ceil(missing / 2)
  const base = { ...raw.roots, bearingpart: missing, tin: raw.roots.tin - direct }
  return `<div class="figures">
  <div><b>${steel}</b> tấm thép</div><div><b>${bearings}</b> vòng bi kín</div>
  <div><b>${beams}</b> lượt tời</div><div><b>≥ ${Math.ceil(beams / rate)}</b> ngày kéo</div>
 </div>
 <h3>Đầu vào cho ${n} ô</h3>${parts(Object.fromEntries(Object.entries(base).filter(([, v]) => v)))}
 <p>${direct ? direct + ' vòng bi có sẵn thay ' + direct * 5 + ' cụm bi mòn và ' + direct + ' tôn. ' : ''}Cần ${steel * 2} dầm để lấy thép và ${Math.ceil(missing / 2)} dầm khác để lấy cụm bi. Không thể nhận cả hai từ cùng một dầm.</p>
 <p><b>${(labor + pulls).toLocaleString('vi-VN')} công</b> gồm nâng sàn, gia công, kéo và tháo dầm. Chưa gồm nhặt đồ nhẹ, dựng máy, chế búa, di chuyển và sửa hỏng. Mốc ngày chỉ tính thời gian cung ứng dầm nếu luôn đạt số lượt đã chọn.</p>`
}
export function balance() {
  return `<div class="guide"><article><div class="heading">${ico('Scale', 26)}<h2>Gỗ hay thép?</h2></div>
 <p>Thử nâng sàn có sẵn từ cấp 1 lên 4. So sánh gia cố một mặt bè với thay toàn bộ 25 ô. Mỗi vòng bi cũng có thể dùng cho lưới, kho hoặc tời.</p>
 <div class="budget"><label for="quantity">Số ô cần nâng</label>${counter(25, 1681)}</div>
 <div class="budget"><label for="rate">Lượt kéo dầm mỗi ngày</label><select id="rate">${[1, 2, 4, 8].map((k) => `<option ${k === 4 ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
 <div class="budget"><label for="lucky">Vòng bi tìm được nguyên vẹn</label><input id="lucky" min="0" max="25" type="number" value="0"></div>
 <div id="projection" aria-live="polite">${projection(25, 4, 0)}</div>
 <section><h3>Điểm nghẽn có chủ đích</h3><p>Mỗi ô đòi 3 tấm thép và 1 khớp giảm chấn. Hòm máy có thể cho vòng bi hoàn chỉnh. Nếu kém may mắn, giữ cụm bi để ghép hoặc kéo dầm tháo phụ tùng. Không cần quay trúng đồ hiếm để duy trì thức ăn và nước.</p>
 <p>Muốn nâng ít ô hơn? Ưu tiên nơi thường bị va đập. Phần giữa vẫn có thể dùng gỗ, dành thép cho máy và chỗ phòng thủ.</p></section>
 <section><h3>Thử nhịp thu gom</h3>
 <p>Với 30 cơ hội tiếp cận mỗi ngày, một nửa số lần thử gom đủ vật liệu cho bàn tháo và nồi cất trong 2 ngày. Thêm giá câu và bếp cần tổng cộng khoảng 3 ngày. Đủ cả xưởng và tời tay mất khoảng 10 ngày, hoặc 11 ngày nếu bỏ qua mọi thùng.</p>
 <p>Đề xuất cho nhóm mang theo nước và thức ăn dự phòng, vài chai dùng lại và một nồi móp kẹt phao gần bè. Có thể làm mồi từ túi màu khi thiếu rong.</p>
 <p class="muted">Mỗi kịch bản thử 2.048 lần với 6 ván, 2 dây lúc đầu. Chỉ đếm nguồn vật tư, chưa tính di chuyển, công lao động hay tiêu hao sinh hoạt. Các con số này dùng để duyệt thiết kế.</p></section></article>
 <article class="guideNotes"><div class="heading">${ico('Compass', 26)}<h2>Thế giới không chia chặng</h2></div>
 <p>Một trận mưa nối hành tinh với đại dương vô tận. Bè đi qua những vùng khác nhau theo dòng. Đảo, xác tàu và sinh vật có thể xuất hiện ngay từ đầu. Khả năng tiếp cận phụ thuộc con người, dụng cụ, công nghệ và hoàn cảnh.</p>
 <section><h3>${ico('Waves')} Đồ nổi và hàng trong thùng</h3>
 <p>Vật thường chiếm một món. Vật liên kết được mang nguyên về bàn tháo. Hòm và container chỉ là nơi lấy hàng. Mở ngay ngoài biển, chọn thứ mang về trước, bỏ lại vỏ. Chỉ rút hàng ngẫu nhiên lần đầu. Đổi người hay tải lại đều giữ nguyên phần còn lại. Hết thời gian tiếp cận thì mất phần chưa lấy.</p>
 <p>Túi và tải trọng giới hạn từng chuyến. Lưới đón đồ nhỏ để người rảnh làm việc khác. Tời hỗ trợ vật nặng. Máy vẫn cần năng lượng, chỗ chứa và người bảo dưỡng.</p></section>
 <section><h3>${ico('Hammer')} Làm theo lệnh</h3><p>Chọn số lượng, phân người, vận chuyển rồi mới trừ dần theo tiến độ. Công là khối lượng việc chuẩn. Tay nghề ảnh hưởng tốc độ, thời gian chờ phụ thuộc quá trình. Một ngày có 480 bước. Mỗi lần nâng giữ lại phần đã xây.</p></section>
 <section><h3>${ico('Shield')} Phạm vi phát triển</h3><p>Ưu tiên tài nguyên nổi, dựng bè, nước, đồ ăn và xưởng thủ công. Lặn, mỏ đảo, điện và thủy quái là các hướng nghiên cứu sau. Khi có nguy hiểm, bè có thể hỏng, người có thể chết. Sửa sàn và bảo vệ đường rút là lựa chọn của người chơi.</p></section>
 </article></div>`
}
