import { type Point, Model } from '../../render/geometry'
import { light, wood } from '../palette'
export function farm(m: Model, x: number, z: number) {
  m.box('#743c25', [x, 0.139, z], [1.41, 0.28, 0.947])
  m.box('#452528', [x, 0.29, z], [1.338, 0.04, 0.89])
  for (let i of [-1, 1]) {
    m.box(light, [x, 0.267, z + 0.464 * i], [1.48, 0.126, 0.072])
    m.box(wood, [x + 0.702 * i, 0.267, z], [0.066, 0.124, 0.881])
    for (let j of [-1, 1]) m.box('#a96032', [x + 0.695 * i, 0.184, z + 0.465 * j], [0.092, 0.369, 0.108])
  }
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 9; j++) {
      const angle = j * 2.39 + i * 13,
        l = 0.213 + 0.065 * Math.sin(angle * 3),
        h = 0.45 + 0.12 * Math.cos(j * 7 + i)
      const b: Point = [x + i * 0.443, 0.275, z],
        a: Point = [b[0] + l * Math.cos(angle), h + 0.24, b[2] + l * Math.sin(angle)]
      m.gem(
        ['#579c27', '#9ac91d', '#328531', '#b5de27'][j % 4],
        [(b[0] + a[0]) / 2, h, (b[2] + a[2]) / 2],
        [0.165, 0.56, 0.096],
        [Math.sin(angle) * 0.92, 0, -Math.cos(angle) * 0.98],
      )
    }
    m.gem('#ff4716', [x + i * 0.427, 0.467, z + 0.236], [0.19, 0.215, 0.19])
  }
}
