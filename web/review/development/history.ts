import type { Leaf } from './roadmap.ts'
import rules from '../rules.json' with { type: 'json' }
import { items, buildings, recipes } from '../catalog.ts'
import { materials } from '../../src/game/materials.ts'
export const history: (Leaf & { milestone: string })[] = [
  {
    id: 'cuu-ho-gacha',
    milestone: '28.12.2026 · DEV',
    title: 'Gặp và chiêu mộ người trôi dạt (Gacha) trên mặt biển',
    icon: 'team',
    lead: 'Đảo nổi nhỏ (bán hiện thực phiên 71) hoặc mảnh bè gỗ nhỏ (đồng bộ chất liệu phiên 114) chở người sống sót trôi ngang bè theo luồng riêng. Chạm xem hồ sơ 3D, hạng C/B/A/S, đặc điểm thật và chọn Thu nhận (khi còn chỗ lều đôi) hoặc Bỏ qua.',
    text: [
      [
        'Mở rộng nhiều cư dân',
        'Nâng trần dân số lên 24, lưu định dạng JSON 12 tương thích ngược bản 1–11, dựng chân dung SVG procedural đồng bộ 3D và phân trang tại chỗ ở Thành viên, Người hướng dẫn, Công trường và Trạm sản xuất.',
      ],
    ],
    check: 'Đã chạy Rust/Node, tests/models.py, tests/avatars.py và Playwright --castaway trên 4 cỡ màn hình.',
    links: [
      ['phat-trien/ke-hoach/cuu-ho-gacha', 'Phân tích và ảnh kiểm chứng'],
      ['phat-trien/lo-trinh/dan-cu', 'Nơi ở và cứu người'],
    ],
  },
  {
    id: 'dong-bo-leu-dan-so',
    milestone: '28.12.2026 · DEV',
    title: 'Đồng bộ model lều đôi và dân số trên HUD chính',
    icon: 'tent',
    lead: 'Dựng lại lều đôi với vải buồm dệt sờn muối, dầm gỗ dầm nước, khung chữ A chằng dây gai 3 tao và đưa chỉ số dân số 3/4 lên thanh tổng quát trên cùng của HUD.',
    text: [
      [
        'HUD và chất liệu đồng bộ',
        'Người chơi xem ngay dân số / sức chứa trên thanh HUD trên cùng mà không cần bấm vào lều, chạm ô dân số để mở Thành viên; cửa sổ lều chỉ hiển thị người đang ngủ và mức hồi mệt +10%.',
      ],
    ],
    check: 'So ảnh trước và sau ở góc mặc định, cận cảnh, màn dọc 390×844 và màn hẹp 320×640.',
    links: [
      ['phat-trien/ke-hoach/quy-mo', 'Chỗ ở và sức chứa'],
      ['phat-trien/ke-hoach/dong-bo-do-hoa', 'Đồng bộ chất liệu bè và trạm'],
    ],
  },
  {
    id: 'cho-ngu-chung',
    milestone: '28.12.2026 · DEV',
    title: 'Lều dùng chung và dân số',
    icon: 'tent',
    lead: 'Thành viên ghi 3/0 khi chưa có lều và 3/4 khi có hai lều. Trong lều chỉ thấy người đang ngủ.',
    text: [
      [
        'Trả chỗ khi thức dậy',
        'Người đi làm hay đang tới cửa đều để trống giường cho người khác. Nếu thiếu nhà thì giữ nguyên dân số và cho ngủ tạm gần kho.',
      ],
    ],
    check: 'Đối chiếu chỉ số cả bè và số người ngủ tại từng lều khi đổi ca và tải lại.',
    links: [
      ['phat-trien/ke-hoach/quy-mo', 'Sức chứa dân cư'],
      ['gameplay/tram/11', 'Lều đôi'],
    ],
  },
  {
    id: 'leu-doi',
    milestone: '28.12.2026 · DEV',
    title: 'Lều đôi và chỗ ngủ',
    icon: 'tent',
    lead: 'Lều hoàn thành cấp hai chỗ. Cách gán người của phiên đầu đã được thay bằng lều dùng chung.',
    text: [
      [
        'Ngủ trong lều',
        'Người vào lều khuất ở cửa và giảm mệt nhanh hơn 10%. Người thiếu chỗ vẫn ngủ gần kho.',
      ],
    ],
    check: 'Đã thử dời, tháo, tải lại và đi qua cửa theo cả hai hướng đặt.',
    links: [
      ['phat-trien/ke-hoach/quy-mo', 'So bố trí'],
      ['gameplay/tram/11', 'Công thức'],
    ],
  },
  {
    id: 'thu-dau-070',
    milestone: '28.12.2026 · DEV',
    title: 'Thử tỉ lệ đầu 0,70',
    icon: 'star',
    lead: 'Đầu nhỏ hơn 5,4% mỗi chiều so với mức 0,74. Giữ mặt A, tay chân B và vị trí khớp cổ.',
    text: [['Tỉ lệ', 'Tóc, mũ và râu thu cùng đầu. Vai và thân giữ nguyên kích thước.']],
    check: 'So Minh, An và Hải ở cùng góc máy, xem thêm khi đội mũ và bơi.',
    links: [['phat-trien/ke-hoach/ban-tay-ban-chan', 'Ảnh trước và sau']],
  },
  {
    id: 'thu-dau-074',
    milestone: '28.12.2026 · DEV',
    title: 'Thu đầu thêm 2,6%',
    icon: 'star',
    lead: 'Giữ mặt A, tay chân B và chiều dài cổ.',
    text: [['Tỉ lệ', 'Đổi hệ số từ 0,76 thành 0,74. Tóc, râu và mũ thu cùng đầu.']],
    check: 'So ba người ở chính diện và góc nghiêng.',
    links: [['phat-trien/ke-hoach/ban-tay-ban-chan', 'Ảnh trước và sau']],
  },
  {
    id: 'tay-chan-b',
    milestone: '28.12.2026 · DEV',
    title: 'Tay chân B và đầu nhỏ hơn',
    icon: 'star',
    lead: 'Dùng bàn tay và bàn chân bo mềm. Đầu thu thêm 3,8%, giữ mặt A.',
    text: [['Chuyển động', 'Mũi chân tiếp tục gập khi bước. Giữ điểm gắn ở tay, tóc và mũ theo đầu.']],
    check: 'So ảnh trước và sau, xem tư thế cầm búa và bước đi.',
    links: [['phat-trien/ke-hoach/ban-tay-ban-chan', 'Ảnh đối chiếu']],
  },
  {
    id: 'thu-tay-tron',
    milestone: '28.12.2026 · Đề xuất',
    title: 'Bàn tay tròn cho ba nhân vật',
    icon: 'star',
    lead: 'Dựng thử hai kích cỡ C và D trên bản sao. Giữ chân đang chơi.',
    text: [['Hình dáng', 'Nối bàn tay tròn vào cổ tay, bỏ đường gợi ngón cái.']],
    check: 'Xem cận cảnh và góc toàn thân, so phần cán búa lộ ra khi nắm.',
    links: [['phat-trien/ke-hoach/ban-tay-ban-chan', 'So hai cỡ tay tròn']],
  },
  {
    id: 'thu-tay-chan',
    milestone: '28.12.2026 · Đề xuất',
    title: 'Hai dáng bàn tay và bàn chân',
    icon: 'star',
    lead: 'Thử khối thon và khối tròn trên bản sao. Model trong game giữ nguyên.',
    text: [
      [
        'So sánh',
        'Giữ tư thế và góc máy để nhìn riêng thay đổi ở cổ tay, đầu bàn tay, mắt cá và mu chân.',
      ],
    ],
    check: 'Xem cả lúc đứng, cầm búa và bước đi trước khi chọn hướng.',
    links: [['phat-trien/ke-hoach/ban-tay-ban-chan', 'So các mẫu']],
  },
  {
    id: 'net-mat-a',
    milestone: '28.12.2026 · DEV',
    title: 'Áp dụng nét mặt A',
    icon: 'star',
    lead: 'Mắt bầu dục nhỏ, mày mảnh, miệng cười nhẹ. Hải giữ râu ôm hàm và bỏ ria.',
    text: [
      [
        'Biến thể',
        'Thu gọn các kiểu ria và tăng tương phản nét miệng trên da sẫm. Giữ trang phục và tỉ lệ cơ thể.',
      ],
    ],
    check: 'So ba nhân vật với ảnh đã duyệt và kiểm tra mắt khi chớp.',
    links: [['phat-trien/ke-hoach/net-mat', 'Xem mẫu A và các biến thể']],
  },
  {
    id: 'thu-net-mat',
    milestone: '28.12.2026 · Đề xuất',
    title: 'Hai mẫu nét mặt tối giản',
    icon: 'star',
    lead: 'So mẫu trên bản sao trước khi thay model trong game.',
    text: [
      ['So sánh', 'Mẫu A giữ mày mảnh để phân biệt tính cách. Mẫu B chỉ giữ mắt chấm và nét miệng.'],
    ],
    check: 'Đã chọn mẫu A sau khi so góc hồ sơ và góc chơi.',
    links: [['phat-trien/ke-hoach/net-mat', 'So hai mẫu']],
  },
  {
    id: 'dang-dung',
    milestone: '28.12.2026 · DEV',
    title: 'Tỷ lệ và dáng đứng của nhân vật',
    icon: 'star',
    lead: 'Đầu và tóc nhỏ hơn, cổ ngắn lại, hai chân đứng rộng hơn trên bè.',
    text: [
      [
        'Hoạt ảnh',
        'Mở chân theo tư thế, giữ bước đi và nhịp làm việc. Hồ sơ dùng cùng model với người trên bè.',
      ],
    ],
    check: 'So góc chính diện, góc nghiêng và cảnh trên bè.',
    links: [['phat-trien/ke-hoach/ti-le-nhan-vat', 'Ảnh trước và sau']],
  },
  {
    id: 'do-60-fps',
    milestone: '28.12.2026 · Đo cục bộ',
    title: 'Đo chi phí mặt biển',
    icon: 'floor',
    lead: 'Thử đổi thứ tự vẽ trên bản sao. Game DEV giữ nguyên.',
    text: [
      [
        'Kết quả',
        'Ở góc nhìn bè lớn, GPU tiết kiệm khoảng 12 ms mỗi khung. Trên bè đầu tiên và khi thu xa cần giảm thêm chi phí mặt nước.',
      ],
    ],
    check: 'Đo lại trên thiết bị thật sau khi triển khai.',
    links: [['phat-trien/ke-hoach/hieu-nang-60', 'Kết quả và đề xuất']],
  },
  {
    id: 'san-rong',
    milestone: '28.12.2026 · DEV',
    title: 'Bè lớn và camera di chuyển',
    icon: 'floor',
    lead: 'Đã mở sàn theo bốn hướng. Tối đa 1.681 ô. Dự toán gác và nhà vẫn nằm trong kế hoạch.',
    text: [
      [
        'Điều khiển',
        'Kéo chuột phải hoặc hai ngón để dịch tâm. Chạm NPC trên bè lớn để theo dõi. Thu nhỏ hết cỡ để xem toàn bè.',
      ],
      [
        'Hiệu năng',
        'Hình ngắm dùng chung một lượt vẽ khi có nhiều ô. Sàn lớn tách cụm 8×8, giảm chi tiết dây và ván ở xa. Mặt nạ gỗ ướt, biên sóng và vệt bọt bao phủ phần ghép thêm.',
      ],
    ],
    check: 'Thử vượt biên cũ, tải lại trên dữ liệu thử và kiểm tra WebGL2 ở cả hai hướng màn hình.',
    links: [['phat-trien/ke-hoach/mo-rong-be', 'Kế hoạch và dự toán']],
  },
  {
    id: 'khong-gian-be',
    milestone: '28.12.2026 · Thiết kế',
    icon: 'floor',
    title: 'Nhà ở và kế hoạch mở rộng bè',
    lead: 'Chỉ nhà ở có chỗ ngủ cố định. Info bổ sung dự toán nới sàn và gác thử. Trước đợt mở rộng, game dùng một tầng trong khung 11×11.',
    text: [
      [
        'Phạm vi',
        'Đã rút chỗ ngủ độc lập khỏi danh mục. Sức chứa, giá nhà, diện tích và số tầng tiếp tục chờ duyệt.',
      ],
    ],
    check: 'Thử hai cách tăng diện tích và so tổng vật tư. Xem riêng sức chứa ở phần nhà.',
    links: [
      ['phat-trien/ke-hoach/mo-rong-be', 'Mở rộng bè'],
      ['phat-trien/ke-hoach/quy-mo', 'Chỗ ở'],
    ],
  },
  {
    id: 'du-toan-nha-o',
    milestone: '28.12.2026 · Đề xuất',
    icon: 'shelter',
    title: 'Dự toán chỗ ở trên bè',
    lead: 'Thử ba vị trí nhà, số người, vật liệu và dự trữ trong Info. Gameplay DEV vẫn có ba người và ngủ gần kho.',
    text: [
      [
        'Chờ duyệt',
        'So mở rộng sàn để dựng thêm lều với lắp giường tầng trong nhà gỗ. Chỗ ngủ cố định thuộc về nhà. Cứu hộ và sinh sản để xét riêng.',
      ],
    ],
    check: 'So chi phí nhà ở, hai sàn mới và sức chứa khi một nhà ngừng sử dụng.',
    links: [
      ['phat-trien/ke-hoach/quy-mo', 'Thử đặt nhà'],
      ['cong-trinh/dwelling', 'Chi phí từng cấp'],
    ],
  },
  {
    id: 'danh-gia-do-hoa',
    milestone: '28.12.2026 · DEV',
    icon: 'build',
    title: 'Nâng cấp toàn bộ model bè, công trình, vật tư và kiện nổi',
    lead: 'Đồng bộ chất liệu gỗ tận dụng, kim loại xước, sắt rèn, tre và dây gai cho mọi công trình, vật tư và kiện nổi trên DEV. Đã trở về diện mạo nhân vật của phiên 114.',
    text: [
      [
        'Model và cảnh đêm',
        'Mở rộng atlas xây dựng 1024×1024, làm mượt pháp tuyến trụ và ống, dựng lại 6 công trình thiết bị, kệ kho, nhóm vật tư 12–20 và 4 loại kiện kín. Thêm bóng tiếp xúc cho mọi trạm, bọt nước quanh phao lưới, ánh lửa ấm ban đêm dưới bếp và nồi cùng bộ hình HUD đồng bộ.',
      ],
    ],
    check:
      'Đã kiểm tra tests/models.py, tests/avatars.py, chụp đối chiếu trước/sau và đo hiệu năng Intel UHD.',
    links: [['phat-trien/ke-hoach/dong-bo-do-hoa', 'Ảnh trước/sau và số liệu']],
  },
  {
    id: 'goc-nhin-be',
    milestone: '27.12.2026 · DEV',
    icon: 'wood',
    title: 'Chất liệu bè ở góc chơi',
    lead: 'Bè và kho có dấu bạc nắng, mối ghép lệch và bóng sát sàn. Bọt nước bám vật trôi theo dáng của từng món.',
    text: [
      [
        'Mỹ thuật',
        'Giảm độ sáng dây buộc, làm ẩm mép ván sát nước, đổi sắc mái và thu nhẹ tỷ lệ đầu nhân vật. Giữ nguyên vật tư, cách xây, chuyển động và HUD.',
      ],
    ],
    check: 'Đã đối chiếu ảnh mở đầu trên PC, điện thoại dọc và ngang với mẫu cảnh quan.',
    links: [['phat-trien/ke-hoach/chat-lieu-be', 'Ảnh trước và sau']],
  },
  {
    id: 'noi-vi-tri',
    milestone: '27.12.2026 · DEV',
    icon: 'hook',
    title: 'Vật tư trôi liền mạch khi nhận vị trí mới',
    lead: 'Giảm khựng giữa hai lần cập nhật và khi nhiều vật cùng tới gần bè.',
    text: [
      [
        'Chuyển động trên biển',
        'Nối tiếp từ vị trí đang hiển thị, kể cả khi nhận nhiều bước một lần, đổi sang trạng thái có thể vớt hoặc đi qua đuôi. Giữ nguyên thời điểm NPC và lưới thu hàng.',
      ],
    ],
    check: 'Thử mạng trễ, đổi hướng, tạm dừng và phát lại các món đi sát nhau.',
    links: [['phat-trien/ke-hoach/theo-dong', 'Đo từng khung hình']],
  },
  {
    id: 'dong-qua-be',
    milestone: '27.12.2026 · DEV',
    icon: 'hook',
    title: 'Bè vượt qua vật tư',
    lead: 'Đã thay luồng đa hướng và bỏ tăng tốc từ mép màn hình.',
    text: [
      [
        'Vật tư trôi qua',
        'Có hàng ngay trước mũi. Vật có thể dạt sang mạn, sượt lưới góc sau hoặc đi qua đuôi. Không sinh thêm hàng lao tới từ sau bè.',
      ],
      [
        'Kiểm tra sinh tồn',
        'Đã thử 64 nhóm trong 30 ngày và cập nhật 96 lượt thu gom, 576 lượt vận hành cùng 384 lượt mở bè.',
      ],
    ],
    check: 'Đo hướng, vận tốc, vật lọt qua, từng vị trí lưới và sản lượng giao kho.',
    links: [['phat-trien/ke-hoach/theo-dong', 'Đường trôi đã kiểm tra']],
  },
  {
    id: 'do-duong-troi',
    milestone: '27.12.2026 · Phân tích',
    icon: 'hook',
    title: 'Vì sao vật tư lao về phía bè?',
    lead: 'Đã đo trên bản DEV hiện hành. Chưa thay luật chơi.',
    text: [
      [
        'Hướng đi và tốc độ',
        'Sau lô đầu, số món tiến sát đuôi trước gần bằng số món tiến sát mũi trước. Hình từ ngoài khung phải tới đúng giờ thu gom nên có lúc chạy nhanh gấp nhiều lần. Đã ghi phương án cho bè vượt qua vật tư và để món hụt trôi tiếp.',
      ],
    ],
    check: 'Kiểm tra riêng đường trôi trên biển và tốc độ vẽ ở cùng thời điểm.',
    links: [['phat-trien/ke-hoach/theo-dong', 'Đường trôi từ mũi tới đuôi']],
  },
  {
    id: 'vi-tri-luoi',
    milestone: '27.12.2026 · DEV',
    icon: 'hook',
    title: 'Vật trôi từ mép màn hình và lưới bốn cạnh',
    lead: 'Đã đối chiếu vị trí neo với đường trôi của vật tư trên bè khởi đầu.',
    text: [
      [
        'Kết quả',
        'Mở cả mũi và đuôi. Lưới tự xoay, bắt món chạm đầu tiên dọc đường trôi. NPC dự đoán nơi gặp vật và lên xuống theo đúng cạnh.',
      ],
      [
        'Vật tư ngoài tầm',
        'Bỏ hiệu ứng trồi lên và chìm xuống. Vật mới trôi vào từ ngoài khung theo dòng. Vật hụt trôi tiếp ngay cả khi lô hàng kế đã đến. Xoay và thu phóng không làm đổi thời điểm nhận hàng.',
      ],
      [
        'Hướng trôi so với bè',
        'Mỗi vật dạt theo gió và hải lưu, có thể vượt bè từ sau. Đã đo lại thu gom, sản xuất và mở bè trên cùng các nhóm thử.',
      ],
    ],
    check: 'Đối chiếu ô xây, vị trí gần nhất của vật và tầm ngang của lưới.',
    links: [['phat-trien/ke-hoach/bon-canh', 'Đọc phân tích']],
  },
  {
    id: 'cham-luoi',
    milestone: '27.12.2026 · DEV',
    icon: 'hook',
    title: 'Chạm lưới là bắt',
    lead: 'Lưới xét cả mép vật và đón được can, ván chằng, phao vướng lưới và bó tre.',
    text: [
      [
        'Độ sâu của lưới',
        'Kéo phao ra cách tâm ô neo 2 ô, cho hai phao nhấp nhô theo sóng và thả phần lưới dưới nước. Tăng vùng bắt và cập nhật ba phép thử. Chừa hai hàng ô nước để mở bè không đè lên phao.',
      ],
      [
        'Khoảng hở với bè trước đó',
        'Nâng cần tre và mặt lưới qua phao gỗ. Bốn vị trí giữ hàng nằm ngoài mạn. Tầm bắt và sức chứa giữ nguyên.',
      ],
      [
        'Đang bơi',
        'Nếu lưới bắt trước, người bơi nhả mục tiêu và mang đồ đã gom về. Kiện vẫn mở tại biển.',
      ],
      [
        'Đo lại',
        'Đã cập nhật số liệu thu gom, phối hợp trạm và khởi đầu. Lần đo cũ đọc nhầm tọa độ phao trước khi thu nhỏ model.',
      ],
    ],
    check: 'Thử chạm sát mép cả hai phía bè, hàng nặng, hạn mức, lưới đầy và tải lại.',
    links: [
      ['phat-trien/ke-hoach/cua-luoi', 'Cách tính tiếp xúc'],
      ['gameplay/tram/10', 'Dỡ hàng'],
    ],
  },
  {
    id: 'cua-luoi',
    milestone: '27.12.2026 · Info',
    icon: 'hook',
    title: 'Kiểm tra vật lọt qua lưới',
    lead: 'Đối chiếu đường trôi với mép phao và đo hai phương án trên bản mô phỏng riêng.',
    text: [
      [
        'Tình trạng',
        'Phép đo cũ chưa tính tỉ lệ của model. Đã thay bằng phép đo tiếp xúc sau khi dựng lưới.',
      ],
    ],
    check: 'Đếm từng lần vật qua cửa và đối chiếu số món thực sự vào lưới.',
    links: [['phat-trien/ke-hoach/cua-luoi', 'Phân tích vùng bắt']],
  },
  {
    id: 'nhap-ma',
    milestone: '27.12.2026 · DEV',
    icon: 'salvage-recorder',
    title: 'Dán mã vào ô đã có nội dung',
    lead: 'Dán trọn mã đăng nhập sẽ thay mã trước đó.',
    text: [
      [
        'Thao tác',
        'Dán cả mã, chạm biểu tượng mắt nếu muốn kiểm tra, rồi nhấn Đăng nhập. Gõ vào mã tự điền sẽ bắt đầu lại khi không có vùng chọn.',
      ],
    ],
    check: 'Thử bằng bàn phím, dán, sửa một phần và tải lại.',
    links: [['phat-trien/ke-hoach/nhap-ma', 'Kiểm tra thao tác nhập mã']],
  },
  {
    id: 'thu-be',
    milestone: '27.12.2026 · DEV',
    icon: 'floor',
    title: 'Thử bè đã có dây chuyền sản xuất',
    lead: 'Dùng một kết quả mô phỏng từ bè khởi đầu để kiểm tra vận hành dài ngày.',
    text: [['Phạm vi', 'Dữ liệu mẫu chỉ phục vụ kiểm thử DEV. Tài khoản mới vẫn bắt đầu từ bè 5×5.']],
    check:
      'Tải lại dữ liệu và chạy thêm một ngày mô phỏng. Kiểm tra tài khoản và phiên đăng nhập riêng biệt.',
    links: [['phat-trien/ke-hoach/thu-be', 'Cách chọn bè thử']],
  },
  {
    id: 'giu-o',
    milestone: '27.12.2026 · DEV',
    icon: 'floor',
    title: 'Ô dự trữ sinh tồn',
    lead: 'Kho giữ chỗ cho bình nước và khẩu phần ngay cả khi vừa dùng hết chồng cuối.',
    text: [
      ['Trong kho', 'Hình mờ có khóa cho biết ô trống được giữ. Kho đã kín vẫn giữ hàng cũ.'],
      [
        'Khi làm việc',
        'Gom, dỡ lưới, sản xuất và tháo công trình đều xét cùng giới hạn. Lệnh dừng gom vẫn có hiệu lực.',
      ],
    ],
    check: 'So ba cách trên 768 lượt, chạy lại 384 lượt gián đoạn và so hai báo cáo cũ.',
    links: [
      ['phat-trien/ke-hoach/giu-cho', 'So ba cách'],
      ['gameplay/tram/4', 'Kho đồ'],
    ],
  },
  {
    id: 'doi-cho',
    milestone: '27.12.2026 · DEV',
    icon: 'build',
    title: 'Sửa bè và thêm kệ',
    lead: 'Xoay trạm, chuyển, tháo và nâng sức chứa bằng công của NPC.',
    text: [
      [
        'Bản lưu',
        'JSON 11 giữ hướng, kệ, nguồn, đích, vật tư thu hồi và tiến độ khi đổi thợ hoặc tải lại.',
      ],
      ['Thử sinh tồn', '384 lượt thiếu người gom, thiếu nước, gián đoạn vật trôi hoặc hết chỗ.'],
    ],
    check: 'So sánh cùng hạt giống và kiểm tra 960 lượt đo cũ.',
    links: [
      ['phat-trien/ke-hoach/cai-tao', 'Xem kết quả'],
      ['gameplay/tram/4', 'Kệ kho'],
    ],
  },
  {
    id: 'do-khoi-dau',
    milestone: '27.12.2026 · DEV',
    icon: 'floor',
    title: 'Đo từ kho khởi đầu',
    lead: '384 lượt mô phỏng trên bè ban đầu, tính cả thời gian thu gom và thi công.',
    text: [
      [
        'So sánh',
        'Đổi thứ tự xây, số lưới và ngưỡng 50% hoặc 90% để so thời gian chờ mẻ đầu và số ô sàn trễ hẹn.',
      ],
    ],
    check: 'So theo từng hạt giống. Chỉ ghi nhận khi NPC giao về kho.',
    links: [['phat-trien/ke-hoach/khoi-dau', 'Tra thời gian giao']],
  },
  {
    id: 'do-van-hanh',
    milestone: '27.12.2026 · DEV',
    icon: 'stove',
    title: 'Đo sản lượng khi dùng lưới mạn',
    lead: 'So sáu cách vận hành với ba bố trí lưới trong Info. Giữ nguyên luật và dữ liệu người chơi.',
    text: [
      [
        'Kết quả',
        'Lưới giảm thời gian bơi. Khi thiếu cành, dùng thêm ván cải thiện sản lượng nhưng cạnh tranh với nhu cầu mở sàn.',
      ],
      [
        'Tra cứu',
        'Chọn cách vận hành và chỉ số để so 0, 1, 2 lưới. Tách số mẻ đã giao khỏi tồn kho và hàng vớt.',
      ],
    ],
    check: 'Đối chiếu các giá trị với 18 tổ hợp trong báo cáo mô phỏng.',
    links: [['phat-trien/ke-hoach/van-hanh', 'So sánh kết quả']],
  },
  {
    id: 'luoi-man',
    milestone: '27.12.2026 · DEV',
    title: 'Hòm ngư cụ và lưới mạn',
    icon: 'net',
    lead: 'Thêm ba vật tư, hai cách tháo dỡ và một công trình hứng vật nhẹ.',
    text: [
      [
        'Chơi thử',
        'Vào Xây dựng → Thiết bị → Lưới đón vật trôi. Chọn hai ô ngang ngoài cùng. Bật Thu gom và chạm lưới để xem bốn ô hàng.',
      ],
      [
        'Dữ liệu',
        'Giữ nguyên ID cũ. Lưu hàng và công dỡ từng món. Giới hạn thu gom tính cả phần mắc lưới.',
      ],
    ],
    check: 'Xem chi tiết từng món, ngắt việc, tải lại và đối chiếu hàng đã giao.',
    links: [
      ['gameplay/tram/10', 'Đặt lưới'],
      ['phat-trien/ke-hoach/hau-can', 'Đo hiệu quả'],
    ],
  },
  {
    id: 'tai-lieu',
    milestone: '27.12.2026 · DEV',
    title: 'Tài liệu phát triển tích hợp',
    icon: 'plans',
    lead: 'Info tập hợp kế hoạch, kết luận phân tích, lộ trình và hướng dẫn phát triển. Mỗi chủ đề có đường dẫn riêng.',
    text: [
      [
        'Tra cứu',
        'Tìm không dấu trong tài liệu, luật chơi và thiết kế. Lọc trạng thái, xem điều kiện kỹ thuật và mở các quyết định liên quan.',
      ],
      [
        'Kết quả kiểm tra',
        'Đã thử mở từ Cài đặt trên PC, điện thoại dọc và ngang, lọc theo trạng thái, tìm không dấu, theo liên kết giữa các mục và tải lại chi tiết. Đã đối chiếu danh mục lệnh và chạy lại mô phỏng sinh tồn 30 ngày.',
      ],
      [
        'Cách cập nhật',
        'AI đọc Info trước khi làm và ghi kết quả tại đây, kể cả khi công việc chỉ là lập kế hoạch. Không thay đổi luật chơi trong lần bổ sung này.',
      ],
    ],
    check:
      'Đối chiếu liên kết giữa kế hoạch và lộ trình, kiểm tra tìm kiếm, nút lùi và mở trực tiếp trên PC và điện thoại.',
    links: [
      ['phat-trien/ke-hoach/info', 'Quyết định'],
      ['phat-trien/tai-lieu/quy-trinh', 'Quy trình'],
    ],
  },
  {
    id: 'dev',
    milestone: '27.12.2026 · DEV',
    title: 'Phạm vi đang chơi được',
    icon: 'stove',
    lead: `Danh mục mặc định hiện có ${materials.length} vật tư, ${rules.buildings.length} mẫu xây, ${rules.recipes.length} công thức, ${rules.jobs.length} nghề và ${rules.zones.length} vùng biển.`,
    text: [
      [
        'Thu gom',
        'Có ' +
          new Set(rules.zones.flat()).size +
          ' loại vật nổi và ' +
          rules.parcels.length +
          ' loại kiện lấy hàng tại chỗ. Ván chằng và bó cành có thể đem tháo.',
      ],
      [
        'Sản xuất',
        'Bàn ghép và nồi ngưng tụ cho phép tự làm nước. Giá câu, bếp kín và bàn tháo dỡ bổ sung nguồn thức ăn, nhiên liệu và dây.',
      ],
      [
        'Phạm vi',
        'Đang chơi với ' +
          rules.crew +
          ' thành viên. Chưa mở thêm dân, trang bị, vườn bè hoặc chuỗi thép.',
      ],
    ],
    check: 'Từ kho đầu, giao lệnh tại trạm, chuyển thợ và kiểm tra mẻ đang làm sau tải lại.',
    links: [
      ['gameplay/tram', 'Trạm DEV'],
      ['gameplay/vat-lieu', 'Vật tư DEV'],
      ['phat-trien/ke-hoach/sinh-ton', 'Đo sinh tồn'],
    ],
  },
  {
    id: 'thiet-ke',
    milestone: '27.12.2026 · Thiết kế',
    title: 'Nguồn nổi và vườn bè',
    icon: 'wood',
    lead: `Thư viện đề xuất hiện có ${items.length} mục vật tư, ${buildings.length} công trình và ${recipes.length} công thức. Các phép tính chỉ chạy trong trang tra cứu.`,
    text: [
      [
        'Từ nguồn đến sản phẩm',
        'Mở thử kiện, xem nguyên liệu và phụ phẩm, theo công thức đến trạm và tính mức tiêu hao khi nâng cấp.',
      ],
      [
        'Đất và hạt',
        'Tra nguồn đất, cây giống, điều kiện trồng và sản lượng gỗ sau khi trừ chi phí nước.',
      ],
    ],
    check: 'So công thức từng cấp với tổng quy đổi. Thử nhiều cỡ kiện, kiểm tra không đưa vỏ vào kho.',
    links: [
      ['vat-tu/kien-kin', 'Kiện'],
      ['nong-nghiep', 'Nông nghiệp'],
      ['can-bang', 'Cân bằng'],
    ],
  },
  {
    id: 'phien',
    milestone: '27.12.2026 · DEV',
    title: 'Tài khoản và đồng hồ',
    icon: 'log',
    lead: 'Đăng nhập bằng mã chủ game cấp, chuyển dữ liệu DEV sang PostgreSQL, giữ phiên và mở lại từ màn hình đầu.',
    text: [
      [
        'Điều hành',
        'Thêm ưu tiên nghề, quy tắc dự trữ, ca trực, nghỉ, lạnh và thương tích. Đồng hồ tiếp tục khi đang xem bảng trong game.',
      ],
      [
        'Hải lưu',
        'Bè trôi qua vùng ngẫu nhiên. Vệt bọt bám theo hình sàn. Vật tư đi dọc mạn và trôi mất nếu không kịp lấy.',
      ],
    ],
    check:
      'Mở lại cùng tài khoản, kiểm tra tồn kho và người đang làm. Tạm dừng rồi tiếp tục trôi qua vùng.',
    links: [
      ['phat-trien/tai-lieu/tai-khoan', 'Tài khoản'],
      ['gameplay/bien', 'Hải lưu'],
    ],
  },
  {
    id: 'be',
    milestone: '26.12.2026 · DEV',
    title: 'Bè, kho và nhân vật',
    icon: 'floor',
    lead: 'Đặt nền tảng cho đường đi, thi công từng phần, thu gom theo chuyến và HUD kiểu RPG.',
    text: [
      [
        'Trên bè',
        'Kho mái ván chiếm 2×2, chừa lối đi. Model xây lắp theo vật tư và tiến độ. Hồ sơ thành viên có nhân vật 3D và túi chung bốn ô.',
      ],
      [
        'Dưới nước',
        'Chia hoạt ảnh theo hành động. Lưới mềm dành riêng cho chuyến vớt dưới nước. Nâng chất lượng năm cảnh biển và vật liệu gỗ.',
      ],
    ],
    check: 'Thử giao hàng qua lối hẹp, leo qua mạn, thu lưới đúng lúc và chuyển hình thái xây.',
    links: [
      ['phat-trien/tai-lieu/hoat-anh', 'Hoạt ảnh'],
      ['phat-trien/tai-lieu/ban-do', 'Cảnh quan'],
    ],
  },
  {
    id: 'v010',
    milestone: '24.12.2026 · Production',
    title: 'Mốc phát hành v0.1.0',
    icon: 'pennants',
    lead: 'Mốc chơi chính ban đầu. Các thay đổi gắn nhãn DEV được theo dõi riêng cho tới khi chủ dự án chọn phiên bản phát hành.',
    text: [
      [
        'Phân tách',
        'Hành trình và dữ liệu hai môi trường được quản lý độc lập. Sổ tay phát triển chỉ mở ở DEV.',
      ],
      [
        'Phạm vi đối chiếu',
        'Dùng mốc phát hành để so sánh khác biệt. Không dùng danh mục DEV mới để suy ra chi phí hoặc khả năng của bản chơi chính.',
      ],
    ],
    check:
      'Khi phát hành, kiểm tra phiên bản cụ thể, khả năng nâng dữ liệu và các luồng chơi đã được duyệt.',
    links: [['phat-trien/tai-lieu/phat-hanh', 'Quy tắc phát hành']],
  },
]
