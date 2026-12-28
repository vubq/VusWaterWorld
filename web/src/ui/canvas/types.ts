import type { RefitWindow } from './refit'
import type { BuildGroup } from '../../game/buildCatalog'
import type { Game, Setup, CollectionRule, Look } from '../../game/types'
export interface ItemWindow {
  kind: 'item'
  source: 'stock' | 'pocket' | 'float' | 'region' | 'net'
  item: number
  index: number
  returnFocus: string
}
export interface BuildWindow {
  kind: 'build'
  building: number
  returnFocus: string
}
export type OrderWindow =
  | { kind: 'jobs' | 'policies'; returnFocus: string; page?: number }
  | { kind: 'rule'; item: number; mode: CollectionRule['mode']; amount: number; returnFocus: string }
export interface RecipeWindow {
  kind: 'recipe'
  item: number
  quantity: number
  person: number | null
  confirm: boolean
  returnFocus: string
}
export interface HudState {
  station?: { x: number; z: number; kind: number }
  g: Game
  setup: Setup
  buildGroup: BuildGroup
  panel: string
  selectedNpc: number | null
  characterBack: 'team' | 'station' | ''
  characterTab: 'stats' | 'pocket' | 'skills' | 'social'
  layers: (RefitWindow | ItemWindow | BuildWindow | OrderWindow | RecipeWindow)[]
  facing: number
  chosenSkill: number
  floatId: number
  person: number
  sound: boolean
  volume: number
  speed: number
  rain: boolean
  angle: number
  placing: number
  turned?: boolean
  depot?: import('../../game/types').Tile
  moving?: import('../../game/types').Tile
  site: number | null
  confirmSite: boolean
  gains?: [number, number][]
  notice: string
  focus: string
  hover: string
  pressed: string
  sheet: number
  mentorPage: number
  workCrewPage: number
  opPage: number
}
export interface Rect {
  x: number
  y: number
  w: number
  h: number
}
export interface Hit extends Rect {
  key: string
  label: string
  disabled?: boolean
  kind?: 'slider' | 'shield'
}
export interface Region extends Rect {
  opacity?: number
  /** Paint this much height once, then show only the first h pixels. */
  textureHeight?: number
  id: string
  /** content+style signature, independent of position */ stamp: string
  paint: (ctx: CanvasRenderingContext2D) => void
}
export interface Frame {
  regions: Region[]
  hits: Hit[]
  preview?: { person: number; angle: number; inset: number; look?: Look | null; waving?: boolean }
  page?: Page
  sheetCount: number
  bottomAnchored?: boolean
  overlay?: Region[]
  sheetBody?: Rect
  tabKeys?: string[]
}
export interface Chip {
  icon: string
  text: string
  danger?: boolean
  accent?: boolean
}
export interface Row {
  reserved?: boolean
  breakBefore?: boolean
  keepNext?: boolean
  title: string
  detail?: string
  key?: string
  icon?: string
  value?: string
  progress?: number
  disabled?: boolean
  active?: boolean
  danger?: boolean
  kind?: 'slider' | 'section' | 'inspector' | 'seascape'
  cell?: [x: number, z: number]
  layout?: 'site-grid' | 'build-grid' | 'bag-grid' | 'haul-grid' | 'order-grid' | 'research'
  chips?: Chip[]
}
export interface Page {
  title: string
  subtitle?: string
  icon?: string
  headerChip?: Chip
  rows: Row[]
}
export type Tags = ReadonlyMap<number, { x: number; y: number }>
