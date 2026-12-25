import type { Game, Setup } from '../../game/types'
export interface HudState {
  g: Game
  setup: Setup
  panel: string
  person: number
  selection: number
  sound: boolean
  volume: number
  speed: number
  rain: boolean
  angle: number
  placing: number
  site: number | null
  confirmSite: boolean
  notice: string
  focus: string
  hover: string
  pressed: string
  sheet: number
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
  page?: Page
  sheetCount: number
  sheetBody?: Rect
  detailSheet?: number
  tabKeys?: string[]
}
export interface Chip {
  icon: string
  text: string
  danger?: boolean
  accent?: boolean
}
export interface Vital {
  icon: string
  value: number
  danger?: boolean
}
export interface Row {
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
  kind?: 'slider' | 'section' | 'vitals' | 'inspector'
  layout?: 'build-grid' | 'bag-grid' | 'crew-tab' | 'job-grid' | 'tech-grid' | 'map-pin' | 'zone-grid'
  chips?: Chip[]
  badge?: Chip
  vitals?: Vital[]
  pips?: [filled: number, total: number]
  pin?: [nx: number, ny: number]
}
export interface Page {
  title: string
  subtitle?: string
  icon?: string
  headerChip?: Chip
  rows: Row[]
}
export type Tags = ReadonlyMap<number, { x: number; y: number }>
