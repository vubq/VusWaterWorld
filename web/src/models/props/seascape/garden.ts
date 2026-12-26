import type { Point } from '../../../render/geometry'
import type { Surface } from './surface'
import { offset, shoal, type Habitat, type Patch } from './patch'

// A continuously curved, curling blade with broad shoulders and a thin tip.
// Higher blades arch back towards the water instead of standing up like grass.
function blade(
  m: Surface,
  base: Point,
  a: number,
  length: number,
  h: number,
  width: number,
  tone: string,
  steps: number,
) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const dir = a + 0.27 * Math.sin(t * 4.7 + a)
    const p = offset(
      base,
      dir,
      length * (0.31 * t + 0.69 * t * t),
      h * (1 - (1 - t) ** 3) + length * 0.26 * Math.sin(3.62 * t) + 0.042 * t * Math.sin(11 * t + a),
    )
    const w = width * (0.041 + Math.sin(Math.PI * t) ** 0.69) * (1 + 0.14 * Math.sin(23 * t + a))
    const twist = Math.sin(7 * t + a) * w * 0.74
    for (let j = -1; j <= 1; j++) {
      const q = offset(p, dir + Math.PI / 2, j * w, j * twist - w * 0.36 * j * j)
      m.vertex(q, tone, (0.51 + t * 0.64) * (j === 0 ? 1.12 : 0.91), 0.5 + j * 0.5, t)
    }
    if (i) m.row(3, false)
  }
}

function meadow(p: Patch, count: number, depth: number) {
  const { bed, random } = p
  for (let i = 0; i < count; i++) {
    const a = i * 2.4
    const base: Point = [
      Math.cos(a) * (0.46 + 1.42 * random()),
      depth - 0.25 * random(),
      Math.sin(a) * 1.14 - 1.36,
    ]
    for (let k = 0; k < 7; k++) {
      blade(
        bed,
        base,
        a + k * 2.4,
        0.21 + 0.31 * random(),
        0.27 + 0.53 * random(),
        0.018 + 0.042 * random(),
        k % 2 ? '#496b45' : '#6e844d',
        4,
      )
    }
  }
}

export const garden: Habitat = (p, variant) => {
  const { bed, land, random } = p
  shoal(p, ['#445d4b', '#4f6c43', '#818551'], -1.16)
  meadow(p, 12, -1.4)
  for (let i = 0; i < [14, 9, 12][variant]; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / 14)
    const x = d * 1.6 * Math.cos(a),
      z = d * 0.81 * Math.sin(a)
    const h = 0.071 + (1 - d) * [0.23, 0.42, 0.18][variant] + 0.145 * random()
    for (let j = 0; j < 6; j++) {
      const dir = a + j * 2.4
      const base: Point = [x, -1.21, z]
      const tip = offset(base, dir, 0.32, 1.06)
      const color = ['#a9933c', '#50713a', '#6c8b45', '#899541', '#3b6950'][(i * 3 + j + variant) % 5]
      blade(bed, base, dir, 0.32, 1.01, 0.086, '#548045', 4)
      blade(
        land,
        tip,
        dir,
        0.34 + 0.63 * random(),
        h + 0.07 + 0.14 * random(),
        0.033 + 0.043 * random(),
        color,
        10,
      )
      if (j === 0 || j === 4) {
        const stop = offset(tip, dir, 0.25, h)
        land.branch(
          '#6c7938',
          [tip, offset(tip, dir, 0.08, h * 0.78), stop],
          [0.011, 0.009, 0.006],
          5,
          5,
        )
        for (let k = 0; k < 4; k++) {
          const bud = offset(stop, 2.4 * k, 0.059, 0.04 * k - 0.05)
          land.rod('#7a7833', stop, bud, 0.006, 4)
          land.gem('#b99341', bud, [0.046, 0.07, 0.047])
        }
      }
    }
  }
}

export const lagoon: Habitat = (p, variant) => {
  const { bed, random } = p
  if (variant === 1) return
  shoal(p, ['#a3b19a', '#dec997', '#bec3a2', '#a8be9c'], -1.03 - variant * 0.19)
  meadow(p, 9, -1.61)
  for (let i = 0; i < 13; i++) {
    const a = random() * 6.28
    bed.gem(
      '#668981',
      [1.63 * Math.cos(a), -1.22 - 0.45 * random(), Math.sin(a) - 0.91],
      [0.28 + random() * 0.52, 0.38, 0.58],
    )
  }
}
