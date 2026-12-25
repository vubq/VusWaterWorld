import { sides } from '../rig'
import { leg } from '../body'
import type { Garment } from '../clothes'
import { cloth as c } from './catalog'

export const boots: Garment = (m, b, o) => {
  const { foot: f, calf: l } = b
  const sandals = o.boots === 'sandals',
    shoe = o.boots === 'canvas'
  for (const [s, d] of sides) {
    const u = b.leg * d
    m.use(`${s}Foot`).loft(
      shoe ? c.linen : c.seam,
      [
        [0, 0.056 * f, 0.102 * f, u, 0.032],
        [sandals ? 0.014 : 0.021, 0.058 * f, 0.105 * f, u, 0.032],
      ],
      10,
      0.66,
    )
    if (sandals) {
      for (const [y, z] of [
        [0.052, 0.078],
        [0.068, 0.032],
      ]) {
        m.lock(
          c.hide,
          [
            [u - 0.048 * f, 0.011, z * f, 0.014],
            [u - 0.039 * f, y - 0.011, z * f, 0.013],
            [u, y, z * f, 0.014],
            [u + 0.039 * f, y - 0.011, z * f, 0.013],
            [u + 0.048 * f, 0.011, z * f, 0.014],
          ],
          1.06,
        )
      }
      m.loft(
        c.leather,
        [
          [0.066, 0.044 * l, 0.05 * l, u],
          [0.085, 0.044 * l, 0.049 * l, u],
        ],
        10,
      )
      m.box(c.brass, [u + 0.04 * l * d, 0.075, 0.009], [0.013, 0.018, 0.023])
    } else {
      m.loft(
        shoe ? c.teal : c.leather,
        [
          [0.016, 0.057 * f, 0.101 * f, u, 0.032],
          [0.047, 0.058 * f, 0.102 * f, u, 0.032],
          [0.079, 0.052 * l, 0.062 * l, u],
          [shoe ? 0.09 : 0.108, 0.055 * l, 0.059 * l, u],
        ],
        10,
        0.66,
      )
      if (shoe) {
        m.loft(
          c.linen,
          [
            [0.019, 0.054 * f, 0.038 * f, u, 0.102 * f],
            [0.045, 0.051 * f, 0.036 * f, u, 0.102 * f],
            [0.056, 0.042 * f, 0.03 * f, u, 0.095 * f],
          ],
          10,
          0.7,
        )
        for (let i = 0; i < 3; i++)
          m.rod(
            c.linen,
            [u - 0.026 * f, 0.057 + 0.009 * i, 0.092 * f - i * 0.014],
            [u + 0.026 * f, 0.057 + 0.009 * i, 0.092 * f - i * 0.014],
            0.004,
            5,
          )
      } else {
        m.use(leg(s)).loft(
          c.leather,
          [
            [0.062, 0.056 * l, 0.068 * l, u],
            [0.139, 0.066 * l, 0.073 * l, u, -0.005],
          ],
          10,
          0.74,
        )
        m.loft(
          c.hide,
          [
            [0.113, 0.068 * l, 0.076 * l, u, -0.004],
            [0.143, 0.07 * l, 0.079 * l, u, -0.005],
          ],
          10,
          0.74,
        )
        m.box(c.brass, [u + 0.06 * l * d, 0.125, 0.031 * l], [0.018, 0.022, 0.022], [0, 0.4 * d, 0])
      }
    }
  }
}
