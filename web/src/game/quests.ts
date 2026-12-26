import type { Game } from './types'
import { day } from './time'
export const milestones = [
  'Vớt vật trôi nổi',
  'Mở rộng bè',
  'Giải mã tín hiệu',
  'Khám phá vùng biển mới',
  'Duy trì sự sống',
]
export function quest(g: Game): [string, number, number, string, string] {
  const floor = g.buildings.filter(([k]) => !k).length

  if (g.collected < 3)
    return [
      milestones[0],
      g.collected,
      3,
      'Chạm kiện trôi để ưu tiên. Thủy thủ sẽ bơi ra vớt khi đến gần.',
      '',
    ]
  if (!floor) return [milestones[1], floor, 1, 'Đặt một ô sàn ở mép bè và đợi thợ ghép ván.', 'build']
  if (!g.tech[2])
    return [
      milestones[2],
      Math.min(8, g.stock[5]),
      8,
      'Thu hồi tri thức từ các kiện trôi để mở hải trình.',
      'science',
    ]
  if (!g.zone)
    return [
      milestones[3],
      0,
      1,
      'Mở hải đồ và chọn một hải trình. Nhớ dự trữ thức ăn và nước ngọt.',
      'map',
    ]
  return [
    milestones[4],
    day(g),
    day(g) + 1,
    'Giữ cho nhóm đủ thức ăn và nước ngọt. Tiếp tục mở rộng và khám phá các vùng biển.',
    'team',
  ]
}
