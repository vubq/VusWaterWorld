import { buildPanel } from './build'
import { inventoryPanel } from './inventory'
import { teamPanel } from './team'
import { researchPanel } from './research'
import { mapPanel } from './map'
import { goalsPanel } from './goals'
import { settings, restart, end, log } from './session'
import type { PanelContext } from './context'
import { pages } from './pages'
import { dialog } from '../components/frame'
const panels: Record<string, (ctx: PanelContext) => string> = {
  build: buildPanel,
  bag: inventoryPanel,
  team: teamPanel,
  science: researchPanel,
  map: mapPanel,
  goals: goalsPanel,
  log,
  settings,
  restart,
  end,
}
export function renderDialog(panel: string, context: PanelContext) {
  return dialog(panel, pages[panel][1], panels[panel](context), panel !== 'end')
}
