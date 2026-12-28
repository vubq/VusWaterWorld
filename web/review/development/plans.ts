import type { Leaf } from './roadmap.ts'

// Newest first. Keep the ID stable so the owner can bookmark a decision.
export type Plan = Leaf & {
  date: string
  status: 'Đang làm' | 'Chờ duyệt' | 'Đã chốt' | 'Đã kiểm chứng' | 'Để sau'
  tracks: string[]
}
export const plans: Plan[] = [
  {
    id: 'cuu-ho-gacha',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['dan-cu', 'rpg'],
    icon: 'team',
    title: 'Cơ chế gặp và chiêu mộ người trôi dạt (Gacha)',
    lead: 'Định kỳ theo dòng chảy +X, một hòn đảo nổi nhỏ hoặc mảnh bè gỗ nhỏ chở người sống sót sẽ trôi ngang mạn bè. Người chơi chạm xem hồ sơ 3D, hạng C/B/A/S, đặc điểm thực và chọn Thu nhận (khi đủ chỗ ở) hoặc Bỏ qua.',
    text: [
      [
        'Căn cứ và nguyên tắc',
        'Giữ bối cảnh Đại Hồng Thủy trên thế giới nước vô tận: không mở khung quay thẻ trừu tượng mà đưa người mới xuất hiện trực tiếp trên mặt biển như vật tư trôi. Giữ luật đã chốt ở phiên 129–131: chỉ được thu nhận khi sức chứa lều đôi đủ cho tổng dân số mới (can_add_residents(1)), không phụ thuộc số người đang ngủ. Không công khai trọng số quay hạng trên HUD người chơi.',
      ],
      [
        'Phương án kênh xuất hiện và đánh đổi',
        'Phương án A (đã chọn): tách luồng người trôi dạt (castaway) độc lập với 12 ô vật tư (objects[0..12]) và dùng nguồn ngẫu nhiên tách khỏi drift_seed vật tư. Đảm bảo không làm giảm lưu lượng ván/dây/nước hay ảnh hưởng lưới đón vật trôi, đồng thời cho phép tốc độ trôi chậm hơn (~14 cm/bước, kéo dài ~85–110 bước) để người chơi đủ thời gian quan sát và quyết định. Phương án B (loại): dùng chung 1 trong 12 ô vật tư — dễ làm hụt tài nguyên sinh tồn và gây xung đột với ưu tiên bơi vớt/lưới mạn.',
      ],
      [
        'Phương án chi phí thu nhận và đánh đổi',
        'Phương án A (đã chọn): thu nhận không tốn nguyên liệu triệu hồi, nhưng bắt buộc còn chỗ ở trống (Lều đôi) và người mới vào bè trong tình trạng hơi đói/khát/mệt từ chuyến trôi dạt, lập tức tạo áp lực thật lên nước uống và khẩu phần mỗi ngày. Phương án B (loại): thu phí vật tư cố định — dễ gây kẹt hoặc làm loãng ý nghĩa kinh tế của chỗ ở và dây chuyền bếp nước.',
      ],
      [
        'Hai cụm trôi 3D đồng bộ chuẩn đồ họa hiện tại',
        'Theo góp ý chủ game, bỏ xuồng cứu sinh (vì game chưa có hệ thuyền) và chỉ giữ hai dạng hợp bối cảnh: (1) Mảnh bè trôi dựng lại hoàn toàn bằng atlas 1024×1024 timber.ts của phiên 114 (ván tàu vát mép 6 thanh so le, 4 phao gỗ dầm nước 18 cạnh bo mượt kèm vân đầu gỗ, dây gai 3 tao, cột cờ tre buộc vải buồm dệt khâu mí phất phơ, hòm đai sắt, bình nhôm và mái chèo), và (2) Đảo nổi nhỏ dựng bằng Surface + shader coastMaterials hai lớp nổi/chìm chuẩn phiên 71 (thềm cát-đá ngầm khúc xạ qua nước biển, tảng đá ven bờ rêu ẩm, bãi cát nhỏ và cây đước rễ chống thả xuống nước kèm tán lá nhiều nhánh). Nhân vật 3D vẫy tay theo đúng diện mạo đã quay và tạo vệt bọt sóng quanh thân đảo/bè.',
      ],
      [
        'Hạng C / B / A / S và đặc điểm có hiệu lực thật',
        'Minh, An, Hải giữ nguyên vai trò khởi đầu. Người mới quay 1 trong 4 hạng C / B / A / S theo trọng số máy chủ (kèm cơ chế bảo hiểm sau chuỗi nhiều lượt C/B để tránh đen kéo dài). Hạng cao hơn đảm bảo cao hơn nghiêm ngặt ở chỉ số nền (traits[0..9] tác động trực tiếp lên tốc độ làm việc Person::rate và sức mang Person::capacity), cấp nghề khởi điểm và hệ số kinh nghiệm (+0% / +15% / +35% / +60% XP trong Game::credit). Mỗi người có 1 đặc điểm thật (9 đặc điểm mới tác động lên lạnh khi bơi, đói, mệt, hồi thể lực, sức mang hoặc tốc độ từng nghề). Tên dùng chữ Latin/Việt đa văn hóa, không trùng người đang có.',
      ],
      [
        'Khả năng mở rộng nhiều cư dân trên Canvas HUD',
        'Nâng trần dân số lên 24, chuyển mảng trust cố định 3 người sang vector động, giữ tương thích ngược bản lưu cũ (định dạng 11 → 12). Bổ sung chân dung SVG procedural đồng bộ với model 3D, thẻ chiêu mộ Hải đồ có nhân vật 3D xoay được, ghim nổi trên biển, và phân trang tại chỗ cho Thành viên, Người hướng dẫn, Công trường và Trạm sản xuất để vùng chạm luôn >= 44×44 px từ 320×640 đến 1440×900.',
      ],
      [
        'Thứ tự thực hiện',
        '1. Mô phỏng Rust (castaway.rs, crew.rs, lifecycle/wellbeing, nâng cấp bản lưu, dev-admin). 2. Model 3D 2 cụm trôi đồng bộ chuẩn phiên 114 & phiên 71 + nhân vật động + bọt nước + picking. 3. Canvas HUD chiêu mộ, chân dung procedural và phân trang nhiều dân. 4. Kiểm thử Rust/Node/Playwright, chụp ảnh xác minh, cập nhật tài liệu, chuẩn bị tài khoản DEV #1 và deploy DEV.',
      ],
    ],
    check:
      'Đã kiểm thử Rust (đơn điệu hạng S > A > B > C, bảo hiểm lượt quay, hiệu lực XP/đặc điểm thật, ràng buộc sức chứa lều đôi, nâng cấp bản lưu định dạng 11→12 và chuyển đổi an toàn kind=2 cũ sang mảnh bè), 47 bài Node, tests/models.py, tests/avatars.py và Playwright WebGL2 trên 1280×800, 390×844, 320×640, 844×390 (2 cụm trôi 3D, thẻ chiêu mộ, khóa khi thiếu lều, thu nhận lên 5 dân, tải lại, phân trang Thành viên/Hướng dẫn/Công trường/Trạm sản xuất và bỏ qua).',
    links: [
      ['phat-trien/lo-trinh/dan-cu', 'Nơi ở và cứu người'],
      ['phat-trien/lo-trinh/rpg', 'Hạng và hồ sơ nhân vật'],
      ['phat-trien/ke-hoach/quy-mo', 'Lều đôi và sức chứa'],
      ['phat-trien/tai-lieu/hud', 'Chuẩn HUD Hải đồ'],
    ],
    sources: [
      'crates/simulation/src/castaway.rs',
      'crates/simulation/src/crew.rs',
      'crates/storage/src/lib.rs',
      'web/src/models/encounters/castawayCraft.ts',
      'web/src/scene/castaway.ts',
      'web/src/ui/canvas/castaway.ts',
    ],
  },
  {
    id: 'ban-tay-ban-chan',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['rpg'],
    icon: 'star',
    title: 'Tay chân mẫu B và tỉ lệ đầu',
    lead: 'Minh, An và Hải dùng tay chân bo mềm theo mẫu B. Đầu thu thêm 5,4% theo mỗi chiều so với phiên 127, giữ nét mặt A và thế đứng. Ảnh trước và sau dùng cùng góc máy, ánh sáng và nhịp thở.',
    text: [
      [
        'Tỉ lệ đầu',
        'Phiên 126 giảm hệ số từ 0,79 xuống 0,76. Phiên 127 giảm tiếp đến 0,74. Phiên 128 thử 0,70 theo yêu cầu chủ game để so tỉ lệ đầu và thân, kiểm tra độ rõ khuôn mặt trên bè. Giữ trục xoay ở y = 0,77 để giữ độ dài cổ. Tóc, mũ, râu, mắt và điểm gắn thu đồng bộ. Đỉnh tóc thấp đi một chút, vai và thân giữ nguyên.',
      ],
      [
        'Bàn tay liền cẳng tay',
        'Mẫu B giữ lòng tay đầy và đầu tay bo tròn. Cổ tay thu nhẹ rồi mở ra liền mạch, không chia ngón. Giữ điểm cầm búa và lưới. Hình dáng tay cố định khi cầm đồ, chưa có động tác co từng ngón.',
      ],
      [
        'Chân trần',
        'Nối vòm chân, gót, mu và cổ chân thành một bề mặt. Mũi tròn rộng và gọn hơn bản cũ, phía trong bàn chân nhấc nhẹ. Gót và phần trước bàn chân có điểm tì riêng. Mũi chân gập theo bước đi.',
      ],
      [
        'Quần áo và giày dép',
        'Giữ bàn chân khi mặc quần dài và khi mang dép. Với giày kín, ẩn phần da nằm trong giày để tránh xuyên. Áo dài tay che cẳng tay đến cổ tay.',
      ],
      [
        'Các phương án đã thử',
        'A thon hơn, đầu tay khum và vòm chân cao hơn. C và D thử bàn tay hình cầu với hai kích cỡ khác nhau, giữ chân cũ. Chủ game chọn B cho dáng đầy và mềm, giữ được đường chuyển từ cổ tay sang bàn tay.',
      ],
    ],
    check:
      'Đã so đầu 0,70 với 0,74 trên ba người, kiểm tra mũ và râu khi xoay. Đã kiểm tra chân trụ, độ gập ở mũi, tay liền khối, trang phục và vòng xuất nhập GLB trên bộ mẫu. Xem ba người ở góc thẳng, nghiêng, trên bè và lúc cầm búa, đi, bơi. Khung hình điện thoại được giả lập trong trình duyệt.',
    links: [
      ['phat-trien/ke-hoach/net-mat', 'Nét mặt A'],
      ['phat-trien/ke-hoach/ti-le-nhan-vat', 'Thế đứng'],
      ['phat-trien/tai-lieu/hoat-anh', 'Model và hoạt ảnh'],
    ],
    sources: [
      'web/src/models/characters/body.ts',
      'web/src/models/characters/rig.ts',
      'web/src/models/characters/sculpt.ts',
      'tests/avatars.ts',
      'docs/avatars.md',
    ],
  },
  {
    id: 'net-mat',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['rpg'],
    icon: 'star',
    title: 'Nét mặt tối giản, hơi dễ thương',
    lead: 'Mẫu A đã được chọn cho cả sáu kiểu mặt 3D trên bè và trong hồ sơ. Giữ tỉ lệ đầu, tóc và thân. Mẫu B lưu để đối chiếu.',
    text: [
      [
        'Vì sao đổi nét mặt cũ?',
        'Mắt có mảng nâu và chấm trắng lớn, mũi tròn nhô, má hồng nổi và miệng cười cùng thu hút mắt. Minh và An có vẻ luôn cười với người xem. Mày Hải chụm xuống giữa, ria cong hai bên và bộ râu dày khiến anh có vẻ đang cau có.',
      ],
      [
        'Điểm chung của hai mẫu',
        'Giữ nguyên dáng đầu, nước da, tóc, tai và đường hàm. Bỏ khối mũi nổi, mảng má, tàn nhang và mi cong. Thu đường cười từ 0,064 còn 0,044 đơn vị, giảm độ cong. Hải giữ râu ôm hàm và bỏ ria để miệng đọc rõ hơn.',
      ],
      [
        'A · Mắt bầu dục và mày mảnh',
        'Thu bề ngang mắt từ 0,047 còn 0,032, chiều cao còn 72% và giữ một chấm sáng nhỏ. Mày mảnh và ít xếch. Minh có mắt sáng, An mắt cao hơn và cười nhẹ, Hải có mắt thấp và mày đậm hơn một chút.',
      ],
      [
        'B · Mắt chấm',
        'Bỏ mày và đốm sáng. Dùng một cỡ mắt cho cả ba. Cách này rất gọn, song nét riêng chủ yếu dựa vào tóc và râu. Từ trên bè, hai chấm mắt dễ mất khi thu xa.',
      ],
      [
        'Đã chọn A',
        'Mắt và mày vẫn gợi được tính cách trên gương mặt đơn giản. Giữ điểm sáng cùng khớp mắt để hai phần chớp đồng thời. Giữ tùy chọn ria riêng cho diện mạo khác. Có thể thử nụ cười rõ hơn trong khoảnh khắc vui nếu sau này có hệ cảm xúc.',
      ],
      [
        'Kiểm tra các biến thể',
        'Nét miệng của mẫu thử dễ chìm vào hai màu da sẫm nhất. Tăng tương phản theo màu da và thu ria ở những kiểu có ria để giữ khoảng hở trên miệng. Tóc, mũ, trang phục và chân dung SVG trên HUD giữ nguyên.',
      ],
    ],
    check:
      'Ảnh Minh, An và Hải khớp từng điểm ảnh với bản dựng mẫu A ở chính diện, góc nghiêng và ba mức zoom trên bè khi dùng cùng máy và ánh sáng. Đã xem sáu kiểu mặt, tám màu da, chớp mắt, tóc, râu, cảnh ngày đêm và tư thế bơi. Kiểm tra khớp mắt và vòng xuất nhập GLB đã đạt.',
    links: [
      ['phat-trien/ke-hoach/ti-le-nhan-vat', 'Tỷ lệ đầu và dáng đứng'],
      ['phat-trien/tai-lieu/hoat-anh', 'Model và hoạt ảnh'],
    ],
    sources: [
      'web/src/models/characters/face.ts',
      'web/src/scene/characterStage.ts',
      'tests/avatars.ts',
      'docs/avatars.md',
    ],
  },
  {
    id: 'ti-le-nhan-vat',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['rpg'],
    icon: 'star',
    title: 'Tỷ lệ đầu, cổ và dáng đứng',
    lead: 'Cùng một người trong hồ sơ và trên bè. Giữ nét mặt, tóc, trang phục, dáng thân và kiểm tra riêng phần chân lúc đứng và đi.',
    text: [
      [
        'Quan sát ban đầu',
        'Ở chính diện, đầu gần bằng bề ngang hai vai, cổ lộ rõ thành đoạn thẳng dưới cằm. Khi hai cổ chân nằm ngay dưới khớp háng, gấu quần gần chạm nhau. Lúc chuyển trọng tâm, hai gối có vẻ khép vào trong.',
      ],
      [
        'Trình tự đối chiếu',
        'Chụp góc cố định. Thu đầu cùng tóc và hạ khớp xoay, kiểm tra cằm sát cổ áo. Mở thế đứng từ hông rồi kiểm tra đế chân, bước đi và tư thế cúi xây. So lại ở góc chơi.',
      ],
      [
        'Đầu và cổ ở phiên 121',
        'Thu đồng bộ đầu, tóc, râu và mũ từ hệ số 0,875 xuống 0,79, nhỏ hơn khoảng 9,7% mỗi chiều. Hạ khớp đầu 0,02 đơn vị để rút ngắn phần cổ lộ ra. Nếu chỉ thu đầu quanh khớp cũ, khoảng hở dưới cằm vẫn lớn. Mẫu thử đầu tiên dùng 0,8 và hạ 0,023 khiến râu Hải gần sát cổ áo.',
      ],
      [
        'Điều chỉnh từ phiên 126 đến 128',
        'Giảm hệ số đầu từ 0,79 qua các mức 0,76 và 0,74 xuống 0,70, giữ nét mặt A và vị trí khớp cổ. Ảnh mới nằm trong mục tay chân B.',
      ],
      [
        'Nét mặt và chiều cao',
        'Giữ mắt, nét mặt và tỉ lệ thân để nhận ra từng người khi thu nhỏ. Đỉnh tóc thấp đi một chút. Kéo dài thân để bù chiều cao sẽ làm thay đổi vị trí vai, quần áo và tay cầm đạo cụ.',
      ],
      [
        'Thế đứng trên ván',
        'Mở mỗi chân 0,035 đơn vị từ khớp háng. Mẫu 0,043 hơi dạng. Chỉ xoay bàn chân sẽ giữ hai đầu gối quá gần nhau. Mũi chân mở gần 7 độ, một chân nhích trước và chân kia lùi nhẹ theo bên trụ. Giữ bàn chân tại chỗ khi người đổi trọng tâm.',
      ],
      [
        'Di chuyển và làm việc',
        'Giảm dần độ mở và độ lệch khi chuyển sang đi, giữ độ dài bước. Khi xây vẫn có chân trước chân sau theo động tác gõ. Bỏ dần góc bù của bàn chân khi đạp nước để tránh bàn chân vặn theo tư thế đứng.',
      ],
    ],
    check:
      'Đã kiểm tra hai giới và bốn dáng mỗi giới, chân trụ trong 60 giây hoạt ảnh, chu kỳ đi, cúi xây, mẫu GLB và ảnh góc chơi trên máy tính cùng khung hình di động giả lập. Ảnh tại đây là mốc phiên 121. Xem tỉ lệ hiện tại tại mục tay chân mẫu B.',
    links: [
      ['phat-trien/tai-lieu/hoat-anh', 'Khung xương và hoạt ảnh'],
      ['phat-trien/ke-hoach/net-mat', 'Nét mặt A đã chọn'],
      ['phat-trien/ke-hoach/ban-tay-ban-chan', 'Tay chân B và đầu thu thêm 3,8%'],
    ],
    sources: [
      'docs/avatars.md',
      'web/src/models/characters/rig.ts',
      'web/src/models/characters/motion.ts',
      'web/src/models/characters/animation/walk.ts',
      'web/src/models/characters/animation/swim.ts',
      'tests/animation.ts',
    ],
  },
  {
    id: 'hieu-nang-60',
    date: '2026-12-28',
    status: 'Để sau',
    tracks: ['be', 'bien'],
    icon: 'floor',
    title: 'Mục tiêu 60 FPS trên bè và ngoài biển',
    lead: 'Đã đo thử cục bộ trên bản game 0f64f58. Đề xuất vẽ biển sau bè để tránh tính màu nước ở những điểm bị gỗ che. Bản chơi DEV chưa đổi.',
    text: [
      [
        'Ngân sách 16,67 ms',
        'Mỗi giây có 60 khung thì mỗi khung cách nhau khoảng 16,67 ms. Ở 37 FPS, khoảng cách này gần 27 ms. Cần giảm khoảng 10 ms. Đo nhịp trình duyệt và thời gian GPU riêng vì hai phần có thể chạy song song.',
      ],
      [
        'Cách đo',
        'Chrome chạy không cửa sổ, WebGL2 qua ANGLE trên Intel UHD CML GT2, 1280×800, ba người và một kho, tốc độ 1×. Dữ liệu PostgreSQL tạm. So sánh các lượt ngắn cùng bố trí và góc nhìn, khóa tỉ lệ điểm ảnh, bật khử răng cưa. Đọc bộ đếm thời gian GPU bất đồng bộ và bỏ mẫu mất đồng bộ.',
      ],
      [
        'Bè 41×41 ở góc chơi mặc định',
        'Cách vẽ hiện tại đạt 37,1–39,4 FPS. Khi vẽ mặt nước sau các vật thể đặc, hai lần thử đạt 60,0 FPS. Trung vị thời gian GPU giảm từ 19,76–20,04 xuống 7,69–8,12 ms. Khoảng cách khung hình phân vị 95 còn 17,3–17,6 ms. Không đổi độ phân giải hoặc bỏ sóng.',
      ],
      [
        'Bè 5×5 và góc toàn cảnh',
        'Với bè đầu tiên, đổi thứ tự nâng 46,1–47,6 lên 48,3–49,3 FPS. Với bè 41×41 thu xa, từ 35,2–35,4 lên 45,4–45,5 FPS. Hai cảnh còn nhiều nước nhìn thấy. Chỉ đổi thứ tự chưa đủ.',
      ],
      [
        'Thử giảm số điểm ảnh',
        'Kết hợp thứ tự mới với tỉ lệ 0,75 mỗi chiều đưa cảnh 5×5 lên 59,6 FPS và toàn cảnh 41×41 lên 59,8 FPS. Phân vị 95 tương ứng 17,5 và 19,2 ms. Thử nghiệm này vẽ toàn canvas ở 960×600 rồi phóng lên. Chữ và đường nét có thể mờ. Chưa đề xuất đặt cố định tỉ lệ này.',
      ],
      [
        'Chất lượng hình ảnh',
        'Khi chỉ đổi thứ tự vẽ, so ba cặp khung trước HUD cho mỗi cảnh 1280×800. Hai góc bè 41×41 trùng từng điểm ảnh, bè 5×5 có 2–3 điểm ảnh khác mỗi khung. Trong một thử nghiệm khác trên bè nhỏ, bỏ khử răng cưa đa mẫu và đổi thứ tự cho 58,8 FPS nhưng dễ lộ cạnh răng cưa. Giữ khử răng cưa khi thử thay đổi đầu tiên.',
      ],
      [
        'Mô phỏng và các lớp khác',
        'Đo riêng 960 bước mỗi cỡ, gồm Rust và dự báo vật trôi, chưa tính lưu trữ và mạng. Trung vị lần lượt 0,016 / 0,113 / 0,443 ms với bè 5×5 / 21×21 / 41×41. Tắt từng phần HUD, lượt phản chiếu và khúc xạ, hoặc bóng trên bè 41×41 vẫn chỉ đạt khoảng 37–39 FPS. Bỏ mặt nước khi chẩn đoán đạt gần 60. Ưu tiên mặt nước trước.',
      ],
      [
        '1 · Giảm phần nước bị che',
        'Thử đặt renderOrder của mặt biển bằng 1 trong nhóm vật thể đặc, sau các vật thể đặc mặc định. Giữ kiểm tra độ sâu, vật liệu, lớp trong suốt và HUD. Kiểm tra phao, chân người bơi, lưới, khe giữa ván và phản chiếu khi xoay máy.',
      ],
      [
        '2 · Khi nhìn thấy nhiều biển',
        'Đo riêng chi phí sóng, bọt, lấy mẫu chi tiết và quang học. Ưu tiên giảm mẫu xa bè, giữ bọt tiếp xúc và sóng sát mạn. Nếu vẫn quá tải, thử giảm riêng độ phân giải cảnh 3D và ghép HUD ở độ phân giải gốc. Kiểm tra biên che khuất, chính xác khi chạm và độ nét.',
      ],
      [
        '3 · Điều chỉnh theo máy',
        'Hiện chỉ hạ tỉ lệ khi dưới 36 FPS, có sàn 1× trên PC thông thường và nâng khi vượt 56. Đề xuất thử điều chỉnh theo thời gian khung, chừa khoảng dự phòng, đợi tải ổn định mới tăng lại để tránh thay đổi độ nét liên tục. Không đổi tốc độ chạy game hoặc tần suất xử lý NPC.',
      ],
    ],
    check:
      'Tạm gác theo yêu cầu của chủ game. Khi tiếp tục, đo lại ít nhất ba lượt 60 giây mỗi cảnh sau khi làm nóng, đánh giá FPS, phân vị 95 và 99, khung trên 33 ms, độ nét và nhiệt trên thiết bị thật. Thử cảnh mưa, xoay, zoom, vùng có cây và bè có nhiều trạm. Đạt trung bình gần 60 trong thử ngắn chưa đảm bảo ổn định trên mọi máy.',
    links: [
      ['phat-trien/ke-hoach/mo-rong-be', 'Mở rộng bè'],
      ['phat-trien/tai-lieu/kiem-thu', 'Cách kiểm thử'],
    ],
    sources: [
      'docs/testing.md',
      'web/src/scene/world.ts',
      'web/src/terrain/ocean/surface.ts',
      'web/src/terrain/ocean/water.frag.glsl',
      'web/src/render/viewport.ts',
      'web/src/render/loop.ts',
      'tests/expansion.py',
    ],
  },
  {
    id: 'mo-rong-be',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['be', 'thi-cong', 'dan-cu', 'dieu-phoi', 'bien', 'luoi'],
    icon: 'floor',
    title: 'Mở rộng bè và xây thêm tầng',
    lead: 'Đã mở rộng sàn trên DEV. Tối đa 1.681 ô gồm 25 ô lõi và cả sàn đang xây. Tọa độ mỗi trục từ −40 đến 40, cho phép làm bè dài hay lệch tâm. Đã có lều đôi trên sàn chính. Chưa có tầng trên.',
    text: [
      [
        'Phạm vi đã chốt',
        'Chỉ nhà ở cấp sức chứa dân cư. Lều đôi là mẫu nhà đầu tiên trên DEV. Số giường quyết định chỗ ở. Một tầng trống không tự tăng dân số. Giường tầng là đồ trong nhà. Cấp vật liệu quyết định chất lượng từng ô sàn, còn tầng là vị trí theo chiều cao.',
      ],
      [
        'Vì sao cần thay giới hạn',
        'Giới hạn cũ 11×11 khiến bè dài 7×17 chỉ có 119 ô vẫn bị chặn. Hiện có thể ghép 41×41 hoặc 21×80 nếu còn đủ diện tích và nằm trong biên an toàn. Đây là ngân sách kỹ thuật thử nghiệm, áp dụng từ đầu.',
      ],
      [
        'Lựa chọn và đánh đổi',
        'Chỉ tăng cạnh khung lên 21 ô vẫn bó hướng. Nay hình ngắm đi theo biên sàn thật, máy chủ kiểm tra từng lệnh. Giới hạn tổng số ô giúp kiểm soát tải trên điện thoại. Cần đo lại với nhiều trạm và cư dân trước khi tăng tiếp.',
      ],
      [
        '1 · Làm an toàn trên bè hiện tại',
        'Giữ mã 0–120 để không mất chuyến giao đã lưu. Ô (0,6) có mã 3407, tách khỏi (1,−5) có mã 66. Dành vùng mã riêng theo tầng, hiện chỉ sử dụng tầng gốc. Chỉ mục tìm đường chia cụm 16×16 kể cả tọa độ âm. Giữ JSON 11.',
      ],
      [
        '2 · Mở sàn theo bốn hướng',
        'Mỗi ô sàn nổi cần một cạnh chung với sàn đã xong, 4 ván tàu, 1 dây dù và 20 công. Tính chỗ từ lúc đặt, hủy thì giải phóng. Trạm xây trên nền có sẵn không tốn thêm hạn mức. Thợ chờ khi có người đang bơi ngay tại vị trí ghép.',
      ],
      [
        'Mặt nước và lối về',
        'Luồng vào nằm trước mũi bè, vùng trôi trải theo hai mạn, hàng qua đuôi sẽ mất. Các hàng và cột cho biết lối lên sàn. Tính cả ô đang xây khi giữ lối thông ra biển cho nồi và giá câu. Kiểm tra khoảng nước của lưới theo hai ô ngoài mạn.',
      ],
      [
        '3 · Quan sát và di chuyển trên bè lớn',
        'Kéo chuột phải hoặc giữ Shift khi kéo chuột trái. Điện thoại kéo hai ngón cùng chiều hoặc chụm để xem toàn cảnh. Kéo một ngón để xoay. Chạm người trên bè lớn để theo dõi, kéo dịch tâm để dừng, đặt lại camera để về giữa bè gốc.',
      ],
      [
        'Thử tải sàn trên DEV',
        'Chrome trên máy phát triển, ba người và một kho. Mẫu 41×41 ở 1280×800 từ 19 lên 39 khung/giây khi giảm chi tiết theo mức zoom. Mẫu cuối ở 390×844 đạt 36 và 844×390 đạt 38. Với 21×21 lần lượt là 37, 35 và 38. Đây là từng lần đọc, có thể dao động. Cả ba dùng cùng máy, chưa đo trên điện thoại thật. Chưa đạt mục tiêu 60 khung/giây trên PC.',
      ],
      [
        '4 · Gác 3×3 đầu tiên · dự kiến',
        'Thử hai mặt sàn gồm boong sát nước và một gác. Dựng trên chín ô nền liền, chừa lối ở cả hai đầu thang và chiều cao thông thủy. Bốn cột ở góc, có va chạm ngay tại chân cột. Cầu thang chiếm 1×2 ở boong dưới và ô thông tầng tương ứng. Bảy ô lát được ở trên đủ cho một nhà 2×2 cùng ba ô đi lại. Hai ô dưới thang mất công dụng cũ. Kiểm tra cột, cửa và lối đi trước khi cho đặt.',
      ],
      [
        'Dự toán gác thử',
        'Khung bốn cột và giằng dùng 8 ván tàu, 4 dây dù, 40 công. Cầu thang dùng 4 ván, 2 dây và 2 ống tre cho tay vịn, 28 công. Mỗi ô sàn trên dùng 3 ván, 1 dây, 14 công vì không có phao. Tổng gác 33 ván, 13 dây, 2 tre và 166 công. Thêm lều đôi hết 37 ván, 15 dây, 2 tre, 2 vải buồm và 190 công, chưa tính sàn dưới và di chuyển.',
      ],
      [
        'Vật liệu và trình tự dựng',
        'Ván, dây, vải buồm vớt ở cả năm vùng. Tre ở Biển Lặng, Rừng Chìm và Vườn Rong. Hoặc tháo hai bó tre buộc ở bàn tháo dỡ, nghề Chế tác, 12 công lấy hai tre và hai dây. Khi đã có bàn, riêng gác theo cách này tốn 33 ván, 11 dây, 2 bó tre và 178 công. Nếu phải dựng bàn, thêm 4 ván, 2 dây, 24 công. Xây dựng tại chỗ, không cần đồ cầm riêng, không sinh phụ phẩm. NPC lắp khung, thang, chiếu nghỉ rồi sàn theo tiến độ. Trừ dần vật tư, phần chưa an toàn chưa được sử dụng.',
      ],
      [
        'Công trình theo tầng',
        'Thử trước với nhà ở trên gác. Lưới mạn, giá câu, nồi lấy nước biển và lối xuống bơi cần tiếp xúc biển ở tầng gốc. Kho và trạm nặng giữ ở dưới trong lần thử đầu. Tính tải theo vùng đỡ và giới hạn vươn ra khi mở các tầng sau. Chưa chốt sức chịu tải, độ bền, bão hoặc phá hủy.',
      ],
      [
        'Đường đi giữa các tầng',
        'Hai vị trí cùng x,z khác tầng phải được nhận diện riêng. NPC đến chân thang, lên xuống từng bậc, tránh nhau rồi đi tiếp. Chọn kho theo đường đi thực qua thang. Không đi xuyên nhà. Khi dời, hủy hoặc tháo, chặn việc cắt đường duy nhất, rút cột còn chịu lực hoặc để người và hàng mắc kẹt. Dỡ từ trên xuống. Cần thử đổi việc, ngủ, cứu hộ và giao hàng giữa đường.',
      ],
      [
        '5 · Điều khiển tầng và mở rộng tiếp',
        'Chọn tầng bằng biểu tượng lên xuống kèm số tầng. Ẩn phần che phía trên và loại nó khỏi thao tác chọn, nhãn, bóng giả và hình ngắm. Giữ mô phỏng mọi tầng. Thử mái cắt khi xem nhà và theo NPC lên thang. Chỉ thử thêm tầng tiếp theo sau khi đo hai tầng ổn định và duyệt tải trọng.',
      ],
      [
        'Dữ liệu và kiểm chứng',
        'Tải bản sao dữ liệu định dạng 11 vào tầng gốc, giữ tọa độ, lệnh, vật tư đang vận chuyển, trạm xoay và công trình dở. Khi đổi cấu trúc lưu phải tăng phiên bản, thử lưu và đọc lại. Đo kích thước phản hồi, thời gian lưu, tìm đường, CPU, GPU và bộ nhớ trên PC và điện thoại. Mục tiêu thử là 60 khung/giây trên PC và 30 trên điện thoại với chất lượng phù hợp, chưa phải kết quả đo.',
      ],
      [
        'Điểm chờ duyệt',
        'Chờ duyệt gác, cầu thang, chi phí và sức chịu tải. Đo thêm trên thiết bị di động thật và bè có nhiều trạm. Hiện thay đổi bố trí vẫn dựng lại các lô mô hình và máy chủ vẫn gửi đầy đủ trạng thái.',
      ],
    ],
    check:
      'Đã kiểm tra đặt qua biên, tải lại công trường, vận chuyển tới ô thứ 17 cả bốn phía, bơi về mạn và chặn tháo cầu. Thử bè ghép kín 21×21 và 41×41 trên Chrome ở 1280×800, 390×844 và 844×390. Chỉ phần sàn nổi đã chạy. Các con số của gác và nhà là dự toán.',
    links: [
      ['phat-trien/ke-hoach/hieu-nang-60', 'Đo và tối ưu 60 FPS'],
      ['gameplay/tram/0', 'Sàn hiện tại'],
      ['cong-trinh/floor', 'Vật liệu sàn'],
      ['phat-trien/ke-hoach/quy-mo', 'Nhà ở và số giường'],
      ['phat-trien/tai-lieu/cong-trinh', 'Quy ước xây dựng'],
      ['phat-trien/ke-hoach/theo-dong', 'Vật trôi theo bè'],
    ],
    sources: [
      'docs/development.md',
      'docs/roadmap.md',
      'docs/design/so-tay.md',
      'web/review/development/decks.ts',
      'tests/expansion.py',
      'crates/simulation/src/construction.rs',
      'crates/simulation/src/current.rs',
      'crates/simulation/src/refit.rs',
      'crates/simulation/src/salvage.rs',
      'crates/simulation/src/scoop.rs',
      'crates/simulation/src/tasks.rs',
      'crates/storage/src/lib.rs',
      'web/src/game/placement.ts',
      'web/src/game/sites.ts',
      'web/src/scene/construction.ts',
      'web/src/input/picking.ts',
      'web/src/render/viewport.ts',
      'web/src/terrain/ocean/hull.ts',
    ],
  },
  {
    id: 'quy-mo',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['dan-cu', 'be', 'dieu-phoi', 'rpg'],
    icon: 'shelter',
    title: 'Chỗ ở và sức chứa dân cư',
    lead: 'DEV có lều đôi 2×2, hai người ngủ cùng lúc và giảm mệt nhanh hơn 10%. Chỉ số dân số trên tổng sức chứa hiển thị trực tiếp trên thanh tổng quát trên cùng của HUD chính, còn chạm lều chỉ xem người đang ngủ bên trong. Model lều đôi và hình vẽ Hải đồ được dựng lại đồng bộ với chất liệu gỗ tàu, dây gai và vải buồm của phiên 114.',
    text: [
      [
        'Trên bè hiện tại',
        'Thanh tổng quát trên cùng của HUD chính luôn hiện dân số còn sống chia cho tổng sức chứa chỗ ở ngay cạnh năm vật tư thiết yếu, không cần bấm vào từng lều mới xem được. Ba người khởi đầu thấy 3/0. Xây xong một lều thành 3/2, hai lều thành 3/4. Khi cả ba đi làm, hai lều đều trống và chỉ số vẫn là 3/4. Chạm ô dân số mở ngay danh sách Thành viên.',
      ],
      [
        'Đồng bộ model lều đôi và HUD · phiên 131',
        'Bản đầu của lều đôi vẽ mái bằng tam giác màu phẳng chưa ánh xạ vân vải, vòng buộc đòn nóc bằng khối trụ trơn và đưa nhãn Dân số vào chân cửa sổ chi tiết lều khiến người chơi phải mở nhà hoặc dò huy hiệu nhỏ ở thanh nút dưới. Phiên 131 bổ sung vùng vải buồm dệt sờn muối có đường may gập đôi và ánh sợi mờ vào cùng atlas 1024×1024 của timber.ts, dựng lại dầm kê gỗ dầm nước, hai sạp ván tàu có thớ cắt đầu gỗ, khung chữ A vát ngọn chằng dây gai 3 tao, cọc neo căng dây chằng, mái vải buồm bốn khổ khâu dọc võng mượt theo pháp tuyến liên tục có sọc nâu đỏ hàng hải kèm dây thu buồm, rèm cửa vén buộc hai đầu cùng đệm gối vải gấp bên trong, đồng thời bổ sung bản vẽ nét mực tentPlan.ts trong Xây dựng → Kết cấu.',
      ],
      [
        'Dân số và chỗ ngủ dùng chung',
        'Chủ game chốt ngày 28/12. Bỏ gán lều cố định vì người làm việc ngoài bè vẫn tính vào dân số nhưng không chiếm giường. Tách chỉ số dân số chung trên thanh HUD trên cùng khỏi số người đang ngủ trong từng lều, kiểm tra lúc vào và rời lều, thử tranh chỗ cuối và tải lại dữ liệu cũ. Khi có nhận người hay sinh con, phải đủ sức chứa cho cả số người tăng thêm.',
      ],
      [
        'Nghỉ và ngủ',
        'Khi mệt hoặc hết ca, NPC giao hết hàng rồi tìm lối ngắn tới lều còn trống. Chỉ khi vào mới chiếm chỗ và khuất sau rèm. Nếu có người vào trước, NPC tìm lều khác hoặc ngủ gần kho. Người thức dậy trả chỗ ngay. Chạm lều xem số đang ngủ và chân dung của họ. Chạm chân dung để xem nhân vật rồi quay lại bằng nút lùi.',
      ],
      [
        'Đặt lều và giữ lối đi',
        'Xây dựng → Kết cấu → Lều đôi → Đặt xây. Xoay 90° để đổi hướng hai cửa. Chừa một ô đi được ở ít nhất một đầu. Các ô đi bộ phải nối liền và có đường đến kho cùng các trạm. Bè cũ đã kín lối có thể cần nới sàn hoặc dời trạm trước.',
      ],
      [
        'Quyết định thiết kế',
        'Hai cửa đối diện giúp lều sát mạn vẫn có lối vào. Sạp thấp, mái vải buồm viền nâu đỏ và dây thừng phân biệt lều với kho lợp ván. Chỉ lưu vị trí lều trong lúc ngủ và phần lẻ hồi mệt. Đọc dữ liệu cũ sẽ bỏ phân nhà của người đang ở ngoài.',
      ],
      [
        'Lều đôi · 2×2',
        'Bốn ván tàu làm khung và sạp thấp, hai dây dù chằng, hai vải buồm làm mái và chỗ nằm. Mỗi lều 24 công xây, hai người ngủ cùng lúc, tăng 10% tốc độ giảm mệt. Hai lều cần 8 ván, 4 dây, 4 vải và 48 công. Với kho ban đầu chưa tiêu gì còn thiếu 1 dây và 4 vải. Ưu tiên nước và thức ăn trước nếu thiếu vật liệu.',
      ],
      [
        'Đề xuất nhà gỗ đôi · giữ hai chỗ',
        'Cải tạo ngay trên lều, thêm 8 ván, 3 dây, 1 vải và 40 công cho vách, mái, hai giường có rèm. Từ đầu hết 12 ván, 5 dây, 3 vải và 64 công. Thử tăng 25% tốc độ giảm mệt. Giữ dạng này khi ưu tiên hồi phục và sự riêng tư.',
      ],
      [
        'Đề xuất giường tầng · tùy chọn bốn chỗ',
        'Thêm 6 ván, 4 dây, 2 vải, 2 ống tre làm giằng và thang, 48 công. Hai cặp giường tầng trên đúng 2×2. Từ đầu hết 18 ván, 9 dây, 5 vải, 2 tre và 112 công. Thử tăng 15% tốc độ giảm mệt vì ở đông hơn. So với hai lều, tiết kiệm bốn ô nhưng mất thêm 10 ván, 5 dây, 1 vải, 2 tre và 64 công trên sàn có sẵn.',
      ],
      [
        'Lấy vật tư và dựng nhà',
        'Ván, dây và vải buồm vớt được ở cả năm vùng. Tre có ở Biển Lặng, Rừng Chìm, Vườn Rong. Có thể tháo một bó tre buộc ở mọi vùng để được một ống tre và một dây. Mỗi lần tháo tốn 6 công Chế tác ở bàn tháo dỡ. Nếu dùng hai bó thay cho hai tre và hai dây, tổng nhà tầng là 18 ván, 7 dây, 5 vải, 2 bó và 124 công khi đã có bàn. Dựng thêm bàn từ đầu cần 4 ván, 2 dây và 24 công xây. Các tổng trên tính từ vật tư rời. Không cần công cụ rời, bản vẽ hiếm hay ngày mở khóa. Thợ Xây dựng làm tại chỗ, trừ dần vật liệu theo khung, sạp, mái rồi hoàn thiện. Không có sản phẩm phụ.',
      ],
      [
        'Ví dụ đặt trên bè 5×5',
        'Giữ kho 2×2 ở vị trí gốc, chưa tính trạm khác. Thử mọi vị trí nhà vuông, yêu cầu mọi ô trống thông nhau theo cạnh và mỗi nhà cùng kho đều kề lối đi. Có bốn cách đặt hai lều và không có cách đặt ba lều trên sàn ban đầu. Mở thêm hai ô ở mạn phải như sơ đồ sẽ đủ. Tổng ba lều và hai sàn là 20 ván, 8 dây, 6 vải và 112 công. Đây là một cách bố trí, không phải điều kiện mở khóa.',
      ],
      [
        'Sáu người trên bè ban đầu',
        'Có thể giữ nguyên bè và dùng một lều đôi cùng một nhà giường tầng. Tổng 22 ván, 11 dây, 7 vải, 2 tre và 136 công. So với ba lều trên bè mở thêm hai ô, cách này để lại thêm hai ô trống trên sàn và ít nhà phải đi vòng hơn. Đổi lại nhiều người sẽ cùng mất chỗ nếu một mái nhà hỏng.',
      ],
      [
        'Có nhà vẫn cần người kiếm ăn',
        'Tính dự trữ một ngày cho sáu người lớn theo định mức DEV là 12 khẩu phần và 18 bình nước. Nếu tự làm hết từ cá, nước biển, vỏ bình và cành, cần 624 công, trong đó câu cá chiếm 312 trên 320 công của một ca tiêu chuẩn. Chưa tính đường đi, nghỉ và vớt vật tư. Đề nghị chỉ cảnh báo khi nhận người nếu thức ăn hoặc nước sắp thiếu. Giữ sức chứa nhà làm giới hạn rõ ràng vì lượng dự trữ thay đổi từng bữa.',
      ],
      [
        'Dời nhà trên DEV và dự kiến xử lý sự cố',
        'Lều chưa xây xong, đang chuyển hoặc đang tháo không cấp chỗ. Người trong lều ra ngoài và có thể tìm chỗ khác. Hoàn tất di chuyển hoặc hủy sửa sẽ khôi phục sức chứa. Dù thiếu nhà vẫn giữ nguyên dân số. Dự kiến áp dụng cùng quy tắc cho nhà bị hỏng.',
      ],
      [
        'Khi cứu người hoặc có em bé',
        'Điều kiện đã chốt cho cả hai nguồn tăng dân là số người hiện có cộng số người sắp thêm không vượt sức chứa. Lều vắng ban ngày không tạo thêm suất. Khi phát triển hai hệ này, cần tính cả các suất chờ trong cùng lần kiểm tra để tránh vượt giới hạn. Luật cứu hộ, tuổi và sinh sản sẽ thiết kế riêng.',
      ],
      [
        'Thử cân bằng',
        'Ví dụ cần giảm 70 điểm mệt, ngủ sàn mất 70 bước. Tích lũy phần lẻ cho từng người thì lều đôi khoảng 64, nhà gỗ 56, nhà tầng 61 bước. Đây là tốc độ hồi phục, người hết ca vẫn nghỉ theo lịch. Không giảm hồi phục hiện có để ép xây nhà. Hiện ngủ đã làm giảm lạnh khi mưa. Tác dụng cách nhiệt cần thử riêng với thời tiết.',
      ],
      [
        'Thứ tự triển khai và phần để sau',
        'Đã chốt lều dùng chung, ngủ tạm gần kho và ẩn người khi đã vào lều. Tách sức chứa ở máy chủ trước, đồng bộ HUD và kiểm tra dữ liệu cũ. Sau đó đo hai hướng cải tạo, thời gian chờ kho, khả năng nuôi nhóm và chi phí vẽ trên điện thoại. Chưa chốt nâng cấp, khách cứu hộ, tuổi, điểm hạng và giới hạn mô phỏng.',
      ],
    ],
    check:
      'Đã kiểm tra 3/0, 3/2, 3/4, lều trống, tranh chỗ cuối, trả chỗ khi dậy, đọc dữ liệu cũ, tải lại khi xây dở và đang ngủ, chặn cửa, dời và tháo lều. Sau 10 bước ngủ, người ở lều giảm 11 điểm mệt, người ngủ tạm giảm 10. Đã kiểm tra ảnh, chân dung và nút lùi trên máy tính, màn dọc và ngang giả lập. Cần thử thiết bị thật và đo lại khi tăng dân số.',
    links: [
      ['gameplay/tram/11', 'Lều đôi trên DEV'],
      ['phat-trien/ke-hoach/dong-bo-do-hoa', 'Đồng bộ model bè và trạm'],
      ['cong-trinh/dwelling', 'Chi phí nhà ở'],
      ['phat-trien/ke-hoach/mo-rong-be', 'Nới bè và thêm tầng'],
      ['gameplay/du-tru', 'Tính dự trữ'],
      ['gameplay/doi', 'Sinh hoạt hiện tại'],
      ['phat-trien/tai-lieu/npc', 'Điều phối NPC'],
    ],
    sources: [
      'docs/crew-design.md',
      'docs/roadmap.md',
      'docs/materials.md',
      'web/review/catalog.ts',
      'web/review/development/housing.ts',
      'web/review/provisions.ts',
      'crates/simulation/src/housing.rs',
      'web/src/models/construction/timber.ts',
      'web/src/models/buildings/tent.ts',
      'web/src/ui/assets/tentPlan.ts',
      'web/src/ui/canvas/deck.ts',
      'web/src/ui/canvas/housing.ts',
      'tests/housing.py',
      'crates/simulation/src/wellbeing.rs',
      'crates/simulation/src/refit.rs',
    ],
  },
  {
    id: 'dong-bo-do-hoa',
    date: '2026-12-28',
    status: 'Đã kiểm chứng',
    tracks: ['be', 'thi-cong', 'luoi', 'bien', 'kien'],
    icon: 'build',
    title: 'Nâng cấp đồng bộ toàn bộ model bè, công trình, vật tư và kiện nổi',
    lead: 'Dựng lại và nâng cấp toàn bộ model 3D hiện có (trừ nhân vật được tách làm đợt riêng) để xóa hẳn cảm giác đồ chơi trên bè mở rộng, trạm sản xuất, vật tư và kiện nổi. Chạm vào từng ảnh để đối chiếu kích thước gốc 1280×800.',
    text: [
      [
        'Nhân vật · 28.12.2026',
        'Giữ diện mạo và ánh sáng khung nhân vật của phiên 114 theo quyết định của chủ dự án. Bản thử thay đổi nhân vật đã được rút. Đối chiếu bản dựng game với phiên 114 và kiểm tra khớp, trang phục, hoạt ảnh cùng vòng xuất và nạp GLB. Giữ nguyên nâng cấp bè, công trình, vật tư và dữ liệu đang chơi.',
      ],
      [
        'Phạm vi chủ dự án chốt',
        'Giữ nguyên model nhân vật 3D hiện tại để làm riêng ở đợt sau. Rà soát và nâng cấp toàn bộ các nhóm model còn lại gồm sàn và phao bè, Kho đồ Cấp 1, kệ nâng cấp kho, 6 công trình thiết bị, cọc quây và búa thi công, 21 vật tư cùng 4 cỡ kiện kín trên biển, đồng thời đồng bộ bóng tiếp xúc, bọt phao lưới, ánh lửa đêm và hình minh họa trong HUD.',
      ],
      [
        '1 · Pháp tuyến mượt chọn lọc và atlas vật liệu 1024×1024',
        'Chuyển bộ dựng geometry.ts sang giữ pháp tuyến analytic theo từng khối, kết hợp hộp vát mép và mặt tròn xoay mượt để mặt ván giữ cạnh sắc nhưng trụ, ống dẫn, nồi đun và dây chằng bo tròn tự nhiên. Mở rộng atlas xây dựng timber.ts lên 1024×1024 trong cùng một lượt vẽ với 8 dải gỗ tàu bạc nắng, dây gai 3 tao có chiều sâu sợi, thớ cắt đầu gỗ bất đối xứng có tia tủy, nhôm xước rỗ muối, sắt rèn ám khói, vỏ tre, gỗ dầm nước và sợi lưới bện, kèm phản xạ ánh nắng theo từng vùng vật liệu.',
      ],
      [
        '2 · Bè, kho, kệ và 6 công trình thiết bị',
        'Phao mạn bè lên 18 cạnh pháp tuyến liên tục, dầm đỡ dùng thớ gỗ ngâm nước và dây buộc sàn có tiết diện nổi 3 mặt. Dựng lại Bàn ghép tay (khung ép vít gỗ, cữ mặt bàn, tang cuộn dây gai, cặp trục cán nhôm có rãnh), Nồi ngưng tụ (buồng đốt ám muội có khe lửa, trống nồi hợp kim tróc sơn biển, nắp vòm nhôm tán đinh, ống xoắn mượt và bình hứng có khóa vòi), Giá câu (cần tre cong nhiều đốt, guồng gỗ, phao thoi và chì), Bếp kín (thân lò rỉ nhiệt, cửa song sắt lộ than hồng, chảo rèn lõm lòng và cổ ống khói chắn gió), Bàn tháo dỡ (ngàm kẹp, nêm tách, đòn bẩy và bó dây thu hồi) cùng Lưới đón vật trôi (cần tre có đốt, lưới dây tẩm nhựa tối màu có chì chân lưới và phao thoi). Kệ kho, thùng hàng, cọc quây và búa thi công đều áp vân từ cùng atlas.',
      ],
      [
        '3 · 21 vật tư và 4 dáng kiện kín riêng biệt',
        'Bổ sung phản xạ kim loại, giấy bạc, nhựa biển, vảy cá ướt và vệt nước sát mặt biển trên atlas vật tư dùng chung. Dựng lại trọn nhóm vật tư chế tác và thu gom mới gồm tấm nhôm gò chồng đai dây, ống nhôm cuộn đầu loe đồng, bó nhiên liệu chẻ 7 thanh có vỏ và lõi, cá biển thon có vây đuôi chẻ và mắt ánh kim, ván chằng dây khóa chéo, bó cành củi cong tự nhiên, mắt lưới rách phao bấc, phao vướng lưới và bó 5 ống tre có mắt rỗng ruột. Thiết kế riêng 4 loại kiện kín trên biển (kiện nan đóng đai sắt rỉ, thùng bọc góc sơn xanh thép, rương bạt dầu ba đai thép và hòm ngư cụ buộc ba phao lưới), giữ khớp từng centimet bán kính va chạm của máy chủ Rust.',
      ],
      [
        '4 · Bóng tiếp xúc trạm, bọt phao lưới, ánh lửa đêm và HUD',
        'Mở rộng contactShadows.ts sang bóng elip định hướng cho toàn bộ trạm 2×1, 1×1 và kho 2×2, đồng thời chiếu quầng sáng ấm nhẹ trên mặt ván dưới buồng đốt của Bếp kín và Nồi ngưng tụ vào ban đêm trong cùng một lượt vẽ InstancedMesh. Bốn phao ngoài của lưới mạn hoàn thành tạo bọt tiếp xúc trên sóng. Đồng bộ bảng màu gỗ bạc nắng và mái kho hai lớp lệch mí cho hình vẽ Sàn, Kho và 15 biểu tượng SVG của trạm và vật tư trong HUD.',
      ],
      [
        '5 · Kết quả kiểm chứng và hiệu năng trên Intel UHD',
        'Đã vượt qua toàn bộ kiểm thử mốc lắp ráp, khớp màu và UV sàn, hành lang đi bộ quanh kho, lưới nhấp nhô trên sóng, bán kính 21 vật tư và thay thế GLB trong tests/models.py cùng tests/avatars.py. Đo trực tiếp trên Intel UHD ở tỷ lệ điểm ảnh 1 khi tắt giới hạn 60 Hz: bè mở rộng 37 ô đủ trạm, kệ, 2 lưới và 9 vật nổi không HUD đạt 5,53 / 1,58 / 1,42 ms ở 1280×800, 390×844 và 844×390 (44–46 lượt vẽ). Nhờ ngưỡng dịch 2 px cho thẻ phần trăm công trường và biên vòng mưa mềm, cảnh bè mở rộng bật HUD ở 1280×800 giảm từ 8,57 ms xuống 5,07 ms; khi đi qua Rừng Chìm giữ nguyên 54 lượt vẽ ở mức 21,02 ms (~47 khung/giây khi mở hết tán cây, cao hơn ngưỡng thích ứng phân giải 36 khung/giây). Chưa đo trên điện thoại thật.',
      ],
    ],
    check:
      'Chạy npm run check, tests/models.py, tests/avatars.py và tests/smoke_local.py. Đối chiếu ảnh trước và sau trên bè mở rộng 37 ô ở góc mặc định, cận cảnh, mưa, đêm và hai chiều màn hình điện thoại.',
    links: [
      ['phat-trien/ke-hoach/chat-lieu-be', 'Bè khởi đầu phiên 112'],
      ['phat-trien/tai-lieu/ban-do', 'Chuẩn cảnh quan'],
      ['phat-trien/tai-lieu/cong-trinh', 'Quy chuẩn model trạm'],
      ['gameplay/tram/10', 'Lưới mạn hiện tại'],
    ],
    sources: [
      'web/src/render/geometry.ts',
      'web/src/models/construction/timber.ts',
      'web/src/models/construction/rigging.ts',
      'web/src/models/raft/plankTile.ts',
      'web/src/models/raft/floats.ts',
      'web/src/models/buildings/joinery.ts',
      'web/src/models/buildings/storage.ts',
      'web/src/models/buildings/rack.ts',
      'web/src/models/buildings/crafting.ts',
      'web/src/models/buildings/still.ts',
      'web/src/models/buildings/stove.ts',
      'web/src/models/buildings/split.ts',
      'web/src/models/buildings/rod.ts',
      'web/src/models/buildings/scoop.ts',
      'web/src/models/props/parcel.ts',
      'web/src/models/props/salvage/material.ts',
      'web/src/models/props/salvage/crafted.ts',
      'web/src/models/props/salvage/fish.ts',
      'web/src/models/props/salvage/lashed.ts',
      'web/src/models/props/salvage/twig.ts',
      'web/src/models/props/salvage/mesh.ts',
      'web/src/models/props/salvage/reedbundle.ts',
      'web/src/scene/construction.ts',
      'web/src/scene/stationWork.ts',
      'web/src/render/contactShadows.ts',
      'web/src/terrain/ocean/surface.ts',
    ],
  },
  {
    id: 'chat-lieu-be',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['be', 'bien'],
    icon: 'wood',
    title: 'Gỗ tận dụng, ánh sáng và bọt nước',
    lead: 'Bè cấp đầu dùng gỗ bạc nắng, mép sàn ẩm và dây trầm màu. So hai ảnh chụp cùng thời điểm, góc nhìn và vị trí vật tư. Chạm vào ảnh để xem kích thước gốc.',
    text: [
      [
        'Trước khi chỉnh',
        'Đối chiếu ảnh mở đầu ban ngày ở ba chiều rộng 1440, 390 và 844 px với mẫu cảnh quan. Sàn đã có biến thể về chiều dài, góc và vị trí dây. Khi thu nhỏ, mắt vẫn nối các cặp dây màu kem thành đường kẻ xuyên suốt 25 ô. Mái kho đỏ nâu có hai hàng gỗ chồng mí rất ngay ngắn, nhìn xa giống mái ngói của nhà mô hình.',
      ],
      [
        'Bọt và nhân vật ở bản cũ',
        'Bọt trắng ôm gần kín nhiều món nhỏ khiến chúng có vẻ được khoanh riêng trên nước. Nhân vật đầu tròn cũng góp phần tạo cảm giác tí hon, nhưng dáng rõ giúp theo dõi người trên điện thoại. Ảnh tĩnh chỉ cho thấy hình dáng bọt tại thời điểm chụp.',
      ],
      [
        'Hiệu chỉnh trên DEV',
        'Đã thử riêng sàn rồi tới mái và nước. Sợi dây mảnh hơn, gỗ có mảng bạc và đường nứt ở đầu tấm. Mép ẩm bám biên sàn đã ghép, tự đổi khi mở rộng hoặc tháo ô. Mái dùng hai hàng gỗ rộng hẹp khác nhau, tối ở chỗ chồng mí. Ánh trời dịu hơn, bóng sát chân kho và người giúp thấy điểm tựa trên sàn.',
      ],
      [
        'Vật nổi và người',
        'Bọt đứt quãng theo kích thước và hướng xoay của vật trong tầm vớt. Giảm độ rực của vật liệu cùng mặt nước Biển Lặng và Rạn Hồng. Thu đầu nhân vật khoảng 6% so với bản trước, căn lại tóc, mũ và mặt cùng tỷ lệ. Giữ HUD, góc máy, kích thước ô, vùng chọn và luật vớt.',
      ],
      [
        'Kết quả đo',
        'Cảnh biển đầu ngày, cùng dữ liệu và nhịp mô phỏng, không vẽ HUD. Ở 1280×800, thời gian mỗi khung từ 12,38 lên 12,53 ms. Ở 390×844 từ 6,45 lên 6,58 ms. Ở 844×390 từ 6,88 xuống 6,87 ms. Lượt vẽ giữ nguyên lần lượt 54, 54 và 56. Đo trên cùng máy Intel UHD ở tỷ lệ điểm ảnh 1. Hai khổ điện thoại mô phỏng kích thước hiển thị, chưa đo trên thiết bị thật.',
      ],
      [
        'Điểm cần giữ',
        'Giữ màu gỗ ấm và nét dễ thương. Phủ vết bẩn khắp sàn dễ làm rối lối đi. Tăng số đa giác khó giải quyết nhịp lặp khi thu nhỏ. Khi ngắm xây vẫn cần phân biệt rõ từng ô. Để dành dáng gỗ xẻ đồng đều cho cấp hoàn thiện cao hơn nếu sau này duyệt nâng cấp.',
      ],
    ],
    check:
      'Chụp từng thay đổi cùng góc, cùng nắng và cùng vị trí. So gần, mặc định, xa trên PC và điện thoại. Ở góc thường phải thấy người, vật tư và lối đi trước các đường dây. Kiểm tra năm vùng, xoay máy, mưa, đêm, chuyển vùng và đo thời gian khung hình cùng lượt vẽ trước và sau.',
    links: [
      ['phat-trien/tai-lieu/ban-do', 'Chuẩn cảnh quan'],
      ['gameplay/tram/0', 'Sàn hiện tại'],
    ],
    sources: [
      'docs/assets.md',
      'web/src/models/raft/plankTile.ts',
      'web/src/models/raft/weathering.ts',
      'web/src/models/characters/rig.ts',
      'web/src/render/lighting.ts',
      'web/src/terrain/ocean/foam.glsl',
      'web/src/models/buildings/storageRoof.ts',
      'web/src/models/construction/timber.ts',
    ],
  },
  {
    id: 'theo-dong',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['luoi'],
    icon: 'hook',
    title: 'Vật tư đi từ mũi, dọc mạn rồi khuất sau bè',
    lead: 'Bè vượt qua các đám vật tư. Có món trôi thẳng qua, có món chạm mũi rồi dạt sang bên. Đuôi là nơi còn cơ hội vớt món vừa bỏ lỡ. Đã kiểm tra trên bè khởi đầu, bè mở nhiều nhánh và bè kín 11 × 11.',
    text: [
      [
        '27.12 · Khựng khi nhận vị trí',
        'Trên đoạn thẳng, nếu phản hồi đến sớm hoặc gộp nhiều bước thì hình lập tức chuyển tới đoạn mới. Khi phản hồi muộn, đồng hồ có thể dừng ở giới hạn dự đoán. Đo từng khung với mạng không đều. Giữ điểm đang vẽ, nối đến tọa độ mới và giới hạn phần dự đoán khi mất liên lạc. Giữ nguyên lưới, NPC và luật chơi.',
      ],
      [
        'Đo từng khung hình',
        'Mô phỏng 60 khung mỗi giây, cố ý trả dữ liệu không đều và trễ hơn một giây. Trên đoạn thẳng ở 1×, 2× và 3×, bản cũ có lần lượt 56, 150 và 170 khung gần đứng trong 585 khung đo mỗi tốc độ. Bản mới không ghi nhận khung gần đứng hoặc lùi. Ở 1×, quãng đi lớn nhất trong một khung giảm từ 18,28 lần xuống 1,19 lần mức đều. Đây là phép đo chuyển động khi tắt dao động sóng, không đo tốc độ phần cứng.',
      ],
      [
        'Ba món cùng vào tầm',
        'Giữ độ lệch tránh nhau khi đổi từ hình ngoài khơi sang vật có thể chọn. Phát lại 198 giây từ mô phỏng Rust trên bè nhiều nhánh. Có 18 lần một món dịch quá 0,04 ô giữa hai khung ở bản cũ và 0 lần sau sửa. Lúc chờ mạng quá lâu, hình chậm dần để tránh đoán quá xa. Khi có dữ liệu lại, hình bù dần nên có thể trễ nhẹ so với vị trí máy chủ.',
      ],
      [
        'Luồng đang chơi trên DEV',
        'Bốn món đầu ở trước mũi, tám món ở hai mạn. Từ xa, vật tư đã trôi theo hướng hành trình với độ dạt ngang do gió và dòng nước. Một số món sẽ đi quá xa để vớt. Lưới đón ở mũi hoặc mạn trước có thể lấy hết những món đáng lẽ tới đuôi.',
      ],
      [
        'Đã thay cách báo hàng',
        'Máy chủ tính trước nhiều đợt. Thời điểm đến dựa vào đồng hồ biển và chỗ còn trống, không phụ thuộc camera hay thời điểm vừa vớt. Tối đa 12 vị trí nhận lệnh. Nếu một món chưa trôi hết, ưu tiên dùng chỗ trống khác. Khi cả 12 chỗ đều bận, món tiếp theo có thể phải chờ. Không đổi bảng vật tư, hàng trong kiện hoặc kho.',
      ],
      [
        'Đo lại sau khi sửa',
        'Trong 32 lần thả trôi suốt 5 ngày trên bè khởi đầu, 8.360 món sau lô đầu gặp mũi theo cùng ngưỡng đo. Có 4.419 món đã men sát mạn và đi qua đuôi trước lúc kết thúc phép đo. Không có bước đi lùi ở món đang trôi trên cả ba dạng bè. Thử ở 72 kết hợp màn hình, góc quay và thu phóng cho thấy vận tốc hình ngoài khơi khớp vận tốc báo đến trên đường trống.',
      ],
      [
        'Đo riêng từng lưới',
        'Trong 4.800 bước với cùng dòng, mỗi lần chỉ đặt một lưới và dỡ ngay khi bắt. Lưới gần giữa mũi đón 267 món, hai vị trí mạn đón 363 và 386, góc đuôi đón 36, gần giữa đuôi không đón được món nào. Đây là một dòng thử, không phải cam kết số hàng. Xem thêm phép đo có người dỡ ở mục hậu cần.',
      ],
      [
        'Đối chiếu bản cũ · Vì sao ít thấy hàng trước mũi?',
        'Cả 12 món lúc bắt đầu đều nằm dọc hai mạn. Sau đó mỗi món có hướng riêng trong cả vòng tròn. Điểm vào được tính ngược từ một dải hẹp quanh bè. Vì vậy hai món gần nhau có thể đi ngược nhau và cùng hướng vào bè. Cảnh biển lại trôi thống nhất theo chiều hành trình.',
      ],
      [
        'Mốc cũ trên bè 5 × 5',
        'Chạy 32 lần, mỗi lần 5 ngày mô phỏng, để vật tự trôi, không ai nhặt và không đặt lưới. Bỏ lô đầu, theo dõi 16.151 món đã ra khỏi vùng thu gom. Có 3.028 món tiếp cận mũi trước, 3.050 món tiếp cận đuôi trước, 5.806 món đến một trong hai mạn trước và 4.267 món đi ngoài. Đo tại biên tránh bè của mô phỏng. Món đi qua phía trước màn hình chưa chắc đã chạm mũi.',
      ],
      [
        'Một món gặp mũi rồi đi đâu?',
        'Trong 3.028 món gặp mũi trước, chỉ 760 món sau đó đi sát mạn và đã qua đường ngang đuôi khi hết tầm. Hướng thoát trước đây tùy từng món. Gặp bè, vật có thể đổi hướng đột ngột vì mô phỏng đẩy dọc cạnh của khung chữ nhật bao cả bè. Khi hết tầm, hình đi quá chậm hoặc còn hướng vào bè có thể bị đẩy thẳng ra xa tâm.',
      ],
      [
        'Vì sao vật tư lao tới rồi khựng lại?',
        'Hình phải đi từ ngoài màn hình tới điểm bắt đầu thu gom trong tối đa sáu bước. Thu nhỏ làm quãng đường dài hơn nhưng thời gian vẫn thế. Đo riêng đoạn nhìn thấy trước khi vào tầm, đủ sáu bước báo trước, góc mặc định, bỏ dao động sóng. Trên PC 1.280 × 800, trung vị tốc độ đỉnh so với tốc độ lúc tới là 1,71 lần ở mức mặc định và 5,58 lần khi thu xa nhất. Trên màn dọc 390 × 844 ở mức mặc định là 5,48 lần. Đây là phép đo đường vẽ, chưa tính mạng chậm.',
      ],
      [
        'Hướng đã duyệt · bè vượt qua vật tư',
        'Lấy vận tốc của vật trừ vận tốc bè. Cùng trôi theo nước với cùng tốc độ thì khoảng cách giữ nguyên. Để thấy bè vượt lên, cho bè tiến nhanh hơn phần lớn vật nổi theo hướng hành trình. Những món gần nhau cùng chịu một dòng nền. Gió và độ nổi làm chai dạt khác ván. Dòng đổi từ từ nên có lúc hàng dạt chéo vào mạn trái hoặc phải. Mũi vẫn là mũi khi xoay máy.',
      ],
      [
        'Cả những món không thể vớt',
        'Rải vật từ xa trên dải rộng phía trước và hai sườn đón dòng, có cụm thưa và khoảng trống. Khởi đầu cũng thấy cả vật trước mũi lẫn vật đã đi ngang. Cho phép cả cụm đi lệch khỏi bè. Không tạo luồng đi ngược từ đuôi hay bẻ đường để nhắm lưới. Vật đã ở sau bè khi vào game phải có đường đi tiếp ra xa.',
      ],
      [
        'Chạm mũi và lướt qua góc',
        'Xét đoạn đường thật tới điểm tiếp xúc đầu tiên. Nếu không được thu, giảm chuyển động ép vào gỗ, giữ đà song song cạnh và để dòng tách qua hai bên. Món chạm chính giữa có thể khựng nhẹ rồi dạt theo dòng ngang. Giữ bên đã chọn để tránh rung. Qua góc, thả vật theo dòng, có thể rời mạn sớm. Dùng đường viền sàn thực và kích thước vật để xử lý cả bè xây lệch.',
      ],
      [
        'Cơ hội cuối ở đuôi',
        'Món đi sát mạn có thể sượt lưới ở góc sau. Dòng xiên có thể đưa vật vào vùng nước phía sau bè. Khi dòng thẳng, lưới giữa đuôi được bè che nên có thể rất ít hàng. Vẫn cho đặt cả bốn cạnh. Không tạo lực hút vào giữa đuôi. Không ai lấy thì vật tiếp tục trôi, mất quyền thu khi ra ngoài tầm và chỉ mất hình khi đã khuất.',
      ],
      [
        'Chọn cách xử lý',
        'Chỉ giảm tốc độ hình sẽ làm vật tới muộn so với lúc NPC và lưới có thể lấy. Chỉ đổi hướng sinh vẫn còn cú lao nhanh. Kiến nghị dùng chung một đường trôi từ xa tới lúc khuất. Máy chủ chuẩn bị sớm các món ở xa, tách khỏi số chỗ đang thu gom. Cần giữ đúng thứ tự hàng, vùng biển và bản lưu khi dỡ lưới hoặc lấy hàng sớm. Chi phí dự kiến là thêm dữ liệu dự báo và kiểm tra va chạm.',
      ],
      [
        'Thứ tự triển khai',
        'Thử dòng chung và biên bè trước. Nối đường trôi từ xa vào cùng đồng hồ với NPC và lưới, để camera chỉ quyết định phần nhìn thấy. Giữ luật vật rời, kiện kín, giới hạn kho và nhận đúng một lần. Đo lại sản lượng theo từng vị trí, công bơi, dự trữ và khả năng sống sót trước khi đề xuất chỉnh cân bằng.',
      ],
    ],
    check:
      'Đã duyệt hướng trôi và sự khác nhau giữa các vị trí lưới. So cùng một món trên PC, điện thoại, ba mức thu phóng, tám góc quay, mạng chậm và tải lại. Kiểm tra món trượt ngoài, sượt hai góc, lưới đầy, NPC bỏ đuổi và bè mở lệch. Đã thử 64 nhóm sinh tồn 30 ngày, không có người mất. Mốc trước sửa ở trên được giữ để đối chiếu.',
    links: [
      ['phat-trien/ke-hoach/bon-canh', 'Vị trí lưới và lịch sử thử'],
      ['phat-trien/ke-hoach/cua-luoi', 'Kiểm tra tiếp xúc'],
      ['phat-trien/ke-hoach/hau-can', 'Mốc so sánh thu gom'],
    ],
    sources: [
      'crates/simulation/src/current.rs',
      'crates/simulation/src/salvage.rs',
      'crates/simulation/src/scoop.rs',
      'web/src/scene/voyage.ts',
      'tests/models.py',
      'web/src/scene/drift.ts',
      'web/src/scene/driftEdge.ts',
      'web/src/render/viewport.ts',
      'docs/testing.md',
    ],
  },
  {
    id: 'bon-canh',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['luoi'],
    icon: 'hook',
    title: 'Lưới ở mũi và đuôi bè',
    lead: 'Có thể đặt lưới ở mũi, đuôi và hai mạn. Chọn cặp ô sát mép, lưới tự quay ra biển. Các kết quả bên dưới ghi lại lần thử dòng đa hướng trước đây. Xem đường trôi mới từ mũi tới đuôi để chọn nơi đặt.',
    text: [
      [
        'Đưa vật tư qua mép màn hình',
        'Khi thu nhỏ góc nhìn, điểm bắt đầu và kết thúc thu gom nằm ngay trong khung. Hiệu ứng nâng món mới và nhấn chìm món hụt khiến chúng như trồi lên từ đáy. Dời điểm sinh theo camera sẽ làm tốc độ tiếp tế phụ thuộc thiết bị. Giữ nguyên thời gian mô phỏng và kéo dài đường hiển thị theo hướng dòng ở cả hai đầu.',
      ],
      [
        'Kiểm tra ngoài tầm',
        'Máy chủ báo hình và hướng đi của vật đã xác định trước tối đa sáu bước. Chỉ hiện vỏ kiện khi còn ở xa. Hình trôi từ mép vào đúng vị trí khi tới tầm. Món hụt tiếp tục nổi cho đến khi ra hẳn khỏi khung, kể cả khi có món mới vào. Vật được người hoặc lưới lấy rời mặt nước ngay. Thu nhỏ sẽ nhìn được một quãng xa hơn. Để giữ nguyên giờ gặp vật, hình ở xa có thể đi nhanh hơn rồi chậm dần khi tới gần.',
      ],
      [
        'Kiểm chứng đường vào và ra',
        'So khớp hình đã báo và hàng thật qua 800 bước có đổi vùng. Kiểm tra 72 tổ hợp gồm ba khung nhìn, ba mức thu phóng và tám góc quay. Đã thử tải lại, chạm trước khi đến, nhận hàng, bỏ lỡ, tạm dừng và xoay máy. Khi đường truyền chậm, trình duyệt chia thời gian cần bù thành các lượt tối đa ba bước để tránh nhảy qua cả đoạn đi vào. Lượt vớt và chi phí giữ nguyên.',
      ],
      [
        'Vì sao phải thay luồng cũ?',
        'Trên bè 5×5 trống có 16 cặp ô neo, bốn cặp mỗi cạnh. Đây là các vị trí để lựa chọn. Hai lưới không thể dùng chung ô neo. Bản cũ chỉ có tám cặp ở hai mạn.',
      ],
      [
        'Giới hạn đo được trên luồng cũ',
        'Đo theo chiều ngang từ giữa bè. Tâm vật gần nhất cách 2,96 ô. Trừ bán kính lớn nhất 0,42 ô, mép vật vẫn cách 2,54 ô. Lưới giả định xoay ra mũi hoặc đuôi và đặt sát góc nhất chỉ phủ tới 2,42 ô theo chiều ngang. Hai mép còn cách nhau ít nhất 0,12 ô. Kéo dài lưới về phía trước cũng không khép được khoảng hở ngang này.',
      ],
      [
        'Nhìn từ trên bè · 27.12.2026',
        'Điều quyết định vật đến từ đâu là vận tốc tương đối. Ví dụ trong cùng một khoảng thời gian, bè đi được 1 ô về phía trước. Khúc gỗ phía trước đi 0,8 ô thì bè tiến gần nó 0,2 ô. Chai rỗng phía sau đi 1,2 ô thì chai đuổi gần bè 0,2 ô. Cả ba vẫn cùng hướng. Đây là ví dụ minh họa.',
      ],
      [
        'Hải lưu, gió và sóng',
        'Mảnh vỡ ban đầu đã ở sát hai mạn. Những vật tiếp theo đến từ nhiều hướng. Máy chủ cộng dòng nước biến đổi theo thời gian và vị trí, độ dạt theo gió tùy vật và vận tốc riêng so với bè. Phao nổi và chai chịu gió khác ván. Sóng trên màn hình làm vật nhấp nhô quanh đường trôi này.',
      ],
      [
        'Chống kẹt khi hai luồng gặp nhau',
        'Thử ban đầu có lúc hai vật chặn nhau sát mạn, chiếm chỗ hàng mới và khiến nhóm thiếu nước. Nay vật trượt dọc mép bè, lách nhau hoặc giảm tốc. Hướng thay đổi dần giúp chúng tách ra. Hàng đã vượt xa bè theo hướng trôi sẽ mất, kể cả khi có người đang đuổi.',
      ],
      [
        'Chia việc giữa người và lưới',
        'Người thu gom dự đoán thời điểm gặp vật, tính quãng đi bộ và bơi, ưu tiên món còn kịp đón. NPC có thể với món sát mép từ trên sàn và thường nhường món sắp chạm lưới còn trống. Nếu đường trôi đổi vì va chạm, chỉ lần tiếp xúc thật mới chuyển hàng.',
      ],
      [
        'Phạm vi và đánh đổi',
        'Giữ nguyên bảng vật tư, chi phí và bốn chỗ mỗi lưới. Chừa vùng nước 2×2 trước hai ô neo. Dòng nước đi vòng theo khung bao sàn đã ghép, vì vậy nới bè lệch có thể làm lưới cũ nằm sâu trong hốc. Có thể chuyển lưới trống ra mép mới.',
      ],
      [
        'Khi bè mở rộng lệch',
        'Người bơi vào một khoảng lõm giữa hai dãy sàn có thể tới gần cạnh bên hơn cạnh định leo lên. Giữ lối đã thẳng hàng với ô lên bè để tránh cắt qua góc. Đã kiểm tra 2.400 bước trên bè có bốn nhánh lệch. Khi lên ở mũi và đuôi, cả bàn tay chống lên mép lẫn hướng với đồ đều xoay theo cạnh.',
      ],
      [
        'Thời gian mô phỏng',
        'Trên cùng máy thử, 96 lượt tự gom chạy trong 1,24 giây so với 0,86 giây khi chỉ có hai luồng. Hai bộ thử vận hành và mở bè cùng chạy trong 8,93 giây so với 6,70 giây. Dự đoán và tránh va chạm tốn thêm thời gian. Đây là thời gian chạy mô phỏng Rust ở chế độ phát hành, chưa đo tải đồng thời hay tốc độ vẽ trên điện thoại.',
      ],
      [
        'Đo sau khi chỉnh đường trôi',
        'Đã thử chuyển động trước, sau đó kiểm tra vùng bắt, NPC, ngắm xây và dỡ hàng. Trong 32 nhóm tự gom suốt 5 ngày, hai lưới đối diện giảm 32,4% lượt xuống nước và 22,7% thời gian bơi so với không có lưới. Tổng lượng giao tăng 1,3%. Lợi ích chính là giảm công bơi. Chưa cần thay công thức. Tời và máy vẫn chờ duyệt.',
      ],
    ],
    check:
      'Đã kiểm tra 4.800 bước có lưới và 4.800 bước để vật tự trôi, tải lại định kỳ. Cả bốn cạnh có hàng. Đã thử hai lưới cùng chạm, vật đi ngược, sàn mở lệch và sinh tồn 30 ngày. Đo riêng 96 lượt tự gom, 576 lượt vận hành và 384 lượt từ bè khởi đầu.',
    links: [
      ['phat-trien/ke-hoach/theo-dong', 'Đường trôi từ mũi tới đuôi'],
      ['gameplay/tram/10', 'Luật đặt lưới hiện tại'],
      ['phat-trien/ke-hoach/cua-luoi', 'Đo vùng bắt'],
      ['phat-trien/ke-hoach/hau-can', 'Mốc so sánh thu gom'],
    ],
    sources: [
      'crates/simulation/src/current.rs',
      'crates/simulation/src/construction.rs',
      'crates/simulation/src/refit.rs',
      'crates/simulation/src/salvage.rs',
      'crates/simulation/src/scoop.rs',
      'crates/server/src/api.rs',
      'web/src/scene/drift.ts',
      'web/src/scene/driftEdge.ts',
      'web/src/scene/voyage.ts',
      'web/src/game/placement.ts',
      'web/src/game/catalog.ts',
    ],
  },
  {
    id: 'cua-luoi',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['luoi'],
    icon: 'hook',
    title: 'Bắt vật khi chạm lưới',
    lead: 'Dùng cả mép vật, mép phao và quãng đường mỗi bước để xác định tiếp xúc.',
    text: [
      [
        'Phao và mặt biển · 27.12.2026',
        'Tâm phao trước đây cao hơn mặt nước phẳng 0,13 ô. Đã tăng tầm từ 1,42 lên 2 ô tính từ tâm ô neo. Phần vươn khỏi phao gỗ dài khoảng 1,30 ô. Từng phao lên xuống theo sóng, chân trụ giữ cố định. Mắt lưới ở giữa võng xuống và có hai hàng chìm dưới miệng. Giữ bốn chỗ chứa và chi phí cũ. Khi mở bè phải chừa vùng nước 2×2 trước lưới.',
      ],
      [
        'Khoảng hở với bè trước khi kéo dài · 27.12.2026',
        'Lưới võng xuống dưới sàn trước khi vượt phao gỗ. Hai món đầu hiện ngay trên ván. Đã dời điểm treo ra sát mạn, nâng cần tre và đặt hàng theo độ dốc của lưới. Dịch cả công trình sẽ làm lệch tầm bắt đã đo. Đã kiểm tra cả hai mạn, đủ chín phần lắp và bốn vị trí hàng. Lúc đó mép ngoài ở 1,42 ô.',
      ],
      [
        'Đính chính số đo bản ngắn',
        'Lần đầu đọc 1,91 ô từ tọa độ dựng hình, bỏ sót tỉ lệ 0,7. Đo trực tiếp hình học sau khi dựng cho mép ngoài phao ở 1,42 ô. Mốc 1,91 là tọa độ cục bộ. Các lượt đếm trong dải 0,90–1,91 trước đây không xác định chính xác số lần chạm thật.',
      ],
      [
        'Luật được chọn',
        'Lưới còn chỗ nhận vật trôi khi chạm. Xét cả vật liên kết. Người đang đuổi chỉ nhả mục tiêu khi vật đã vào lưới. Giữ lệnh bỏ qua, dừng và hạn mức. Kiện là điểm mở hàng trên biển.',
      ],
      [
        'Khi nào giữ vật?',
        'Còn ô, lưới đang hoạt động và vật được phép gom thì giữ ngay khi chạm. Can nhôm, ván chằng dây, phao vướng lưới và bó tre buộc đều có thể mắc. Nếu vừa dỡ ra một chỗ khi vật còn chạm thì vẫn bắt được. Hai lưới cùng chạm chỉ lưới đủ điều kiện đầu dòng nhận món.',
      ],
      [
        'Khi nào trôi tiếp?',
        'Bốn ô đều có hàng, vật bị bỏ qua, dừng thu gom, đủ hạn mức hoặc lưới đang cải tạo. Kiện kín cần người mở tại biển. NPC đã nhận mục tiêu không chặn lưới. Trọng lượng quyết định số món mang mỗi chuyến khi dỡ.',
      ],
      [
        'Cách đo tiếp xúc',
        'Máy chủ quét cả đoạn di chuyển của tâm vật trong một bước. Dùng bán kính theo hình từng món sau khi thu nhỏ, từ 0,22 đến 0,42 ô trong danh mục. Lấy biên ngoài phao làm giới hạn. Ví dụ ván tàu bán kính 0,41 ô chạm thẳng cạnh ngoài tới khoảng 2,41 ô tính từ tâm ô gắn lưới. Mô phỏng dùng hình tròn bao quanh món. Sóng và góc xoay trên màn hình có thể tạo sai khác nhỏ.',
      ],
      [
        'Đo trên hai luồng cũ trước khi mở bốn cạnh',
        '32 nhóm, mỗi nhóm 3 người tự gom trong 5 ngày. Vật vào lưới tăng từ 7.307 với lưới ngắn lên 12.265 với lưới dài. Lượt xuống nước giảm từ 6.371 còn 2.759. Tổng hàng giao kho từ cả lưới và bơi vớt tăng từ 16.035 lên 17.188. Công dỡ tăng nên vẫn cần bố trí người làm. Cùng hạt giống nhưng thời điểm thu khác nhau nên vật tiếp theo cũng thay đổi. Không phải mọi món vào lưới đều đã về kho khi phép đo kết thúc.',
      ],
    ],
    check:
      'Đã kiểm tra 360 mẫu sóng ở hai mạn, neo khi sóng xuống thấp, vật ở sát tầm và ngoài tầm. Đo lại 96 lượt thu gom và 960 lượt phối hợp.',
    links: [
      ['gameplay/tram/10', 'Lưới mạn'],
      ['phat-trien/ke-hoach/hau-can', 'Đo thu gom'],
      ['phat-trien/ke-hoach/van-hanh', 'Thử cùng sản xuất'],
    ],
    sources: [
      'crates/simulation/src/scoop.rs',
      'crates/simulation/src/salvage.rs',
      'web/src/models/buildings/scoop.ts',
      'web/src/scene/stationWork.ts',
      'web/src/scene/netMotion.ts',
      'tests/models.py',
    ],
  },
  {
    id: 'nhap-ma',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['sinh-ton'],
    icon: 'salvage-recorder',
    title: 'Nhập mã mới khi trình duyệt đã điền mã cũ',
    lead: 'Mã ngắn và mã dài là hai mã độc lập. Dùng nguyên mã được cấp cho đúng môi trường.',
    text: [
      [
        'Tái hiện',
        'Khi con trỏ ở cuối ô tự điền, trình duyệt ghép mã dán vào mã cũ. Mặt nạ làm hai mã khó phân biệt.',
      ],
      [
        'Cách xử lý',
        'Dán trọn một mã sẽ thay nội dung hiện có. Gõ mới vào mã tự điền chưa sửa cũng bắt đầu lại. Vẫn cho sửa một vùng đã chọn hoặc dán từng phần. Giữ mã cũ ở trình duyệt cho tới khi đăng nhập thành công bằng chính mã đó.',
      ],
      [
        'Kết quả',
        'Thử trên Chromium ở 1280×800, 390×844 và 844×390. Dán mã thử đầy đủ vào cuối mã tự điền chỉ giữ mã vừa dán. Mã dài có gạch nối vẫn đăng nhập được.',
      ],
      [
        'Giới hạn',
        'Không cắt mã dài thành mã ngắn, không thử đăng nhập tự động. Máy chủ xác thực trọn mã khi bấm Đăng nhập.',
      ],
    ],
    check:
      'Thử mã tự điền, dán mã ngắn và mã dài phân nhóm, gõ mới, chỉnh vùng chọn, tải lại và đăng xuất.',
    links: [
      ['phat-trien/tai-lieu/tai-khoan', 'Tài khoản và phiên'],
      ['phat-trien/ke-hoach/thu-be', 'Thử trên DEV'],
    ],
  },
  {
    id: 'thu-be',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['sinh-ton'],
    icon: 'floor',
    title: 'Thử tiếp từ bè đã phát triển',
    lead: 'Mẫu lịch sử trước khi đổi luật chạm lưới. Chọn một kết quả từ 384 lượt khởi đầu để thử tiếp khi trên bè đã có đủ trạm và lưới.',
    text: [
      [
        'Cách chọn',
        'Giữ nhóm đủ sức khỏe, có 5 trạm, 2 lưới, còn thức ăn và nước, không vướng hàng tạm hay công trường dở. Ưu tiên diện tích sàn, sau đó ưu tiên nguồn dự trữ ít hơn trong hai loại, tổng dự trữ và kinh nghiệm nghề.',
      ],
      [
        'Kết quả mô phỏng',
        '127 lượt đủ điều kiện. Mẫu được chọn ở 08:00 ngày 6 có 37 ô sàn, 41 khẩu phần, 42 bình nước. Ba người đầy sức khỏe. Nồi đã giao 3 trong 9 bình. Sau khi nạp lại và chạy thêm 24 giờ không đặt lệnh mới, còn 36 khẩu phần, 45 bình và cả nhóm vẫn đầy sức khỏe.',
      ],
      [
        'Đánh đổi',
        'Dùng kết quả mô phỏng để tiếp tục cả mẻ đang làm và việc của NPC. Đây là một mẫu thử có lợi, không đại diện cho mọi bè. Các tài khoản mới vẫn dùng kho khởi đầu bình thường.',
      ],
      [
        'Phạm vi',
        'Chỉ môi trường thử có cấu hình riêng mới cho dùng mã thử rút gọn do chủ game đặt. Dùng mã ngẫu nhiên dài cho tài khoản thông thường. Giữ nguyên đăng nhập bản chơi chính.',
      ],
    ],
    check:
      'Chạy lại cùng điều kiện, lưu và đọc lại, thử thêm một ngày. Kiểm tra bản sao, quyền truy cập, phiên cũ và trạng thái sau đăng nhập.',
    links: [
      ['phat-trien/ke-hoach/khoi-dau', '384 lượt khởi đầu'],
      ['phat-trien/tai-lieu/tai-khoan', 'Tài khoản'],
    ],
  },
  {
    id: 'giu-cho',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['sinh-ton', 'thi-cong', 'be'],
    icon: 'floor',
    title: 'Giữ chỗ cho nước và khẩu phần',
    lead: 'Khi hết nước và còn đúng một ô trống, giữ ô cho bình nước giúp 96/96 người sống qua 10 ngày thử, trước đó chỉ còn 6/96. Kho đã kín vẫn cần giải phóng chỗ.',
    text: [
      [
        'Luật trên DEV',
        'Toàn bè dùng chung một ô cho chồng nước đầu tiên và một ô cho chồng khẩu phần đầu tiên. Có hàng hoặc đã dành chỗ cho sản phẩm của trạm thì dùng chính chồng đó. Thiếu cả hai và chỉ còn một ô thì dành cho nước. Không vứt đồ hay tự bật lại loại đã dừng gom.',
      ],
      [
        'Nhìn trong kho',
        'Hình mờ kèm khóa là chỗ trống. Chạm để xem và chỉnh thu gom. Số ô đã dùng chỉ tính hàng thật. Khi báo thiếu ô, hãy dùng hết một chồng vật tư hoặc lắp kệ sớm. Dọn một phần chồng đầy chưa giải phóng ô.',
      ],
      [
        'So ba phương án',
        'Chạy luật cũ, giữ chỗ, rồi giữ chỗ kèm tạm ngừng gom vật liệu phụ khi cạn nhu yếu phẩm. Chọn cách thứ hai. Bè khởi đầu bình thường cho cùng kết quả cả ba cách, 96 người sống, 21.334 lượt xuống nước và 32.616 món thu được.',
      ],
      [
        'Còn vừa đủ chỗ',
        'Thiếu nước, số sống tăng từ 6 lên 96. Thiếu khẩu phần, từ 3 lên 96. Thiếu cả hai nhưng còn hai ô, từ 0 lên 96. Với luật mới, một nửa số nhóm đã thấy đủ từng loại sau lần lượt 2 giờ 24, 4 giờ 30 và 6 giờ 06 trong game.',
      ],
      [
        'Vừa thiếu vừa xây',
        'Cạn nước, còn một ô và xây sàn ngay, số sống tăng từ 6 lên 96. Cả hai cách đều xong 32/32 sàn, mốc giữa là 1 giờ. Kho kín, cạn nước và đặt kệ ngay, số sống tăng từ 42 lên 96. Mốc giữa vẫn là 1 giờ 30 để lắp kệ và 9 giờ 39 để thấy nước về.',
      ],
      [
        'Đánh đổi khi đổi việc tự động',
        'Ở nhóm lắp kệ, tạm ngừng vật liệu phụ đưa mốc nước về xuống 6 giờ 51. Số sống vẫn là 96. Lượt xuống nước giảm từ 20.072 còn 18.463 và số món giảm từ 29.865 còn 28.419, mất 4,84%. Giữ quyền điều phối cho người chơi.',
      ],
      [
        'Giới hạn',
        'Hết cả hai mà chỉ còn một ô hoặc cạn nước khi kho kín, cả hai trường hợp đều còn 0/96 nếu không can thiệp. Trong 384 lượt kiểm tra lại, dọn 10 ô sau hai ngày ở nhóm kín và khát chỉ cứu được 52/96. Giữ chỗ cũng không giúp nếu nước đến quá muộn. Chưa suy rộng sang bè đông người.',
      ],
    ],
    check:
      '8 tình huống × 32 hạt giống × 3 cách = 768 lượt. Ba người mỗi nhóm, tối đa 10 ngày. Mốc giữa lấy nhóm thứ 16 trong 32, mỗi bước 3 phút. Ghi lần đầu từng loại thiếu xuất hiện trong kho, có thể ở các thời điểm khác nhau. Tổng hàng và lượt bơi chỉ so giữa các nhóm sống đủ kỳ. So lại 960 lượt tiếp tế và khởi đầu, hai báo cáo giữ nguyên.',
    links: [
      ['gameplay/tram/4', 'Kho và kệ'],
      ['phat-trien/ke-hoach/cai-tao', 'Phép thử trước'],
      ['gameplay/du-tru', 'Tính dự trữ'],
    ],
    sources: [
      'crates/simulation/tests/reserves.rs',
      'crates/simulation/src/economy.rs',
      'web/src/game/inventory.ts',
      'tests/reserves.py',
    ],
  },
  {
    id: 'cai-tao',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    check:
      '32 hạt giống như phép thử khởi đầu × 12 tình huống. Ba người tự gom trong tối đa 10 ngày, dừng khi không còn ai sống. Đếm người mất trên 96 người mỗi tình huống. Mốc giao là bước đầu lượng nước trong kho tăng ròng. Mốc 50% lấy nhóm thứ 16 theo thứ tự giao. Mỗi bước là ba phút trong game.',
    links: [
      ['phat-trien/ke-hoach/giu-cho', 'Kết quả sau khi giữ ô'],
      ['gameplay/tram/4', 'Lắp kệ kho'],
      ['phat-trien/lo-trinh/be', 'Cải tạo bè'],
      ['phat-trien/ke-hoach/khoi-dau', 'So với bè khởi đầu'],
    ],
    sources: [
      'crates/simulation/tests/interruptions.rs',
      'crates/simulation/tests/refit.rs',
      'crates/simulation/src/refit.rs',
      'tests/refit.py',
    ],
    tracks: ['sinh-ton', 'thi-cong', 'be'],
    title: 'Khi kho đầy mà nước đã cạn',
    icon: 'floor',
    lead: 'Kết quả trước khi giữ ô dự trữ. Lắp kệ ngay và chỉ gom bình nước, khẩu phần giúp cả 96 người sống qua 10 ngày thử. Nếu vẫn gom mọi thứ, dù có kệ, chỉ còn 42 người sống. Đổi lại, phải ngừng gom vật liệu xây cho tới khi có dự trữ.',
    text: [
      [
        'Trở lại nhịp gom bình thường',
        'Giữ nguyên kho ban đầu, không nhóm nào hết nước hay mất người, kể cả khi hoãn vật trôi hai ngày. Với một mình Minh gom, cả 96 người còn sống nhưng 9/32 kho hết nước lúc kết thúc. Kho trống vẫn có thể còn nước trong túi.',
      ],
      [
        'Hết nước từ đầu',
        'Bỏ nước trong kho và túi. Có vật trôi ngay thì 32/32 nhóm nhận được nước, mốc 50% là 3 giờ 48 phút. Sáu kho trống cuối kỳ, cả 96 người vẫn sống. Nếu vật trôi đến muộn hai ngày, cả 96 người mất trước khi có nước.',
      ],
      [
        'Đầy nhưng còn chồng nước',
        'Dùng ván lấp kín mọi ô trống. Có nước ban đầu thì vẫn ghép thêm bình vào chồng cũ. Cả khi giữ nguyên và khi dọn 10 ô sau hai ngày, không ai mất.',
      ],
      [
        'Đầy và không có chồng nước',
        'Không mở thêm chỗ thì cả 32 nhóm đều không nhập được nước. Bỏ bớt 990 ván sau một ngày chỉ giúp 7 nhóm có lần nhập nước sau đó. Cả hai tình huống đều mất hết người. Dọn kho là can thiệp vào mẫu thử ngoại tuyến.',
      ],
      [
        'So ba cách dùng kệ',
        'Đặt kệ từ đầu bằng 6 ván và 3 dây. Gom tự động hoặc đặt dự trữ 15 bình cùng cho 9 giờ 39 phút ở mốc 50%, mất 54 người. Dừng gom các vật trôi khác, chỉ giữ nước và khẩu phần, giảm còn 5 giờ 09 phút và không mất ai. Cả ba cách đều có 32/32 nhóm nhập được nước.',
      ],
      [
        'Đã đo lại',
        'Giữ chỗ cho hai chồng đầu tiên cho phép vừa lắp kệ vừa gom bình thường. Xem báo cáo mới để so với luật cũ.',
      ],
    ],
  },
  {
    id: 'khoi-dau',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['sinh-ton', 'luoi', 'thi-cong'],
    title: 'Từ bè khởi đầu đến mẻ đầu tiên',
    icon: 'floor',
    lead: 'Nếu muốn sớm có cả phần ăn lẫn nước tự làm, hãy dựng bàn ghép trước. Khi chỉ đốt cành và chưa đặt lưới, một nửa số nhóm đã giao cả hai sau 16 giờ 42 phút. Nhóm dựng giá câu trước cần 26 giờ 24 phút để đạt cùng mốc.',
    text: [
      [
        'Lúc nào nên câu trước?',
        'Khi muốn có bữa ăn sớm, giá câu → bếp → bàn tháo → bàn ghép → nồi cho mẻ ăn đầu sau 11 giờ ở mốc 50%. Cách này dùng trọn 8 ván, 3 dây và 1 can ban đầu cho ba trạm đầu tiên.',
      ],
      [
        'Lúc nào nên làm nước trước?',
        'Bàn ghép → bàn tháo → nồi → giá câu → bếp cho nước sớm hơn. Ép hai tấm nhôm, uốn một tấm thành ống. Phải có người đi gom thêm vật tư và mang vỏ bình rỗng về. Lệnh đun và nấu được mở khi có trạm. Mốc giao cả hai tính riêng cho từng nhóm rồi mới xếp thứ tự.',
      ],
      [
        'Đốt cành hay chẻ thêm ván?',
        'Với nước trước và không đặt lưới, dùng thêm 13,8 ván cho trung bình 37,8 bình sau 5 ngày, so với 23,6 bình khi chỉ dùng cành. Cả 384 lần hẹn xây sàn đều đúng hạn ở nhóm dùng thêm ván. Chỉ xét chẻ khi hết cành, có bàn trống và còn trên 4 ván trong kho.',
      ],
      [
        'Điều kiện thử',
        'Từ 3 người và kho mặc định, từng nhóm tự gom, xây lần lượt 5 trạm, sau đó dựng số lưới đã chọn. Khi thiếu vật liệu làm lưới, dùng bàn tháo để gỡ phao hoặc bó tre nếu có. Mục tiêu tối đa mỗi 24 giờ là 6 cá, 6 phần ăn, 9 bình và 6 bó nhiên liệu. Không cấp vật tư.',
      ],
      [
        'Đọc kết quả',
        'Mỗi phương án dùng cùng 32 hạt giống. Mốc 50% lấy nhóm thứ 16, mốc 90% lấy nhóm thứ 29 khi xếp từ sớm đến muộn. Sau 24 giờ đầu bắt đầu mở sàn, thêm một ô mỗi 8 giờ, tối đa 12 ô. Một ô trễ nếu chưa hoàn thành vào cuối khoảng 8 giờ của nó. Đây là lịch thử và người chơi vẫn tự quyết thời điểm đặt lệnh.',
      ],
      [
        'Kết luận và giới hạn',
        'Cả 384 lượt đều hoàn tất 5 trạm, giao ít nhất một mẻ mỗi loại và dựng đủ số lưới đã chọn. Không có người mất hay lần nào ghi nhận kho hết phần ăn hoặc nước sau một bước. Nhóm nhỏ vẫn đủ sống trong 5 ngày ở điều kiện này. Giữ luật hiện tại. Nên thử tiếp khi ít người đi gom hoặc nguồn vật tư bị gián đoạn trước khi điều chỉnh chi phí.',
      ],
    ],
    check:
      'Chạy opening_sweep, đối chiếu phần đã giao khi dựng nồi, so thời điểm giao mẻ, số mốc trễ và số người còn sống theo từng hạt giống.',
    links: [
      ['phat-trien/ke-hoach/van-hanh', 'So khi trạm dựng sẵn'],
      ['gameplay/tram/6', 'Dựng nồi'],
      ['gameplay/tram/10', 'Đặt lưới'],
    ],
    sources: [
      'crates/simulation/tests/mixed_supply/opening.rs',
      'web/review/development/opening.json',
      'docs/testing.md',
    ],
  },
  {
    id: 'van-hanh',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['sinh-ton', 'luoi'],
    title: 'Khi người thu gom còn phải lo bếp và nước',
    icon: 'stove',
    lead: 'Với hai lưới và ưu tiên nước, mỗi nhóm đun trung bình 36,5 bình khi dùng cành. Chẻ thêm 9 ván trong 5 ngày giúp đun 38,3 bình và nấu đủ 30 phần ăn.',
    text: [
      [
        'Đặt lưới có lợi khi nào?',
        'Khi làm nước trước và dùng cành, hai lưới giảm 56,4% số bước bơi so với không đặt lưới. Hàng vớt giao kho tăng 12,6%. Bình do nồi làm ra tăng từ 29,5 lên 36,5 mỗi nhóm. Nếu dùng thêm ván, hai lưới giảm 54,6% bước bơi. Mức tăng thay đổi theo hạt giống.',
      ],
      [
        'Cạnh tranh với mở bè',
        'Với hai lưới và nước trước, 32 nhóm đã chẻ 288 ván. So với chỉ dùng cành, tổng thời gian trạm chỉ thiếu nhiên liệu giảm từ 35.121 bước xuống 0. Nồi vẫn đợi vỏ bình sau khi uống.',
      ],
      [
        'Làm theo mẻ',
        'Làm đủ 6 phần và 9 bình mỗi ngày cần 6 bó khi nấu 2 cá và đun 3 bình mỗi mẻ. Làm từng món cần tới 15 bó. Khi dùng cành và hai lưới, cách làm lẻ chỉ giao trung bình 18,6 phần và 10,5 bình trong 5 ngày. Khi đủ đầu vào, nên đặt bội số của 2 cho bếp, của 3 cho nồi.',
      ],
      [
        'Cách đọc số liệu',
        'Đếm riêng đồ trạm giao, đồ vớt và tồn kho cuối ngày thứ năm. Thức ăn và nước trong túi không nằm trong tồn kho. Đếm bước chờ khi kho thiếu đầu vào, lệnh chưa có người nhận, trạm chưa nạp hàng và không có chuyến giao. Chỉ số thiếu nhiên liệu riêng yêu cầu đủ cá hoặc vỏ.',
      ],
      [
        'Cách thử',
        '576 lượt gồm 6 cách vận hành × 3 bố trí lưới × 32 hạt giống. Từng nhóm 3 người có cùng kho ban đầu, giá câu, bếp, nồi, bàn ghép và bàn tháo dựng sẵn. Đặt lưới sát góc một mạn, lưới thứ hai ở mạn đối diện. Cùng hạt giống cho cùng hải lưu. Thời điểm nhặt làm thay đổi lượt vật tư kế tiếp.',
      ],
      [
        'Lệnh thử',
        'Trừ nhóm chỉ gom, mỗi ngày đặt 6 cá, 6 phần ăn, 9 bình. Chuỗi thứ hai bắt đầu muộn nửa ngày. Bàn tháo dùng cành, nhóm bù được đặt lệnh chẻ ván khi hết cành và còn trên 4 ván. Kịch bản gửi lệnh hữu hạn thay người thử, không có lệnh tự động mới trong game.',
      ],
      [
        'Giới hạn và kiến nghị',
        'Trong 5 ngày cả 576 nhóm đều còn đủ người và không ghi nhận kho hết thức ăn hoặc nước sau bước mô phỏng. Chưa tính chi phí dựng trạm. Giữ nguồn nổi hiện tại. Phép thử từ bè khởi đầu đã đo thời điểm giao mẻ và các lần trễ hẹn xây sàn. Tự động chuyển nguyên liệu hoặc đổi chi phí cần được duyệt riêng.',
      ],
    ],
    check:
      'Chạy mixed_supply_sweep. So cùng hạt giống với 0, 1, 2 lưới. Kiểm tra số thành phẩm giao, số mẻ, nhiên liệu và đường đi của hải lưu.',
    links: [
      ['phat-trien/ke-hoach/khoi-dau', 'Thử từ bè khởi đầu'],
      ['phat-trien/ke-hoach/hau-can', 'Lưới mạn'],
      ['phat-trien/ke-hoach/sinh-ton', 'Nhu cầu sinh tồn'],
      ['gameplay/du-tru', 'Tính mẻ và nhiên liệu'],
    ],
    sources: [
      'crates/simulation/tests/mixed_supply.rs',
      'web/review/development/mixed.json',
      'docs/testing.md',
    ],
  },
  {
    id: 'info',
    date: '2026-12-27',
    status: 'Đã chốt',
    tracks: [],
    icon: 'plans',
    title: 'Info là tài liệu phát triển chính',
    lead: 'Mỗi yêu cầu, kể cả chỉ phân tích hoặc lập kế hoạch, đều cần có kết quả tra được ngay trong Info. Các đường dẫn của từng mục dùng được khi tải lại hoặc gửi cho người khác.',
    text: [
      [
        'Trước khi làm',
        'Đọc lộ trình, kế hoạch và luật liên quan. So với mã trên dev và kiểm tra bản Info đang chạy. Ghi nhận sai lệch, phần đã làm và quyết định còn mở.',
      ],
      [
        'Khi phân tích',
        'Tạo hoặc cập nhật một mục có ngày, trạng thái và liên kết lộ trình. Nêu vấn đề, dữ liệu, lựa chọn, đánh đổi, đề xuất, thứ tự thực hiện và tiêu chí kiểm tra. Ghi rõ điều chủ game đã duyệt.',
      ],
      [
        'Khi triển khai',
        'Cập nhật luật, bảng thiết kế, quy chuẩn và nhật ký cùng thay đổi. Đổi trạng thái theo kết quả thật. Ghi lại phần còn thiếu và cách kiểm tra lại. Giữ đường dẫn cũ khi bổ sung kết quả.',
      ],
      [
        'Ranh giới công khai',
        'Chỉ xuất bản tài liệu dùng chung. Tách thông tin vận hành riêng, dữ liệu tài khoản, bí mật truy cập và nhật ký nội bộ. Trang tra cứu chỉ đọc, không tự áp thiết kế vào game.',
      ],
    ],
    check:
      'Mở đường dẫn từ DEV trên PC và điện thoại. Tìm bằng từ khóa, đối chiếu liên kết, tải lại chi tiết và kiểm tra game không cấp quyền truy cập trang khi tắt chế độ DEV.',
    links: [
      ['phat-trien/tai-lieu/quy-trinh', 'Quy trình cập nhật'],
      ['phat-trien/nhat-ky', 'Nhật ký thay đổi'],
    ],
    sources: ['AGENTS.md', 'web/review/development/plans.ts', 'web/review/development/roadmap.ts'],
  },
  {
    id: 'hau-can',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['kien', 'luoi', 'be'],
    icon: 'net',
    title: 'Lưới mạn và hậu cần thu gom',
    lead: 'Hai lưới đối diện giảm 44,0% thời gian bơi và 59,0% số lần xuống nước so với khi không có lưới. Nhóm chỉ thu gom giao nhiều hơn 0,3% số món trong năm ngày.',
    text: [
      [
        'Phạm vi đã triển khai',
        'Mắt lưới rách nổi nhờ nút bấc. Phao vướng lưới và bó tre buộc cho cả vật liệu chính lẫn phụ phẩm. Hòm ngư cụ rút hàng một lần. Cả năm vùng đều có các nguồn này từ đầu. Lưới hứng theo vị trí. Hàng đi qua bốn nơi có thể kiểm tra riêng gồm biển, lưới, túi và kho.',
      ],
      [
        'Vì sao gom theo chuyến',
        'Bản thử dỡ từng món với 6 công làm lượng nhập kho giảm 8,1% khi dùng hai lưới. Bản DEV giảm còn 3 công mỗi món, gom tối đa ba món tại cùng lưới nếu còn tải và kho còn chỗ. Công dỡ gắn với từng món khi đổi người.',
      ],
      [
        'Đo trên cùng 32 hạt giống',
        'Đặt lưới ở một mạn rồi thêm lưới đối diện. Với 0, 1 và 2 lưới, tổng thời gian bơi là 62.726, 51.121 và 35.096 bước người. Số lần xuống nước là 13.191, 9.615 và 5.407. Tổng số món giao kho là 16.954, 17.078 và 17.007. Không nhóm nào mất người. Lưới thứ hai giúp giảm số chuyến bơi, song lượng hàng về kho còn phụ thuộc vào nhân lực dỡ hàng.',
      ],
      [
        'Giới hạn và bước tiếp',
        'Các nhóm dùng cùng hạt giống khởi đầu. Mỗi món qua bè theo lịch trôi. Vị trí lưới ảnh hưởng công bơi và thời gian dỡ. Phép thử này chưa tính công dựng lưới hay vận hành trạm. Xem thử nghiệm phối hợp 576 lượt bên dưới. Tời, máy và bảo trì còn chờ duyệt.',
      ],
    ],
    check:
      'Chạy paired_scoop_sweep ở chế độ release. Thử lưới đầy, hai lưới cùng dòng, đổi người và tải lại khi dỡ dở. Kiểm tra hàng đã rời biển chỉ được cộng một lần khi giao.',
    links: [
      ['phat-trien/ke-hoach/van-hanh', 'So sánh khi vận hành trạm'],
      ['gameplay/tram/10', 'Cách đặt và dỡ lưới'],
      ['phat-trien/ke-hoach/cua-luoi', 'Chạm lưới là bắt'],
      ['gameplay/tram/9', 'Bàn tháo dỡ'],
      ['gameplay/bien', 'Luật thu gom'],
      ['cong-trinh/winch', 'Thiết kế tời'],
    ],
    sources: ['crates/simulation/src/scoop.rs', 'crates/simulation/src/salvage.rs', 'tests/scoop.py'],
  },
  {
    id: 'sinh-ton',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['sinh-ton', 'thi-cong'],
    icon: 'stove',
    title: 'Cá, nước và nhiên liệu dùng chung',
    lead: 'Thử nghiệm DEV với 64 nhóm ba người trong 30 ngày, chỉ thu gom tự động. Không ghi nhận người mất. Trung bình còn 85 khẩu phần và 87 bình.',
    text: [
      [
        'Đo lại khi có hòm ngư cụ, chưa xây lưới · 27.12.2026',
        'Trung bình mỗi nhóm thu 2.058 món. Tồn kho thấp nhất quan sát được là 7 khẩu phần và 7 bình, lấy mẫu mỗi 12 bước. Cả 64 nhóm từng gom đủ hộp dữ liệu cho nghiên cứu.',
      ],
      [
        'Ý nghĩa',
        'Thử nghiệm kiểm tra khả năng sống nhờ vật trôi trong điều kiện mặc định. Chưa chứng minh người chơi có động lực tự sản xuất hoặc đủ nuôi dân số lớn.',
      ],
      [
        'Lựa chọn hiện tại',
        'Giá câu, bếp và bàn tháo cần tổng 8 ván, 3 dây, 1 can và 58 công. Dựng cả ba sẽ dùng hết vật liệu xây ban đầu. Dựng bàn ghép trước có thể mở đường làm nước sớm hơn.',
      ],
      [
        'Đối chiếu với vận hành trạm',
        'Đã thử cả ba nhóm trên cùng hạt giống. Khi dùng cành, nhóm làm từng món đợi nhiên liệu lâu hơn nhóm ghép mẻ đầy. Xem phép đo vận hành trạm.',
      ],
    ],
    check:
      'Kiểm tra mẻ một và hai cá, một đến ba bình. So chênh lệch tồn kho với lượng đã dùng và phần trên đường về. Đo lại trước khi điều chỉnh nguồn nổi.',
    links: [
      ['phat-trien/ke-hoach/van-hanh', 'Phép đo vận hành trạm'],
      ['gameplay/tram/7', 'Giá câu'],
      ['gameplay/tram/6', 'Nồi ngưng tụ'],
      ['gameplay/du-tru', 'Ước tính nhu cầu'],
    ],
    sources: ['docs/materials.md', 'web/review/provisions.ts', 'crates/simulation/tests/game.rs'],
  },
  {
    id: 'nguon',
    date: '2026-12-27',
    status: 'Đã kiểm chứng',
    tracks: ['kien', 'luoi', 'kim-loai'],
    icon: 'reserve',
    title: 'Dự toán tích lũy khi bỏ lỡ kiện',
    lead: 'Mô phỏng riêng cho thiết kế đề xuất. Có thể gom đủ bộ xưởng và tời kể cả khi bỏ qua mọi thùng trong mô hình thử.',
    text: [
      [
        'Cách thử',
        'Mỗi kịch bản chạy 2.048 lần, tối đa 60 ngày. Giả định có 6 ván và 2 dây ban đầu. So hai cách lấy hàng ở 15, 30 và 45 cơ hội mỗi ngày. Chỉ dùng tập nguồn thử tại Biển Lặng.',
      ],
      [
        'Khi có 30 cơ hội mỗi ngày',
        'Trung vị đủ vật liệu cho bàn tháo và nồi ở ngày 2, thêm câu và bếp ở ngày 3. Bộ xưởng và tời cần 10 ngày nếu lấy hàng trong kiện, 11 ngày khi bỏ qua. Nhóm chậm ở phân vị 90 cần 14 và 15 ngày tương ứng.',
      ],
      [
        'Ảnh hưởng của nhịp tiếp cận',
        'Với 15 cơ hội, trung vị cho bộ xưởng và tời là 19 ngày nếu lấy kiện và 21 ngày nếu bỏ qua. Với 45 cơ hội, cả hai cùng đạt trung vị 7 ngày.',
      ],
      [
        'Giới hạn',
        'Mới tính nguyên liệu cộng dồn. Chưa tính AI, nhu cầu, công xây, kho, đổi vùng hay chuyến bơi hụt. Chưa dùng các khoang lớn và kiện nông nghiệp trong ước tính thời gian. Các con số không đặt hạn cho người chơi.',
      ],
    ],
    check:
      'Chạy lại mô hình nguồn nổi và kiểm tra riêng từng loại kiện. Trước khi chốt, đo số món nộp kho và số nhóm hết nước trước mẻ đun đầu trên mô phỏng thật.',
    links: [
      ['vat-tu/kien-kin', 'Thử mở kiện'],
      ['phat-trien/ke-hoach/sat', 'Chi phí tấm sắt'],
      ['phat-trien/ke-hoach/hau-can', 'Thử trong game'],
    ],
    sources: ['docs/design/so-tay.md', 'docs/design/nguon-noi.mjs'],
  },
  {
    id: 'doi-chieu',
    date: '2026-12-27',
    status: 'Để sau',
    tracks: ['dieu-phoi', 'kim-loai'],
    icon: 'log',
    title: 'Đối chiếu các thử nghiệm kinh tế cũ',
    lead: 'Hai báo cáo trước đây dùng luật và công thức cũ. Giữ lại giả thuyết để thử lại với trạm hiện hành.',
    text: [
      [
        '640 lượt thử chính sách thu gom',
        'Mỗi cấu hình có 64 lượt tối đa 60 ngày, chưa vận hành trạm. Khi cả ba được tự nhận thu gom, cả 64 lượt từng đầy kho. Với giới hạn từng loại, không lượt nào đầy. Khi chỉ An tự động gom, 55 lượt có người mất tính tới ngày 60.',
      ],
      [
        '384 hành trình nguồn kim loại',
        'Phương án cũ giả định hai người thu gom, người còn lại có 120 công hiệu dụng mỗi ngày. Ở mức cung vừa, trung vị đủ vật tư gốc vào ngày 11 và hoàn thành tấm sắt vào ngày 13. Đây là ước tính của chuỗi cũ.',
      ],
      [
        'Cần thử lại',
        'So lượng hàng bị bỏ lỡ do đầy kho với số công tiết kiệm khi đặt giới hạn. Đo lại nhu cầu, ca nghỉ và công vận chuyển với vật tư mới trước khi chốt nguồn sắt. Không gộp hai bộ kết quả với thử nghiệm 30 ngày hiện tại.',
      ],
    ],
    check:
      'Giữ cùng nhóm hạt giống giữa các chính sách. Báo riêng số lần mất người, thiếu nước, đầy kho và thời gian hoàn thành sản phẩm.',
    links: [
      ['phat-trien/ke-hoach/sinh-ton', 'Phép đo hiện tại'],
      ['phat-trien/ke-hoach/nguon', 'Mô hình nguồn đề xuất'],
    ],
    sources: [
      'docs/design/economy/README.md',
      'docs/design/economy/kiem-chung.md',
      'docs/design/economy/kim-loai.md',
      'docs/design/economy/danh-muc.md',
    ],
  },
  {
    id: 'sat',
    date: '2026-12-27',
    status: 'Chờ duyệt',
    tracks: ['kim-loai', 'be'],
    icon: 'metal',
    title: 'Chi phí thật của một tấm sắt',
    lead: 'Phương án thu hồi kim loại qua đồ nổi có liên kết, hòm hàng và tháo dỡ. Sắt rời không tự nổi.',
    text: [
      [
        'Cần duyệt trước khi đưa vào game',
        'Có hai bản thiết kế. Sổ mẫu cho ván đóng đinh ra một ván và một bộ đinh sau 6 công. Bàn dùng 4 ván, 2 dây và 1 tre, 26 công. Cách này dễ bắt đầu nhưng phụ thuộc nguồn tre và bỏ qua khâu gom vụn để nắn đinh.',
      ],
      [
        'Kiến nghị thử ván đóng đinh trước',
        'Theo bản tính cho DEV, một tấm gỗ nhẹ mang vài đầu đinh nhỏ vẫn có thể nổi ở cả năm vùng. Mỗi lượt vớt một tấm. Thay một phần ván thường, giữ nguồn nước và thức ăn. Tại bàn tháo dỡ, nghề Chế tác dùng nêm liền bàn tách một tấm thành 1 ván tàu và 1 sắt vụn trong 6 công. Không cần búa.',
      ],
      [
        'Chi phí thử từ đầu',
        'Vớt ván, dây dù và can. Dựng bàn ghép tay bằng 6 ván, 2 dây, 1 can và 28 công. Ép 2 can thành 2 tấm nhôm trong 12 công. Dựng bàn tháo dỡ 2×1 bằng 4 ván, 2 dây, 2 tấm nhôm và 28 công. Tách 2 ván đóng đinh rồi nắn 2 vụn thành 1 bộ đinh tại ngàm bàn trong 10 công. Tổng 10 ván, 4 dây, 3 can, 2 ván đóng đinh và 90 công, thu lại 2 ván.',
      ],
      [
        'Thử trước khi mở rộng',
        'Phải đủ chỗ cho cả hai đầu ra và vẫn giữ ô sinh tồn. Kiểm tra ngắt mẻ, đổi người, tải lại, lưới, thời gian dựng sàn và lượng gỗ thu hồi. Thứ tự triển khai nguồn đầu mới cân nhắc dây có móc, phao có đai và lò. Các công thức kim loại dưới đây vẫn là phương án.',
      ],

      [
        'Từ nguồn đến tấm',
        'Theo phương án cơ bản, 3 vụn và 1 than tạo 1 phôi. Cán 2 phôi với 1 than thành 1 tấm. Tổng là 6 vụn và 6 ván qua 3 mẻ than, chưa kể chi phí dựng xưởng.',
      ],
      [
        'Tránh vòng phụ thuộc',
        'Bàn tháo có nêm. Lò có dụng cụ cố định. Búa đầu dùng 1 ván, 1 dây và 1 phôi, quy đổi 3 ván, 1 dây và 3 vụn. Làm búa trước khi dựng giá cán.',
      ],
      [
        'Hai nguồn',
        'Ván nẹp cho cả gỗ và vụn, cần khấu trừ gỗ thu lại. Kiện có thể rút ngắn thời gian tích lũy. Giữ đường tháo dỡ khi không gặp hàng hiếm.',
      ],
    ],
    check:
      'Đối chiếu một ô với 25 ô ở từng cấp, cộng chi phí xưởng một lần. Thử chuỗi không có kiện hiếm và tính thời gian cạnh tranh với nấu ăn.',
    links: [
      ['vat-tu/plate', 'Tấm sắt'],
      ['vat-tu/hammer', 'Búa'],
      ['cong-trinh/floor', 'Nâng sàn'],
      ['can-bang', 'So sánh tích lũy'],
    ],
    sources: ['docs/design/so-tay.md', 'docs/design/economy/kim-loai.md'],
  },
  {
    id: 'go',
    date: '2026-12-27',
    status: 'Chờ duyệt',
    tracks: ['vuon'],
    icon: 'wood',
    title: 'Trồng cây có đủ bù gỗ đun nước?',
    lead: 'Vườn bè là mô hình dự toán. Muốn biết có thể tự cung hay chưa phải trừ chi phí sản xuất nước, phân và giống.',
    text: [
      [
        'Vốn ban đầu',
        'Một bồn lớn cần 8 ván, 4 dây, 3 tấm lót tương đương 9 túi nhựa và 58 công. Nạp 4 đất một lần. Tính riêng sàn đỡ và trạm dùng chung.',
      ],
      [
        'Một vụ đề xuất',
        'Một cây con, 1 phân và 12 nước trong 12 ngày cho 2 khúc gỗ, 6 cành, 2 lá, trả 12 vỏ và giữ 1 cây con. Xẻ hai khúc được 4 ván.',
      ],
      [
        'Lựa chọn',
        'Ưu tiên cành làm nhiên liệu, dùng nước mưa giảm tải nồi. Tăng số bồn cho thêm gỗ nhưng chiếm sàn và thời gian chăm. Chưa chốt tốc độ tăng trưởng.',
      ],
    ],
    check:
      'Thử 10 bồn, đổi từ không mưa sang 50% nước mưa. So cùng cấp nồi, lượng nước dùng và phần gỗ còn lại sau mỗi vụ.',
    links: [
      ['nong-nghiep/sapling', 'Tính gỗ ròng'],
      ['nong-nghiep/grove', 'Bồn cây'],
      ['nong-nghiep/soil', 'Đất trồng'],
    ],
    sources: ['docs/design/so-tay.md', 'web/review/farmBudget.ts'],
  },
]
