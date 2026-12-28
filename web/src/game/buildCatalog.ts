// Visual categories never unlock a blueprint. The server still supplies buildable IDs.
export const buildGroups = [
  { id: 'all', label: 'Tất cả', title: 'Tất cả mẫu xây', icon: 'plans' },
  { id: 'structure', label: 'Kết cấu', title: 'Nhà cửa và kết cấu', icon: 'shelter' },
  { id: 'device', label: 'Thiết bị', title: 'Công trình và thiết bị', icon: 'machinery' },
  { id: 'decor', label: 'Trang trí', title: 'Trang trí', icon: 'pennants' },
] as const
export type BuildGroup = (typeof buildGroups)[number]['id']
type Plan = { icon: string; group: Exclude<BuildGroup, 'all'> }
export const plans: Readonly<Record<number, Plan>> = {
  0: { icon: 'floor', group: 'structure' },
  4: { icon: 'storage', group: 'structure' },
  11: { icon: 'tent', group: 'structure' },
  5: { icon: 'crafting', group: 'device' },
  6: { icon: 'still', group: 'device' },
  7: { icon: 'rod', group: 'device' },
  8: { icon: 'stove', group: 'device' },
  10: { icon: 'scoop', group: 'device' },
  9: { icon: 'split', group: 'device' },
}
export const inGroup = (kind: number, group: BuildGroup) =>
  group === 'all' || plans[kind]?.group === group
