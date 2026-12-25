import type { Requirement } from '../../game/sites'

// Keep the eight GLB part keys stable. Tier-1 uses four salvaged planks (PlanksA..D) bound with hemp lashings (Fasteners).
export const floorPlan = {
  height: 0.39,
  parts: [
    { name: 'PortLog', at: 10, needs: [0, 1] },
    { name: 'StarboardLog', at: 20, needs: [0, 1] },
    { name: 'Joists', at: 30, needs: [0, 2] },
    { name: 'PlanksA', at: 40, needs: [0, 2] },
    { name: 'PlanksB', at: 50, needs: [0, 3] },
    { name: 'PlanksC', at: 65, needs: [0, 3] },
    { name: 'PlanksD', at: 80, needs: [0, 4] },
    { name: 'Fasteners', at: 90, needs: [1, 1] },
  ] satisfies (Requirement & { name: string })[],
}
