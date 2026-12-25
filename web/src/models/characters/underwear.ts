import type { Appearance, Shape, Outfit } from './appearance'
import { core, leg } from './body'
import { sides } from './rig'
import { Sculpt, tone } from './sculpt'

const binding = '#fff1cf'
export function underlayer(m: Sculpt, a: Appearance, b: Shape, outfit: Outfit) {
  const { hip: h, leg: u, waist: w, shoulder: q, depth, drop } = b
  const fabric = a.sex === 'female' ? '#b74b38' : a.build === 'broad' ? '#35455e' : '#196879'
  const seam = tone(fabric, 0.65)
  if (!outfit.bottom) {
    m.use('Hips').loft(
      fabric,
      [
        [0.364, h * 0.88, 0.082 * depth],
        [0.388, h * 1.07, 0.096 * depth],
        [0.425, h * 1.07, 0.101 * depth],
        [0.474, w * 1.18, 0.088 * depth],
        [0.488, w * 1.11, 0.085 * depth],
      ],
      12,
      0.79,
    )
    m.loft(
      seam,
      [
        [0.457, w * 1.21, 0.093 * depth],
        [0.486, w * 1.15, 0.09 * depth],
      ],
      12,
      0.79,
    )
    m.loft(
      binding,
      [
        [0.476, w * 1.18, 0.092 * depth],
        [0.484, w * 1.17, 0.092 * depth],
      ],
      12,
      0.79,
    )
    for (const [s, d] of sides) {
      m.use(leg(s)).loft(
        fabric,
        [
          [0.326, h * 0.536, 0.081 * depth, u * d],
          [0.369, h * 0.55, 0.087 * depth, u * d],
          [0.409, h * 0.52, 0.083 * depth, u * d],
        ],
        10,
        0.74,
      )
      m.loft(
        seam,
        [
          [0.325, h * 0.543, 0.082 * depth, u * d],
          [0.34, h * 0.55, 0.084 * depth, u * d],
        ],
        10,
        0.74,
      )
    }
    m.use('Hips')
    for (const d of [-1, 1])
      m.rod(binding, [0, 0.463, 0.094 * depth], [0.014 * d, 0.437 + d * 0.007, 0.105 * depth], 0.004, 5)
  }
  if (b.female && !outfit.top) {
    m.use(core).loft(
      fabric,
      [
        [0.566, w * 1.16, 0.084 * depth],
        [0.586, w * 1.19, 0.09 * depth],
        [0.633, q * 1.056, 0.11 * depth, 0, 0.004],
        [0.664, q * 1.05, 0.101 * depth],
        [0.678, q * 0.98, 0.089 * depth],
      ],
      12,
      0.83,
    )
    m.loft(
      seam,
      [
        [0.565, w * 1.18, 0.086 * depth],
        [0.587, w * 1.22, 0.093 * depth],
      ],
      12,
      0.83,
    )
    m.loft(
      binding,
      [
        [0.57, w * 1.19, 0.088 * depth],
        [0.578, w * 1.213, 0.09 * depth],
      ],
      12,
      0.83,
    )
    for (const d of [-1, 1]) {
      const x = q * 0.63 * d
      for (const sign of [-1, 1])
        m.lock(
          fabric,
          [
            [x, 0.648, 0.079 * sign * depth, 0.021],
            [x, 0.689, 0.068 * sign * depth, 0.021],
            [x, 0.715 - drop * 0.28, 0.038 * sign * depth, 0.02],
            [x, 0.72 - drop * 0.28, 0, 0.02],
          ],
          0.54,
        )
    }
  }
}
