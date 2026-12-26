import type { Point } from '../../../render/geometry'
import type { Surface } from './surface'
import { offset, shoal, tau, type Habitat } from './patch'

// Scalloped shelves curled around a common stem, with a pale growing rim.
function plate(m: Surface, center: Point, r: number, rose: boolean, phase: number) {
  const n = 23
  const inner = rose ? '#a34b58' : '#ad6541',
    outer = rose ? '#dd7372' : '#d08d58'
  const shape: [number, number, string][] = [
    [0.19, -0.41, inner],
    [0.77, -0.09, inner],
    [0.97, 0.046, outer],
    [1, 0.112, '#fac09b'],
    [0.92, 0.113, outer],
    [0.61, 0.044, outer],
    [0.015, -0.02, inner],
  ]
  shape.forEach(([d, h, c], k) => {
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n
      const lobe = 0.132 * Math.sin(3 * a + phase) + 0.081 * Math.cos(7 * a - phase)
      const height = h + (0.104 * Math.sin(a * 4 + phase) + 0.14 * Math.cos(a)) * d
      const p = offset(center, a, d * r * (1 + lobe), r * height)
      p[2] = center[2] + (p[2] - center[2]) * 0.79
      m.vertex(p, c, 0.96 + 0.067 * Math.sin(9 * a + phase))
    }
    if (k) m.row(n)
  })
}

function coral(m: Surface, base: Point, a: number, r: number) {
  const elbow = offset(base, a, 0.53 * r, 0.56 * r)
  const mid = offset(elbow, a + 0.55, 0.38 * r, r * 0.64)
  const top = offset(mid, a + 1.15, 0.17 * r, r * 0.71)
  m.branch('#c14e57', [base, elbow, mid, top], [r * 0.21, r * 0.157, r * 0.096, 0.01], 7, 7)
  for (let i = 0; i < 5; i++) {
    const dir = a + 2.4 * i
    const origin = i === 4 ? top : i % 2 ? mid : elbow
    const joint = offset(origin, dir, r * 0.42, r * 0.27)
    const tip = offset(joint, dir + 0.51, 0.13 * r, (0.41 + 0.18 * Math.cos(a * 9 + i)) * r)
    const bud = offset(tip, dir, 0.04 * r, 0.15 * r)
    m.branch(
      i % 2 ? '#ef8275' : '#e5696f',
      [origin, joint, tip, bud],
      [0.111 * r, 0.083 * r, 0.054 * r, 0.013 * r],
      5,
      5,
      0.04,
      '#ffc8a3',
    )
  }
}

export const reef: Habitat = (p, variant) => {
  const { bed, land, random } = p
  shoal(p, ['#967969', '#927964', '#627d76', '#b5a282'], -0.92)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const b: Point = [
      Math.cos(a) * (1.42 + random() * 0.49),
      -0.57 - random() * 0.59,
      Math.sin(a) * 1.11 - 1.29,
    ]
    if (i % 2) plate(bed, b, 0.24 + 0.36 * random(), i % 3 === 0, a)
    else coral(bed, b, a, 0.176)
  }
  for (let i = 0; i < [7, 5, 6][variant]; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / 9)
    const x = 1.46 * d * Math.cos(a),
      z = d * Math.sin(a)
    const foot: Point = [x, -0.22 - d * 0.25, z]
    const size = 0.89 - 0.19 * d
    land.gem(i % 2 ? '#725755' : '#596662', foot, [size, 0.73, size * 0.82])
    bed.gem('#725a50', [x, -0.48, z], [size + 0.21, 0.68, size])
    if ((i + variant) % 3 === 1) {
      for (let j = 0; j < 4; j++)
        plate(
          land,
          offset(foot, a + 1.4 * j, 0.188, 0.29 + 0.096 * j),
          0.47 - j * 0.057,
          j !== 1,
          j * 1.3 + a,
        )
    } else {
      for (let k = 0; k < 4; k++)
        coral(
          land,
          offset(foot, a + k * 2.4, 0.103, 0.224),
          a + k * 2.4,
          0.15 + 0.144 * (1 - d) + random() * 0.068,
        )
    }
  }
}
