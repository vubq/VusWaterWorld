import type { SalvageMesh } from './shapes'
import { pale, tar } from './shapes'

// Smooth lathed torpedo fishing-net foam buoy: salt-scuffed weathered coral-vermilion body,
// reflective cream & amber waist stripes, tapered dark rubberized end grommets, and hemp tether.
export function foam(m: SalvageMesh) {
  const steps = 18
  const profile: [number, number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const z = (t - 0.5) * 0.6
    const absU = Math.abs(t * 2 - 1) // 0 at waist, 1 at ends
    let r: number
    if (absU > 0.9) {
      r = 0.08 * (1 - 0.24 * ((absU - 0.9) / 0.1))
    } else if (absU > 0.78) {
      r = 0.092 + 0.012 * Math.cos(((absU - 0.78) / 0.12) * Math.PI)
    } else {
      r = 0.1 + 0.092 * Math.cos((absU / 0.78) * Math.PI * 0.5) ** 0.8
    }
    const lit = absU > 0.78 ? 0.86 : 0.99
    profile.push([z, r, lit])
  }

  m.latheZ(
    (t) => {
      const absU = Math.abs(t * 2 - 1)
      if (absU > 0.9) return tar
      if (absU > 0.78) return '#953c2a'
      if (absU < 0.08) return '#e0993a'
      if (absU < 0.26) return pale
      return '#d15330'
    },
    'polymer',
    profile,
    14,
    0.024,
    true,
    [1.4, 1],
  )

  // Recessed dark bore hole on both ends of the spindle float.
  for (const sign of [-1, 1]) {
    m.cyl('#1e272e', 'polymer', [0, 0.024, sign * 0.3], 0.036, 0.012, 10, 0.036, [Math.PI / 2, 0, 0])
  }

  // Braided dark hemp mooring line emerging from front bore and curling cleanly beside the float.
  m.tube(
    '#745235',
    'hemp',
    [
      [0, 0.024, 0.292],
      [0.038, 0.054, 0.365],
      [0.155, 0.04, 0.348],
      [0.215, 0.028, 0.236],
    ],
    0.019,
    12,
    6,
    false,
    3,
  )

  m.waterline(0.24, 0.008)
}
