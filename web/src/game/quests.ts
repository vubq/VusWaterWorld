import type { Game } from './types'
import { day } from './time'
export const milestones = [
  'Vớt vật trôi nổi',
  'Mở rộng bè',
  'Xây máy lọc nước',
  'Giải mã tín hiệu',
  'Khám phá vùng biển mới',
  'Duy trì sự sống',
]
export function quest(g: Game): [string, number, number, string, string] {
  const floor = g.buildings.filter(([k]) => !k).length
  const water = Number(g.buildings.some(([k]) => k === 1))
  if (g.collected < 3)
    return [
      milestones[0],
      g.collected,
      3,
      'Chạm vào thùng, kiện hàng hoặc gỗ trên mặt biển. Kéo ngang để xoay góc nhìn.',
      '',
    ]
  if (!floor) return [milestones[1], floor, 1, 'Chọn Sàn bè, rồi chạm vào ô xanh bên cạnh bè.', 'build']
  if (!water)
    return [
      milestones[2],
      water,
      1,
      'Đặt máy trên ô sàn mở rộng còn trống. Nếu hết chỗ, hãy ghép thêm một ô sàn.',
      'build',
    ]
  if (!g.tech[2])
    return [
      milestones[3],
      Math.min(g.stock[5], 8),
      8,
      'Phân công thành viên nghiên cứu để tích lũy tri thức, sau đó mở công nghệ Giải mã tín hiệu.',
      'science',
    ]
  if (!g.zone)
    return [
      milestones[4],
      0,
      1,
      'Mở hải đồ và chọn một hải trình. Nhớ dự trữ thức ăn và nước ngọt.',
      'map',
    ]
  return [
    milestones[5],
    day(g),
    day(g) + 1,
    'Giữ cho nhóm đủ thức ăn và nước ngọt. Tiếp tục mở rộng và khám phá các vùng biển.',
    'team',
  ]
}
