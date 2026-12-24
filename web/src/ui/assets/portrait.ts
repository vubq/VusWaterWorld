const members = ['minh', 'an', 'hai']

export function portrait(i: number, mood = 'Khỏe mạnh') {
  const asleep = mood === 'Nghỉ ngơi' || mood === 'Đã mất'
  const expression = asleep ? 'asleep' : mood === 'Khỏe mạnh' ? 'well' : 'tired'
  return `<span aria-hidden="true" class="portrait portrait-${members[i]}-${expression}"></span>`
}
