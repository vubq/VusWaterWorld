import type { CatalogBuilders, Bill, Drop } from './catalog.ts'

export type Crop = {
  id: string
  name: string
  plant: string
  art: string
  host: string
  days: number
  water: number
  feed: number
  work: number
  yield: string
  note: string
}
export const daySteps = 480
export const bedFill: Record<string, Bill> = {
  plot: { soil: 2 },
  grove: { soil: 4 },
  glasshouse: { richsoil: 2 },
}
export const crops: Crop[] = [
  {
    id: 'sapling',
    name: 'Cây giống lấy gỗ',
    plant: 'Cây lấy gỗ',
    art: 'tree',
    host: 'grove',
    days: 12,
    water: 12,
    feed: 1,
    work: 54,
    yield: 'logwood*2 twig*6 leaf*2 sapling',
    note: 'Chặt khi thân đủ lớn, giữ một cây con để trồng lại. Thợ giỏi có thể giữ thêm một cây. Mượn cưa của giá xẻ khi đốn.',
  },
  {
    id: 'seed',
    name: 'Hạt rau mầm',
    plant: 'Rau mầm',
    art: 'sprouts',
    host: 'garden',
    days: 0.5,
    water: 2,
    feed: 0,
    work: 12,
    yield: 'veg*3',
    note: 'Gieo ngay trên xơ. Cắt non dùng hết hạt. Tách một phần hạt trước khi gieo để nhân giống.',
  },
  {
    id: 'greensSeed',
    name: 'Hạt cải',
    plant: 'Rau cải',
    art: 'greens',
    host: 'plot',
    days: 2,
    water: 3,
    feed: 1,
    work: 16,
    yield: 'greens*4 greensSeed leaf',
    note: 'Chừa một cây lên hạt. Sản lượng đã trừ phần giữ giống.',
  },
  {
    id: 'carrotSeed',
    name: 'Hạt cà rốt',
    plant: 'Cà rốt',
    art: 'carrot',
    host: 'plot',
    days: 3,
    water: 4,
    feed: 1,
    work: 18,
    yield: 'carrot*5 carrotSeed leaf',
    note: 'Cần lớp đất sâu. Giữ hạt cho lần gieo tiếp theo.',
  },
  {
    id: 'potatoSeed',
    name: 'Khoai giống',
    plant: 'Khoai tây',
    art: 'potato',
    host: 'plot',
    days: 4,
    water: 4,
    feed: 1,
    work: 20,
    yield: 'potato*6 potatoSeed',
    note: 'Giữ củ giống khô, có thể ươm từ khoai nguyên vẹn trong thùng nông sản.',
  },
  {
    id: 'cornSeed',
    name: 'Hạt ngô',
    plant: 'Ngô',
    art: 'corn',
    host: 'plot',
    days: 5,
    water: 6,
    feed: 1,
    work: 22,
    yield: 'corn*5 cornSeed straw*2',
    note: 'Thu hạt và thân khô. Đặt ở phía ít che sáng cho cây thấp.',
  },
  {
    id: 'wheatSeed',
    name: 'Hạt lúa mì',
    plant: 'Lúa mì',
    art: 'wheat',
    host: 'plot',
    days: 6,
    water: 6,
    feed: 1,
    work: 24,
    yield: 'wheat*6 wheatSeed straw*3',
    note: 'Tuốt hạt tại luống. Rơm dùng để ủ phân hoặc bó củi.',
  },
  {
    id: 'cottonSeed',
    name: 'Hạt bông',
    plant: 'Bông',
    art: 'cotton',
    host: 'plot',
    days: 6,
    water: 6,
    feed: 1,
    work: 24,
    yield: 'cotton*6 cottonSeed',
    note: 'Giữ khô sau khi hái. Kéo sợi ở bàn thủ công rồi dệt tại bàn may.',
  },
  {
    id: 'hempSeed',
    name: 'Hạt gai',
    plant: 'Cây gai',
    art: 'hemp',
    host: 'plot',
    days: 5,
    water: 5,
    feed: 1,
    work: 20,
    yield: 'fiber*9 hempSeed',
    note: 'Tuốt xơ tại luống. Một vụ đủ bện ba dây thừng.',
  },
  {
    id: 'herbSeed',
    name: 'Hạt dược thảo',
    plant: 'Thảo dược',
    art: 'herb',
    host: 'plot',
    days: 4,
    water: 4,
    feed: 1,
    work: 18,
    yield: 'herb*4 herbSeed',
    note: 'Dùng làm nguyên liệu dự trữ cho nhánh chăm sóc sức khỏe sau này.',
  },
  {
    id: 'rhizome',
    name: 'Gốc tre',
    plant: 'Tre',
    art: 'bambooFarm',
    host: 'grove',
    days: 7,
    water: 7,
    feed: 1,
    work: 28,
    yield: 'bamboo*6 shoot*2 rhizome',
    note: 'Chặt thân, giữ gốc tại chỗ để mọc lại. Gốc trong đầu ra vẫn nằm trong bồn.',
  },
  {
    id: 'bananaStart',
    name: 'Chồi chuối',
    plant: 'Chuối',
    art: 'banana',
    host: 'grove',
    days: 8,
    water: 12,
    feed: 1,
    work: 28,
    yield: 'banana*8 leaf*4 bananaStart',
    note: 'Chặt thân sau khi lấy buồng. Trồng lại bằng chồi con.',
  },
  {
    id: 'palmStart',
    name: 'Mầm dừa',
    plant: 'Dừa',
    art: 'palm',
    host: 'grove',
    days: 12,
    water: 12,
    feed: 1,
    work: 30,
    yield: 'coconut*5 leaf*3 palmStart',
    note: 'Giữ cây tại bồn để hái tiếp. Có thể chọn đốn lấy thân thay cho thu trái. Mầm trả lại biểu thị cây còn sống.',
  },
  {
    id: 'hardStart',
    name: 'Giống gỗ cứng',
    plant: 'Cây gỗ cứng',
    art: 'hardTree',
    host: 'grove',
    days: 40,
    water: 32,
    feed: 3,
    work: 90,
    yield: 'hardwood*3 twig*9 leaf*4 hardStart',
    note: 'Cần bồn cấp 2 có đai chịu tải. Chọn 40 ngày làm mốc thử trong khoảng 30–50 ngày. Cần cưa của giá xẻ.',
  },
  {
    id: 'rubberStart',
    name: 'Giống cao su',
    plant: 'Cây cao su',
    art: 'rubberTree',
    host: 'grove',
    days: 25,
    water: 20,
    feed: 2,
    work: 60,
    yield: 'latex*4 rubberMature',
    note: 'Cần bồn cấp 2. Sau lần lấy mủ đầu tiên, giữ cây trưởng thành và cạo tiếp mỗi 5 ngày.',
  },
]
export const farmCargo = ['seedcase', 'producebox', 'gardenbox', 'plantbox', 'coirbox', 'farmhold']
export function registerFarm({ item, box, level, build, job, pools, sizes }: CatalogBuilders) {
  const supply = (id: string, name: string, note: string, art = id) =>
    item(
      id,
      name,
      ['tray', 'pipe', 'valve', 'pump'].includes(id) ? 10 : id === 'treeSeed' ? 8 : 7,
      art,
      '',
      '',
      note,
    )
  supply(
    'soil',
    'Đất trồng',
    'Nạp một lần khi chuẩn bị luống hoặc bồn. Dinh dưỡng giảm sau vụ. Tháo bồn thu lại đất, chuyển sang bồn khác vẫn giữ độ màu mỡ cũ.',
  )
  supply(
    'richsoil',
    'Đất dinh dưỡng',
    'Trộn đất với mùn và phân. Dùng làm nền trong nhà kính. Bổ sung phân sau vụ, không đổ lại cả luống.',
  )
  supply('salty', 'Đất nhiễm mặn', 'Đất trong chậu trôi bị nước biển ngấm. Xử lý trước khi gieo.')
  supply('coir', 'Xơ dừa', 'Tách vỏ quả dừa hoặc tháo bánh xơ ép để lót khay và bện dây.')
  supply('sawdust', 'Mùn gỗ', 'Giữ phần mịn khi xẻ gỗ, làm chất độn khi ủ hoặc phối trộn đất.')
  supply(
    'compost',
    'Phân hữu cơ',
    'Dùng bù dinh dưỡng cho đất sau vụ. Nguồn tại chỗ từ lá, mùn gỗ và rau dư.',
  )
  supply(
    'fertilizer',
    'Phân bón',
    'Một gói chia thành hai phần bón. Đề xuất thử tăng một đơn vị nông sản khi bón thêm một phần cho rau, không tăng số hạt.',
  )
  supply('nutrient', 'Dung dịch tưới', 'Dành riêng cho hệ thống thủy canh có bơm tuần hoàn.')
  supply(
    'treeSeed',
    'Hạt cây lấy gỗ',
    'Ươm trên xơ trước khi đưa cây non ra bồn lớn. Có thể tìm được cây con trực tiếp.',
  )
  supply(
    'tray',
    'Khay ươm',
    'Khay nhiều ngăn lót kín dùng làm bàn ươm hoặc giữ cây trong hệ thống thủy canh.',
  )
  supply('pipe', 'Ống tưới', 'Ghép các đoạn tre có lớp lót, dẫn nước từ bể.')
  supply('valve', 'Van nước', 'Chỉnh lượng nước vào từng nhánh tưới.')
  supply('pump', 'Máy bơm', 'Mô tơ kéo bơm kín cho vòng nước tuần hoàn.')
  item(
    'floatingPot',
    'Chậu cây mắc sàn',
    1,
    'floatingPot',
    'Chậu nhỏ mắc trên tấm sàn có phao xốp, kéo bằng dây.',
    '013',
    'Cạy lấy đất, ván và phao. Nước mặn làm hỏng rễ.',
  )
  item(
    'rootmat',
    'Bè rễ cây',
    1,
    'rootmat',
    'Rễ tre cuộn quanh lá và thân rỗng, giữ một phần đất.',
    '013',
    'Tách lấy gốc tre sống, lá và đất nhiễm mặn.',
  )
  item(
    'coconut',
    'Quả dừa',
    0,
    'coconut',
    'Lớp xơ khô dày còn nguyên giúp quả nổi.',
    '0134',
    'Giữ nguyên để ươm hoặc bổ lấy phần ăn và xơ.',
  )
  const harvest = (id: string, name: string, note: string, art = id) =>
    item(id, name, 9, art, '', '', note)
  for (const [id, name] of [
    ['greens', 'Rau cải'],
    ['carrot', 'Cà rốt'],
    ['potato', 'Khoai tây'],
    ['corn', 'Bắp ngô'],
    ['wheat', 'Hạt mì'],
    ['banana', 'Chuối'],
    ['shoot', 'Măng'],
    ['pulp', 'Cùi dừa'],
  ])
    harvest(
      id,
      name,
      ['banana', 'pulp'].includes(id)
        ? 'Ăn ngay một phần hoặc dùng hai phần làm một suất trái cây khô.'
        : 'Dùng ở bếp. Chừa phần làm giống nếu có công thức ươm.',
    )
  harvest(
    'vegmeal',
    'Suất rau củ',
    'Một suất ăn chín. Kết hợp các loại rau và tinh bột để bớt phụ thuộc vào cá.',
  )
  harvest(
    'dryfruit',
    'Trái cây khô',
    'Một suất gọn mang theo khi đi gom đồ. Để dành khi bếp bận làm than.',
  )
  harvest('cotton', 'Bông thô', 'Kéo sợi rồi dệt vải cho quần áo và bạt.')
  harvest('straw', 'Rơm khô', 'Ủ cùng lá hoặc bó làm nhiên liệu.')
  harvest('herb', 'Dược thảo', 'Phơi thành nguyên liệu dự trữ cho nhánh y tế sau này.')
  harvest('dryherb', 'Thảo dược khô', 'Cất ở kho khô. Công thức thuốc sẽ được thiết kế riêng.')
  harvest('hardwood', 'Gỗ cứng', 'Xẻ lấy gỗ chuẩn hoặc giữ nguyên để gia cường bồn cây.')
  harvest(
    'rubberMature',
    'Cao su trưởng thành',
    'Cây cố định trong bồn, chỉ thể hiện trạng thái cho lần cạo mủ sau. Không nhập kho.',
  )
  harvest('latex', 'Mủ cao su', 'Gia công thành gioăng cho hệ thống nước.')
  harvest('seal', 'Gioăng cao su', 'Dùng chế bơm tuần hoàn và nâng cấp tưới.')
  for (const c of crops) {
    item(
      c.id,
      c.name,
      8,
      c.art,
      ['hardStart', 'rubberStart'].includes(c.id)
        ? 'Cũng có thể lấy cây con từ vườn ươm trên đảo nổi khi có đường cập đảo.'
        : '',
      '',
      c.note,
    )
    const feed = c.feed ? ' compost*' + c.feed : ''
    job(
      c.host,
      c.id + ' fresh*' + c.water + feed,
      c.yield + ' empty*' + c.water,
      c.work,
      'Trồng trọt',
      '',
      c.days * daySteps,
      ['rubberStart', 'hardStart'].includes(c.id) ? 2 : 1,
    )
  }
  job('garden', 'seed fresh', 'veg*3 empty', 12, 'Trồng trọt', 'Khay tưới nhỏ giọt.', daySteps / 2, 2)
  job(
    'grove',
    'rubberMature fresh*4 compost',
    'latex*3 rubberMature empty*4',
    16,
    'Trồng trọt',
    'Cạo mủ, giữ cây trong bồn.',
    5 * daySteps,
    2,
  )
  job(
    'grove',
    'palmStart fresh*12 compost',
    'logwood*2 leaf*4 empty*12',
    42,
    'Trồng trọt',
    'Đốn thay vì hái quả. Cần cưa, mất cây.',
    12 * daySteps,
  )
  build(
    'plot',
    'Luống trồng',
    6,
    'plot',
    '2×1',
    'Đổ hai phần đất sau khi dựng. Mỗi luống trồng một loại. Để dành nước uống trước khi tưới.',
    [
      level(
        'Luống lót kín',
        'plank*5 rope*2 lining*2',
        34,
        'Một luống thoát nước, trồng rau, củ, ngũ cốc và cây sợi.',
      ),
      level(
        'Luống phủ mùn',
        'bamboo*2 coir*3 pipe',
        24,
        'Che đất khi nắng. Đề xuất giảm 1 phần tưới mỗi vụ, tối thiểu 1.',
      ),
    ],
  )
  build(
    'grove',
    'Bồn cây lớn',
    6,
    'grove',
    '2×2',
    'Nạp bốn phần đất. Một cây mỗi bồn, cần bốn ô sàn cấp 2 trở lên. Tránh để tán che luống thấp.',
    [
      level(
        'Bồn ghép ván',
        'plank*8 rope*4 lining*3',
        58,
        'Trồng cây lấy gỗ, dừa, tre hoặc chuối. Để lối vận chuyển khúc gỗ.',
      ),
      level(
        'Bồn chịu tải',
        'plate*2 lumber*3 nail*4',
        72,
        'Thêm đai cho gỗ cứng và cao su. Mượn búa khi gia cường.',
        'hammer',
      ),
      level(
        'Bồn chống bão',
        'hardwood*2 rope*3 plate*2',
        80,
        'Giảm một nửa thiệt hại do gió mạnh.',
        'hammer',
      ),
    ],
  )
  build(
    'composter',
    'Thùng ủ phân',
    6,
    'composter',
    '1×1',
    'Giữ mùn và lá từ khâu xẻ gỗ, hoàn lại dinh dưỡng cho bồn.',
    [
      level(
        'Thùng gỗ lót kín',
        'plank*4 rope*2 lining',
        24,
        'Một mẻ mỗi lần. Không cần người đứng chờ.',
      ),
      level(
        'Thùng hai ngăn',
        'plank*3 lining*2 nail*2',
        26,
        'Hai mẻ độc lập, cần người nạp và dỡ từng ngăn.',
      ),
    ],
  )
  build(
    'nursery',
    'Bàn ươm giống',
    6,
    'nursery',
    '2×1',
    'Tách hạt, ươm cây non và xử lý đất. Thợ trồng trọt dùng dụng cụ liền bàn.',
    [
      level('Giá ươm', 'plank*5 rope*2 tray*2', 32, 'Một khay đang ươm và một khay để phân loại.'),
      level(
        'Có mái che',
        'cloth*2 bamboo*3 pipe',
        36,
        'Giảm 20% công chuẩn bị, bảo vệ cây non khi mưa lớn.',
      ),
    ],
  )
  build(
    'seedstore',
    'Kho hạt giống',
    6,
    'seedstore',
    '1×1',
    'Giữ riêng phần giống tối thiểu để bếp và các lệnh trồng khác không dùng hết.',
    [
      level('Tủ kín', 'lumber*4 nail*2 lining', 28, '12 ô giống. Giữ một phần hạt mỗi loài theo lệnh.'),
      level(
        'Kệ chống ẩm',
        'tin*2 lining*2 glass',
        34,
        '24 ô giống. Phân loại theo chất lượng và khả năng chịu mặn.',
      ),
    ],
  )
  build(
    'irrigation',
    'Hệ thống tưới',
    6,
    'irrigation',
    '2×1',
    'Ưu tiên nước mưa. Thiếu nước thì dừng tưới trước khi chạm dự trữ uống. Chi phí vụ trong sổ là tưới tay.',
    [
      level(
        'Bể tưới',
        'jug*3 pipe*4 valve',
        46,
        'Trữ 12 phần. Một lần phân phối cần 6 công và phục vụ tối đa 4 bồn liền kề.',
      ),
      level(
        'Tưới có bơm',
        'pump pipe*4 seal*2',
        70,
        'Tự phân phối tối đa 8 phần mỗi điện khi có lệnh. Cần guồng gió và người bảo trì.',
        'hammer',
      ),
    ],
  )
  build(
    'glasshouse',
    'Nhà kính',
    6,
    'glasshouse',
    '3×3',
    'Hai phần đất dinh dưỡng. Giữ ánh sáng cho cây, chắn mưa mặn và gió.',
    [
      level(
        'Khung kính',
        'plate*4 glass*8 lumber*4 nail*6',
        125,
        'Một luống kín trồng rau và thảo dược.',
        'hammer',
      ),
      level(
        'Thông gió',
        'motor circuit glass*4',
        90,
        'Hai luống kín. Cần thêm 2 đất dinh dưỡng cho luống thứ hai và 1 điện mỗi vụ chạy quạt.',
        'hammer',
      ),
    ],
    true,
  )
  build(
    'hydro',
    'Vườn thủy canh',
    6,
    'hydro',
    '2×2',
    'Không cần đất. Nạp dung dịch và nước, cấp điện từ guồng gió. Bơm dừng thì tạm ngừng sinh trưởng.',
    [
      level(
        'Bể tuần hoàn',
        'jug*4 tray*2 pump pipe*4 valve*2',
        95,
        'Một mẻ dùng 1 điện. Dùng khay giữ rễ thay đất.',
        'hammer',
      ),
      level(
        'Bộ định lượng',
        'circuit wire*2 valve',
        65,
        'Giảm công trồng mỗi mẻ từ 18 xuống 12.',
        'hammer',
      ),
    ],
    true,
  )
  job('stove', 'greens carrot potato fuel', 'vegmeal*2', 14, 'Bếp nước', 'Nấu một mẻ rau củ.')
  job(
    'stove',
    'shoot corn wheat fresh fuel',
    'vegmeal*2 empty',
    16,
    'Bếp nước',
    'Dùng một chai cho nồi ngũ cốc, trả lại vỏ.',
  )
  job('rack', 'banana*2', 'dryfruit', 6, 'Bếp nước', 'Phơi lúc trời tạnh.', 60)
  job('rack', 'pulp*2', 'dryfruit', 6, 'Bếp nước', 'Phơi lúc trời tạnh.', 60)
  job('split', 'floatingPot', 'salty*2 plank foam', 10)
  job('split', 'rootmat', 'salty leaf*2 rhizome', 8)
  job('hand', 'coconut', 'pulp coir*2', 5)
  job('hand', 'coir*2', 'fiber*3', 5)
  job('hand', 'straw*3', 'fuel', 4)
  job('bench', 'bag*2 plank', 'tray', 8)
  job('bench', 'bamboo*2 lining', 'pipe', 10)
  job('bench', 'tin axle', 'valve', 14)
  job('bench', 'cotton*2', 'thread*3', 7)
  job('loom', 'thread*3', 'cloth', 14, 'May')
  job('stove', 'latex*2 fuel', 'seal*2', 15, 'Chế tác', 'Làm gioăng trong khuôn của bếp.', 18)
  job(
    'electric',
    'motor seal pipe*2',
    'pump',
    34,
    'Kỹ thuật',
    'Kiểm tra độ kín trước khi lắp.',
    0,
    1,
    true,
  )
  job(
    'saw',
    'logwood',
    'plank*3 fuel sawdust',
    20,
    'Chế tác',
    'Xẻ ván thô cho sàn cấp 1 thay cho gỗ xẻ chuẩn. Chỉ chọn một cách xẻ.',
  )
  job('saw', 'hardwood', 'lumber*3 fuel sawdust', 26)
  job('rack', 'herb*2', 'dryherb', 6, 'Trồng trọt', 'Thu trước khi mưa.', 60)
  job(
    'composter',
    'leaf*2 sawdust*2',
    'compost',
    10,
    'Trồng trọt',
    'Một cây lấy gỗ trả đủ phụ phẩm cho một mẻ.',
    daySteps * 2,
  )
  job('composter', 'leaf*2 straw', 'compost', 8, 'Trồng trọt', 'Đảo một lần rồi chờ.', daySteps * 2)
  job('composter', 'greens*2 coir', 'compost', 8, 'Trồng trọt', 'Dùng phần rau dư.', daySteps * 2)
  job(
    'nursery',
    'fertilizer',
    'compost*2',
    4,
    'Trồng trọt',
    'Chia thành hai phần bón tương đương phân ủ.',
  )
  job(
    'nursery',
    'salty*2 fresh*2',
    'soil*2 empty*2',
    12,
    'Trồng trọt',
    'Xử lý muối trong khay thoát nước.',
    60,
  )
  job('nursery', 'soil*2 compost sawdust', 'richsoil*2', 10, 'Trồng trọt')
  job(
    'nursery',
    'treeSeed fiber fresh',
    'sapling empty',
    12,
    'Trồng trọt',
    'Ươm một cây cho vụ gỗ đầu tiên.',
    daySteps,
  )
  job(
    'nursery',
    'coconut fresh',
    'palmStart empty',
    10,
    'Trồng trọt',
    'Dùng nguyên quả còn mầm.',
    daySteps * 2,
  )
  job('nursery', 'potato fresh', 'potatoSeed empty', 6, 'Trồng trọt', 'Để nảy mầm.', daySteps)
  job('nursery', 'corn', 'cornSeed', 4, 'Trồng trọt', 'Giữ hạt từ bắp nguyên.')
  job(
    'nursery',
    'seed compost fresh*3',
    'seed*3 empty*3',
    14,
    'Trồng trọt',
    'Nuôi đến khi ra hạt thay cho cắt rau mầm.',
    daySteps * 4,
  )
  job(
    'nursery',
    'fertilizer fresh',
    'nutrient*2 empty',
    10,
    'Trồng trọt',
    'Pha cho bể tuần hoàn.',
    0,
    1,
    true,
  )
  job(
    'glasshouse',
    'greensSeed fresh*2 compost',
    'greens*5 greensSeed empty*2',
    18,
    'Trồng trọt',
    'Giữ cây lấy hạt.',
    daySteps * 2,
    1,
    true,
  )
  job(
    'glasshouse',
    'herbSeed fresh*3 compost',
    'herb*5 herbSeed empty*3',
    20,
    'Trồng trọt',
    'Tránh nước biển tạt vào luống.',
    daySteps * 4,
    1,
    true,
  )
  job(
    'hydro',
    'greensSeed fresh nutrient',
    'greens*5 greensSeed empty',
    18,
    'Trồng trọt',
    'Cần 1 điện mỗi mẻ.',
    daySteps * 2,
    1,
    true,
  )
  const cargo = (
    id: string,
    name: string,
    source: string,
    zones: string,
    m: number,
    size: string,
    slots: [number, number],
    work: number,
    access: string,
    picks: Drop[],
  ) => {
    box(id, name, id, source, 'Mở trên biển. Chỉ lấy phần còn nguyên và để vỏ trôi tiếp.', zones)
    sizes[id] = [size, m]
    pools[id] = { slots, work, access, picks }
  }
  cargo(
    'seedcase',
    'Hộp hạt giống kín',
    'Nắp ép kín và lớp xốp giữ các gói hạt khô.',
    '01234',
    0.28,
    'Nhỏ',
    [2, 3],
    4,
    'Mở bằng tay',
    [
      ['seed', 8, 1, 2],
      ['greensSeed', 7, 1, 2],
      ['carrotSeed', 6, 1, 1],
      ['cornSeed', 5, 1, 1],
      ['wheatSeed', 5, 1, 1],
      ['cottonSeed', 4, 1, 1],
      ['hempSeed', 4, 1, 1],
      ['herbSeed', 3, 1, 1],
      ['treeSeed', 2, 1, 1],
    ],
  )
  cargo(
    'producebox',
    'Thùng nông sản',
    'Khay xốp có nắp và túi khí giữ rau củ khô.',
    '0134',
    0.78,
    'Vừa',
    [3, 4],
    6,
    'Mở dây buộc bằng tay',
    [
      ['potato', 7, 1, 3],
      ['corn', 6, 1, 3],
      ['carrot', 6, 1, 2],
      ['banana', 4, 1, 2],
      ['coconut', 4, 1, 2],
      ['potatoSeed', 3, 1, 1],
    ],
  )
  cargo(
    'gardenbox',
    'Thùng làm vườn',
    'Thùng nhẹ đệm xơ, bên trong có các túi đất khô cỡ nhỏ.',
    '013',
    0.95,
    'Vừa',
    [3, 4],
    8,
    'Giữ thùng bằng dây',
    [
      ['soil', 9, 1, 3],
      ['compost', 6, 1, 2],
      ['fertilizer', 5, 1, 2],
      ['tray', 4, 1, 1],
      ['treeSeed', 4, 1, 1],
      ['greensSeed', 5, 1, 1],
      ['wheatSeed', 4, 1, 1],
    ],
  )
  cargo(
    'plantbox',
    'Thùng cây cảnh',
    'Giá ươm có phao dưới đáy, các bầu rễ nhỏ còn ẩm.',
    '0134',
    1.1,
    'Lớn',
    [2, 3],
    9,
    'Gỡ dây giữ bầu cây',
    [
      ['soil', 7, 1, 2],
      ['sapling', 6, 1, 2],
      ['bananaStart', 4, 1, 1],
      ['palmStart', 4, 1, 1],
      ['rhizome', 5, 1, 1],
      ['rubberStart', 2, 1, 1],
      ['hardStart', 1, 1, 1],
      ['tray', 4, 1, 1],
    ],
  )
  cargo(
    'coirbox',
    'Kiện giá thể ép',
    'Bánh xơ ép khô bọc màng kín, còn túi khí chèn.',
    '0134',
    0.7,
    'Vừa',
    [2, 3],
    5,
    'Tháo đai và lấy từng gói',
    [
      ['coir', 9, 2, 3],
      ['sawdust', 6, 2, 3],
      ['fiber', 4, 1, 1],
      ['lining', 3, 2, 2],
      ['straw', 5, 2, 2],
    ],
  )
  cargo(
    'farmhold',
    'Container nông nghiệp',
    'Khoang hàng 6 m đệm xốp, nhiều khay rỗng và túi khí. Chỉ còn vài bao đất khô nhỏ.',
    '02',
    6,
    'Khổng lồ',
    [5, 7],
    20,
    'Nạy cửa bằng nêm của bàn tháo và chia chuyến',
    [
      ['soil', 8, 2, 4],
      ['richsoil', 4, 2, 4],
      ['coir', 7, 2, 4],
      ['fertilizer', 6, 2, 4],
      ['pipe', 4, 2, 3],
      ['tray', 5, 2, 3],
      ['cottonSeed', 4, 2, 3],
      ['hempSeed', 3, 2, 3],
      ['valve', 2, 1, 1],
      ['treeSeed', 3, 1, 2],
    ],
  )
}
