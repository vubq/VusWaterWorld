// Stable visual IDs, independent of filenames and save data.
export const starterIds = ['raft/hull'] as const
// Numeric building IDs in saved worlds index this list. Only append new entries.
export const buildingIds = [
  'raft/floor',
  'buildings/purifier',
  'buildings/net',
  'buildings/workbench',
  'buildings/storage',
] as const
export const characterIds = ['characters/minh', 'characters/an', 'characters/hai'] as const
export const driftIds = ['props/planks', 'props/crate', 'props/bundle', 'props/barrel'] as const
export const modelIds = [
  ...starterIds,
  ...buildingIds,
  ...characterIds,
  ...driftIds,
  'wildlife/shoal',
] as const
export type ModelId = (typeof modelIds)[number]
