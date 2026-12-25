import { core } from '../body'
import { sides } from '../rig'
import type { Garment } from '../clothes'
import { cloth as c } from './catalog'

export const neck: Garment = (m, b, o) => {
  const z = b.depth
  if (o.neck === 'scarf') {
    m.use('Neck').loft(
      c.teal,
      [
        [0.693, 0.109 * z, 0.108 * z],
        [0.72, 0.119 * z, 0.112 * z],
        [0.756, 0.081, 0.079],
      ],
      16,
    )
    m.lock('#24a59a', [
      [0.076, 0.722, 0.069 * z, 0.028],
      [0, 0.711, 0.107 * z, 0.017],
      [-0.074, 0.724, 0.083 * z, 0.026],
    ])
    m.gem(c.teal, [0.05, 0.709, 0.104 * z], [0.071, 0.056, 0.051])
    m.use(core).lock(c.teal, [
      [0.048, 0.704, 0.114 * z, 0.024],
      [0.055, 0.653, 0.125 * z, 0.025],
      [0.08, 0.597, 0.099 * z, 0.009],
    ])
  } else {
    m.use(core)
    for (const [, d] of sides)
      m.lock(
        c.seam,
        [
          [d * 0.052, 0.731, 0.06, 0.004],
          [d * 0.042, 0.691, 0.107 * z, 0.005],
          [d * 0.025, 0.652, 0.133 * z, 0.005],
          [0, 0.611, 0.13 * z, 0.005],
        ],
        1,
      )
    m.cyl(c.brass, [0, 0.609, 0.126 * z], 0.031, 0.014, 16, 0.031, [Math.PI / 2, 0, 0])
    m.cyl(c.blue, [0, 0.609, 0.136 * z], 0.023, 0.008, 16, 0.023, [Math.PI / 2, 0, 0])
    m.gem(c.linen, [0, 0.609, 0.143 * z], [0.014, 0.038, 0.009], [0, 0, -0.46])
  }
}
export const waist: Garment = (m, b, o) => {
  const x = b.waist * 0.75,
    z = 0.1 * b.depth
  m.use('Hips')
  if (!o.bottom)
    m.loft(
      c.leather,
      [
        [0.447, Math.max(1.36 * b.waist, 1.12 * b.hip), 0.114 * b.depth],
        [0.49, 1.33 * b.waist, 0.113 * b.depth],
      ],
      16,
      0.77,
    )
  m.box(c.seam, [x, 0.436, z], [0.082, 0.084, 0.045], [0, 0.38, 0])
  m.box(c.hide, [x + 0.008, 0.455, z + 0.014], [0.087, 0.047, 0.036], [0, 0.38, 0])
  m.gem(c.brass, [x + 0.015, 0.444, z + 0.034], [0.019, 0.02, 0.01], [0, 0.38, 0])
}
export const wrist: Garment = (m, b) => {
  m.use('RightForearm').loft(
    c.leather,
    [
      [0.433, 0.036 * b.hand, 0.04 * b.hand, -b.wrist, 0.01],
      [0.467, 0.042 * b.hand, 0.046 * b.hand, -b.wrist, 0.005],
    ],
    14,
  )
  m.loft(
    c.light,
    [
      [0.443, 0.04 * b.hand, 0.043 * b.hand, -b.wrist, 0.009],
      [0.451, 0.043 * b.hand, 0.046 * b.hand, -b.wrist, 0.008],
    ],
    14,
  )
}
export const back: Garment = (m, b) => {
  const z = b.depth
  m.use('Chest')
  m.loft(
    '#816044',
    [
      [0.497, 0.089, 0.058, 0, -0.154 * z],
      [0.529, 0.122, 0.075, 0, -0.154 * z],
      [0.667, 0.122, 0.075, 0, -0.154 * z],
      [0.696, 0.091, 0.056, 0, -0.154 * z],
    ],
    14,
    0.53,
  )
  m.loft(
    '#bd834e',
    [
      [0.621, 0.126, 0.079, 0, -0.158 * z],
      [0.683, 0.125, 0.078, 0, -0.158 * z],
      [0.705, 0.096, 0.061, 0, -0.158 * z],
    ],
    14,
    0.53,
  )
  for (const [, d] of sides) {
    const x = d * b.shoulder * 0.69
    m.lock(
      c.leather,
      [
        [x, 0.561, 0.089 * z, 0.012],
        [x, 0.64, 0.103 * z, 0.014],
        [x, 0.699, 0.069 * z, 0.015],
        [x, 0.721 - b.drop * 0.28, 0, 0.015],
        [x, 0.69, -0.104 * z, 0.016],
      ],
      0.76,
    )
    m.box(c.leather, [d * 0.068, 0.613, -0.158 * z - 0.078], [0.025, 0.119, 0.013])
    m.box(c.brass, [d * 0.068, 0.593, -0.158 * z - 0.087], [0.031, 0.024, 0.009])
  }
}
