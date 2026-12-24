import type { Person } from './types'

export function condition(p: Person) {
  if (!p.health) return 'Đã mất'
  if (p.health < 35) return 'Nguy kịch'
  if (p.thirst < 30) return 'Khát nước'
  if (p.hunger < 30) return 'Đói'
  if (p.job === 4) return 'Nghỉ ngơi'
  if (p.health < 70) return 'Mệt'
  return 'Khỏe mạnh'
}
export function progress(p: Person) {
  return p.health && p.job < 4 ? Math.floor((p.progress * 100) / [360, 400, 350, 320][p.job]) : 0
}
export function urgent(p: Person) {
  return p.health > 0 && (p.health < 35 || p.thirst < 30 || p.hunger < 30)
}
