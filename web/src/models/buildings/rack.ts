import { part, type Assembly } from '../construction/parts'
import type { Site } from '../../game/types'
import { installed } from '../../game/sites'
import { board } from './joinery'
import { hemp, wood } from '../construction/timber'

// Weathered salvaged-plank front cargo rack fitted beneath the depot eave,
// supported by mortised knee brackets and braided hemp post lashings.
export const rack: Assembly = {
  height: 1.1,
  parts: [
    part('uprights', 10, [0, 2], (m, x, z) => {
      for (const s of [-1, 1]) {
        const first = m.vertexCount
        m.chamferBox('#735038', [x + s * 0.58, 0.54, z + 0.61], [0.066, 0.79, 0.07], 0.011)
        m.rod('#62432f', [x + s * 0.73, 0.62, z + 0.61], [x + s * 0.58, 0.81, z + 0.61], 0.028, 8)
        m.rod('#62432f', [x + s * 0.58, 0.64, z + 0.61], [x + s * 0.58, 0.81, z + 0.45], 0.025, 8)
        wood(m, first, s < 0 ? 2 : 5, (px, py, pz) => [(py - 0.14) / 0.8, 0.5 + (px - x + pz - z) * 2])
      }
    }),
    part('ledge', 40, [0, 4], (m, x, z) => {
      board(m, [x, 0.82, z + 0.462], [1.29, 0.058, 0.136], 3, '#a77c56')
      board(m, [x, 0.82, z + 0.606], [1.31, 0.058, 0.136], 6, '#bd9167')
    }),
    part('lip', 65, [0, 6], (m, x, z) => {
      board(m, [x, 0.876, z + 0.684], [1.33, 0.094, 0.044], 1, '#8c6141')
      for (const s of [-1, 1]) {
        board(m, [x + s * 0.644, 0.874, z + 0.545], [0.044, 0.088, 0.25], 4, '#7d5539')
      }
    }),
    part('bindings', 85, [1, 2], (m, x, z) => {
      for (const s of [-1, 1]) {
        const px = x + s * 0.58,
          pz = z + 0.61
        const start = m.vertexCount
        for (let j = 0; j < 3; j++) {
          const y = 0.735 + j * 0.024
          m.cyl(j === 1 ? '#cfb488' : '#b4966c', [px, y, pz], 0.054, 0.021, 12)
        }
        m.rod('#a7885e', [px - 0.045, 0.795, pz + 0.04], [px + 0.045, 0.73, pz + 0.04], 0.013, 7)
        hemp(m, start, (ux, uy, uz) => [
          0.5 + Math.atan2(ux - px, uz - pz) / (Math.PI * 2),
          0.5 + (uy - 0.76) * 14,
        ])
      }
    }),
  ],
}
export function rackStage(s: Site) {
  return s.change?.mode === 'upgrade' ? installed(s, rack.parts) : 0
}
