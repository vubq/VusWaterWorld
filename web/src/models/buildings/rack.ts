import { part, type Assembly } from '../construction/parts'
import type { Site } from '../../game/types'
import { installed } from '../../game/sites'

// Split front shelf, fitted below the eave. Leave the central aisle open.
export const rack: Assembly = {
  height: 1.1,
  parts: [
    part('uprights', 10, [0, 2], (m, x, z) => {
      for (const s of [-1, 1]) m.box('#844328', [x + s * 0.58, 0.54, z + 0.61], [0.062, 0.79, 0.067])
    }),
    part('ledge', 40, [0, 4], (m, x, z) => {
      for (const i of [0, 1])
        m.box(i ? '#d88b4e' : '#bf6b39', [x, 0.82, z + 0.46 + i * 0.147], [1.29, 0.06, 0.14])
    }),
    part('lip', 65, [0, 6], (m, x, z) => {
      m.box('#8e492d', [x, 0.875, z + 0.685], [1.32, 0.098, 0.04])
      m.box('#efaf66', [x, 0.93, z + 0.685], [1.34, 0.02, 0.044])
    }),
    part('bindings', 85, [1, 2], (m, x, z) => {
      for (const s of [-1, 1])
        for (let j = 0; j < 3; j++)
          m.box('#ffda91', [x + s * 0.58, 0.735 + j * 0.022, z + 0.61], [0.077, 0.019, 0.08])
    }),
  ],
}
export function rackStage(s: Site) {
  return s.change?.mode === 'upgrade' ? installed(s, rack.parts) : 0
}
