import rules from './rules.json'
import { provisions } from './provisions'
import { art, symbol } from './art'
import { items, icons, descriptions } from '../src/game/materials'
import { places, structures } from '../src/game/catalog'
import { plans } from '../src/game/buildCatalog'
import { iconUrl } from '../src/ui/assets/art'
import './handbook.css'

const chapters = [
  ['bat-dau', 'Khởi đầu', 'Compass'],
  ['vat-lieu', 'Kho hiện tại', 'PackageOpen'],
  ['tram', 'Xây & sản xuất', 'Hammer'],
  ['doi', 'Thành viên', 'Shield'],
  ['bien', 'Biển & thu gom', 'Waves'],
  ['du-tru', 'Tính dự trữ', 'Scale'],
  ['ke-hoach', 'Hướng mở rộng', 'Sprout'],
] as const
const photo = (key: string) => (iconUrl(key) ? '<img alt="" src="' + iconUrl(key) + '">' : art(key))
const icon = (k: number) => photo(icons[k])
const station = (k: number) => photo(plans[k].icon)
const material = (k: number, n = 0) =>
  '<a class="token" href="#gameplay/vat-lieu/' +
  k +
  '">' +
  icon(k) +
  items[k] +
  (n ? ' ×' + n : '') +
  '</a>'
const build = (k: number) =>
  '<a class="token" href="#gameplay/tram/' + k + '">' + station(k) + structures[k] + '</a>'
const bill = (counts: number[]) => counts.map((v, k) => (v ? material(k, v) : '')).join('')
const card = (title: string, html: string) =>
  '<section class="logcard"><h3>' + title + '</h3>' + html + '</section>'
const intro = (title: string, body: string) =>
  '<div class="logintro"><h2>' + title + '</h2><p>' + body + '</p></div>'
const link = (key: string, label: string) =>
  '<a class="ref" href="#' + key + '">' + label + ' ' + symbol('ArrowRight', 16) + '</a>'
const line = (title: string, desc: string) => '<p><strong>' + title + '</strong> · ' + desc + '</p>'
const info = [
  'Mở rộng bên cạnh sàn đã ghép. Sàn hoàn tất mới đỡ được trạm. DEV cho ghép tối đa 1.681 ô kể cả 25 ô lõi và sàn đã đặt xây. Mỗi trục từ −40 đến 40.',
  '',
  '',
  '',
  'Chứa thêm ' + rules.slots + ' ô. Người giao hàng chọn kho gần. Hàng dư ở bãi tạm tự nhập khi có chỗ.',
  'Ép can, uốn ống và chẻ ván. Để dựng nồi, ép hai tấm rồi uốn một tấm thành ống.',
  'Giữ một cạnh hở ra biển. Uống nước trả lại vỏ bình. Mẻ ngắn vẫn cần một bó nhiên liệu.',
  'Đặt ở mạn bè và giữ một cạnh hở. Dây câu và mồi gỗ đi cùng giá. Mỗi lần câu có người trực cho một cá tươi.',
  'Nấu cá thành khẩu phần ăn liền. Chọn số chẵn để tận dụng nhiên liệu. Không dùng cá sống khi đói.',
  'Chọn theo đầu ra. Tháo ván trả đồng thời gỗ và dây. Tước vải lấy dây, gỡ phao lấy lưới hoặc tháo tre lấy cả ống và dây.',
  'Chọn hai ô liền nhau ở cạnh ngoài cùng. Lưới tự quay ra mũi, đuôi hoặc một trong hai mạn. Chừa vùng nước 2×2 phía trước. Hai phao đi theo sóng, miệng lưới ngập nước. Mép bắt cách tâm ô neo 2 ô. Khi sàn nhô xa hơn cùng phía, dòng có thể lệch khỏi lưới.',
  'Hai chỗ ngủ dùng chung, giảm mệt nhanh hơn 10%. Giữ một lối đi ở ít nhất một đầu lều. Ván tàu, dây dù và vải buồm đều có thể vớt ở cả năm vùng biển.',
]
type Job = (typeof rules.recipes)[number]
function formula(r: Job) {
  const job = rules.jobs.find((j) => j.id === r.skill)!
  return (
    '<div class="liveRecipe"><div>' +
    (r.input == null ? 'Mồi gỗ dùng lại' : material(r.input, 1)) +
    (r.unit == null ? '' : material(r.unit, r.batch)) +
    '</div>' +
    symbol('ArrowRight') +
    '<div>' +
    material(r.item, r.batch) +
    (r.byproduct == null ? '' : material(r.byproduct, r.batch)) +
    '</div></div><small>' +
    job.name +
    ' · ' +
    r.work +
    ' công / món · ' +
    r.work * r.batch +
    ' công / mẻ đủ</small>'
  )
}
function index(key: string, ids: number[], active: number) {
  const isItem = key === 'vat-lieu'
  return (
    '<div class="liveGrid">' +
    ids
      .map(
        (k) =>
          '<a class="tile" ' +
          (active === k ? 'aria-current="true"' : '') +
          ' href="#gameplay/' +
          key +
          '/' +
          k +
          '">' +
          (isItem ? icon(k) : station(k)) +
          '<span>' +
          (isItem ? items : structures)[k] +
          '</span></a>',
      )
      .join('') +
    '</div>'
  )
}
function materials(id: number) {
  const ids = items.map((_, i) => i),
    k = ids.includes(id) ? id : 0
  const zones = places.filter((_, i) => rules.zones[i].includes(k))
  const recipes = rules.recipes.filter((r) => r.item === k || r.byproduct === k)
  const uses = rules.recipes.filter((r) => r.input === k || r.unit === k)
  const builds = rules.buildings.filter((b) => b.cost[k])
  return (
    intro(
      'Vật tư đang dùng',
      'Chọn hình để tra nơi kiếm, cách chế tạo và nơi sử dụng. Các con số theo cấu hình mặc định.',
    ) +
    '<div class="liveSplit ' +
    (Number.isInteger(id) ? 'chosen' : '') +
    '">' +
    index('vat-lieu', ids, k) +
    '<div class="liveSheet"><a class="ref backIndex" href="#gameplay/vat-lieu">‹ Chọn vật tư</a>' +
    card(
      items[k],
      '<div class="liveHero">' +
        icon(k) +
        '<p>' +
        descriptions[k] +
        '</p></div>' +
        line('Kho', rules.limits[k] + ' mỗi ô · Có sẵn ' + rules.start[k] + ' khi khởi đầu') +
        (rules.parcels.some((p) => p.pool.includes(k))
          ? line(
              'Trong kiện',
              rules.parcels
                .filter((p) => p.pool.includes(k))
                .map((p) => p.name)
                .join(', '),
            )
          : '') +
        (zones.length
          ? line('Vớt', zones.length === places.length ? 'Cả năm vùng biển' : zones.join(', '))
          : '') +
        (k === 7 ? '<p>Uống hết ' + material(4) + ' và trả bình về kho.</p>' : '') +
        recipes.map((r) => '<h4>Thu từ ' + build(r.station) + '</h4>' + formula(r)).join('') +
        (builds.length
          ? '<h4>Dùng để xây</h4>' + builds.map((b) => build(b.id) + ' ×' + b.cost[k] + ' ').join('')
          : '') +
        (rules.research[k] ? line('Giải mã tín hiệu', 'Cần ' + rules.research[k] + ' đơn vị') : '') +
        uses.map((r) => '<h4>Chế biến ở ' + build(r.station) + '</h4>' + formula(r)).join('') +
        ([9, 11].includes(k)
          ? '<p>Hiện chỉ thu gom và lưu kho. Có thể tắt thu gom để dành chuyến cho vật tư khác.</p>'
          : '') +
        ([3, 4].includes(k) ? '<p>NPC tự dùng trong túi khi có nhu cầu.</p>' : '') +
        link('vat-tu', 'Đối chiếu danh mục đề xuất'),
    ) +
    '</div></div>'
  )
}
function facilities(id: number) {
  const b = rules.buildings.find((b) => b.id === id) ?? rules.buildings[0]
  const jobs = rules.recipes.filter((r) => r.station === b.id)
  return (
    intro(
      'Công trình đang mở',
      'Xây dựng → chọn mẫu → Đặt xây → chọn ô. Chọn thợ hoặc để tự phân công. Có thể đặt khi còn thiếu vật tư.',
    ) +
    '<div class="liveSplit ' +
    (Number.isInteger(id) ? 'chosen' : '') +
    '">' +
    index(
      'tram',
      rules.buildings.map((b) => b.id),
      b.id,
    ) +
    '<div class="liveSheet"><a class="ref backIndex" href="#gameplay/tram">‹ Chọn công trình</a>' +
    card(
      structures[b.id],
      '<div class="liveHero">' +
        station(b.id) +
        '<p>' +
        info[b.id] +
        '</p></div><h4>' +
        b.size.join('×') +
        ' ô · ' +
        b.work +
        ' công xây</h4>' +
        bill(b.cost) +
        (b.id === 4
          ? '<h4>Kệ kho · 36 công</h4>' +
            bill(rules.rackCost) +
            '<p>Chạm kho → Cải tạo → Lắp kệ. Sức chứa tăng từ 50 lên 75 ô khi lắp xong. Cả kho và kệ cần 16 ván tàu và 7 dây dù, đều có thể vớt. Chuyển kho giữ nguyên kệ. Tháo kho có kệ thu 8 ván và 3 dây.</p>' +
            '<h4>Ô dự trữ</h4><p>Kho chung giữ một chỗ cho chồng nước đầu tiên và một cho khẩu phần. Hình mờ có khóa là ô trống. Đã có chồng thì không giữ thêm ô. Thiếu cả hai mà còn một chỗ thì dành cho nước. Khi thiếu ô, dùng hết một chồng hoặc lắp kệ. Không tự bỏ hàng.</p>' +
            link('phat-trien/ke-hoach/giu-cho', 'Thử kho chật và thiếu nước')
          : '') +
        '<h4>Thu hồi · ' +
        Math.ceil(b.work / 2) +
        ' công và chuyến về kho</h4>' +
        bill(b.cost.map((n) => Math.floor(n / 2))) +
        (b.id === 0
          ? '<p>Chỉ tháo sàn ghép thêm đã trống, không tách bè hay cắt đường đi. Giữ nguyên nền 5×5.</p>'
          : '<p>Chuyển giữ vật tư, cần ' +
            b.work +
            ' công. ' +
            ([5, 6, 9, 11].includes(b.id) ? 'Dùng mũi tên xoay 90° khi đặt hoặc chuyển.' : '') +
            '</p>') +
        (b.id === 6
          ? '<p>Tính cả ép và uốn tại bàn có sẵn, nồi cần tổng cộng 3 ván, 2 dây, 4 can và 56 công. Chưa tính nhiên liệu vận hành.</p>'
          : '') +
        (b.id === 11
          ? '<h4>Hai chỗ ở</h4><p>Xây xong tăng sức chứa thêm hai. NPC tự chọn lều có chỗ, vào ngủ mới hiện chân dung và dấu trăng. Khi thức dậy, ô đó trống ngay. Ngủ trong lều giảm mệt nhanh hơn 10%. Đang dời hay tháo lều thì ngừng cấp chỗ. Khi hết chỗ có thể ngủ gần kho.</p>' +
            link('phat-trien/ke-hoach/quy-mo', 'Sơ đồ và nâng cấp dự kiến')
          : '') +
        (b.id === 10
          ? '<h4>Hai cách gom vật liệu</h4><p>Vớt trực tiếp các món trên hoặc dùng bàn tháo dỡ. Với 2 phao vướng lưới, 2 bó tre buộc và 1 mắt lưới rách, cần 28 công tháo và 32 công xây. Nếu dựng cả bàn, cộng 4 ván, 2 dây và 24 công. Tổng 84 công chưa tính đi lại.</p>' +
            build(9) +
            '<h4>Hứng và giao hàng</h4><p>Lưới có 4 ô. Hàng mắc trên lưới phía ngoài phao gỗ. Lưới giữa đuôi được thân bè che, góc đuôi dễ đón món men theo mạn hơn. Chạm là giữ vật rời hoặc vật liên kết, kể cả can nhôm, ván chằng, phao vướng lưới và bó tre. Nếu lưới bắt trước, NPC ngừng đuổi. Kiện chỉ mở tại biển. Vật bị bỏ qua, dừng gom hoặc đủ hạn mức vẫn trôi tiếp.</p><p>Chạm lưới → chạm từng ô để xem món. Bật Thu gom cho ít nhất một người. Mỗi món cần 3 công, tối đa 3 món vừa túi một chuyến. Đổi người giữ tiến độ. Khi kho đầy, hàng chưa dỡ vẫn trong lưới. Chỉ nhập kho sau khi giao.</p>' +
            link('phat-trien/ke-hoach/theo-dong', 'Mũi đón hàng, góc đuôi đón vật lọt qua') +
            link('phat-trien/ke-hoach/bon-canh', 'Dòng trôi và lưới bốn cạnh') +
            link('phat-trien/ke-hoach/cua-luoi', 'Khi nào lưới bắt được vật?') +
            link('phat-trien/ke-hoach/hau-can', 'Hiệu quả của một và hai lưới')
          : '') +
        jobs.map((r) => '<h4>Mẻ ' + items[r.item].toLowerCase() + '</h4>' + formula(r)).join('') +
        (jobs.length
          ? '<p>Mở trạm → chọn hình sản phẩm → chỉnh 1–99 món → chọn người → giao lệnh. Mỗi lần trạm nhận một lệnh hữu hạn.</p>'
          : '') +
        link('cong-trinh', 'Xem nâng cấp dự kiến'),
    ) +
    '</div></div>' +
    '<div class="loggrid">' +
    card(
      'Giao và lắp',
      '<p>Đặt, phân công và đổi thợ chưa tiêu đồ. Thợ đến kho nhận hàng rồi chuyển đến công trường. Vật tư được lắp dần. Công trình chỉ có hiệu lực khi đã hoàn thành. Chạm dấu thi công để ưu tiên, đổi thợ, dừng hoặc hủy.</p>',
    ) +
    card(
      'Cải tạo',
      '<p>Xây dựng → Sửa bè → chọn dấu trên công trình. Từng lệnh cần người tháo, chuyển kiện và lắp lại hoặc giao vật tư về kho. Hủy chuyển hay tháo giữ công trình ở vị trí cũ, mất công đã làm. Hủy lắp kệ mất vật tư đã lắp. Trạm phải hết lệnh, lưới trống và kho còn đủ chỗ cho hàng đã giữ và phần thu hồi. Phải giữ một kho.</p>',
    ) +
    card(
      'Giữ chỗ và hủy mẻ',
      '<p>Trạm chờ đủ đầu vào và chỗ chứa cả sản phẩm phụ. Nguyên liệu dùng chung bị tiêu ở nửa công của món đầu. Vỏ bình hoặc cá tiêu khi hoàn thành từng món. Dừng vẫn giữ khay. Hủy trả phần nguyên và hàng đã xong, hàng đang giao tiếp tục về kho.</p>',
    ) +
    '</div>'
  )
}
function start() {
  return (
    intro(
      'Từ bè trôi đến bữa ăn đầu tiên',
      'Sau Đại Hồng Thủy, nhóm sống sót trên một chiếc bè 5×5. Không có đích cuối hay chương cần mở. Bạn quyết định làm gì, ai làm và số lượng. Thời gian, tay nghề và quãng đi quyết định lúc nhận hàng.',
    ) +
    '<div class="loggrid">' +
    card(
      '01 · Kiểm tra kho',
      '<p>Kho đầu tiên đã dựng ở giữa bè. Đây là đồ có sẵn cho tài khoản mới.</p>' +
        bill(rules.start) +
        '<p>Giữ can cho bếp nếu muốn có cá nấu sớm. Muốn làm nước trước, để dành can cho bàn ghép.</p>' +
        link('gameplay/du-tru', 'Tính đủ cho bao nhiêu người'),
    ) +
    card(
      '02 · Tự lo thức ăn',
      '<div class="liveHero">' +
        station(7) +
        station(8) +
        station(9) +
        '</div><p>Giá câu, bếp kín và bàn tháo dỡ vừa đủ dùng 8 ván, 3 dây và 1 can ban đầu. Vớt bó cành để làm nhiên liệu. Không cần xây cả ba nếu đã có bàn ghép để chẻ ván.</p>' +
        build(7) +
        material(15) +
        build(8) +
        material(3),
    ) +
    card(
      '03 · Đun lại bình rỗng',
      '<p>Gom thêm can và gỗ. Ép 2 tấm, uốn 1 tấm thành ống. Xây nồi sát biển. Giao người đun 3 bình mỗi lần để tiết kiệm nhiên liệu. Bình cạn được mang về dùng lại.</p>' +
        build(5) +
        build(6) +
        material(4),
    ) +
    card(
      '04 · Phân ca và khám phá',
      '<p>Mở Thành viên, giữ người trực bè và chia ca. Thay đổi ưu tiên thu gom khi thiếu gỗ hoặc nước. Trong Nghiên cứu, Giải mã tín hiệu dùng một lần các vật tư sau để tìm hiểu nguồn gốc cơn mưa. Bè vẫn tự trôi dù chưa giải mã.</p>' +
        bill(rules.research),
    ) +
    card(
      'Điều khiển',
      '<p>Chạm hoặc bấm để chọn, chạm lại để mở chi tiết. Kéo xoay, chụm thu phóng, chạm la bàn để về góc ban đầu. Giữ biểu tượng để xem gợi ý. Lật trang bằng mũi tên hoặc vuốt ngang.</p>' +
        line(
          'PC',
          'B xây dựng · I kho · T thành viên · R nghiên cứu · M vùng biển · Esc lùi · Tab chọn · Enter mở · Space dừng · 1–3 tốc độ',
        ),
    ) +
    card(
      'Tài khoản và thời gian',
      '<p>Nhập mã do chủ game cấp. Khi phiên còn hiệu lực, tải lại và chọn Vào game để tiếp tục. Mỗi tài khoản có dữ liệu riêng. Đăng xuất trên thiết bị dùng chung. Cài đặt cho phép chỉnh âm thanh và mở sổ tay DEV. Chơi lại thay dữ liệu hành trình hiện tại sau xác nhận.</p><p>1 bước là 3 phút trong game. 480 bước là một ngày, khoảng 8 phút ở 1×. Cửa sổ HUD không dừng giờ. Tạm dừng trước khi đọc lâu. Tab ẩn không chạy bù.</p>',
    ) +
    '</div>'
  )
}
function team() {
  return (
    intro(
      'Đội trên bè',
      'Chạm NPC → ⓘ hoặc chọn chân dung trong Thành viên. Thẻ nhân vật có chỉ số, túi và kỹ năng. Trang bị chưa mở. Lưới vớt là đạo cụ khi bơi thu gom.',
    ) +
    '<div class="loggrid">' +
    card(
      'Phân việc',
      '<p>Minh xây nhanh, An lâu khát, Hải học nhanh. Mỗi người có bốn mức cho từng nghề từ Tắt tới Cao. Nghề chính chuyển lên Cao. Ưu tiên tự động nhường cho việc giao đích danh. Đổi người vẫn giữ phần đã làm.</p>' +
        line('Ca ngày', '06–22 giờ') +
        line('Ca đêm', '16–08 giờ') +
        line('Linh hoạt', 'Ngủ khi mệt. Người hết ca trở về giao hàng và nghỉ.'),
    ) +
    card(
      'Nhu cầu và sức khỏe',
      '<p>Độ no ≤55 dùng một khẩu phần, hồi 50. Nước ≤68 uống một bình, hồi 34. Cạn ăn hoặc nước sẽ mất sức khỏe. Mưa, lạnh, thiếu sức, mệt, chấn thương và tinh thần thấp làm việc chậm hơn.</p><p>Thanh tổng quát trên cùng của HUD luôn hiện dân số trên tổng sức chứa, từ 3/0 khi chưa có nhà đến 3/4 khi có hai lều đôi (chạm để mở Thành viên). Mỗi lều có hai chỗ ngủ dùng chung. Người ngủ trong lều giảm mệt nhanh hơn 10%, người thiếu chỗ ngủ gần kho. Hồi sức ngắn khác với ngủ. Người bơi lạnh phải lên bè hong khô. Người qua đời để lại đồ. Khi cả nhóm qua đời, hành trình kết thúc.</p>',
    ) +
    card(
      'Hành trang',
      '<p>Bốn ô dùng chung. Một ô chứa 3 khẩu phần, 2 bình nước hoặc 4 bình rỗng. Ván chằng dây chiếm 3 tải mỗi tấm, xếp 2 tấm. Cá xếp 3 và cành xếp 4. Đồ cá nhân theo người, đồ làm việc giao về kho. Hết sức mang sẽ về sớm.</p>',
    ) +
    card(
      'Tay nghề',
      '<p>Giao đồ, hoàn thành xây và làm xong mẻ mới nhận XP theo đóng góp. Cấp L cần tổng 10 × L × (L + 1) XP. Chọn kỹ thuật ở cấp 5, nhánh ở 10 và nâng ở 15. Trong Sinh hoạt, học với người giỏi hơn để tăng XP và tin cậy. Cấp nhân vật riêng chưa mở.</p>',
    ) +
    rules.jobs
      .map((j) => card(j.name, j.talents.map((t, i) => line(t, j.benefits[i])).join('')))
      .join('') +
    '</div>'
  )
}
function sea() {
  return (
    intro(
      'Biển trôi liên tục',
      'Xuất phát ở Biển Lặng, mỗi vùng kéo dài ngẫu nhiên 2–5 ngày. Bè đổi vùng tự nhiên và có thể quay lại. Vật trôi giữ nguyên khi qua ranh giới. Vật tư dạt đến từ phía trước và hai sườn. Vật chạm mũi có thể lướt dọc mạn, sượt qua góc đuôi rồi trôi xa. Món mới trôi vào từ ngoài mép màn hình. Chỉ chạm chọn được khi đã vào tầm thu gom.',
    ) +
    '<div class="loggrid">' +
    card(
      'Một chuyến vớt',
      '<p>Chạm vật để ưu tiên, bỏ qua hoặc giao tự động. NPC vớt sát mạn hoặc bơi giăng lưới, mỗi lần lấy 1 món và tối đa 3 món một chuyến. Luôn giữ người trên bè. Chỉ nối mục tiêu cùng phía, gần và đủ sức về.</p><p>Gọi về giữ người ở bè 30 bước. Khi hết tầm vớt, vật tiếp tục trôi tới khi ra khỏi màn hình. Chỉ giao đến kho mới tăng tồn.</p>',
    ) +
    card(
      'Lưới đón vật trôi',
      '<p>Giữ tối đa bốn vật rời hoặc vật liên kết khi chạm. Người thu gom dỡ hàng trên sàn rồi mang về kho. Kiện cần người ra lấy tại chỗ.</p>' +
        build(10),
    ) +
    card(
      'Chính sách theo vật tư',
      line('Tự động', 'Ưu tiên nước và thức ăn dưới 12 đơn vị dự kiến.') +
        line(
          'Giới hạn',
          'Ngừng khi đủ cả hàng trong lưới, đang về, đã có người nhận và đầu ra đã giữ chỗ.',
        ) +
        line(
          'Dự trữ',
          'Ưu tiên dưới ngưỡng, vẫn có thể vớt khi đã đủ. Việc giữ ô cho nước và khẩu phần độc lập với ngưỡng này. Dừng gom vẫn có hiệu lực.',
        ) +
        line('Ưu tiên / Dừng', 'Đón trước hoặc bỏ qua. Ngưỡng chọn từ 1–999.'),
    ) +
    places.map((p, i) => card(p, rules.zones[i].map((k) => material(k)).join(''))).join('') +
    card(
      'Lấy hàng ngoài biển',
      '<p>Cả năm vùng đều có bốn loại kiện. Mỗi lần chỉ lấy một món vừa túi, theo chính sách từng loại. Hàng còn lại tiếp tục trôi. Đổi người hoặc tải lại giữ nguyên số còn lại. Không lấy vỏ kiện.</p>' +
        link('vat-tu/kien-kin', 'Thử các kiện đề xuất khác'),
    ) +
    rules.parcels
      .map((p) =>
        card(
          p.name,
          '<p>Rút ' +
            p.kinds +
            ' loại khác nhau, tổng ' +
            p.kinds +
            '–' +
            (p.kinds + p.extra) +
            ' đơn vị. Có thể gặp các món sau.</p>' +
            p.pool.map((k) => material(k)).join(''),
        ),
      )
      .join('') +
    '</div>'
  )
}

function budget() {
  const controls = [
    ['Người trên bè', rules.crew, 1, 500],
    ['Ngày dự trữ', 3, 1, 365],
    ['Khẩu phần sẵn có', rules.start[3], 0, 99999],
    ['Bình đầy sẵn có', rules.start[4], 0, 99999],
  ] as const
  return (
    intro(
      'Dự trữ theo quy mô bè',
      'Thay số người hoặc lượng tồn để ước tính phần thiếu. Phép tính chạy ngay trên trang, không thay đổi tài khoản.',
    ) +
    '<div class="logcard"><div class="forecast">' +
    controls
      .map(
        ([name, value, min, max]) =>
          '<label>' +
          name +
          '<input type="number" min="' +
          min +
          '" max="' +
          max +
          '" value="' +
          value +
          '" inputmode="numeric"></label>',
      )
      .join('') +
    '</div><div id="estimate" aria-live="polite"></div></div>' +
    '<div class="loggrid">' +
    card(
      'Giả định để chừa dư',
      '<p>Tính người lớn thông thường ở mức 2 phần ăn và 3 bình mỗi ngày. Không trừ lợi thế lâu khát của An, đồ trong túi, độ no ban đầu hay hàng có thể vớt. Bình rỗng dùng lại được. Cần đủ vỏ cho mẻ đang đun.</p>',
    ) +
    card(
      'Đọc số công',
      '<p>Giả sử ghép mẻ đầy, dùng bó cành, mỗi người làm 320 công mỗi ngày ở tốc độ chuẩn. Số người và trạm là mức tối thiểu theo tổng công. Cần dư thời gian cho đi lại, vớt, vận chuyển, nghỉ và chờ mẻ trước. Lệnh dài hơn 99 món phải chia nhỏ.</p>',
    ) +
    card(
      'Thử nguồn nổi · 27/12/2026',
      '<p>64 hành trình × 30 ngày, 3 người, chỉ thu gom tự động. Cả 64 nhóm đều đủ người sau thử nghiệm. Cuối kỳ còn trung bình 85 khẩu phần và 87 bình nước. Mức thấp nhất ghi nhận riêng từng loại là 7 khẩu phần và 7 bình, lấy mẫu mỗi 12 bước.</p>',
    ) +
    card(
      'Khi nào cần sản xuất?',
      '<p>Nhóm chỉ thu gom có thể dành toàn bộ thời gian rảnh cho vật trôi. Khi thợ bận dựng bè hoặc nghỉ, hàng vẫn trôi qua. Hãy so tồn kho với nhu cầu ngày tới và đặt lệnh trước khi cạn. Cần thử lại khi có cư dân mới hoặc thay đổi lịch trực.</p>',
    ) +
    '</div>'
  )
}
function updateBudget() {
  const fields = Array.from(document.querySelectorAll<HTMLInputElement>('.forecast input'))
  const [people, days, packed, bottled] = fields.map((f) =>
    Math.min(+f.max, Math.max(+f.min, Math.trunc(+f.value))),
  )
  const p = provisions(people, days, packed, bottled)
  document.getElementById('estimate')!.innerHTML =
    '<div class="figures"><div><b>' +
    p.meals +
    '</b>phần cần ăn</div><div><b>' +
    p.water +
    '</b>bình cần uống</div><div><b>' +
    p.fuel +
    '</b>bó cần đốt</div><div><b>' +
    p.total +
    '</b>công sản xuất</div></div>' +
    (p.total
      ? '<p>Cần câu và nấu <b>' +
        p.fish +
        ' cá</b> (' +
        p.kitchen +
        ' mẻ), đun <b>' +
        p.boil +
        ' bình</b> (' +
        p.kettle +
        ' mẻ). Chuẩn bị ' +
        p.fuel +
        ' bó cành hoặc chẻ từng ấy ván tại bàn ghép.</p><h4>Công suất tối thiểu · ' +
        p.workers +
        ' người làm đủ ca</h4>' +
        [7, 8, 6, 9]
          .map((k, i) =>
            p.work[i] ? '<p>' + build(k) + ' ×' + p.stations[i] + ' · ' + p.work[i] + ' công</p>' : '',
          )
          .join('')
      : '<p>Đã đủ cả hai theo định mức. Kiểm tra lại kho sau mỗi ngày.</p>')
}
function future() {
  return (
    intro(
      'Đề xuất để duyệt',
      'Các nhóm dưới đây mô tả hướng phát triển. Thế giới không mở khóa theo ngày hay theo cốt truyện. Có thể bắt gặp nguồn từ đầu, còn khai thác được hay không phụ thuộc vào dụng cụ, nhân lực và chỗ chứa.',
    ) +
    '<div class="loggrid">' +
    card(
      'Chỗ ở và dân số',
      '<p>Khởi đầu với Minh, An và Hải. Đã có lều đôi. Đã chốt phải còn đủ chỗ cho người mới, kể cả trẻ sơ sinh. Cứu người gặp ngẫu nhiên có thể nhận người với hạng và sở trường khác nhau. Sinh sản, tuổi, nuôi dưỡng và trưởng thành là hệ riêng.</p><p>Lều đôi là nhà đầu tiên. Đổi ca giúp nhiều người thay nhau dùng lều, sức chứa vẫn giữ nguyên. Nếu mất nhà, giữ người hiện có và ngừng nhận thêm đến khi sửa xong. Tính nhu cầu theo tuổi, số người phụ thuộc và ca lao động trước khi chốt cân bằng.</p>' +
        link('phat-trien/ke-hoach/quy-mo', 'Thử bố trí nhà') +
        link('cong-trinh/dwelling', 'Nhà ở') +
        link('gameplay/du-tru', 'Thử thay dân số'),
    ) +
    card(
      'Vật nổi và kiện kín',
      '<p>Mỗi vật rời hoặc vật liên kết là một đơn vị. Đồ nặng bám vào gỗ, phao hoặc khoang khí. Chỉ lấy hàng trong kiện tại biển. Rút loại và số lượng một lần cho từng kiện, giữ phần dư khi đổi người, tạm dừng hoặc tải lại. Kiện trôi khỏi tầm thì mất phần còn lại.</p><p>Tách bảng hàng theo cỡ và chủng loại. Vật hiếm giúp đi nhanh hơn. Nguồn thay thế từ tháo dỡ tránh kẹt vì thiếu một lần rút may mắn.</p>' +
        link('vat-tu/kien-kin', 'Các cỡ kiện và hàng bên trong'),
    ) +
    card(
      'Kho và hậu cần',
      '<p>Chuẩn hóa trọng lượng, giới hạn xếp ô, độ tươi và ưu tiên dùng lô cũ. Tách vật đang vận chuyển, vật đã hẹn cho mẻ và phần dự phòng sinh tồn. Chọn công thức thay thế rõ ràng trước khi tiêu vật quý. Dành chỗ cho mọi phụ phẩm.</p><p>Lưới mạn, tời và máy thu gom có sức chứa. Giao người dỡ hàng, sửa lưới và vận hành để giảm thời gian bơi. Lưới đầy bỏ lỡ vật đến sau.</p>' +
        link('cong-trinh/scoop', 'Lưới đón vật trôi'),
    ) +
    card(
      'Đất, giống và tự cung',
      '<p>Đất đóng bao từ kiện, gốc cây trôi, ủ lá và mùn. Nạp nền một lần, bù nước và dinh dưỡng từng vụ. Giữ giống trước khi ăn, ươm cây để xẻ gỗ. Cân riêng nước tưới, nước uống, nhiên liệu và thời gian ủ. Tránh vòng lặp cần đất mới tạo được đất.</p>' +
        link('nong-nghiep', 'Vườn bè') +
        link('nong-nghiep/sapling', 'Dự toán gỗ'),
    ) +
    card(
      'Xây, dời và sửa',
      '<p>Kiểm tra lối thợ, cửa lấy nước, tải trọng, ô đỡ và đường giao hàng trước khi đặt. Dời hoặc tháo cần người làm, trả vật tư còn nguyên, xử lý hàng trong trạm trước. Nâng từng ô từ gỗ thô đến gỗ chuẩn, nẹp kim loại và sàn bọc thép. Cân chi phí sửa sau hư hại.</p>' +
        link('phat-trien/ke-hoach/mo-rong-be', 'Mở rộng và xây tầng') +
        link('cong-trinh/floor', 'Chi phí từng cấp sàn') +
        link('can-bang', 'So sánh tốc độ tích lũy'),
    ) +
    card(
      'Công nghệ và hiểm họa',
      '<p>Tháo đinh, thu phế liệu, nung phôi, cán tấm, may quần áo và chế công cụ. Điện, mạch, chip, vũ khí và phòng thủ cần chuỗi sản xuất riêng. Hạng, cấp nhân vật, phân điểm, cây nghề, túi mở rộng và trang bị còn chờ duyệt.</p><p>Lặn tìm xác tàu, đảo nổi có mỏ, phe AI, vùng băng hoặc độc và thủy quái có thể xuất hiện trong thế giới mở. Tách năng lực tiếp cận, khai thác và bảo vệ. Chưa ấn định chiến đấu hay tuổi thọ.</p>' +
        link('cong-trinh/forge', 'Lò luyện') +
        link('cong-trinh/mill', 'Cán kim loại'),
    ) +
    '</div>'
  )
}
export function handbook(main: HTMLElement, key: string, id: string) {
  const active = chapters.find((c) => c[0] === key) ?? chapters[0]
  const panel = [start, materials, facilities, team, sea, budget, future][chapters.indexOf(active)]
  main.innerHTML =
    '<div class="handbook"><div class="chapters">' +
    chapters
      .map(
        (c) =>
          '<a href="#gameplay/' +
          c[0] +
          '" ' +
          (active === c ? 'aria-current="page"' : '') +
          '>' +
          symbol(c[2]) +
          c[1] +
          '</a>',
      )
      .join('') +
    '</div><div class="edition">' +
    (panel === future ? 'ĐỀ XUẤT' : panel === budget ? 'DỰ TOÁN' : 'ĐANG CHƠI · DEV') +
    '</div>' +
    panel(Number(id)) +
    (panel === future || panel === start
      ? '<div class="docLinks">' +
        link('phat-trien', 'Lộ trình phát triển') +
        link('phat-trien/ke-hoach', 'Kế hoạch & phân tích') +
        '</div>'
      : '') +
    '</div>'
  if (panel === budget) {
    const form = main.querySelector('.forecast')!
    form.addEventListener('input', updateBudget)
    form.addEventListener('change', (event) => {
      const f = event.target as HTMLInputElement
      f.value = String(Math.min(+f.max, Math.max(+f.min, Math.trunc(+f.value))))
    })
    updateBudget()
  }
}
