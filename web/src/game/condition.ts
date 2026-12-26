import type { Person } from './types'

export function condition(p: Person) {
  if (!p.health) return 'Đã mất'
  if (p.health < 35) return 'Nguy kịch'
  if (p.thirst < 30) return 'Khát nước'
  if (p.hunger < 30) return 'Đói'
  if (p.resting) return 'Nghỉ ngơi'
  if (p.injury >= 50) return 'Bị thương'
  if (p.cold >= 50) return 'Nhiễm lạnh'
  if (p.recovering) return 'Hồi sức'
  if (p.fatigue >= 75) return 'Buồn ngủ'
  if (p.health < 70) return 'Mệt'
  return 'Khỏe mạnh'
}
export function progress(p: Person) {
  return p.health ? p.stamina : 0
}
export function urgent(p: Person) {
  return (
    p.health > 0 && (p.health < 35 || p.thirst < 30 || p.hunger < 30 || p.injury >= 50 || p.cold >= 75)
  )
}
