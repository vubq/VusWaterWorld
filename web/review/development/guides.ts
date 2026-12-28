import type { Leaf } from './roadmap.ts'
import type { Action } from '../../src/game/types.ts'

// Keeping the index exhaustive makes adding an action without its documentation a type error.
export const commands = {
  tick: 'Tiến 1–12 bước. Mỗi bước là 3 phút trong thế giới.',
  target: 'Đánh dấu vật trôi theo vị trí và ID thực. Ưu tiên, tự chọn hoặc bỏ qua.',
  collection: 'Đặt quy tắc gom từng vật tư. Giới hạn và dự trữ nhận ngưỡng 1–999.',
  recall: 'Gọi về giao hàng, nghỉ nhận việc 30 bước.',
  preference: 'Chọn nghề chính cho một người.',
  job_priority: 'Đặt mức tự nhận việc của từng nghề, từ Tắt tới Cao.',
  shift: 'Ca linh hoạt, ca ngày 06–22 hoặc ca đêm 16–08.',
  teach: 'Chọn người hướng dẫn hoặc ngừng học.',
  learn: 'Học kỹ thuật cơ bản, chọn nhánh hoặc nâng nhánh đã chọn.',
  equip: 'Đang khóa. Lệnh tương thích bị từ chối và giữ nguyên dữ liệu.',
  build: 'Đặt mẫu được phép tại ô hợp lệ. Trạm cần đủ ô đỡ và lối tiếp cận.',
  build_turned: 'Xoay dọc bàn ghép, bàn tháo hoặc nồi khi đặt mới.',
  refit:
    'Chọn công trình bằng kind, x, z. move cần to và hướng turned, dismantle thu hồi, upgrade lắp kệ kho.',
  staff: 'Chỉ định thợ. Bỏ chỉ định bằng null sẽ tạm dừng.',
  priority: 'Đổi mức thi công giữa dừng, thường và ưu tiên.',
  cancel_build: 'Hủy công trường, trả phần hàng chưa lắp.',
  produce: 'Chọn gốc trạm, loại đầu ra, 1–99 thành phẩm và người hoặc tự chọn.',
  assign_production: 'Đổi người làm tại trạm. Dùng null để trả về tự chọn.',
  pause_production: 'Tạm dừng hoặc tiếp tục lệnh hiện có.',
  cancel_production: 'Kết thúc lệnh. Giữ hàng chưa dùng và thành phẩm.',
  research: 'Giải mã tín hiệu bằng nguyên liệu trong kho.',
  recruit_castaway:
    'Thu nhận người trôi dạt đang trong tầm khi còn chỗ ở trống (Lều đôi) và chưa vượt trần 24 dân.',
  dismiss_castaway:
    'Bỏ qua người trôi dạt hiện tại để cụm trôi tự rẽ sóng rời khỏi tầm mà không nhắc lại.',
  restart:
    'Đặt lại hành trình sau xác nhận, giữ tài khoản và tăng phiên bản. Đây là lệnh duy nhất khi cả nhóm đã mất.',
} satisfies Record<Action['type'], string>
export const guides: Leaf[] = [
  {
    id: 'quy-trinh',
    title: 'Cách làm việc với Info',
    icon: 'plans',
    lead: 'Info là tài liệu phát triển chính của dự án. Bắt đầu từ đây khi phân tích, lên kế hoạch, triển khai và duyệt thay đổi.',
    text: [
      [
        'Tìm đúng phiên bản',
        'Luật chơi mô tả DEV với thông số mặc định. Vật tư, Công trình, Vườn bè và Cân bằng là dữ liệu thiết kế riêng. Nhật ký phân biệt mốc DEV với bản phát hành chính.',
      ],
      [
        'Ghi quyết định',
        'Mỗi kế hoạch ghi vấn đề, dữ liệu, phương án và đánh đổi, đề xuất, mục cần duyệt, các bước và tiêu chí kiểm chứng. Liên kết hai chiều với lộ trình. Cập nhật cùng mục khi có kết luận mới.',
      ],
      [
        'Khi thay đổi luật',
        'Sửa luật Rust và kiểm thử trước. Dùng npm run build:review để xuất lại rules.json từ cấu hình mặc định. Kiểm tra Luật chơi, lộ trình, kế hoạch, tài liệu liên quan và nhật ký. Đề xuất chỉ được đưa vào game khi có quyết định.',
      ],
      [
        'Khi bàn giao',
        'Chạy npm run check, kiểm tra trang trên các cỡ màn hình, ghi kết quả và việc còn dở. Gửi đường dẫn trực tiếp tới mục đã cập nhật. Chỉ đưa kết luận và dữ liệu phù hợp lên trang công khai.',
      ],
    ],
    check:
      'Tìm mục bằng từ khóa không dấu, mở liên kết từ lộ trình đến phân tích, quay lại và tải lại bằng đường dẫn riêng.',
    links: [
      ['phat-trien/ke-hoach/info', 'Quyết định của chủ game'],
      ['phat-trien/tai-lieu/kiem-thu', 'Bộ kiểm thử'],
    ],
    sources: [
      'AGENTS.md',
      'web/review/handbook.ts',
      'web/review/development/',
      'crates/simulation/examples/handbook.rs',
      'tests/review.test.mjs',
    ],
  },
  {
    id: 'the-gioi',
    title: 'Thế giới và nghiên cứu',
    icon: 'science',
    lead: 'Sau Đại Hồng Thủy, nhóm sống sót dựng bè từ những mảnh còn nổi. Đại dương vô tận nối liền những vùng có khí hậu, tài nguyên và dấu vết của thế giới cũ.',
    text: [
      [
        'Tự do phát triển',
        'Để người chơi tự chọn giữa sinh tồn, mở rộng và khám phá. Điều kiện hành động dựa vào con người, vật tư, trang bị và vị trí. Lộ trình chỉ sắp thứ tự làm dự án.',
      ],
      [
        'Kể chuyện',
        'Gợi nguồn gốc bất thường của trận mưa qua cảnh vật và tín hiệu. Giữ bí mật cốt truyện trong tài liệu nội bộ. Giải mã dùng 2 ván tàu, 1 can nhôm và 3 hộp dữ liệu.',
      ],
      [
        'Kết thúc hành trình',
        'Thiếu ăn uống làm giảm sức khỏe. Khi cả nhóm mất, chỉ có thể bắt đầu lại. Một tài khoản có một hành trình riêng.',
      ],
    ],
    check:
      'Bỏ qua nghiên cứu và đi qua nhiều vùng. Thử giải mã khi thiếu một món, sau đó đủ đồ và tải lại. Giữ nguyên khả năng sinh tồn ở cả hai đường.',
    links: [
      ['gameplay/bat-dau', 'Bắt đầu'],
      ['gameplay/vat-lieu/5', 'Hộp dữ liệu'],
      ['phat-trien/lo-trinh/kham-pha', 'Khám phá'],
    ],
    sources: ['docs/world.md', 'docs/gameplay.md', 'crates/simulation/src/voyage.rs'],
  },
  {
    id: 'dieu-khien',
    title: 'Điều khiển và thời gian',
    icon: 'settings',
    lead: 'Một bước dài ba phút trong game, tương đương một giây ở 1×. Một ngày gồm 480 bước. Để đọc lâu, hãy chủ động tạm dừng.',
    text: [
      [
        'Chuột và phím',
        'B mở xây dựng, I mở kho, T xem đội, R nghiên cứu, M xem vùng biển khi đang ở cảnh chính. Phím 1–3 đổi tốc độ. Space dừng hoặc chạy khi chưa chọn nút.',
      ],
      [
        'Chọn và quay lại',
        'Tab chọn nút, Enter xác nhận, Esc lùi từng lớp hoặc mở Cài đặt khi đứng ở cảnh chính. Chạm người rồi chọn ⓘ để xem hồ sơ.',
      ],
      [
        'Cảm ứng',
        'Chạm để chọn, giữ biểu tượng để xem gợi ý. Kéo trên biển để xoay, chụm để thu nhỏ, chọn la bàn đặt lại góc nhìn. Vuốt ngang để lật trang.',
      ],
      [
        'Thời gian',
        'Cửa sổ trong game giữ tốc độ đang chọn. Tab ẩn dừng yêu cầu bước và không chạy bù. Mở Info trên tab khác có thể khiến tab game bị ẩn.',
      ],
    ],
    check:
      'Thử khi đang ngắm ô, mở hai lớp cửa sổ, đổi tốc độ, ẩn tab rồi quay lại. Không cho phím tắt kích hoạt xuyên lớp.',
    links: [
      ['phat-trien/tai-lieu/hud', 'Quy chuẩn HUD'],
      ['gameplay/doi', 'Nhân vật'],
    ],
    sources: ['docs/gameplay.md', 'web/src/input/', 'web/src/app/clock.ts'],
  },
  {
    id: 'npc',
    title: 'AI và nhu cầu của NPC',
    icon: 'heart',
    lead: 'Mỗi người tự chọn việc dựa trên khả năng, ưu tiên, khoảng cách, nhu cầu và phần đồng đội đã nhận.',
    text: [
      [
        'Nhận việc',
        'Ưu tiên công trường được giao đích danh kể cả khi tắt tự xây. Tắt tự nhận nhả việc tự chọn, trả hàng chưa dùng. Gọi về ngắt chuyến và giữ người trên bè 30 bước.',
      ],
      [
        'Giao nhận',
        'Chỉ nối chuyến cùng mạn, còn sức quay về và cách tối đa 1,85 ô. Vượt đuôi sàn 1,5 ô thì vật mất. Túi có bốn ô chung, phần cá nhân và hàng cần giao được tính riêng.',
      ],
      [
        'Hồi sức',
        'Độ no còn 55 hoặc thấp hơn thì ăn, nước còn 68 hoặc thấp hơn thì uống. Nghỉ ngắn hồi thể lực, ngủ giảm mệt. Lều cấp hai chỗ ở dùng chung. Chỉ ghi người đã vào ngủ và tăng tốc độ giảm mệt 10% cho họ. Thanh tổng quát trên cùng của HUD luôn hiện số người sống trên tổng sức chứa. Dùng cùng điều kiện cho ẩn người, bỏ bóng và dấu trăng trên thẻ cư dân. Lạnh, mưa, thương tích, đói, khát và tinh thần ảnh hưởng tốc độ làm việc.',
      ],
      [
        'Tay nghề',
        'Mỗi nghề tích XP riêng. Cấp L cần tổng 10 × L × (L + 1) XP. Mốc 5 học kỹ thuật, 10 chọn nhánh, 15 nâng nhánh. Người giỏi hơn có thể hướng dẫn.',
      ],
    ],
    check:
      'Đổi ca giữa lần giao, gọi người đang bơi về, tắt tự nhận rồi giao đích danh. Theo dõi nhu cầu, hàng trong túi, XP và đường quay về.',
    links: [
      ['gameplay/doi', 'Thành viên'],
      ['phat-trien/lo-trinh/rpg', 'Hướng RPG'],
      ['phat-trien/ke-hoach/quy-mo', 'Chỗ ở và giấc ngủ'],
    ],
    sources: [
      'docs/crew-design.md',
      'crates/simulation/src/tasks.rs',
      'crates/simulation/src/policy.rs',
      'crates/simulation/src/wellbeing.rs',
      'crates/simulation/src/crew.rs',
    ],
  },
  {
    id: 'vat-tu',
    title: 'Thêm vật tư và nguồn nổi',
    icon: 'salvage-lashed',
    lead: 'Mỗi vật tư cần một đường kiếm khả thi, hình nhận diện rõ, công dụng thực và quy tắc lưu ổn định.',
    text: [
      [
        'Thiết kế',
        'Nêu nguồn, lý do nổi, vùng, giới hạn xếp, trọng lượng, đầu vào, đầu ra, phụ phẩm và chi phí gốc. Vật rời và liên kết cho một đơn vị. Kiện chỉ cho hàng bên trong. Vật nặng cần chỗ bám, khoang khí hoặc nguồn khác.',
      ],
      [
        'Tích hợp',
        'Nối ID mới vào cuối danh mục Rust và TypeScript. Đối chiếu kho, túi, hàng trôi, chi phí và bản lưu. Giữ bảng rút và trọng số tại máy chủ. Chỉ hiển thị các loại có thể xuất hiện.',
      ],
      [
        'Hình và va chạm',
        'Tạo SVG và model riêng theo mã vật tư, dùng chung atlas. Kiểm tra phần nhô và chìm, khoảng cách, bóng nước, cảnh bơi và vật bị giữ chỗ.',
      ],
      [
        'Đo chuyển động',
        'Tách hướng tương đối với bè khỏi hướng trên màn hình. Đo tốc độ trong khung trước, trong và sau khi có thể thu gom. So cùng một món khi xoay và thu phóng. Dùng đồng hồ biển để nối từ điểm đang vẽ. Tách dao động sóng và giữ khoảng cách tránh nhau khi vật vào tầm. Thử phản hồi trễ, gộp bước, chuyển hướng và tạm dừng. Ghi riêng cạnh tiếp cận đầu tiên, điểm chạm lưới và vị trí khi mất quyền thu.',
      ],
      [
        'Ô sinh tồn',
        'Kiểm tra đủ chỗ sau khi trừ đầu vào và cộng mọi đầu ra, kể cả phụ phẩm và hàng tháo dỡ. Giữ chỗ cho chồng nước và khẩu phần đầu tiên trên toàn bè. Lưới, kiện và hàng chờ không được lấy mất ô này. Thử kho cũ đã đầy, ghép chồng dở và chỉ còn một ô. HUD chỉ dự báo theo luật Rust.',
      ],
    ],
    check:
      'Thử hai NPC cùng lấy, đổi người khi còn hàng, đầy túi, giới hạn kho, vật trôi mất và tải lại dữ liệu cũ.',
    links: [
      ['phat-trien/ke-hoach/dong-bo-do-hoa', 'Đồng bộ 21 vật tư và 4 kiện kín'],
      ['phat-trien/ke-hoach/theo-dong', 'Đường trôi từ mũi tới đuôi'],
      ['phat-trien/ke-hoach/giu-cho', 'Giữ chỗ'],
      ['gameplay/vat-lieu', 'Kho DEV'],
      ['vat-tu', 'Danh mục đề xuất'],
      ['phat-trien/ke-hoach/hau-can', 'Thử hậu cần'],
    ],
    sources: [
      'docs/materials.md',
      'docs/design/so-tay.md',
      'crates/simulation/src/parcels.rs',
      'crates/simulation/src/salvage.rs',
      'web/src/game/materials.ts',
      'web/src/models/props/salvage/',
    ],
  },
  {
    id: 'cong-trinh',
    title: 'Thêm công trình và công thức',
    icon: 'crafting',
    lead: 'Một trạm cần mẫu xây, vị trí hợp lệ, lối tiếp cận, kế hoạch lắp và công việc có người thực hiện.',
    text: [
      [
        'Luật',
        'Định lượng từng cấp, phần tốn thêm khi nâng, tổng gốc, nghề, công, điều kiện và phụ phẩm. Khai báo vật cản, ô đỡ, điểm đứng và cạnh tiếp nước. Giữ ID đã ngưng dùng.',
      ],
      [
        'Model',
        'Hình xem trước và model hoàn thành cùng tâm, hướng và kích thước. Chỉ mờ khi ngắm. Từ lúc đặt dùng dấu quây, rồi nền, thân và chi tiết có tên lắp theo vật tư. Vật liệu nhìn thấy phải khớp công thức. Với thiết bị vươn ra biển, kiểm tra cả thân cần và mặt lưới sau khi thu tỉ lệ. Đo độ ngập theo sóng tại từng phao, kiểm tra biên bắt và khoảng trống khi mở sàn. Thử hai mạn khi trống và đầy hàng để tránh xuyên sàn, phao và dây buộc.',
      ],
      [
        'Lệnh',
        'Đặt và phân công giữ nguyên kho. Giữ chỗ khi nhận hàng. Máy chủ ghi phần đã lấy, giao, sử dụng, thành phẩm và XP. Trừ theo tiến độ tại chỗ. Phải đủ chỗ cho phụ phẩm.',
      ],
      [
        'Giao diện',
        'Đưa vào nhóm xây phù hợp. Chọn hình để xem chi tiết, chọn lượng rồi giao lệnh. Phân biệt hàng đã làm và đã giao. Chỉ hiệu lực khi công trình hoàn tất.',
      ],
    ],
    check:
      'Dừng, đổi thợ, tải lại và hủy tại mỗi mốc. Kiểm tra công trường, vật cản, hàng trả về, đầu ra lẻ và XP chỉ cấp một lần.',
    links: [
      ['phat-trien/ke-hoach/mo-rong-be', 'Địa chỉ sàn và dự toán gác'],
      ['phat-trien/ke-hoach/dong-bo-do-hoa', 'Nâng cấp model trạm và kệ'],
      ['gameplay/tram', 'Trạm DEV'],
      ['cong-trinh', 'Thiết kế xây dựng'],
      ['phat-trien/tai-lieu/kiem-thu', 'Kiểm thử'],
    ],
    sources: [
      'docs/assets.md',
      'crates/simulation/src/construction.rs',
      'crates/simulation/src/production.rs',
      'web/src/models/buildings/stages.ts',
      'web/src/models/buildings/registry.ts',
      'web/src/game/buildCatalog.ts',
    ],
  },
  {
    id: 'can-bang',
    title: 'Đo kinh tế và cân bằng',
    icon: 'reserve',
    lead: 'Phân biệt vật tư tồn kho, hàng đang về, phần dành trước, vật đã dùng và lượng tạo ra. Dùng lượng thực giao để đánh giá hiệu quả.',
    text: [
      [
        'Đo đầu vào',
        'So cùng số người, hạt giống, vùng và thời lượng. Tách công chủ động, thời gian đợi và quãng vận chuyển. Đo lúc có và thiếu nguồn hiếm.',
      ],
      [
        'Quy đổi',
        'Tính ngược từng thành phẩm đến nguồn gốc. Tách vốn dựng trạm một lần với chi phí mỗi mẻ. Khấu trừ phụ phẩm dùng lại, tính mẻ lẻ và trần chứa.',
      ],
      [
        'Diễn giải',
        'So sánh theo cặp với cùng hạt giống và bố trí trạm. Giữ các nhóm chưa đạt mốc trong mẫu khi tính phân vị thời gian. Ghi rõ phần dựng sẵn, mẻ đã giao, số bước trạm thiếu đầu vào và lượng vật liệu dùng cho nguồn thay thế. Dự toán thay số người chỉ ước nhu cầu. Kết quả 64 nhóm ba người không đại diện nhóm đông, bệnh kéo dài hoặc điều kiện thay đổi. Giữ giới hạn của phép đo cạnh kết luận.',
      ],
    ],
    check:
      'Thử thiếu đầu vào, hết chỗ kho, bỏ lỡ cả kiện và ngày chỉ có gió bất lợi. Đối chiếu từng món trước và sau khi hủy.',
    links: [
      ['phat-trien/ke-hoach/cua-luoi', 'Đo tiếp xúc sau khi thu nhỏ model'],
      ['phat-trien/ke-hoach/khoi-dau', 'Đo từ kho ban đầu'],
      ['phat-trien/ke-hoach/van-hanh', 'Đo vận hành trạm'],
      ['phat-trien/ke-hoach/sinh-ton', 'Kết quả 30 ngày'],
      ['gameplay/du-tru', 'Dự trữ'],
      ['can-bang', 'Cung ứng dự kiến'],
    ],
    sources: [
      'docs/design/economy/kiem-chung.md',
      'web/review/balance.ts',
      'web/review/provisions.ts',
      'crates/simulation/src/economy.rs',
    ],
  },
  {
    id: 'kien-truc',
    title: 'Kiến trúc và vòng mô phỏng',
    icon: 'machinery',
    lead: 'Rust quyết định trạng thái. Trình duyệt điều phối lệnh, dựng cảnh và phản hồi từ kết quả được xác nhận.',
    text: [
      [
        'Từ thao tác đến dữ liệu',
        'Chuột, cảm ứng và phím đi qua main.ts. Hàng đợi phiên gửi từng Action kèm revision tới Axum. Mô phỏng Rust kiểm tra và áp dụng. SQLx ghi PostgreSQL nếu phiên bản còn đúng.',
      ],
      [
        'Từ dữ liệu đến cảnh',
        'Thiết lập ban đầu cấp danh mục và luật. Mỗi lệnh thành công trả Snapshot. TypeScript đồng bộ Three.js, WebGL2, HUD và Web Audio. Nội suy hình ảnh không làm thay đổi lượng vật tư hay tiến độ.',
      ],
      [
        'Ranh giới',
        'Tách mô phỏng, lưu trữ và HTTP. Tách địa hình, model, dựng cảnh, hiệu ứng, âm thanh, đầu vào và UI. Vite dựng Info riêng, dùng danh mục công khai và bản xuất Rust mặc định.',
      ],
    ],
    check:
      'Chậm mạng, bấm lặp, ẩn tab và tải lại giữa hành động. Đối chiếu trạng thái sau phản hồi với trạng thái lưu.',
    links: [
      ['phat-trien/tai-lieu/lenh', 'Danh mục lệnh'],
      ['phat-trien/tai-lieu/tai-khoan', 'Phiên và dữ liệu'],
    ],
    sources: [
      'docs/development.md',
      'web/src/main.ts',
      'web/src/app/session.ts',
      'crates/server/src/api.rs',
      'crates/simulation/src/lib.rs',
      'crates/storage/src/lib.rs',
    ],
  },
  {
    id: 'lenh',
    title: 'API và danh mục lệnh',
    icon: 'log',
    lead: 'Tra cứu lệnh thay đổi thế giới theo tên và công dụng. Mỗi lệnh hợp lệ cập nhật một phiên bản dữ liệu.',
    text: Object.entries(commands),
    check:
      'So từng tên với kiểu Action, bộ xử lý Rust và ví dụ trong tài liệu API. Lệnh sai hoặc bị khóa phải giữ nguyên dữ liệu.',
    links: [
      ['phat-trien/tai-lieu/tai-khoan', 'Phiên và lỗi'],
      ['phat-trien/tai-lieu/kien-truc', 'Luồng thao tác'],
    ],
    sources: [
      'docs/api.md',
      'web/src/game/types.ts',
      'crates/server/src/api.rs',
      'crates/simulation/src/lib.rs',
    ],
  },
  {
    id: 'tai-khoan',
    title: 'Tài khoản, phiên và PostgreSQL',
    icon: 'salvage-recorder',
    lead: 'Chủ game cấp mã riêng. Mỗi tài khoản có một hành trình. Màn hình đầu kiểm tra phiên, người chơi chọn Vào game trước khi tải thế giới.',
    text: [
      [
        'Phiên',
        'Tải lại giữ đăng nhập khi phiên còn hạn. Đăng xuất thu hồi phiên hiện tại. Đổi mã hoặc khóa tài khoản thu hồi các phiên liên quan. Không ghi mã và thông tin phiên vào log.',
      ],
      [
        'Tranh chấp',
        'Hai tab ghi cùng revision chỉ một tab thành công. Lỗi 409 cần dừng đồng hồ và đọc lại dữ liệu. 401 yêu cầu kiểm tra đăng nhập, 422 cần kiểm tra luật và tham số.',
      ],
      [
        'Thử đăng nhập trên DEV',
        'Chủ game có thể thay mã cho tài khoản thử. Khi đổi mã, cần đăng nhập lại. Mã rút gọn chỉ hoạt động trên DEV đã cấu hình, có giới hạn thử riêng. Bản chơi chính giữ mã dài.',
      ],
      [
        'Dữ liệu DEV',
        'PostgreSQL dùng schema 1 và dữ liệu thế giới JSON phiên bản 11. Đọc bản 10 khởi tạo hướng ngang, kho chưa có kệ và công trường xây mới. Dữ liệu cũ mở rộng mảng hàng lên 21 loại và bắt đầu với danh sách lưới trống. Giữ ID cũ, nâng định dạng có phiên bản. Kiểm tra bản sao trước thay đổi, gồm kho, NPC, công trường, trạm và hàng đang trôi.',
      ],
    ],
    check:
      'Thử hai tài khoản, đổi phiên, hai tab ghi đồng thời và tải bản cũ hai lần. Không trộn dữ liệu hoặc cấp lặp vật tư.',
    links: [
      ['phat-trien/ke-hoach/nhap-ma', 'Thay mã tự điền'],
      ['phat-trien/tai-lieu/lenh', 'Lệnh'],
      ['phat-trien/tai-lieu/phat-hanh', 'Môi trường'],
    ],
    sources: [
      'docs/accounts.md',
      'docs/api.md',
      'crates/storage/src/lib.rs',
      'crates/simulation/src/lifecycle.rs',
      'web/src/app/api.ts',
    ],
  },
  {
    id: 'hud',
    title: 'HUD, cửa sổ và nhân vật RPG',
    icon: 'team',
    lead: 'Chọn bằng hình, chạm xem chi tiết rồi mới ra lệnh. Dùng nét Hải đồ, nền giấy kem, gỗ sáng, đồng và biển đậm. Baloo 2 cho tiêu đề, Signika cho nội dung.',
    text: [
      [
        'Bố cục',
        'Thanh tổng quát trên cùng hiện dân số / sức chứa cạnh năm vật tư chính. Kho, kiện và túi dùng ô lõm với số ở góc. Mẫu xây có hình vật liệu. Lật trang tại chỗ, giữ mép dưới trên màn hẹp. Nút quay lại ở góc. Không tiêu vật tư khi xem.',
      ],
      [
        'Nhân vật',
        'Chạm người → ⓘ hoặc thẻ thành viên → nhân vật 3D xoay được. Tách Chỉ số, Túi, Kỹ năng, Sinh hoạt. Hiện khóa cho ô trang bị chưa hoạt động.',
      ],
      [
        'Tương tác',
        'Khung con chặn thao tác xuống dưới. Đóng từng lớp trả đúng người, tab, trang và tiêu điểm. Vùng chạm chính tối thiểu 44 × 44 px CSS. Hỗ trợ bàn phím và giảm chuyển động.',
      ],
    ],
    check:
      'Kiểm tra mở túi rồi mở món, lùi từng lớp, đổi trang thấp và cao, xoay màn hình, chạy đồng hồ và dùng bàn phím.',
    links: [
      ['phat-trien/tai-lieu/dieu-khien', 'Phím và cảm ứng'],
      ['phat-trien/lo-trinh/rpg', 'Tiến triển RPG'],
    ],
    sources: [
      'docs/hud.md',
      'web/src/ui/canvas/',
      'web/src/ui/assets/',
      'web/src/scene/characterStage.ts',
    ],
  },
  {
    id: 'hoat-anh',
    title: 'Model, GLB và hoạt ảnh',
    icon: 'hook',
    lead: 'Bè, công trình và nhân vật theo phong cách diorama 3D cách điệu. Khung xương chung có 55 xương, gốc giữa hai bàn chân. Trục Y hướng lên, Z hướng mặt.',
    text: [
      [
        'Tỷ lệ và dáng chân',
        'Thu đầu theo hệ số 0,70 cho da, tóc, râu, mũ, khớp mặt và điểm gắn. Đối chiếu cằm với cổ áo ở chính diện và góc nghiêng. Giữ bàn chân bám sàn khi đổi trọng tâm, mở gối theo hướng chân và thu bước khi đi.',
      ],
      [
        'Tích hợp',
        'Tệp GLB trong assets/inbox/ chỉ là nguồn chờ. Tích hợp thủ công theo yêu cầu, kiểm tra tỷ lệ một ô, hướng, bóng, vật liệu, điểm gắn và chi phí vẽ. Tách tóc, trang phục, hình thể và đồ cầm tay.',
      ],
      [
        'Bàn tay và bàn chân',
        'Giữ khối bo mềm của mẫu B. Nối tay với cẳng tay, chân với mắt cá. Giữ điểm gắn đạo cụ, kiểm tra mũi chân gập, gót chạm sàn và thay quần dài với chân trần, dép, giày kín.',
      ],
      [
        'Nét mặt 3D',
        'Giữ mắt bầu dục nhỏ, một điểm sáng gắn với khớp mắt, mày mảnh và miệng cong nhẹ. Tránh đắp khối mũi, má hay mi. Khi thêm màu da hoặc râu, kiểm tra nét miệng, khoảng hở dưới ria và chớp mắt ở góc thẳng lẫn góc nghiêng.',
      ],
      [
        'Hành động',
        'Đăng ký hành động, khai báo từng tay, gắn trang bị qua setHandEquipment. Lưới chỉ hiện khi ở dưới nước vớt hoặc mang hàng về, thu trước lúc leo. Bơi vì việc khác không có lưới. Búa hiện ở nhịp gõ.',
      ],
      [
        'Chuyển trạng thái',
        'Đạo cụ hoạt ảnh độc lập với kho. Khi đổi việc hoặc ngắt, trả đúng đồ vừa thay. Giữ tóc, quần áo và phụ kiện trừ khi động tác cần ẩn.',
      ],
    ],
    check:
      'Thử đi, đứng, xuống nước qua mạn, lên bè, đổi việc trực tiếp, tải lại và ngắt khi dừng. Kiểm tra hai tay ở nhiều góc.',
    links: [
      ['phat-trien/ke-hoach/ti-le-nhan-vat', 'So ảnh nhân vật trước và sau'],
      ['phat-trien/ke-hoach/net-mat', 'Nét mặt A và ảnh đối chiếu'],
      ['phat-trien/ke-hoach/ban-tay-ban-chan', 'Tay chân mẫu B và tỉ lệ đầu'],
      ['phat-trien/tai-lieu/cong-trinh', 'Mốc thi công'],
      ['phat-trien/lo-trinh/trang-bi', 'Trang bị'],
    ],
    sources: [
      'docs/avatars.md',
      'docs/assets.md',
      'web/src/models/characters/rig.ts',
      'web/src/models/characters/animation/actions.ts',
      'tests/avatars.py',
      'tests/models.py',
    ],
  },
  {
    id: 'ban-do',
    title: 'Cảnh quan, biển và hiệu năng',
    icon: 'region',
    lead: 'Giữ mức bán hiện thực cho môi trường. Bè và người phải nổi rõ ở cả ba mức zoom, trong mưa và lúc đổi vùng.',
    text: [
      [
        'Chất liệu',
        'Thân cây, rạn và phế tích có đường cong tự nhiên, bóng mềm, vết ngập và phần chìm liền khối. Phản chiếu, khúc xạ và bọt phải bám đúng giao tuyến. Tránh mẫu lặp hoặc cành dạng ống.',
      ],
      [
        'Bè và vật nổi',
        'Giữ dáng khối dễ đọc. Chọn độ bạc, độ ẩm và sắc dây ở góc chơi thường trước khi thêm chi tiết nhỏ. Vệt ẩm theo mép tiếp biển của bố cục hiện tại. Bọt bám chiều và hướng món đồ, để hở mặt nước giữa các mảng. Dùng kích thước hình cho bọt, giữ nguyên tầm vớt của mô phỏng.',
      ],
      [
        'Hệ tọa độ',
        'Gốc thế giới đặt ở giữa bè ban đầu. Dịch camera và vùng lấy mẫu sóng cùng nhau, giữ tọa độ thật của vật trôi khi kéo. Kiểm tra cả tọa độ âm, mép 40, ngân sách 1.681 ô, công trường dở và đường từ trạm ra biển. Mặt nước dùng bốn sóng Gerstner. Vệt rẽ nước theo biên sàn. Máy chủ quyết định trôi. Chỉ dùng mép khung hình để giới hạn phần vẽ. Không bù tốc độ theo camera. Kiểm tra nhiều đợt báo trước trên cùng vị trí thu gom và giữ ID khi chuyển sang vật thật. Giữ vật trên mặt sóng suốt đoạn đi vào và ra. Vật còn xa hoặc đã trôi qua không nhận lệnh, không đẩy món trong tầm ra xa điểm vớt. Dùng cùng dự báo hai trục cho NPC và lưới, quét đường đi thực khi bắt. Hình xem trước, thi công, phao, hàng và điểm chạm phải cùng hướng theo cặp ô neo. Kiểm tra cả mũi, đuôi và hai mạn.',
      ],
      [
        'Chi phí',
        'Dùng lại hình học và vật liệu, lọc cụm ngoài camera. Giữ chu kỳ shader. Đo chi phí khung hình và số lượt vẽ trước và sau khi tăng chi tiết.',
      ],
    ],
    check:
      'So ảnh cùng góc của năm vùng và cận cảnh Rừng Chìm với mẫu bên phải. Thử gần, mặc định, xa, xoay, ngày đêm, mưa và chuyển vùng trên PC và điện thoại.',
    links: [
      ['gameplay/bien', 'Năm vùng'],
      ['phat-trien/ke-hoach/chat-lieu-be', 'Đánh giá bè ở góc chơi'],
      ['phat-trien/ke-hoach/dong-bo-do-hoa', 'Đồng bộ model bè, trạm, vật tư và kiện'],
      ['phat-trien/tai-lieu/am-thanh', 'Phản hồi cảnh'],
    ],
    sources: [
      'docs/assets.md',
      'docs/seascapes.jpg',
      'docs/sea-detail.jpg',
      'docs/forest-detail.jpg',
      'web/src/scene/voyage.ts',
      'web/src/terrain/ocean/',
    ],
  },
  {
    id: 'am-thanh',
    title: 'Âm thanh, VFX và tài nguyên UI',
    icon: 'sound',
    lead: 'Âm thanh và hiệu ứng giúp nhận ra một hành động đã diễn ra. Phân biệt phản hồi khi chọn với kết quả sau khi máy chủ xác nhận.',
    text: [
      [
        'Âm thanh',
        'Quản lý tín hiệu và phát âm riêng. Kiểm tra bật tắt, âm lượng, tương tác đầu tiên trên điện thoại và khi chuyển tab. Tránh phát trùng lúc đồng bộ lại.',
      ],
      [
        'Hiệu ứng',
        'Tách bọt, nước bắn và phản hồi thi công khỏi model. Neo hiệu ứng đúng vị trí, giải phóng khi hết, tránh che vật trôi hoặc người đang làm.',
      ],
      [
        'Đồ họa UI',
        'Ưu tiên SVG vẽ bằng code. Nếu cần ảnh mới, chuẩn bị mô tả chi tiết và bố cục lưới cho chủ game tạo. Kiểm tra từng ô ở kích thước thật. Nạp font trước khi mở tương tác.',
      ],
    ],
    check:
      'Tắt tiếng, thao tác liên tục, tải lại khi làm dở, chuyển tab và thử giảm chuyển động. Kiểm tra không nhảy font lúc vào game.',
    links: [
      ['phat-trien/tai-lieu/hud', 'HUD'],
      ['phat-trien/tai-lieu/ban-do', 'Cảnh quan'],
    ],
    sources: [
      'docs/assets.md',
      'web/src/audio/cues.ts',
      'web/src/audio/player.ts',
      'web/src/vfx/',
      'web/src/ui/assets/embark/',
    ],
  },
  {
    id: 'kiem-thu',
    title: 'Kiểm thử và tiêu chí bàn giao',
    icon: 'plans',
    lead: 'Chọn phép thử theo phần thay đổi và ghi lại cả kết quả chưa đạt. Phân biệt kiểm tra cục bộ, xác minh trên DEV và dự toán.',
    text: [
      [
        'Mã và dữ liệu',
        'npm run build:review tạo sổ từ cấu hình mặc định. npm run check kiểm tra kiểu, kiến trúc, kiểm thử Node, Rust và Clippy. npm run build dựng game và máy chủ.',
      ],
      [
        'Thử luồng chơi',
        'python tests/smoke_local.py chạy cục bộ. Thêm --review để thử lối vào Info và --production cho lệnh sản xuất trên dữ liệu thử độc lập. Dùng tests/models.py và tests/avatars.py khi đổi model hoặc rig.',
      ],
      [
        'Giao diện',
        'Dùng máy tính, dọc, ngang và màn hẹp. Kiểm tra bàn phím, cảm ứng, chữ dài, cửa sổ lồng, liên kết trực tiếp, tải lại, giữ trạng thái và lỗi console.',
      ],
    ],
    check:
      'Ghi môi trường, kịch bản, mong đợi, quan sát, giới hạn và đường dẫn đã kiểm tra. Khi chưa đo, giữ trạng thái chờ kiểm chứng.',
    links: [
      ['phat-trien/ke-hoach/hieu-nang-60', 'Đo và tối ưu 60 FPS'],
      ['phat-trien/tai-lieu/phat-hanh', 'Phát hành'],
      ['phat-trien/tai-lieu/quy-trinh', 'Cập nhật Info'],
    ],
    sources: [
      'docs/testing.md',
      'tests/review.py',
      'tests/review.test.mjs',
      'tests/smoke_local.py',
      'tests/production.py',
    ],
  },
  {
    id: 'phat-hanh',
    title: 'DEV và phát hành chính thức',
    icon: 'pennants',
    lead: 'Phát triển, commit, push và triển khai mặc định ở dev. Chỉ chuyển phiên bản cụ thể hoặc phát hành production khi chủ dự án yêu cầu rõ.',
    text: [
      [
        'Môi trường',
        'Tách cơ sở dữ liệu, bản sao lưu và tài khoản. Không chuyển dữ liệu DEV sang bản chơi chính. Giữ main làm mốc cũ. Push không tự triển khai.',
      ],
      [
        'Kiểm thử',
        'Sau mỗi tính năng, tạo bản sao trước khi chỉnh tài khoản thử DEV. Dùng công cụ nội bộ để chuẩn bị trạng thái phát triển cao nhất có tính năng mới, xác minh tải lại và giữ nguyên trạng thái đó cho chủ game dùng thử. Giữ tiến độ cũ và dùng cấu hình ngoài Git nếu cần thay thông số. Giữ chức năng chung. Info và nút trong Cài đặt chỉ dành cho DEV.',
      ],
      [
        'Phát hành',
        'Đối chiếu phiên bản, thử nâng dữ liệu trên bản sao, kiểm tra khả năng khôi phục, kiểm tra luồng chính và xác minh địa chỉ thực sau triển khai. Cập nhật mốc trong nhật ký.',
      ],
    ],
    check:
      'Xác nhận Info truy cập được ở DEV, bị chặn khi tắt cờ DEV và không xuất hiện trong bản dựng game thông thường.',
    links: [
      ['phat-trien/nhat-ky', 'Mốc phát triển'],
      ['phat-trien/tai-lieu/tai-khoan', 'Dữ liệu'],
    ],
    sources: ['docs/release.md', 'docs/environments.md', 'docs/dev-admin.md', 'deploy/README.md'],
  },
]
