import type { Point } from '../../../render/geometry'
import { shoal, type Habitat } from './patch'

const rust = '#944e32',
  dark = '#393f46',
  edge = '#bb673f'
export const strait: Habitat = (p, variant) => {
  const { land: m, bed, random } = p
  shoal(p, ['#21303c', '#37474f', '#2b4248'], -1.26)
  for (let i = 0; i < [8, 4, 6][variant]; i++) {
    if (variant === 1 && i === 2) continue
    bed.box(
      i % 3 ? '#50352c' : '#25313c',
      [0.4, -0.79 - i * 0.053, -0.68 - i * 0.39],
      [2.64, 0.16, 0.14],
      [0, 0.04, 0.18],
    )
  }
  for (const x of [-0.77, 1.48]) bed.rod(dark, [x, -0.64, -0.42], [x, -1.35, -3.82], 0.155, 4)

  // Remnants of a cooling stack with external ladder and a hollow, salt-worn rim.
  if (variant === 2) {
    const at = (v: number): Point => [0.23 * v, v, 0.09 * v]
    bed.rod(dark, at(-1.73), at(-0.08), 0.64, 12, 0.53)
    m.rod('#574639', at(-0.33), at(0.33), 0.57, 14, 0.51)
    m.rod('#7f4936', at(0.29), at(1.67), 0.51, 14, 0.38)
    for (const v of [0.3, 0.49, 1.27, 1.64]) {
      const r = 0.57 - 0.09 * v
      m.rod(v === 1.27 ? '#b69974' : dark, at(v), at(v + 0.092), r, 14, r)
    }
    m.rod('#282b2c', at(1.72), at(1.744), 0.337, 14)
    for (const x of [-0.14, 0.14]) m.rod(rust, [x, -0.22, 0.64], [x + 0.45, 1.97, 0.64], 0.028, 6)
    for (let i = 0; i < 10; i++) {
      const x = i * 0.041 + 0.044
      m.rod(i % 3 ? edge : dark, [x - 0.14, i * 0.195, 0.64], [x + 0.14, i * 0.195, 0.64], 0.021, 5)
    }
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4
      const mid: Point = [0.276 + Math.sin(a) * 0.436, 1.2, 0.108 + Math.cos(a) * 0.436]
      const h = 0.56 + random() * 0.46
      m.rod(
        i % 2 ? '#63372a' : '#9d5534',
        mid,
        [0.23 * h + Math.sin(a) * (0.54 - h * 0.091), h, 0.09 * h + Math.cos(a) * (0.54 - h * 0.091)],
        0.029,
        4,
        0.003,
      )
    }
    for (const x of [-1.16, -0.81]) {
      m.rod('#664435', [x, -0.34, 0], [x, 0.44, 0], 0.14, 9)
      m.rod(dark, [x, 0.44, 0], [x * 0.31, 0.44, 0], 0.139, 9)
      m.cyl('#9e5638', [x, 0.43, 0], 0.168, 0.133, 9)
    }
    return
  }
  if (variant === 1) {
    // Low diagonal of a broken service pipeline.
    for (const z of [-0.18, 0.37]) {
      const point = (x: number): Point => [x, 0.14 - 0.19 * x + z * 0.27, z]
      m.rod(z < 0 ? rust : '#576166', point(-1.17), point(1.98), 0.219, 10)
      bed.rod(dark, point(1.53), point(2.74), 0.23, 10)
      for (const x of [-1.14, -0.96, 0.03, 1.07]) {
        m.rod('#623e2d', point(x), point(x + 0.1), 0.27, 10)
        m.rod(edge, point(x + 0.076), point(x + 0.107), 0.27, 10)
      }
      m.rod('#282c2d', point(-1.18), point(-1.17), 0.17, 10)
    }
    m.box('#726960', [-0.51, 0.0, 0.08], [0.48, 0.58, 1.25])
    m.box(dark, [-0.51, 0.57, 0.08], [0.1, 0.09, 1.12], [0, 0, -0.1])
    for (const sign of [-1, 1]) m.box(rust, [-0.51, 0.41, sign * 0.54 + 0.08], [0.09, 0.35, 0.076])
    return
  }
  // Two remaining concrete piers of a corroded walkway, with tide marks,
  // exposed rebar, powdery rust and bolted steel caps.
  const spacing = 1.24
  for (let i = 0; i < 2; i++) {
    const x = i * spacing,
      z = i * 0.17,
      h = i ? 0.28 : 0.92
    bed.box('#384653', [x, -0.96, z], [0.69, 1.85, 0.78])
    m.box('#4c514f', [x, 0, z], [0.59, 0.44, 0.66])
    m.box('#80796d', [x, h * 0.5, z], [0.56, h, 0.63])
    m.box('#a79479', [x, h, z], [0.63, 0.14, 0.7])
    for (const s of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const l = random() * h * 0.78
        m.box(
          j % 2 ? '#845337' : '#645b50',
          [x + random() * 0.46 - 0.23, h - l / 2, z + s * 0.316],
          [0.014 + 0.04 * random(), l, 0.009],
        )
      }
      m.box(rust, [x + s * 0.22, h + 0.1, z], [0.115, 0.065, 0.69])
      for (const t of [-1, 1]) {
        const a: Point = [x + s * 0.215, h + 0.14, z + t * 0.21]
        const b: Point = [a[0] + s * 0.035, a[1] + (i ? random() * 0.28 : 0.03), a[2]]
        m.rod(dark, a, b, 0.027, 6)
        m.cyl(edge, b, 0.04, 0.032, 6)
      }
    }
    m.box('#533d30', [x, 0.19, z], [0.61, 0.065, 0.69])
  }
  const h = 0.92 + 0.16
  // A buckled open truss extends into the water. One span still has a railing.
  const span = 1.65
  const at = (v: number, y: number, z: number): Point => [-v * span, h - (h + 0.66) * v + y, z]
  for (const side of [-1, 1]) {
    const z = side * 0.247
    for (const dy of [0, 0.36]) {
      m.rod(rust, at(0, dy, z), at(1, dy, z), 0.076, 4)
      m.rod(edge, at(0, dy + 0.052, z), at(1, dy + 0.052, z), 0.034, 4)
      bed.rod(dark, at(0.78, dy, z), at(1.61, dy, z), 0.088, 4)
    }
    for (let i = 0; i < 6; i++) {
      const t = i / 6
      m.rod(
        i % 2 ? dark : rust,
        at(t, i % 2 ? 0 : 0.36, z),
        at(t + 1 / 6, i % 2 ? 0.36 : 0, z),
        0.042,
        4,
      )
      if (side === 1) m.rod('#674532', at(t, 0.36, -z), at(t, 0.36, z), 0.043, 4)
      if (side === 1) m.cyl('#d48347', at(t, 0.42, z), 0.035, 0.024, 6)
    }

    for (const v of [0, 0.33, 0.66]) m.rod(dark, at(v, 0.38, z), at(v, 0.82, z), 0.026, 6)
    m.rod('#cb803c', at(0, 0.82, z), at(0.66, 0.82, z), 0.034, 6)
  }
  // Tie the cables into surviving corner members.
  for (const s of [-1, 1]) m.rod(dark, [0, h, s * 0.247], [0, h + 0.37, s * 0.247], 0.052, 6)
  // Frayed utility lines sag between the separated supports.
  for (const s of [-1, 1]) {
    m.rope(
      '#322f2b',
      [
        [0, h + 0.27, s * 0.247],
        [spacing * 0.5, 0.35, s * 0.39 + 0.07],
        [spacing - 0.215, 0.426, s * 0.21 + 0.17],
      ],
      0.022,
    )
  }
}
