// Dependencies describe the implementation order only. They are never unlock conditions.
export const stages = ['Đã có', 'Một phần', 'Đề xuất', 'Để sau'] as const
export type Leaf = {
  id: string
  title: string
  icon: string
  lead: string
  text: [string, string][]
  check: string
  links: [string, string][]
  sources?: string[]
}
export type Milestone = Leaf & { stage: (typeof stages)[number]; needs: string[] }
export const roadmap: Milestone[] = [
  {
    id: 'sinh-ton',
    title: 'Sinh tồn trên bè',
    icon: 'floor',
    stage: 'Đã có',
    needs: [],
    lead: 'Giữ nước, thức ăn và người trực bè khi thế giới liên tục trôi qua. Đây là nền tảng để thử các chuỗi sản xuất mới.',
    text: [
      [
        'Kho dự trữ',
        'Mỗi loại nước và khẩu phần được giữ chỗ cho chồng đầu tiên trên toàn bè. Nếu thiếu cả hai mà chỉ còn một ô thì nước được ưu tiên.',
      ],
      [
        'Bắt đầu từ chiếc bè đã ghép',
        'Minh, An và Hải sống trên sàn 5×5. Người chơi chọn việc và lượng cần làm. Từng người tự đi đến nơi, mang hàng và nghỉ theo tình trạng.',
      ],
      [
        'Hai đường tiếp tế',
        'Vớt khẩu phần và bình kín giúp vượt lúc thiếu đồ. Về lâu dài có thể câu, nấu, tận dụng vỏ bình và đun nước biển. Nhiên liệu dùng chung cho bếp và nồi.',
      ],
      [
        'Phạm vi',
        'Đang thử với ba người trên DEV. Duy trì sự sống và mở rộng bè là mục tiêu liên tục. Các mục ở lộ trình này là thứ tự phát triển, người chơi có thể gặp nguồn tài nguyên từ đầu.',
      ],
    ],
    check:
      'Bắt đầu với kho mặc định, câu và nấu hai phần, uống rồi nạp lại bình. Theo dõi cả hàng trong túi khi đối chiếu với kho.',
    links: [
      ['phat-trien/ke-hoach/nhap-ma', 'Nhập mã mới'],
      ['phat-trien/ke-hoach/thu-be', 'Thử tiếp từ bè đã phát triển'],
      ['phat-trien/ke-hoach/giu-cho', 'Hiệu quả khi giữ chỗ'],
      ['phat-trien/ke-hoach/khoi-dau', 'So thứ tự dựng trạm'],
      ['phat-trien/ke-hoach/van-hanh', 'Thử 576 nhóm vận hành'],
      ['gameplay/bat-dau', 'Khởi đầu'],
      ['gameplay/tram/8', 'Bếp kín'],
      ['gameplay/tram/6', 'Nồi ngưng tụ'],
      ['gameplay/du-tru', 'Tính dự trữ'],
    ],
  },
  {
    id: 'bien',
    title: 'Biển trôi và chuyến vớt',
    icon: 'net',
    stage: 'Đã có',
    needs: [],
    lead: 'Bè đi qua năm vùng biển, mỗi vùng kéo dài ngẫu nhiên khoảng hai đến năm ngày trong game.',
    text: [
      [
        'Dòng trôi',
        'Vật trôi từ trước mũi và hai sườn, lách nhau và đi dọc mạn về phía đuôi. Có tối đa 12 vị trí thu gom. Vật bị bỏ lỡ trôi tiếp ra ngoài khung. Hình chuyển động giữa các lần nhận vị trí, kể cả khi phản hồi gộp nhiều bước. Chạm để ưu tiên, bỏ qua hoặc trả về tự chọn.',
      ],
      [
        'Một chuyến',
        'Vật sát mạn có thể lấy bằng tay. Khi bơi vớt, NPC mang lưới mềm, lấy từng món và gom tối đa ba món tùy chỗ trống. Luôn giữ người trực bè.',
      ],
      [
        'Kiện kín',
        'Bốn loại kiện cho nhiều món. Rút hàng một lần, lấy ngay tại biển và lưu phần còn lại. Khi kiện trôi mất, hàng chưa lấy cũng mất.',
      ],
    ],
    check:
      'Đổi người giữa chuyến, tải lại khi kiện còn hàng rồi để kiện trôi đi. Mục tiêu cũ không được nhận vật mới xuất hiện ở cùng vị trí.',
    links: [
      ['gameplay/bien', 'Vùng biển và kiện'],
      ['gameplay/vat-lieu/16', 'Vật liên kết'],
      ['phat-trien/tai-lieu/hoat-anh', 'Hoạt ảnh vớt'],
    ],
  },
  {
    id: 'thi-cong',
    title: 'Thi công và lệnh sản xuất',
    icon: 'build',
    stage: 'Đã có',
    needs: ['sinh-ton'],
    lead: 'Người chơi đặt mẫu, giao việc và quyết định sản lượng. Chỉ NPC làm việc tại chỗ mới tạo tiến độ.',
    text: [
      [
        'Từ ô đặt đến công trường',
        'Kết cấu gồm sàn và kho. Thiết bị gồm bàn ghép, nồi, giá câu, bếp, bàn tháo và lưới mạn. Trang trí chưa có mẫu. Công trường có thể tạm dừng, đổi thợ, tăng ưu tiên hoặc hủy.',
      ],
      [
        'Từ đầu vào đến thành phẩm',
        'Lưới tự hứng theo dòng. Mỗi trạm sản xuất nhận một lệnh 1–99 thành phẩm. Thiếu hàng thì đợi. Nguyên liệu trừ theo tiến độ, mẻ lẻ vẫn có thể tốn trọn bó. Đổi người giữ phần đã làm.',
      ],
      [
        'Hậu cần',
        'Kho 2×2 thêm 50 ô, lắp kệ được thêm 25 ô. Hàng lưu tạm nhập kho khi có chỗ. Chừa lối giao hàng và cạnh hở ra biển cho nồi, giá câu.',
      ],
    ],
    check:
      'Đặt khi thiếu vật liệu, đổi người lúc làm dở, tải lại rồi hủy. Đối chiếu phần đã dùng, hàng được trả, thành phẩm và phụ phẩm.',
    links: [
      ['gameplay/tram', 'Mẫu và công thức'],
      ['gameplay/tram/9', 'Tách ván và dây'],
      ['phat-trien/tai-lieu/cong-trinh', 'Thêm trạm'],
    ],
  },
  {
    id: 'dieu-phoi',
    title: 'AI, ca trực và nghề',
    icon: 'team',
    stage: 'Đã có',
    needs: ['sinh-ton'],
    lead: 'Điều phối thu gom, xây dựng, chế tác và bếp nước bằng mức ưu tiên nghề, ca làm và người được chỉ định.',
    text: [
      [
        'Điều phối',
        'Có thể thay nghề chính, chỉnh ưu tiên, gọi về và chọn ca linh hoạt, ngày hoặc đêm. Chỉ định một người không bỏ qua giới hạn sức khỏe, đường đi hay vật tư.',
      ],
      [
        'Kinh nghiệm',
        'Người làm tích kinh nghiệm theo nghề. Chọn người hướng dẫn và học nhánh nghề. Cấp nghề hiện khác với cấp nhân vật dự kiến.',
      ],
      [
        'Tồn kho mục tiêu',
        'Tự động, ngừng, luôn gom, giới hạn và dự trữ tác động đến lựa chọn vật trôi. Tính cả mục tiêu đang theo đuổi và hàng đang mang về.',
      ],
    ],
    check:
      'Hai người cùng có thể lấy món cuối. Kiểm tra mục tiêu, giới hạn thu gom, ca nghỉ và người trực trước và sau khi gọi về.',
    links: [
      ['gameplay/doi', 'Nghề và kỹ năng'],
      ['phat-trien/tai-lieu/npc', 'Luật điều phối'],
    ],
  },
  {
    id: 'kien',
    title: 'Nguồn nổi và sức chứa',
    icon: 'reserve',
    stage: 'Một phần',
    needs: ['bien', 'thi-cong'],
    lead: 'Đã có vật rời, vật liên kết, kiện và bàn tháo. Ưu tiên đề xuất tiếp theo là kiểm chứng nguồn và sức chứa trước khi thêm hàng nặng.',
    text: [
      [
        'Đã dùng được',
        'Ván chằng dây tách được cả gỗ lẫn dây. Hòm ngư cụ cho 3–5 món thuộc 3 loại. Phao vướng lưới và bó tre buộc đều cho hai đầu ra. Bốn ô túi dùng chung giữa đồ ăn, nước và hàng.',
      ],
      [
        'Chờ duyệt',
        'Thêm ván dính đinh, đồ có khoang khí, nhiều cỡ hòm và khoang tàu. Chỉ hàng bên trong được lấy. Đề xuất giới hạn cả tải kéo và số ô, dành chỗ cho phụ phẩm, ưu tiên lô dễ hỏng.',
      ],
      [
        'Cần chốt',
        'Khi món nặng vượt sức một người, nên chờ tời hay gọi thêm người kéo? So sánh số chuyến bị lỡ với thời gian bỏ trực và lượng hàng cứu được.',
      ],
    ],
    check:
      'Thử túi đầy, kho đầy, hai người đến cùng lúc, mẻ có hai đầu ra và kiện bị bỏ dở. Tổng hàng trên biển, trong túi, kho và phần đã mất phải khớp.',
    links: [
      ['gameplay/vat-lieu', 'Kho hiện tại'],
      ['vat-tu/kien-kin', 'Thiết kế kiện'],
      ['vat-tu/nailed', 'Ván đóng đinh'],
      ['phat-trien/tai-lieu/vat-tu', 'Thêm vật tư'],
    ],
  },
  {
    id: 'be',
    title: 'Mở rộng và nâng cấp bè',
    icon: 'wood',
    stage: 'Một phần',
    needs: ['thi-cong'],
    lead: 'DEV cho ghép tối đa 1.681 ô sàn và kho cấp đầu. Vào Xây dựng → Sửa bè để dời, xoay, tháo hoặc lắp kệ. Gia cố sàn và sửa hư hại vẫn là đề xuất.',
    text: [
      [
        'Nới bè · đã có trên DEV',
        'Ghép bốn hướng theo cạnh, kéo chuột phải hoặc hai ngón để dịch tâm. Sau đó thử gác 3×3, cầu thang và nhà ở tầng trên. Tách tầng sử dụng khỏi cấp vật liệu và số giường.',
      ],
      [
        'Đề xuất thử trước',
        'Giữ kết cấu cũ chịu lực khi nâng sàn gỗ thô lên gỗ chuẩn. Sau đó mới thử nẹp kim loại và bọc thép theo từng ô. Tính riêng công, hao hụt và vật tư thu hồi.',
      ],
      [
        'Lối đi',
        'Kiểm tra đường tới kho, ô làm việc và mép nước trước khi dời. Dỡ kho cần chỗ chứa lượng hàng dư. Tránh để NPC mắc kẹt ngoài bè.',
      ],
      [
        'Cải tạo đang mở',
        'Mỗi lần một lệnh. Chỉ tháo sàn ghép thêm, giữ nguyên nền 5×5. Giữ bè liền, lối đi thông và ít nhất một kho. Không dời trạm đang có lệnh hoặc lưới còn hàng.',
      ],
    ],
    check:
      'Thử tháo ô cầu duy nhất, xoay trạm cạnh nước, nâng cấp dở rồi tải lại. So chi phí 25 ô với nhu cầu nấu và sửa.',
    links: [
      ['gameplay/tram/0', 'Sàn hiện tại'],
      ['phat-trien/ke-hoach/hieu-nang-60', 'Đo và tối ưu 60 FPS'],
      ['phat-trien/ke-hoach/dong-bo-do-hoa', 'Đồng bộ chất liệu bè và trạm'],
      ['phat-trien/ke-hoach/cai-tao', 'Khi nào cần kệ'],
      ['cong-trinh/floor', 'Các cấp sàn'],
      ['cong-trinh/depot', 'Nâng kho'],
      ['can-bang', 'Dự toán'],
    ],
  },
  {
    id: 'luoi',
    title: 'Lưới mạn, tời và máy gom',
    icon: 'hook',
    stage: 'Một phần',
    needs: ['kien', 'be'],
    lead: 'Giảm thời gian bơi để dân làm những việc khác, đồng thời giữ quyết định về vị trí đặt lưới và ưu tiên dỡ hàng.',
    text: [
      [
        'Đã có lưới cấp 1',
        'Lưới tự quay theo cặp ô neo ở cả bốn cạnh. Lưới đón vật rời và vật liên kết ngay khi chạm, kể cả món đang có người đuổi. Phao lưới theo sóng, miệng lưới chìm dưới nước. Hàng nằm ở phần lưới ngoài phao gỗ của bè. Bốn ô đầy thì chờ dỡ. Kiện chỉ mở tại biển. NPC dỡ hàng và giao kho. Chưa có hao mòn hay bảo trì.',
      ],
      [
        'Đường trôi đã kiểm tra',
        'Bè vượt qua hàng từ phía trước và hai bên. Lưới gần góc sau có thể đón món trượt dọc mạn. Vị trí giữa đuôi có thể ít hàng hơn.',
      ],
      [
        'Tời và máy',
        'Tời xử lý hàng nặng, máy điện giảm công trực. Kiểm tra giới hạn tải, hao mòn, điện và khả năng lấy hàng bằng tay khi máy hỏng.',
      ],
    ],
    check:
      'Cho một món đi qua hai lưới khi có người bơi đuổi. Chỉ một bên được nhận. Đo công tiết kiệm và tổn thất khi kho đầy.',
    links: [
      ['phat-trien/ke-hoach/van-hanh', 'Đo thời gian bơi và sản lượng'],
      ['phat-trien/ke-hoach/cua-luoi', 'Vùng bắt và vật lọt lưới'],
      ['phat-trien/ke-hoach/bon-canh', 'Hướng trôi và lưới bốn cạnh'],
      ['gameplay/tram/10', 'Lưới đang chơi'],
      ['gameplay/vat-lieu/18', 'Mắt lưới rách'],
      ['gameplay/vat-lieu/19', 'Phao vướng lưới'],
      ['gameplay/vat-lieu/20', 'Bó tre buộc'],
      ['cong-trinh/scoop', 'Nâng lưới dự kiến'],
      ['cong-trinh/winch', 'Tời'],
      ['gameplay/bien', 'Dòng trôi'],
    ],
  },
  {
    id: 'vuon',
    title: 'Đất, hạt giống và gỗ tự cung',
    icon: 'salvage-kelp',
    stage: 'Đề xuất',
    needs: ['kien'],
    lead: 'Bắt đầu từ đất đóng bao, bầu cây trôi hoặc vật liệu hữu cơ. Đổi diện tích sàn, nước và thời gian chăm sóc lấy nguồn tái tạo.',
    text: [
      [
        'Tự gieo vụ đầu',
        'Lấy đất, giống và bầu từ kiện hoặc nguồn nổi hợp lý. Nạp nền một lần. Bù nước và dinh dưỡng theo vụ, giữ giống trước khi dùng nông sản.',
      ],
      [
        'Từ rau tới gỗ',
        'So sánh luống rau, bồn cây, ủ phân và ươm giống. Hạch toán mưa, nước uống, chi phí đun nước tưới, thời gian chờ và gỗ thực còn lại.',
      ],
    ],
    check:
      'Thử không mưa, thiếu đất hoặc mất hạt cuối. Chứng minh có đường phục hồi và kiểm tra cây gỗ cho sản lượng ròng dương ở điều kiện dự kiến.',
    links: [
      ['nong-nghiep', 'Vườn bè'],
      ['vat-tu/soil', 'Nguồn đất'],
      ['nong-nghiep/sapling', 'Dự toán gỗ'],
      ['cong-trinh/composter', 'Ủ phân'],
    ],
  },
  {
    id: 'kim-loai',
    title: 'Xẻ gỗ và luyện kim',
    icon: 'metal',
    stage: 'Đề xuất',
    needs: ['kien'],
    lead: 'Can nhôm hiện ép được tấm và uốn ống. Chuỗi thu hồi sắt, nung phôi và cán thép vẫn đang thiết kế.',
    text: [
      [
        'Nguồn đầu tiên',
        'Tháo đồ gỗ có đinh hoặc đai, nhặt linh kiện từ khoang hàng. Tránh yêu cầu có sẵn công cụ thép mới làm ra chiếc đầu tiên.',
      ],
      [
        'Cạnh tranh vật tư',
        'Xẻ gỗ để dựng kết cấu. Dành phế liệu cho công cụ, trục tời hoặc phôi. Nung cần nhiên liệu, cán cần trạm. Đo lượng tích lũy sau khi trừ bảo trì.',
      ],
    ],
    check:
      'Tính từ từng món gốc cho một tấm và cả bè. So nhánh ít may mắn với nhánh có kiện hiếm. Không cho nâng đồng loạt trong ngày đầu.',
    links: [
      ['phat-trien/ke-hoach/sat', 'Hai cách tách ván đóng đinh'],
      ['gameplay/tram/5', 'Gia công nhôm'],
      ['cong-trinh/saw', 'Xẻ gỗ'],
      ['cong-trinh/forge', 'Lò luyện'],
      ['cong-trinh/mill', 'Cán tấm'],
      ['can-bang', 'Tốc độ tích lũy'],
    ],
  },
  {
    id: 'trang-bi',
    title: 'May mặc, túi và công cụ',
    icon: 'bag',
    stage: 'Để sau',
    needs: ['kien'],
    lead: 'Nhân vật đã có hình thể và trang phục. Ô trang bị chức năng còn khóa.',
    text: [
      [
        'Vật phẩm có trạng thái',
        'Đề xuất túi tăng sức chứa, áo giữ ấm, công cụ phù hợp giúp làm nhanh. Cần thống nhất độ bền, sửa chữa và ô dùng chung trước khi chế tạo.',
      ],
      [
        'Quyền điều khiển',
        'Cho so sánh trước khi thay. Cất hàng dư vào kho có chỗ trước khi tháo túi. Đạo cụ vớt và gõ vẫn theo hoạt ảnh.',
      ],
    ],
    check:
      'Thử thay đồ giữa chuyến, tháo túi đầy và tải lại khi đang sửa. Đối chiếu số món, độ bền, chỉ số và đồ trong tay.',
    links: [
      ['vat-tu/satchel', 'Túi'],
      ['cong-trinh/loom', 'Dệt may'],
      ['vat-tu/hammer', 'Búa'],
      ['phat-trien/tai-lieu/hoat-anh', 'Rig và đạo cụ'],
    ],
  },
  {
    id: 'dan-cu',
    title: 'Nơi ở, cứu người và tuổi',
    icon: 'shelter',
    stage: 'Một phần',
    needs: ['be', 'dieu-phoi'],
    lead: 'Tách riêng bổ sung dân số. Sức chứa nơi ở, khả năng nuôi sống và diện tích làm việc sẽ quyết định quy mô cộng đồng.',
    text: [
      [
        'Thử nơi ở với ba người trước',
        'Lều đôi đã có trên DEV. Giường dùng chung, chỉ ghi người đã vào ngủ. Cần đủ sức chứa cho tổng dân số sau khi nhận người hoặc sinh con. Nhà gỗ và giường tầng còn là đề xuất.',
      ],
      [
        'Nhiều hơn ba người · đã có trên DEV',
        'Người sống sót trôi ngang bè trên đảo nổi nhỏ, mảnh bè gỗ nhỏ hoặc xuồng cứu sinh với hồ sơ ngẫu nhiên (tên Latin đa văn hóa, diện mạo 3D, hạng C/B/A/S và đặc điểm thật). Cần đủ sức chứa lều đôi để Thu nhận; chọn Bỏ qua sẽ để cụm trôi rẽ sóng đi tiếp. Trần hiện tại là 24 cư dân có phân trang tại chỗ.',
      ],
      [
        'Vòng đời',
        'Sinh con, lớn lên, trưởng thành và già đi cần tốc độ năm biển riêng. Chưa chốt tuổi, di truyền hay giới hạn dân trên điện thoại. Không áp số cân bằng của ba người cho gia đình lớn.',
      ],
    ],
    check:
      'Mô phỏng tăng và giảm dân, hết chỗ ở, thiếu người trực, nhiều lứa tuổi. Đo khẩu phần mỗi người và chi phí vẽ từng nhóm dân trên điện thoại.',
    links: [
      ['phat-trien/ke-hoach/cuu-ho-gacha', 'Gặp và chiêu mộ người trôi dạt'],
      ['phat-trien/ke-hoach/quy-mo', 'Lều đôi và sức chứa'],
      ['cong-trinh/dwelling', 'Nhà ở trên bè'],
      ['gameplay/du-tru', 'Thử quy mô dân số'],
      ['phat-trien/tai-lieu/can-bang', 'Cách đo'],
    ],
  },
  {
    id: 'rpg',
    title: 'Hạng, cấp nhân vật và quan hệ',
    icon: 'star',
    stage: 'Một phần',
    needs: ['dan-cu'],
    lead: 'Người mới trên DEV đã có hạng C/B/A/S với chỉ số nền, cấp nghề khởi đầu, hệ số XP và đặc điểm thật. Cấp nhân vật riêng, phân điểm và kế thừa vẫn để sau.',
    text: [
      [
        'Hồ sơ ngẫu nhiên · đã có trên DEV',
        'Hạng S > A > B > C nghiêm ngặt ở bộ chỉ số nền (ảnh hưởng tốc độ làm và sức mang), cấp nghề khởi đầu và thưởng kinh nghiệm (+0% / +15% / +35% / +60% XP), kèm 9 đặc điểm có hiệu lực thật. Người hạng thấp vẫn trưởng thành được qua luyện nghề và học nhánh.',
      ],
      [
        'Lựa chọn của người chơi',
        'Tăng cấp nhận điểm để phân bổ. Phát triển nhánh nghề, chuyên môn, tính cách, quan hệ, truyền nghề và kế thừa khi mất người.',
      ],
    ],
    check:
      'So hai người cùng nghề khác hạng và cùng hạng khác nghề. Tải lại giữ hồ sơ, điểm đã chi và quan hệ. Không tạo thưởng lặp.',
    links: [
      ['phat-trien/ke-hoach/cuu-ho-gacha', 'Hạng C/B/A/S và người mới'],
      ['gameplay/doi', 'Nghề hiện có'],
      ['phat-trien/tai-lieu/hud', 'Hồ sơ RPG'],
      ['phat-trien/ke-hoach/ti-le-nhan-vat', 'Tỷ lệ và dáng đứng hiện tại'],
    ],
  },
  {
    id: 'dien',
    title: 'Điện, mạch và tự động hóa',
    icon: 'machinery',
    stage: 'Để sau',
    needs: ['kim-loai'],
    lead: 'Mở nhánh công nghệ từ vật tư thu hồi, nguồn điện và mạng phân phối.',
    text: [
      [
        'Năng lượng',
        'Thử nguồn gió, tích trữ và ưu tiên tải thiết yếu. Phân biệt công vận hành của NPC với thời gian máy tự chạy.',
      ],
      [
        'Linh kiện',
        'Thu mô-đun từ hàng kín để lấy chip. Chế tạo bán dẫn là hướng nghiên cứu riêng chưa có công thức. Dành mạch cho bơm, máy gom hoặc phòng thủ.',
      ],
    ],
    check:
      'Cắt điện giữa chu kỳ, khôi phục và kiểm hàng. Thiếu một linh kiện hiếm vẫn phải có cách sinh tồn thủ công.',
    links: [
      ['cong-trinh/wind', 'Điện gió'],
      ['cong-trinh/electric', 'Điện'],
      ['vat-tu/chip', 'Chip'],
      ['vat-tu/circuit', 'Mạch'],
    ],
  },
  {
    id: 'kham-pha',
    title: 'Lặn, đảo nổi và vùng cực đoan',
    icon: 'region',
    stage: 'Để sau',
    needs: ['kien'],
    lead: 'Có thể bắt gặp đảo và xác tàu ngay từ đầu. Người, dụng cụ, tải vận chuyển và môi trường quyết định khai thác được gì.',
    text: [
      [
        'Nguồn ngoài bè',
        'Lặn tìm vật nặng ở xác tàu. Đảo có mỏ tái tạo giới hạn theo năng suất và chuyến vận tải. Cân nhắc neo bè, thuyền phụ, tiền đồn và bảo vệ tuyến hàng.',
      ],
      [
        'Môi trường',
        'Vùng băng hoặc nước độc cần dấu hiệu từ xa, đồ bảo hộ, thời gian phơi nhiễm và cách cứu hộ. Chuyển vùng liên tục theo dòng trôi.',
      ],
    ],
    check:
      'Gặp đảo khi chưa có thiết bị, trở lại điểm khai thác và mô phỏng vận chuyển đường dài. Giữ đường thoát cho bè chưa chuẩn bị.',
    links: [
      ['gameplay/bien', 'Vùng hiện tại'],
      ['vat-tu/ore', 'Quặng'],
      ['phat-trien/tai-lieu/ban-do', 'Chuẩn cảnh quan'],
    ],
  },
  {
    id: 'hiem-hoa',
    title: 'Hư hại, cứu hộ và thủy quái',
    icon: 'bandage',
    stage: 'Để sau',
    needs: ['be', 'trang-bi'],
    lead: 'Thử sự cố nhỏ và sửa chữa trước khi thêm sinh vật biến dị, thủy quái, trùm và vũ khí.',
    text: [
      [
        'Phòng bị',
        'Cho dấu hiệu nguy hiểm và lựa chọn né, gia cố, điều người phòng thủ hoặc cứu nạn. Mỗi cấp sàn có sức chịu và chi phí sửa riêng.',
      ],
      [
        'Thiệt hại',
        'Xác định cách xử lý trạm mất ô đỡ, kho hỏng, hàng rơi, người bị thương hay mất, nhiệm vụ dang dở và đường tiếp cận để sửa.',
      ],
    ],
    check:
      'Mất một mảng sàn khi đang nấu và giao hàng. Kiểm tra cứu người, khóa trạm hỏng, tải lại và khả năng hồi phục sau đợt tấn công.',
    links: [
      ['cong-trinh/patcher', 'Sửa chữa'],
      ['cong-trinh/rail', 'Lan can'],
      ['cong-trinh/turret', 'Phòng thủ'],
    ],
  },
  {
    id: 'phe',
    title: 'Phe AI, giao thương và thế giới chung',
    icon: 'pennants',
    stage: 'Để sau',
    needs: ['kham-pha', 'dan-cu'],
    lead: 'Mỗi tài khoản hiện có hành trình riêng. Phe do máy điều khiển và nhiều người chơi chung thế giới là hai quyết định độc lập.',
    text: [
      [
        'Phe khác',
        'Thử phe AI tự sinh tồn theo cùng quy luật sản xuất, giao thương, quan hệ và tranh chấp mỏ. Xử lý mô phỏng xa ở độ chi tiết thấp.',
      ],
      [
        'Cần chốt',
        'Thời gian ngoài phiên chơi, quyền sở hữu, giải quyết xung đột và sức tải máy chủ cần được duyệt trước khi có thế giới chung.',
      ],
    ],
    check:
      'Tải lại sau trao đổi, kiểm tra hàng và chủ điểm khai thác. Đo chi phí mô phỏng xa và kiểm tra cô lập giữa các tài khoản.',
    links: [
      ['phat-trien/tai-lieu/tai-khoan', 'Phiên và dữ liệu'],
      ['phat-trien/tai-lieu/the-gioi', 'Thế giới vô tận'],
    ],
  },
]
