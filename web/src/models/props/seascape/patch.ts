import type { Point } from '../../../render/geometry'
import { Surface } from './surface'

export function patch(seed: number) {
  return {
    land: new Surface(),
    bed: new Surface(),
    random: () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      return seed / 4294967296
    },
  }
}
export type Patch = ReturnType<typeof patch>
export type Habitat = (p: Patch, variant: number) => void
export const tau = 2 * Math.PI
export function offset([x, y, z]: Point, a: number, r: number, h: number): Point {
  return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)]
}

// Smooth sand and limestone slope into deep water. Submerge the outer edge
// beyond the transmission range so consecutive shoals do not show a rim.
export function shoal({ bed, random }: Patch, colors: string[], depth: number) {
  const n = 30,
    phase = tau * random()
  for (let j = 0; j <= 10; j++) {
    const d = (j + 0.04) / 10
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      const r = d * (1 + 0.13 * Math.cos(3 * a + phase) + 0.074 * Math.cos(5 * a - phase))
      const x = 3.3 * Math.cos(a) * r,
        z = 2.62 * Math.sin(a) * r - 0.99
      const relief =
        0.18 * Math.sin(1.83 * x + z + phase) + 0.084 * Math.cos(4 * z - x) + 0.034 * Math.cos(7 * x)
      const y = depth + relief - 0.38 * d * d - 3.5 * d ** 7
      bed.vertex([x, y, z], colors[Math.floor(random() * colors.length)], 1.14 - 0.46 * d)
    }
    if (j) bed.row(n)
  }
}
