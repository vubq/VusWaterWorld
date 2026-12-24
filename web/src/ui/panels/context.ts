import type { Game, Setup } from '../../game/types'
export interface PanelContext {
  g: Game
  setup: Setup
  person: number
  selection: number
  sound: boolean
  volume: number
}
