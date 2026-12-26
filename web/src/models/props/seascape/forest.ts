import type { Point } from '../../../render/geometry'
import { offset, shoal, type Habitat, type Patch } from './patch'
const bark = '#796550',
  wet = '#483c30',
  pale = '#ab9376'
const greens = ['#77964b', '#547d41', '#668c41', '#8d9d4a', '#467146']

// Curved, fixed sprays follow the botanical branch, never the camera.
function spray({ land, random }: Patch, base: Point, a: number, r: number, h: number, light: number) {
  const color = greens[Math.floor(random() * greens.length)]
  const twist = (random() - 0.5) * 1.28
  const steps = r > 0.4 ? 3 : 2
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      droop = 0.32 * r * Math.sin(Math.PI * t)
    const center = offset(base, a, r * t, h * t + droop)
    for (let j = 0; j < 3; j++) {
      const s = j - 1
      const p = offset(center, a + Math.PI / 2, s * r * 0.49, r * (twist * s * t - 0.105 * s * s))
      land.vertex(p, color, light * (0.52 + 0.53 * t), j / 2, t)
    }
    if (i) land.row(3, false)
  }
}

function crown(p: Patch, at: Point, size: number, exposure: number) {
  const { land, random } = p
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      d = 0.42 + 0.58 * random()
    const tip = offset(at, a, d * size * 0.66, size * (0.53 - 0.048 * i))
    const mid = offset(at, a - 0.2, 0.32 * size, (tip[1] - at[1]) * 0.67 + 0.04)
    land.branch(bark, [at, mid, tip], [size * 0.062, size * 0.032, 0.005], 4, 2)
    for (let j = 0; j < 4; j++) {
      const h = size * (0.47 - 0.16 * j - 0.027 * i - 0.14 * random())
      spray(
        p,
        j === 0 ? mid : tip,
        a + (j - 1.5) * 1.41,
        size * (0.54 + random() * 0.48),
        h,
        exposure * (1.24 - i * 0.048),
      )
    }
    if (i % 4 === 0) {
      const length = size * (0.64 + random())
      const end = offset(mid, a, 0.08, -length)
      land.branch(
        '#4b603b',
        [mid, offset(mid, a, 0.132, -length * 0.36), end],
        [0.014, 0.008, 0.002],
        4,
        4,
      )
      for (let k = 0; k < 4; k++)
        spray(p, offset(mid, a, 0.097, -length * k * 0.19), a + k * 2.4, 0.16, -0.22, 0.71)
    }
  }
}

function mangrove(p: Patch, base: Point, s: number, a: number, alive: boolean) {
  const { land: m, bed, random } = p
  const pos = (d: number, y: number, turn = 0) => offset(base, a + turn, d * s, y * s)
  const fork = pos(0.22, 1.03, -0.21)
  const top = pos(0.55, 1.73, 0.33)
  m.branch(
    bark,
    [pos(-0.075, -0.35), pos(0, 0.14), pos(0.054, 0.68, 0.61), fork, pos(0.47, 1.41, 0.14), top],
    [0.34, 0.29, 0.206, 0.185, 0.12, 0.071].map((r) => s * r),
    12,
    12,
    0.094,
  )
  bed.branch(
    wet,
    [pos(-0.29, -1.4), pos(-0.075, -0.43), pos(0, -0.081)],
    [0.47 * s, 0.37 * s, 0.29 * s],
    9,
    4,
    0.088,
  )
  // Shallow buttresses fork into finer stilt roots below the high tide mark.
  for (let i = 0; i < 10; i++) {
    const b = i * 2.4,
      d = s * (0.55 + random() * 0.57)
    const knee = offset(base, b, d * 0.6, s * (0.25 + 0.24 * random()))
    const toe = offset(base, b + 0.092 * Math.sin(i), d, -0.32)
    const start = pos(0.082, 0.65 + random() * 0.33)
    const arch = offset(base, b - 0.16, d * 0.36, knee[1] + s * 0.088)
    m.branch(
      i % 3 ? bark : wet,
      [start, arch, knee, offset(toe, b, -0.07, 0.27), toe],
      [0.124 * s, 0.084 * s, 0.062 * s, 0.039 * s, 0.037 * s],
      7,
      8,
      0.091,
    )
    if (i % 2 === 0)
      m.branch(
        wet,
        [arch, offset(knee, b - 1.1, 0.16, -0.14), offset(toe, b + 1, 0.35, -0.16)],
        [0.064 * s, 0.032 * s, 0.013],
        5,
        5,
      )
    bed.branch(
      wet,
      [offset(toe, b, -0.035, 0.19), toe, offset(toe, b, 0.32, -0.55)],
      [0.058 * s, 0.051 * s, 0.029],
      5,
      3,
    )
    if (i % 3 === 0) spray(p, arch, b + 0.55, 0.41 * s, 0.18 * s, 0.85)
    for (let k = 0; k < 3; k++) {
      const end = offset(toe, b + k * 2.4, 0.11 + 0.09 * k, -0.13)
      m.branch(
        k % 2 ? wet : '#62513b',
        [
          k === 1 ? arch : knee,
          offset(knee, b + k * 2.4, 0.093, -0.12),
          offset(end, b, -0.13, 0.37),
          end,
        ],
        [0.031 * s, 0.019 * s, 0.014, 0.007],
        4,
        5,
      )
    }
  }
  for (let j = 0; j < 6; j++) {
    const h = 0.68 + j * 0.158
    const b = j * 2.4 + a
    const start = pos(
      [0.054, 0.105, 0.19, 0.29, 0.405, 0.48][j],
      h,
      [0.61, 0.24, -0.19, -0.09, 0.06, 0.17][j],
    )
    const turn = offset(start, b, 0.28 * s, 0.19 * s)
    const elbow = offset(turn, b + 0.42, 0.38 * s, 0.105 * s)
    const tip = offset(elbow, b - 0.2, 0.25 * s, s * (0.36 + 0.37 * random()))
    m.branch(
      j % 2 ? bark : '#68543e',
      [start, turn, elbow, tip],
      [0.101 * s, 0.074 * s, 0.057 * s, 0.017 * s],
      7,
      7,
      0.064,
    )
    const limb = offset(elbow, b + 1.3, 0.27 * s, 0.32 * s)
    m.branch(bark, [turn, offset(elbow, b + 1, 0.17, 0.045), limb], [0.045 * s, 0.025 * s, 0.006], 5, 4)
    if (alive && (j === 1 || j === 3 || j === 5)) {
      crown(p, tip, (j === 5 ? 0.72 : 0.62) * s, 0.88 + j * 0.077)
      spray(p, limb, b, 0.48 * s, 0.14 * s, 0.88)
    } else {
      for (let k = 0; k < 3; k++) {
        const end = offset(tip, b + k * 2.4, s * (0.12 + random() * 0.24), s * (0.16 + random() * 0.33))
        m.branch(
          k ? bark : pale,
          [tip, offset(end, b, -0.055, -0.079), end],
          [0.022 * s, 0.01 * s, 0.0024],
          4,
          4,
        )
      }
    }
  }
  if (alive) crown(p, top, 0.84 * s, 1.31)
  else
    for (let i = 0; i < 6; i++) {
      const edge = offset(top, 2.4 * i, 0.052 * s, -0.04 * s)
      m.branch(
        i % 2 ? pale : bark,
        [edge, offset(edge, i * 2.4, 0.064 * s, random() * 0.29 * s)],
        [0.035 * s, 0.002],
        5,
        1,
      )
    }
}

export const forest: Habitat = (p, variant) => {
  const { land, bed, random } = p
  shoal(p, ['#3f5548', '#344943', '#6e7656'], -1.15)
  mangrove(p, [0, 0, 0], [1, 0.79, 0.82][variant], 1.48 + 2.46 * variant, variant !== 1)
  if (variant === 1) {
    const end: Point = [-1.87, -0.43, -0.52]
    land.branch(
      '#68533c',
      [[0, 0.28, 0], [-0.77, 0.17, -0.25], [-1.22, 0.07, -0.27], end],
      [0.205, 0.17, 0.148, 0.12],
      10,
      9,
      0.082,
    )
    bed.branch(wet, [[-1.27, -0.08, -0.26], end, [-2.32, -0.82, -0.79]], [0.142, 0.16, 0.097], 8, 4)
    for (let i = 0; i < 13; i++)
      spray(p, [-0.4 - i * 0.067, 0.31 - i * 0.01, -0.21], i * 2.4, 0.26, random() * 0.38, 1)
  }
  // Satellite saplings in small colonies, with scattered submerged limbs.
  for (let i = 0; i < [2, 4, 5][variant]; i++) {
    const x = (i % 2 ? -1 : 1) * (0.72 + random() * 0.84),
      z = 0.46 + random() * 0.85
    const top: Point = [x + random() * 0.26, 0.47 + 0.72 * random(), z]
    land.branch(
      wet,
      [[x, -0.24, z], [x - 0.19, 0.24, z + 0.08], top],
      [0.124, 0.089, 0.027],
      7,
      6,
      0.071,
    )
    for (let j = 0; j < 4; j++)
      land.branch(
        bark,
        [
          [x - 0.19, 0.31, z + 0.08],
          offset([x, 0.23, z], j * 1.64, 0.3, 0),
          offset([x, 0, z], j * 1.64, 0.55, -0.28),
        ],
        [0.064, 0.047, 0.021],
        5,
        5,
      )
    crown(p, top, 0.36 + random() * 0.16, 0.96)
  }
  for (let i = 0; i < 3; i++) {
    const a: Point = [random() - 0.5, -1.17, -0.39]
    const b: Point = [(i - 1) * 1.52, -0.76 - random() * 0.49, -1.72 - random() * 1.6]
    const mid: Point = [(a[0] + b[0]) * 0.52, -0.64, (a[2] + b[2]) * 0.47]
    bed.branch(wet, [a, mid, b], [0.158, 0.101, 0.027], 7, 7)
    for (let k = 0; k < 4; k++) {
      const end = offset(mid, k * 2.4, 0.48 + random() * 0.61, 0.23)
      bed.branch(wet, [mid, offset(end, k, -0.18, -0.13), end], [0.058, 0.033, 0.008], 5, 4)
    }
  }
}
