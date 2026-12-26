import type { Model } from '../../../render/geometry'
import { side, tar, pale } from './shapes'
export function foam(m: Model) {
  for (const sign of [-1, 1]) {
    m.cyl(
      '#e95b31',
      [0, 0.024, sign * 0.129],
      sign < 0 ? 0.109 : 0.203,
      0.261,
      10,
      sign < 0 ? 0.203 : 0.109,
      side,
    )
    m.cyl('#983d2c', [0, 0.024, sign * 0.261], 0.112, 0.052, 10, 0.112, side)
    m.cyl(tar, [0, 0.024, sign * 0.29], 0.056, 0.017, 8, 0.056, side)
  }
  m.cyl(pale, [0, 0.024, 0], 0.196, 0.141, 10, 0.196, side)
  m.cyl('#f0a53c', [0, 0.024, 0], 0.202, 0.043, 10, 0.202, side)
  m.rope(
    '#64432c',
    [
      [0, 0.023, 0.285],
      [0.032, 0.061, 0.366],
      [0.166, 0.047, 0.35],
      [0.225, 0.041, 0.235],
    ],
    0.019,
  )
}
