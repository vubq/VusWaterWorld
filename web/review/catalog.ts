import { registerFarm } from './farm.ts'
// Standalone design proposal. These keys do not reference inventory or world save IDs.
export const waters = ['Biển Lặng', 'Rừng Chìm', 'Eo Thép', 'Vườn Rong', 'Rạn Hồng']
export type Bill = Record<string, number>
export function bill(encoded: string): Bill {
  const b: Bill = {}
  for (const field of encoded.split(' ').filter(Boolean)) {
    const [id, n = '1'] = field.split('*')
    if (!id || !Number.isSafeInteger(+n) || +n <= 0 || id in b) throw Error('Sai định lượng ' + encoded)
    b[id] = +n
  }
  return b
}
export const groups = [
  'Vật thường',
  'Vật liên kết',
  'Kiện kín',
  'Chế biến',
  'Thực phẩm',
  'Đồ dùng',
  'Trục vớt',
  'Đất & phân',
  'Giống cây',
  'Nông sản',
  'Dụng cụ vườn',
] as const
export const classes = [
  'Kết cấu',
  'Thu gom',
  'Nước & bếp',
  'Xưởng',
  'Sinh hoạt',
  'Phòng thủ',
  'Nông nghiệp',
] as const
export type Item = {
  id: string
  name: string
  group: string
  art: string
  source: string
  zones: string[]
  note: string
  later: boolean
}
export type Recipe = {
  host: string
  into: Bill
  from: Bill
  work: number
  trade: string
  note: string
  wait: number
  level: number
  later: boolean
}
export type Level = { name: string; cost: Bill; work: number; effect: string; tool: string }
export type Building = {
  id: string
  name: string
  group: string
  art: string
  size: string
  note: string
  levels: Level[]
  later: boolean
}
export const items: Item[] = [],
  buildings: Building[] = [],
  recipes: Recipe[] = []
function item(
  id: string,
  name: string,
  group: number,
  art: string,
  source: string,
  zones: string,
  note: string,
  later = false,
) {
  items.push({
    id,
    name,
    group: groups[group],
    art,
    source,
    zones: [...zones].map((z) => waters[+z]),
    note,
    later,
  })
}
const ocean = '01234'
function drift(id: string, name: string, art: string, source: string, note: string, zones = ocean) {
  item(id, name, 0, art, source, zones, note)
}
drift(
  'plank',
  'Ván gỗ trôi',
  'salvage-plank',
  'Ván sàn, cửa và mạn thuyền vỡ. Thớ gỗ còn nhẹ nên nổi sát mặt sóng.',
  'Ghép sàn nhanh hoặc chọn đoạn thẳng để xẻ. Ván cong chỉ đủ làm giằng và củi.',
)
drift(
  'twig',
  'Cành cây',
  'twig',
  'Cành khô cuốn từ tán rừng và những mái nhà ngập.',
  'Nguồn củi đầu tiên. Giữ cành dài để làm cán thay vì đốt hết.',
  '0134',
)
drift(
  'logwood',
  'Khúc gỗ',
  'logwood',
  'Đoạn thân gỗ nhẹ còn vỏ, dạt ra từ cây đổ.',
  'Chiếm cả chuyến kéo của một người. Xẻ được nhiều hơn gỗ vụn. Gỗ ngậm nước chìm dần.',
  '013',
)
drift(
  'bamboo',
  'Đốt tre',
  'salvage-bamboo',
  'Các mắt tre giữ túi khí bên trong.',
  'Dùng dựng khung, làm cần câu hoặc máng hứng mưa.',
  '013',
)
drift(
  'rope',
  'Dây thừng',
  'salvage-cord',
  'Dây sợi nổi cuộn quanh lõi gỗ.',
  'Chằng sàn và neo thiết bị. Có thể bện từ xơ khi thiếu dây.',
)
drift(
  'leaf',
  'Bẹ lá',
  'leaf',
  'Bẹ dừa, lá cọ khô còn xốp dạt sau mưa.',
  'Tước xơ để se dây. Dùng lợp mái tạm khi chưa có vải.',
  '0134',
)
drift(
  'bottle',
  'Chai nhựa',
  'salvage-empty',
  'Chai vặn nắp còn khí, nhãn đã bạc màu.',
  'Chai vớt lên cần rửa trước khi đựng nước. Chai đã dùng trong nhóm có thể tái nạp.',
)
drift(
  'bag',
  'Túi nhựa',
  'bagfilm',
  'Màng nhựa nhẹ mắc bọt khí ở nếp gấp.',
  'Ghép thành lớp lót chống mưa. Không dùng làm nhiên liệu.',
)
drift(
  'jug',
  'Can nhựa',
  'jug',
  'Can kín có tay cầm, bên trong chủ yếu là không khí.',
  'Dùng làm phao cho lưới, bồn nước thô hoặc bảo quản dụng cụ. Không cho kim loại.',
)
drift(
  'foam',
  'Phao xốp',
  'salvage-foam',
  'Phao đánh cá xốp nhẹ còn lớp sơn phân luồng.',
  'Tăng sức nổi ở mép lưới, giảm va đập hoặc may áo phao.',
  '024',
)
drift(
  'cloth',
  'Vải bạt',
  'salvage-sailcloth',
  'Mảnh buồm còn quấn trên thanh nổi.',
  'Che mưa, may túi và làm bễ. Tách khỏi thanh khi đưa lên bè.',
)
drift(
  'netpiece',
  'Mắt lưới rách',
  'mesh',
  'Mảnh lưới cũ còn chuỗi nút nổi bằng bấc.',
  'Vá thành lưới đón rác, gỡ thành chỉ khi chưa cần lưới.',
  '0124',
)
drift(
  'kelp',
  'Rong biển',
  'salvage-kelp',
  'Bẹ rong có bóng khí mọc thành từng vệt.',
  'Làm mồi câu hoặc phơi thành thức ăn dự phòng.',
  '134',
)
drift(
  'ration',
  'Khẩu phần kín',
  'salvage-ration',
  'Gói cứu sinh chống nước còn nguyên mép và đệm khí.',
  'Một phần ăn ngay. Nguồn khẩn cấp khi bếp chưa dựng xong.',
)
drift(
  'fresh',
  'Chai nước ngọt',
  'salvage-canteen',
  'Chai cứu trợ còn niêm và khoảng khí ở cổ. Cũng có thể tự nạp tại trạm nước.',
  'Một lần uống trả đúng một vỏ sạch vào túi. Không nhân chai khi nạp.',
)
drift(
  'cork',
  'Nút bấc',
  'cork',
  'Mảng vỏ bần nhẹ từ kiện cách nhiệt.',
  'Kết thành bó nổi thay phao xốp.',
  '024',
)
function linked(id: string, name: string, art: string, source: string, note: string, z = ocean) {
  item(id, name, 1, art, source, z, note)
}
linked(
  'roof',
  'Mái tôn kẹt gỗ',
  'roof',
  'Dải tôn rất mỏng còn bắt vào xà gỗ có sức nổi.',
  'Nguồn tôn ổn định cho bếp, nồi và răng cưa, kể cả khi không gặp phuy.',
)
linked(
  'nailed',
  'Ván đóng đinh',
  'nailed',
  'Vài đầu đinh gỉ còn ghim trên một tấm gỗ nhẹ.',
  'Đinh dễ nắn dùng cho gỗ. Không đủ để thay cả phôi chịu lực.',
)
linked(
  'strap',
  'Ván bọc đai sắt',
  'strap',
  'Dải sắt mỏng kẹp đầu một tấm gỗ dày.',
  'Đai nặng hơn đinh, thu được nhiều sắt vụn hơn. Không cho tấm thép hoàn chỉnh.',
)
linked(
  'hookrope',
  'Dây buộc móc',
  'hookrope',
  'Lõi bấc giữ cuộn dây cùng móc neo nhỏ.',
  'Gỡ lấy dây và phần móc để rèn hoặc câu cá.',
)
linked(
  'buoy',
  'Phao đèn vỡ',
  'buoy',
  'Bầu phao kín đỡ đèn tín hiệu hỏng.',
  'Tháo dây đồng và phao. Mạch bị ngâm nước không dùng được.',
  '024',
)
linked(
  'door',
  'Cửa khoang rỗng',
  'door',
  'Hai lớp gỗ giữ khí và một mảnh gốm lót chịu nhiệt.',
  'Kéo bằng dây, không nhét vào túi. Gốm cho phép dựng lò mà chưa cần khai mỏ.',
)
linked(
  'globe',
  'Bóng thủy tinh bọc dây',
  'globe',
  'Quả nổi rỗng của ngư dân được bọc bằng dây thừng.',
  'Nguồn kính thủ công. Bóng nứt sẽ mất lực nổi.',
  '014',
)
linked(
  'pot',
  'Nồi móp kẹt phao',
  'pot',
  'Phao xốp còn buộc nồi hợp kim mỏng từ xuồng cứu sinh.',
  'Nắn nồi cho bếp và bộ cất nước. Không cần tự luyện nhôm.',
  '01234',
)
linked(
  'pack',
  'Balo nổi',
  'pack',
  'Túi du lịch có lót xốp dày, ngăn kín còn giữ khí.',
  'Thu hồi khóa cài và vải. Không cấp luôn trang bị nguyên vẹn.',
)
function box(id: string, name: string, art: string, source: string, note: string, z = ocean) {
  item(id, name, 2, art, source, z, note)
}
box(
  'foodbox',
  'Thùng cứu trợ',
  'foodbox',
  'Hòm gỗ lót túi kín, còn khoảng khí. Mở trên mặt nước.',
  'Có thể gặp thức ăn, nước hay đồ dùng nhẹ. Vỏ hòm trôi tiếp.',
)
box(
  'drybag',
  'Túi kín chống nước',
  'drybag',
  'Túi cuộn miệng có đệm khí. Mở tại chỗ.',
  'Ưu tiên vật tư khô như hạt và vải. Chỉ lấy đồ bên trong.',
)
box(
  'machine',
  'Hòm phụ tùng',
  'machine',
  'Hòm gỗ rỗng đệm bấc, chỉ chứa vài phụ tùng nhỏ.',
  'Nguồn vòng bi kín. Có dấu bánh răng để nhận biết từ xa.',
)
box(
  'drum',
  'Thùng phuy kín',
  'drum',
  'Phuy còn đai niêm và phần lớn thể tích là khí.',
  'Giữ bằng dây, lấy vật liệu đóng gói bên trong. Không thu vỏ phuy.',
)
box(
  'container',
  'Container dài',
  'container',
  'Khoang chở hàng cồng kềnh nhẹ, vỏ còn kín một phần. Gặp hiếm ở luồng tàu.',
  'Người bơi lấy món nhẹ ở cửa. Tời chỉ kéo vật nặng bên trong. Không vận chuyển container.',
  '02',
)
box(
  'pouch',
  'Hộp sơ cứu',
  'pouch',
  'Hộp nhựa nhỏ, nắp có gioăng và lót xốp.',
  'Mở bằng tay. Món khô nhẹ có thể mang về ngay.',
)
box(
  'lunch',
  'Hộp đồ nghề',
  'lunch',
  'Hộp nhựa rỗng xách tay có ngăn khí dưới đáy.',
  'Chi tiết nhỏ như đinh, móc, khóa. Không cần tời.',
)
box(
  'woodbox',
  'Thùng gỗ ghép',
  'woodbox',
  'Ván nhẹ bọc hàng khô trong túi kín.',
  'Giữ thùng sát mạn, chỉ lấy những bó hàng nằm dưới nắp.',
)
box(
  'cargo',
  'Thùng tiếp vận lớn',
  'cargo',
  'Thùng hàng có túi khí chèn giữa các lớp đồ.',
  'Có thể cần nhiều chuyến. Chọn lấy món khan hiếm trước khi dòng cuốn đi.',
)
box(
  'half',
  'Container ngắn',
  'half',
  'Khoang nhỏ còn gioăng kín, chở đồ gia dụng và đệm nổi.',
  'Lấy đồ qua cửa. Chỉ các đoạn dầm cần tời.',
  '0124',
)
box(
  'fridge',
  'Khoang lạnh',
  'fridge',
  'Khoang cách nhiệt, cửa kín, hàng nhẹ.',
  'Đồ khô còn niêm có thể thu hồi. Phần ướt hỏng bỏ lại.',
  '024',
)
function made(
  id: string,
  name: string,
  art: string,
  note: string,
  group = 3,
  source = '',
  later = false,
) {
  item(id, name, group, art, source, '', note, later)
}
made('fiber', 'Xơ thực vật', 'fiber', 'Phơi khô rồi se chỉ hoặc bện dây.')
made('thread', 'Chỉ bện', 'salvage-cord', 'Khâu quần áo và vá lưới.')
made('lining', 'Tấm lót', 'bagfilm', 'Lót máng mưa, chống ẩm cho kho.')
made('lumber', 'Gỗ xẻ chuẩn', 'timber', 'Loại phần cong, chuẩn hóa độ dày. Sàn mới kín và đều hơn.')
made(
  'nail',
  'Bộ đinh',
  'nails',
  'Một bộ dùng cho một cụm mối ghép. Giữ lại đinh thẳng trước khi nấu vụn.',
)
made('hook', 'Móc sắt', 'hook', 'Lắp vào cần câu hoặc dây kéo. Có thể thay bằng móc tre ở cấp đầu.')
made('scrap', 'Sắt vụn', 'metal', 'Đai, mấu và phần móc không còn dùng được. Gom thành từng mẻ rèn.')
made(
  'potbody',
  'Thân nồi',
  'salvage-can',
  'Buồng nấu cho bếp hoặc nồi cất. Có thể tháo từ phao hay gò từ tôn.',
)
made('ceramic', 'Gốm chịu nhiệt', 'ceramic', 'Lót lò để tách phần nóng khỏi kết cấu gỗ.')
made('glass', 'Kính thu hồi', 'globe', 'Lắp chắn gió hoặc chụp đèn.')
made('buckle', 'Khóa cài', 'nails', 'Khóa túi, đai bảo hộ và áo phao.')
made(
  'tin',
  'Tôn thu hồi',
  'salvage-sheet',
  'Vỏ mỏng để gò nồi, máng và thân bếp. Không chịu tải như thép.',
)
made('fuel', 'Bó củi', 'salvage-fuel', 'Nhiên liệu bếp. Có thể dùng đầu thừa của gỗ xẻ.')
made('coal', 'Than ép', 'coal', 'Nhiên liệu cho mẻ rèn và cán.')
made('iron', 'Phôi sắt', 'ingot', 'Khối sắt đã gom và loại tạp chất theo quy ước game.')
made('plate', 'Tấm sắt', 'salvage-sheet', 'Cần cho tời, đai gia cường và các thiết bị chịu lực vừa.')
made('axle', 'Trục quay', 'axle', 'Truyền lực cho tời và tang cuốn lưới.')
made('wire', 'Dây đồng', 'salvage-coil', 'Dẫn điện, cuộn dây mô tơ hoặc ống dẫn hơi.')
made(
  'bearingpart',
  'Cụm bi mòn',
  'gear',
  'Phụ tùng giữ lại từ hòm máy hoặc đoạn dầm. Tích đủ để ghép bộ kín.',
)
made(
  'bearing',
  'Vòng bi kín',
  'bearing',
  'Linh kiện hiếm dùng chung cho máy kéo, lưới và các khớp sàn chịu tải.',
)
made('spring', 'Khớp giảm chấn', 'gear', 'Tách lực xô giữa các ô sàn bọc thép.')
made(
  'wreck',
  'Đoạn dầm thép',
  'machine',
  'Một đoạn khung nặng. Chọn lấy thép hoặc phụ tùng, không nhận cả hai.',
  6,
  'Tời kéo trực tiếp từ xác tàu kẹt nổi. 24 công Thu gom mỗi đoạn, tối đa 4 đoạn trước khi trôi xa. Cần cửa mạn trống.',
)
made(
  'steel',
  'Tấm thép',
  'steel',
  'Chọn từ khung tàu còn tốt. Tấm chịu lực cao, dùng cho sàn và thiết bị nặng.',
)
made(
  'empty',
  'Vỏ chai sạch',
  'salvage-empty',
  'Trả về sau khi uống. Dùng lại nhiều lần, vẫn phải mang về trạm.',
  3,
  'Uống hết chai nước hoặc rửa chai nhựa thu gom.',
)
made('catch', 'Cá tươi', 'fish', 'Chế biến sớm. Đề xuất hỏng sau 240 bước nếu chưa sơ chế.', 4)
made('meal', 'Suất cá nướng', 'food', 'Ăn hồi no, ưu tiên dùng trước khẩu phần đóng gói.', 4)
made('dried', 'Rong khô', 'leaf', 'Khẩu phần nhỏ hoặc mồi. Chọn cứu đói khi hết củi.', 4)

made('veg', 'Rau mầm', 'leaf', 'Nguồn thức ăn từ vườn bè. Cạnh tranh nước ngọt với người uống.', 4)
made('shirt', 'Áo vải', 'shirt', 'Giảm lạnh lúc trực mưa. Không có tác dụng như áo giáp.', 5)
made('satchel', 'Túi đeo', 'pack', 'Thêm hai ô. Vẫn bị giới hạn trọng lượng và số món trong lưới.', 5)
made('vest', 'Áo phao', 'vest', 'Giảm tiêu hao thể lực khi bơi, không thay thiết bị lặn.', 5)
made(
  'hammer',
  'Búa sắt',
  'build',
  'Cho thợ mượn lúc lắp máy. Trả khi hoàn thành, không tiêu theo từng mẻ.',
  5,
)
made('patch', 'Bộ vá bè', 'patch', 'Sửa một phần hư hại. Không dùng để nâng cấp sàn.', 5)
made('motor', 'Mô tơ', 'gear', 'Kéo tang thay cho sức người. Cần điện, bảo dưỡng và người dỡ hàng.', 5)
made(
  'circuit',
  'Mạch điều khiển',
  'chip',
  'Mạch đơn giản lắp từ linh kiện thu hồi để điều khiển mô tơ.',
  3,
  '',
  true,
)
made(
  'chip',
  'Chip còn tốt',
  'chip',
  'Chỉ thu hồi từ mô-đun kín qua kiểm tra. Chưa đề xuất sản xuất chip từ quặng trên bè.',
  3,
  '',
  true,
)
made(
  'module',
  'Mô-đun kín',
  'machine',
  'Cách ly ẩm. Thử linh kiện bằng bàn cơ điện trước khi đưa vào máy.',
  6,
  'Khoang kỹ thuật còn nguyên trong xác tàu hoặc hàng dưới nước.',
  true,
)
made(
  'ore',
  'Quặng sắt',
  'metal',
  'Nguồn thép ổn định khi sở hữu điểm khai thác và vận chuyển được hàng.',
  6,
  'Vỉa trên đảo nổi. Có thể thấy ngay từ đầu, cần cuốc và tuyến chở nặng để lấy.',
  true,
)
made(
  'bolt',
  'Lao ngắn',
  'bolt',
  'Đạn cho bệ phóng chống sinh vật áp sát, không cần để mở nghề sản xuất.',
  5,
  '',
  true,
)

function level(name: string, cost: string, work: number, effect: string, tool = '') {
  return { name, cost: bill(cost), work, effect, tool }
}
function build(
  id: string,
  name: string,
  group: number,
  art: string,
  size: string,
  note: string,
  levels: Level[],
  later = false,
) {
  buildings.push({ id, name, group: classes[group], art, size, note, levels, later })
}
build(
  'floor',
  'Sàn bè',
  0,
  'floor',
  '1×1',
  'Nâng ngay trên ô có sẵn. Chọn gia cố mép bè trước, giữ sàn nhẹ ở giữa để tiết kiệm. Độ bền dưới đây là điểm thử nghiệm.',
  [
    level(
      'Ván ghép thô',
      'plank*4 rope',
      20,
      '100 bền. Ghép sát một cạnh sàn, bốn ván lệch màu và dây chằng lộ ra ngoài.',
    ),
    level(
      'Gỗ xẻ khít',
      'lumber*2 nail*2',
      42,
      '180 bền. Bề mặt thẳng, cùng độ rộng, đinh chìm. Đỡ được máy nặng.',
    ),
    level(
      'Khung đai sắt',
      'plate*2 lumber nail*2',
      80,
      '320 bền. Nẹp sắt ôm bốn cạnh, mặt sàn vẫn bằng gỗ. Giảm hư hại do va đập.',
      'hammer',
    ),
    level(
      'Sàn bọc thép',
      'steel*3 spring nail*2',
      150,
      '560 bền. Tấm chống trượt, chốt nổi và khớp giảm chấn. Hợp với mũi bè và chân tháp.',
      'hammer',
    ),
  ],
)
build(
  'depot',
  'Kho vật tư',
  0,
  'storage',
  '2×2',
  'Điểm trả hàng và chia vật tư. Kho chung tính theo chồng, có bãi tạm ngay cạnh khi đầy.',
  [
    level(
      'Kho mái ván',
      'plank*10 rope*4',
      40,
      '50 ô. Mái lợp ván, không cần vải. Kho ban đầu có sẵn một cái.',
    ),
    level('Kho khô', 'lumber*6 lining*2 nail*3', 65, '80 ô. Thêm kệ cao và lớp chống ẩm.'),
    level(
      'Kho gia cường',
      'plate*4 steel*2 bearing*2',
      130,
      '120 ô. Có ray kéo và ngăn linh kiện, giảm tổn thất khi kho trúng đòn.',
      'hammer',
    ),
  ],
)
build(
  'rail',
  'Lan can',
  0,
  'timber',
  '1 cạnh',
  'Chừa một đoạn mạn cho người lên xuống. Không cho rào kín cửa lấy nước hay tời.',
  [
    level('Chắn tre', 'bamboo*2 rope', 10, 'Đánh dấu mép nguy hiểm, cản mảnh nhỏ.'),
    level(
      'Nẹp bảo vệ',
      'lumber plate nail',
      34,
      'Nhận phần va đập đầu tiên trước khi trừ bền ô sàn.',
      'hammer',
    ),
  ],
)
build(
  'bench',
  'Bàn thủ công',
  3,
  'crafting',
  '2×1',
  'Khởi đầu không cần đinh, điện hay dụng cụ. Nhóm tự buộc thân bàn bằng dây.',
  [
    level(
      'Bàn dây chằng',
      'plank*5 rope*2 twig*2',
      24,
      'Se dây, ép lớp lót, ghép vật dụng. Dụng cụ cơ bản nằm trên mặt bàn.',
    ),
    level(
      'Bàn có ngàm',
      'lumber*2 nail*2 plate',
      44,
      'Giảm 20% công thao tác tại bàn. Không giảm chi phí vật tư.',
    ),
  ],
)
build(
  'split',
  'Bàn tháo dỡ',
  3,
  'bench',
  '2×1',
  'Tách vật liên kết. Mỗi lệnh xử lý đúng loại đầu vào, giữ chỗ cho tất cả đầu ra.',
  [
    level(
      'Nêm gỗ',
      'plank*4 rope*2 bamboo',
      26,
      'Nạy đinh, tháo phao, làm nêm mở hòm và thu dây. Không đòi búa sắt.',
    ),
    level(
      'Ê tô quay',
      'lumber*2 iron*2 nail*2',
      52,
      'Mở tháo khung tàu, tuốt dây và ép vòng bi.',
      'hammer',
    ),
  ],
)
build(
  'saw',
  'Giá xẻ gỗ',
  3,
  'saw',
  '2×1',
  'Kẹp gỗ trôi, tận dụng răng cưa ghép từ tôn. Đầu thừa giữ để đun.',
  [
    level('Cưa kéo', 'plank*4 tin rope*2 nail', 34, 'Xẻ khúc gỗ hoặc chọn ván thô ghép thành gỗ chuẩn.'),
    level(
      'Cưa dẫn hướng',
      'iron*2 axle bearing',
      68,
      'Nhanh hơn 30%, giảm một nửa thời gian gá gỗ dài.',
      'hammer',
    ),
  ],
)
build(
  'rain',
  'Giàn hứng mưa',
  2,
  'rain',
  '2×1',
  'Bạt dốc và can hứng dự trữ nước mưa thô. Cần người xử lý rồi đóng chai.',
  [
    level(
      'Máng bạt',
      'bamboo*3 cloth*2 rope*2 jug',
      24,
      'Chứa 6 phần nước mưa. Tích 1 phần mỗi 12 bước mưa, không tự cấp nước uống.',
    ),
    level('Bể có nắp', 'jug*2 lining*2 lumber*2', 38, 'Chứa 18 phần, giảm thất thoát lúc biển động.'),
  ],
)
build(
  'still',
  'Nồi cất nước',
  2,
  'still',
  '2×1',
  'Lấy nước biển ở cạnh hở. Đun theo số chai, tốn nhiên liệu ngay cả khi mẻ chưa đầy.',
  [
    level(
      'Nồi ống tre',
      'plank*3 rope*2 potbody bamboo*2',
      36,
      'Tối đa 3 chai mỗi bó củi. Cần đủ vỏ cho mẻ.',
    ),
    level(
      'Ống xoắn đồng',
      'wire*4 tin*2 jug',
      58,
      'Tối đa 5 chai mỗi bó. Cửa lấy nước phải luôn thông.',
    ),
  ],
)
build(
  'stove',
  'Bếp kín',
  2,
  'stove',
  '1×1',
  'Nấu cá và làm than cùng một bếp. Xếp đơn than quá dài có thể khiến cá hỏng.',
  [
    level('Bếp vỏ tôn', 'tin potbody plank*2', 28, 'Một chỗ nấu. Đáy kê cách sàn theo quy ước game.'),
    level(
      'Hai buồng',
      'ceramic*2 tin*2 plate',
      60,
      'Tách chỗ nấu thức ăn và chỗ làm than. Cần người cho từng mẻ.',
    ),
  ],
)
build(
  'rod',
  'Giá câu',
  2,
  'fish',
  '1×1',
  'Dành một cạnh hở. Mồi vẫn mất khi đã thả, cá thu được phải mang về bếp.',
  [
    level('Cần tre', 'bamboo*2 rope twig*2', 16, 'Câu sát mạn bằng móc tre, không cần sắt.'),
    level('Câu đôi', 'hook*2 axle thread*2', 38, 'Câu 2 cá mỗi lượt. Không được chặn cửa lưới.'),
  ],
)
build(
  'rack',
  'Giàn phơi',
  2,
  'leaf',
  '2×1',
  'Khởi động bằng tay. Mưa làm ngừng đồng hồ phơi ngoài trời.',
  [
    level('Sào tre', 'bamboo*3 rope*2', 18, 'Một mẻ rong. Thu về trước khi trời mưa.'),
    level(
      'Có mái kéo',
      'cloth*2 lining rope*2',
      30,
      'Phơi dưới mái khi mưa, thời gian chờ tăng gấp đôi.',
    ),
  ],
)
build(
  'garden',
  'Khay trồng rau',
  6,
  'sproutTray',
  '1×1',
  'Dùng xơ làm giá thể để gieo rau mầm khi chưa có đất. Muốn giữ giống, dành riêng hạt để nhân tại bàn ươm.',
  [
    level(
      'Khay nổi',
      'plank*3 fiber*3 lining',
      24,
      'Một luống. Nếu thiếu nước, giữ việc chờ thay vì tự lấy phần uống cuối.',
    ),
    level('Tưới nhỏ giọt', 'jug*2 bamboo*2 rope', 32, 'Giảm từ hai chai xuống một chai mỗi vụ.'),
  ],
)
build(
  'loom',
  'Bàn may',
  3,
  'shirt',
  '2×1',
  'Ưu tiên túi cho thợ vận chuyển hoặc áo cho người thường bơi. Kim gắn vào bàn.',
  [
    level('Kim thủ công', 'plank*4 rope*2 nail', 26, 'May áo, túi và vá lưới.'),
    level('Khung đạp chân', 'lumber*2 axle iron*2', 50, 'Mở áo phao và giảm 20% công khâu.', 'hammer'),
  ],
)
build(
  'scoop',
  'Lưới đón vật trôi',
  1,
  'mesh',
  '2×1',
  'Hứng vật theo dòng ở mạn. Không cộng thẳng vào kho. Khi đầy, vật sau trôi qua. Không thay lưới mềm trong hoạt ảnh NPC.',
  [
    level(
      'Lưới thụ động',
      'netpiece*3 rope*2 bamboo*2 foam*2',
      32,
      'Giữ 4 món nhẹ. Mỗi món cần 3 công Thu gom, mang tối đa 3 món vừa túi mỗi chuyến.',
    ),
    level(
      'Tang cuốn',
      'axle hook*2 bearing',
      55,
      'Giữ 8 món và dây móc. Hòm luôn được mở tại chỗ. Dỡ 2 món mỗi 6 công.',
      'hammer',
    ),
    level(
      'Cuốn điện',
      'motor circuit bearing*2 steel',
      110,
      'Giữ 12 món. Dùng 1 điện mỗi 4 món để cuốn về bãi. Người vẫn dỡ hàng và sửa lưới.',
      'hammer',
    ),
  ],
)
build(
  'winch',
  'Tời trục vớt',
  1,
  'axle',
  '2×1',
  'Kéo gỗ lớn hoặc hàng trong xác tàu. Phải còn mạn trống và bãi hạ hai dầm. Bỏ lỡ mục tiêu thì giữ hàng đã kéo xong.',
  [
    level(
      'Tời quay tay',
      'plank*4 rope*3 axle plate',
      38,
      'Mỗi lượt kéo 1 dầm từ xác tàu hoặc hàng nặng trong khoang.',
    ),
    level(
      'Tời trợ lực',
      'steel*2 bearing*2 spring',
      92,
      'Giảm thời gian kéo từ 24 xuống 16 công. Không tăng số dầm trong xác tàu.',
      'hammer',
    ),
  ],
)
build(
  'forge',
  'Lò rèn lót gốm',
  3,
  'forge',
  '2×2',
  'Lò, kẹp và búa nện cố định cho phép chế chiếc búa cầm tay đầu tiên. Mỗi mẻ giữ nhiệt riêng.',
  [
    level(
      'Lò bễ tay',
      'plank*4 tin*2 ceramic*4 cloth rope*2 nail*2',
      52,
      'Nung phôi, rèn chi tiết bằng dụng cụ liền lò.',
    ),
    level(
      'Lò kín',
      'plate*3 ceramic*3 wire*2',
      78,
      'Cách nhiệt tốt hơn, thời gian chờ phôi còn 6 bước.',
      'hammer',
    ),
  ],
)
build(
  'mill',
  'Giá cán',
  3,
  'machinery',
  '2×1',
  'Đặt gần lò để thợ không phải vòng qua kho. Cán phôi thành sắt tấm thông dụng.',
  [
    level('Trục tay', 'lumber*3 iron*3 nail*2 rope', 52, 'Cán từng tấm. Cần búa lúc lắp.', 'hammer'),
    level(
      'Trục chịu lực',
      'bearing*3 steel*2 axle',
      88,
      'Rút ngắn 25% công cán, mở khớp giảm chấn.',
      'hammer',
    ),
  ],
)
// Capacity is for the proposed dwelling only. Shift beds never grant residence.
export const dwellingLevels = [
  {
    ...level(
      'Lều đôi',
      'plank*4 rope*2 cloth*2',
      24,
      'Hai chỗ ở. Hai sạp thấp chung mái vải. Thử giảm mệt nhanh hơn 10% khi ngủ.',
    ),
    beds: 2,
  },
  {
    ...level(
      'Nhà gỗ đôi',
      'plank*8 rope*3 cloth',
      40,
      'Vẫn hai chỗ. Vách, giường và rèm riêng. Thử giảm mệt nhanh hơn 25% khi ngủ.',
    ),
    beds: 2,
  },
  {
    ...level(
      'Nhà giường tầng',
      'plank*6 rope*4 cloth*2 bamboo*2',
      48,
      'Tùy chọn bốn chỗ nhờ hai cặp giường tầng, thang và giằng tre. Thử giảm mệt nhanh hơn 15% khi ngủ.',
    ),
    beds: 4,
  },
]
build(
  'dwelling',
  'Nhà ở trên bè',
  4,
  'shelter',
  '2×2',
  'Chờ duyệt. Tính cả ba người ban đầu. Mỗi người giữ một chỗ qua các ca. Cần lối tới cửa, các cấp sau dùng lại nền và vật liệu cũ. Chọn một mức hồi phục theo nơi ngủ.',
  dwellingLevels,
)
build(
  'bunk',
  'Chỗ ngủ',
  4,
  'shelter',
  '2×1',
  'Võng và giường phụ dùng luân ca. Một người nghỉ mỗi lượt, không tăng sức chứa cư dân. Hiệu ứng chỉ tính ở chỗ đang ngủ.',
  [
    level('Võng', 'cloth*2 rope*2 bamboo*2', 16, 'Một người nghỉ, giảm mệt nhanh hơn 15% khi khô ráo.'),
    level('Giường có mái', 'lumber*3 cloth*2 lining', 40, 'Nghỉ khi mưa mà không tăng lạnh.'),
  ],
)
build(
  'patcher',
  'Giá sửa bè',
  0,
  'patch',
  '1×1',
  'Cất vật liệu sửa và đặt ngưỡng cho thợ. Chỉ mở công việc khi có hỏng hóc và người chơi bật sửa.',
  [
    level(
      'Tủ vá',
      'plank*3 rope*2',
      18,
      'Giữ 3 bộ vá. Thợ tốn 12 công và 1 bộ cho tối đa 50 bền lớp gỗ.',
    ),
    level(
      'Tủ chịu lực',
      'lumber*2 plate*2 nail*2',
      44,
      'Giữ 8 bộ. Sửa lớp kim loại cần thêm một tấm cùng loại cho mỗi 100 bền.',
      'hammer',
    ),
  ],
)
build(
  'electric',
  'Bàn cơ điện',
  3,
  'chip',
  '2×1',
  'Lắp vật tư điện thu hồi trong khoang khô. Chưa cần điện để lắp bộ máy đầu tiên.',
  [
    level(
      'Bàn kiểm tra',
      'lumber*4 wire*4 steel*2 glass',
      68,
      'Đo và tháo mô-đun kín, quấn mô tơ.',
      'hammer',
    ),
    level(
      'Bàn mạch',
      'bearing*2 wire*4 glass*2',
      90,
      'Lắp mạch điều khiển bằng chip còn tốt.',
      'hammer',
    ),
  ],
  true,
)
build(
  'wind',
  'Guồng gió',
  3,
  'wind',
  '2×2',
  'Nguồn điện cho lưới cuốn. Gió có thể thay đổi ngay cả khi còn cùng vùng.',
  [
    level(
      'Guồng cánh buồm',
      'cloth*4 motor axle steel*2',
      90,
      'Khi có gió, thợ căn guồng 12 công để tích 6 điện sau 60 bước.',
      'hammer',
    ),
    level(
      'Bộ điều tốc',
      'circuit bearing*2 spring',
      110,
      'Cùng chu kỳ tích 9 điện, giảm mòn khi gió mạnh.',
      'hammer',
    ),
  ],
  true,
)
build(
  'turret',
  'Bệ phóng lao',
  5,
  'bolt',
  '2×1',
  'Đặt tại mép bị uy hiếp. Giữ lối bơi. Khi có sinh vật tấn công, ưu tiên bảo vệ người dưới nước.',
  [
    level(
      'Bệ xoay tay',
      'lumber*4 rope*3 plate*2 axle',
      64,
      'Một người trực. Mỗi lượt 8 công dùng 1 lao để đẩy lùi một mục tiêu nhỏ.',
      'hammer',
    ),
    level(
      'Bệ gia cường',
      'steel*3 spring*2 bearing',
      130,
      'Giảm 25% thời gian nạp. Vẫn phải có người trực.',
      'hammer',
    ),
  ],
  true,
)

function job(
  host: string,
  from: string,
  into: string,
  work: number,
  trade = 'Chế tác',
  note = '',
  wait = 0,
  level = 1,
  later = false,
) {
  recipes.push({ host, from: bill(from), into: bill(into), work, trade, note, wait, level, later })
}
job('hand', 'leaf*2', 'fiber*3', 4)
job('hand', 'fiber*3', 'rope', 6)
job('hand', 'twig*3', 'fuel', 4)
job(
  'hand',
  'bottle',
  'empty',
  3,
  'Sinh hoạt',
  'Rửa bằng nước mưa. Không dùng chai nhặt trực tiếp đựng nước uống.',
)
job('split', 'roof', 'plank tin', 8)
job('split', 'nailed', 'plank nail', 6)
job('split', 'strap', 'plank scrap*2', 8)
job('split', 'hookrope', 'rope hook', 6)
job('split', 'buoy', 'foam wire*2', 10)
job('split', 'door', 'plank ceramic', 10)
job('split', 'globe', 'glass rope', 6)
job('split', 'pot', 'foam potbody', 8)
job('split', 'pack', 'cloth buckle', 8)
job(
  'split',
  'wreck*2',
  'steel',
  20,
  'Chế tác',
  'Chọn lấy khung tốt. Mỗi dầm chỉ được tháo một lần.',
  0,
  2,
)
job('split', 'wreck', 'bearingpart*2 wire', 14, 'Chế tác', 'Chọn nhánh phụ tùng thay vì lấy thép.', 0, 2)
job(
  'split',
  'bearingpart*5 tin',
  'bearing',
  20,
  'Cơ khí',
  'Đường chắc chắn khi chưa gặp vòng bi nguyên.',
  0,
  2,
)
job('split', 'hook', 'scrap', 4)
job('split', 'nail*2', 'scrap', 6)
job('split', 'netpiece', 'thread*2', 6)
job('bench', 'fiber*2', 'thread', 5)
job('bench', 'bag*3', 'lining', 8)
job('bench', 'tin', 'potbody', 10)
job('bench', 'bamboo rope nail', 'axle', 16)
job('bench', 'plank rope iron', 'hammer', 14)
job('bench', 'plank', 'fuel', 6)
job('bench', 'cork*2 rope', 'foam', 8, 'Chế tác', 'Bó bấc thay trọn một phao. Chỉ quy đổi một chiều.')
job('saw', 'plank*2', 'lumber fuel sawdust', 14)
job('saw', 'logwood', 'lumber*2 fuel sawdust', 20)
job(
  'rain',
  'empty',
  'fresh',
  8,
  'Bếp nước',
  'Dùng thêm 1 phần nước mưa thô trong bể qua bộ xử lý của trạm.',
)
job(
  'still',
  'fuel empty*3',
  'fresh*3',
  24,
  'Bếp nước',
  'Mẻ nhỏ dùng 1 bó, 1–3 vỏ, 8 công mỗi chai. Uống xong trả vỏ.',
)
job('still', 'fuel empty*5', 'fresh*5', 40, 'Bếp nước', 'Mẻ nhỏ tiêu 1 bó và đúng số vỏ chọn.', 0, 2)
job('rod', 'kelp', 'catch', 12, 'Đánh cá', 'Một lượt thả và thu câu.', 18)
job(
  'rod',
  'bag',
  'catch',
  16,
  'Đánh cá',
  'Buộc dải túi màu làm mồi giả khi vùng biển thiếu rong. Thu lại phần thừa.',
  45,
)
job('rod', 'dried', 'catch*2', 14, 'Đánh cá', 'Dùng mồi khô khi không còn rong tươi.', 18, 2)
job('rack', 'kelp*2', 'dried*2', 6, 'Bếp nước', 'Trời tạnh hoặc đã có mái.', 40)
job('stove', 'catch*2 fuel', 'meal*2', 12, 'Bếp nước')
job(
  'stove',
  'plank*2',
  'coal',
  16,
  'Bếp nước',
  'Một buồng kín giả lập. Không dùng chung lượt với nấu ăn.',
  40,
)
job('loom', 'cloth*2 thread*2', 'shirt', 22, 'May')
job('loom', 'cloth*2 thread*2 buckle', 'satchel', 26, 'May')
job('loom', 'cloth*2 thread*3 foam*2 buckle', 'vest', 32, 'May', 'May áo có phao tháo rời.', 0, 2)
job('loom', 'thread*3 rope', 'netpiece', 10, 'May', 'Bện mảng lưới thay thế.')
job('forge', 'scrap*3 coal', 'iron', 18, 'Cơ khí', 'Dùng kẹp liền lò. Chưa cần búa.', 12)
job('forge', 'iron', 'nail*2', 12, 'Cơ khí', 'Rèn đinh mới khi nguồn ván đinh ít.')
job('forge', 'iron', 'hook*2', 14, 'Cơ khí')
job('mill', 'iron*2 coal', 'plate', 22, 'Cơ khí', 'Gia nhiệt ở lò rồi cán.', 16)
job('mill', 'iron bearing foam cloth', 'spring', 24, 'Cơ khí', 'Mượn búa khi lắp.', 0, 2)
job('patcher', 'plank rope lining', 'patch', 8, 'Xây dựng')
job('electric', 'wire*4 axle steel', 'motor', 36, 'Cơ khí', 'Thử quay tay.', 0, 1, true)
job('electric', 'module*2', 'chip', 24, 'Kỹ thuật', 'Chọn linh kiện đạt từ hai mô-đun kín.', 0, 1, true)
job(
  'electric',
  'chip wire*2 lining',
  'circuit',
  32,
  'Kỹ thuật',
  'Cần bàn kiểm tra nâng cấp.',
  0,
  2,
  true,
)
job(
  'forge',
  'ore*2 coal',
  'steel',
  32,
  'Cơ khí',
  'Cần tuyến chở quặng từ đảo và bộ nâng nhiệt. Chưa chốt vận chuyển.',
  80,
  2,
  true,
)
job('bench', 'bamboo iron rope', 'bolt*3', 18, 'Chế tác', 'Chỉ dùng sau khi có phòng vệ.', 0, 2, true)

export const station = (id: string) => (id === 'hand' ? 'Làm bằng tay' : lookup[id].name)
export const producing = (id: string) => recipes.filter((r) => r.into[id] && !r.from[id])
export const consuming = (id: string) => recipes.filter((r) => r.from[id])
export const hostJobs = (id: string) => recipes.filter((r) => r.host === id)
export function combine(bills: Bill[], multiple = 1): Bill {
  const out: Bill = {}
  for (const b of bills) for (const [k, n] of Object.entries(b)) out[k] = (out[k] ?? 0) + n * multiple
  return out
}
// Planning bill. Stop at salvage inputs that have several sources or co-products.
// Do not credit spare fuel, recovered boards, secondary drops or chance loot.
export const supplies = new Set([
  'nail',
  'scrap',
  'ceramic',
  'tin',
  'bearingpart',
  'wire',
  'hook',
  'glass',
  'buckle',
  'potbody',
  'steel',
  'seed',
  'empty',
  'catch',
  'fresh',
  'wreck',
])
export function expand(input: Bill) {
  const spare: Bill = {}
  const roots: Bill = {}
  let work = 0,
    wait = 0
  const stations = new Set<string>()
  const next = (k: string, n: number, path: string[]) => {
    if (path.includes(k)) throw Error('Vòng phụ thuộc ' + k)
    const r = producing(k)[0]
    if (!r || supplies.has(k) || lookup[k].group === groups[0]) {
      roots[k] = (roots[k] ?? 0) + n
      return
    }
    // Share surplus of the requested product across sibling branches. Exclude unrelated co-products.
    const reuse = Math.min(n, spare[k] ?? 0)
    n -= reuse
    spare[k] = (spare[k] ?? 0) - reuse
    if (!n) return
    const times = Math.ceil(n / r.into[k])
    spare[k] += times * r.into[k] - n
    work += times * r.work
    wait += times * r.wait
    stations.add(r.host)
    for (const [id, v] of Object.entries(r.from)) next(id, v * times, [...path, k])
  }
  for (const [id, v] of Object.entries(input)) next(id, v, [])
  return { roots, work, wait, stations: [...stations] }
}
// Floating containers are encounters, never inventory. Sample distinct kinds without replacement.
export type Drop = [id: string, weight: number, low: number, high: number]
export type Pool = { slots: [number, number]; work: number; access: string; picks: Drop[] }
export const pools: Record<string, Pool> = {
  pouch: {
    slots: [2, 2],
    work: 3,
    access: 'Mở tay khi bơi',
    picks: [
      ['cloth', 6, 1, 2],
      ['thread', 4, 1, 1],
      ['lining', 2, 1, 1],
      ['fresh', 1, 1, 1],
    ],
  },
  lunch: {
    slots: [2, 3],
    work: 4,
    access: 'Mở tay khi bơi',
    picks: [
      ['nail', 7, 1, 2],
      ['hook', 6, 1, 1],
      ['buckle', 4, 1, 2],
      ['wire', 2, 1, 1],
    ],
  },
  woodbox: {
    slots: [2, 4],
    work: 7,
    access: 'Giữ bằng dây, mở tay',
    picks: [
      ['plank', 6, 1, 3],
      ['bamboo', 5, 1, 2],
      ['rope', 5, 1, 2],
      ['tin', 3, 1, 2],
      ['potbody', 1, 1, 1],
      ['cloth', 3, 1, 2],
    ],
  },
  cargo: {
    slots: [3, 5],
    work: 12,
    access: 'Giữ bằng dây, cần nêm gỗ',
    picks: [
      ['jug', 5, 1, 2],
      ['rope', 6, 1, 3],
      ['cloth', 6, 2, 3],
      ['ceramic', 3, 1, 2],
      ['foam', 4, 1, 3],
      ['netpiece', 3, 1, 2],
      ['lumber', 2, 1, 2],
    ],
  },
  half: {
    slots: [4, 6],
    work: 16,
    access: 'Mở cửa bằng nêm. Tời kéo dầm',
    picks: [
      ['lumber', 6, 2, 4],
      ['cloth', 5, 1, 3],
      ['lining', 5, 1, 3],
      ['wire', 4, 1, 3],
      ['tin', 5, 1, 3],
      ['wreck', 4, 1, 2],
      ['bearingpart', 3, 1, 2],
      ['glass', 2, 1, 2],
    ],
  },
  fridge: {
    slots: [4, 6],
    work: 18,
    access: 'Nêm mở cửa và dây giữ',
    picks: [
      ['fresh', 8, 2, 5],
      ['ration', 7, 2, 4],
      ['seed', 6, 1, 3],
      ['jug', 4, 1, 3],
      ['lining', 4, 2, 4],
      ['foam', 3, 2, 4],
      ['cloth', 4, 2, 4],
    ],
  },
  foodbox: {
    slots: [2, 4],
    work: 6,
    access: 'Mở chốt bằng tay',
    picks: [
      ['ration', 8, 1, 3],
      ['fresh', 7, 1, 2],
      ['cloth', 3, 1, 1],
      ['seed', 2, 1, 2],
      ['rope', 2, 1, 1],
    ],
  },
  drybag: {
    slots: [2, 3],
    work: 4,
    access: 'Mở khóa cuộn bằng tay',
    picks: [
      ['seed', 5, 1, 2],
      ['cloth', 6, 1, 2],
      ['thread', 4, 1, 3],
      ['buckle', 3, 1, 1],
      ['ration', 2, 1, 1],
    ],
  },
  machine: {
    slots: [2, 4],
    work: 10,
    access: 'Cần nêm gỗ có sẵn trên bàn tháo',
    picks: [
      ['bearingpart', 8, 1, 2],
      ['wire', 7, 1, 2],
      ['nail', 5, 1, 3],
      ['hook', 4, 1, 2],
      ['scrap', 5, 1, 2],
      ['bearing', 1, 1, 1],
    ],
  },
  drum: {
    slots: [2, 3],
    work: 8,
    access: 'Cần dây giữ và nêm của bàn tháo',
    picks: [
      ['tin', 7, 1, 2],
      ['scrap', 6, 1, 3],
      ['ceramic', 4, 1, 2],
      ['lining', 3, 1, 1],
      ['wire', 2, 1, 2],
    ],
  },
  container: {
    slots: [5, 8],
    work: 18,
    access: 'Mở tại cửa khoang. Dùng tời kéo dầm nặng',
    picks: [
      ['wreck', 9, 2, 4],
      ['bearingpart', 8, 2, 4],
      ['wire', 6, 2, 3],
      ['cloth', 5, 2, 4],
      ['tin', 6, 2, 3],
      ['lumber', 4, 2, 3],
      ['bearing', 2, 1, 1],
      ['module', 1, 1, 1],
    ],
  },
}
export function draw(pool: Pool, rng = Math.random): Bill {
  const options = pool.picks.slice(),
    out: Bill = {}
  const between = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1))
  const count = between(...pool.slots)
  for (let j = 0; j < count; j++) {
    let score = rng() * options.reduce((s, d) => s + d[1], 0)
    const i = options.findIndex(([, w]) => (score -= w) < 0)
    const [id, , low, high] = options.splice(i, 1)[0]
    out[id] = between(low, high)
  }
  return out
}
export const sizes: Record<string, [string, number]> = {
  pouch: ['Rất nhỏ', 0.25],
  lunch: ['Nhỏ', 0.35],
  drybag: ['Nhỏ', 0.45],
  foodbox: ['Vừa', 0.65],
  woodbox: ['Vừa', 0.85],
  drum: ['Vừa', 0.9],
  machine: ['Vừa', 0.8],
  cargo: ['Lớn', 1.5],
  half: ['Rất lớn', 3],
  fridge: ['Rất lớn', 4],
  container: ['Khổng lồ', 6],
}
export function limits(pool: Pool) {
  const min = pool.picks
    .map((d) => d[2])
    .sort((a, b) => a - b)
    .slice(0, pool.slots[0])
  const max = pool.picks
    .map((d) => d[3])
    .sort((a, b) => b - a)
    .slice(0, pool.slots[1])
  return [min, max].map((list) => list.reduce((n, v) => n + v, 0))
}

const builders = { item, box, level, build, job, pools, sizes }
export type CatalogBuilders = typeof builders
registerFarm(builders)
export const entities = [...items, ...buildings]
export const lookup: Record<string, Item | Building> = Object.fromEntries(entities.map((i) => [i.id, i]))

// Preview a job at the selected station level. The source recipe stays immutable.
export function atLevel(recipe: Recipe, level: number): Recipe {
  const r = { ...recipe, from: { ...recipe.from }, into: { ...recipe.into } }
  if (level < 2) return r
  if (['bench', 'loom'].includes(r.host)) r.work = Math.ceil(r.work * 0.8)
  if (r.host === 'mill') r.work = Math.ceil(r.work * 0.75)
  if (r.host === 'saw') r.work = Math.ceil(r.work / 1.3)
  if (r.host === 'hydro') r.work = 12
  if (r.host === 'forge' && r.into.iron) r.wait = 6
  if (r.host === 'plot' && r.from.fresh > 1) {
    r.from.fresh--
    r.into.empty--
  }
  return r
}
