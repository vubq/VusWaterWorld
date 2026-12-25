import { leg } from '../body'
import { sides } from '../rig'
import { tone, type Ring } from '../sculpt'
import type { Garment } from '../clothes'
import { cloth as c } from './catalog'

export const bottom: Garment = (m, b, o) => {
  const { waist: w, hip: h, calf: l, depth: z } = b
  const short = o.bottom === 'shorts',
    cargo = o.bottom === 'cargo'
  const fabric = short ? '#34658a' : cargo ? '#856542' : c.blue
  m.use('Hips').loft(
    fabric,
    [
      [0.359, h, 0.082 * z],
      [0.407, h * 1.11, 0.104 * z],
      [0.486, w * 1.23, 0.096 * z],
    ],
    12,
    0.75,
  )
  m.loft(
    c.leather,
    [
      [0.446, Math.max(w * 1.29, h * 1.08), 0.105 * z],
      [0.488, w * 1.26, 0.1 * z],
    ],
    12,
    0.75,
  )
  m.box(c.brass, [0, 0.466, 0.103 * z], [0.05, 0.034, 0.01])
  m.box(c.seam, [0, 0.466, 0.11 * z], [0.031, 0.017, 0.006])
  for (const [s, d] of sides) {
    const u = b.leg * d
    m.use(leg(s))
    if (short) {
      m.loft(
        fabric,
        [
          [0.287, h * 0.55, 0.078 * z, u, 0.006],
          [0.351, h * 0.57, 0.089 * z, u],
          [0.414, h * 0.54, 0.094 * z, u],
        ],
        10,
        0.79,
      )
      m.loft(
        tone(fabric, 1.54),
        [
          [0.281, h * 0.566, 0.082 * z, u, 0.006],
          [0.311, h * 0.58, 0.086 * z, u, 0.005],
        ],
        10,
        0.79,
      )
      continue
    }
    const ankle: Ring[] = cargo
      ? []
      : [
          [0.05, 0.044 * l, 0.046 * l, u],
          [0.16, 0.055 * l, 0.061 * l, u, -0.007],
        ]
    m.loft(
      fabric,
      [
        ...ankle,
        [cargo ? 0.174 : 0.197, 0.058 * l, 0.064 * l, u],
        [0.232, 0.059 * l, 0.064 * l, u, 0.012],
        [0.32, h * 0.56, 0.081 * z, u],
        [0.41, h * 0.54, 0.095 * z, u],
      ],
      10,
      0.8,
    )
    if (cargo) {
      m.loft(
        '#c79a62',
        [
          [0.168, 0.061 * l, 0.066 * l, u, -0.005],
          [0.204, 0.064 * l, 0.071 * l, u, 0.004],
        ],
        10,
        0.82,
      )
      const x = d * h * 0.945
      m.box('#6c5039', [x, 0.336, 0.05 * z], [h * 0.38, 0.078, 0.042], [0, d * 0.68, 0])
      m.box('#b5844e', [x, 0.36, 0.058 * z], [h * 0.41, 0.029, 0.046], [0, d * 0.68, 0])
      m.gem(c.brass, [x + d * 0.012, 0.357, 0.077 * z], [0.014, 0.014, 0.012])
    }
  }
}
