import { materials } from '../../game/materials.ts'

// Stable visual IDs, independent of filenames and save data.
export const starterIds = ['raft/hull'] as const
// Numeric building IDs in saved worlds index this list. Only append new entries.
export const buildingIds = [
  'raft/floor',
  'buildings/purifier',
  'buildings/net',
  'buildings/workbench',
  'buildings/storage',
  'buildings/crafting',
  'buildings/still',
  'buildings/rod',
  'buildings/stove',
  'buildings/split',
  'buildings/scoop',
  'buildings/tent',
] as const
export const characterIds = ['characters/minh', 'characters/an', 'characters/hai'] as const
export const salvageIds = materials.map(([key]) => `props/${key}` as const)
export const driftIds = [...salvageIds, 'props/crate', 'props/bundle', 'props/barrel'] as const
export const modelIds = [
  ...starterIds,
  ...buildingIds,
  ...characterIds,
  ...driftIds,
  'wildlife/shoal',
] as const
export type ModelId = (typeof modelIds)[number]
