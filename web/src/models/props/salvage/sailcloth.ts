import type { Model } from '../../../render/geometry'
import { pale, side, tar } from './shapes'
export function sailcloth(m: Model) {
  m.cyl('#8f643b', [0, 0.058, 0], 0.085, 0.837, 9, 0.085, side)
  m.cyl(pale, [0, 0.055, 0], 0.14, 0.647, 11, 0.14, side)
  for (const z of [-0.204, 0.209]) {
    m.cyl('#ab4f3c', [0, 0.055, z], 0.144, 0.084, 11, 0.144, side)
    m.cyl(tar, [0, 0.055, z + 0.036], 0.151, 0.023, 11, 0.151, side)
  }
  for (let j = 0; j < 6; j++) {
    const z = -0.269 + j * 0.107
    m.tri(
      j === 1 || j === 4 ? '#c85a46' : '#f3d69b',
      [0.065, 0.144, z - 0.054],
      [0.065, 0.144, z + 0.055],
      [0.278 + (j % 3) * 0.043, 0.024, z + 0.056],
    )
    m.tri(
      j === 1 || j === 4 ? '#c85a46' : '#ffe9c1',
      [0.065, 0.144, z - 0.054],
      [0.26, 0.021, z - 0.067],
      [0.278 + (j % 3) * 0.043, 0.024, z + 0.056],
    )
  }
}
