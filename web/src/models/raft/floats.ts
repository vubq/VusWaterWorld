import { type Point, Model } from '../../render/geometry'
import { wood, rope, iron } from '../palette'
export function floats(m: Model) {
  for (let i of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      for (let k = 0; k < 2; k++) {
        const pt = (d: number, y: number, o: number): Point => (k ? [d, y, o * i] : [o * i, y, d])
        m.rod(wood, pt(j - 0.49, -0.145, 2.527), pt(j + 0.49, -0.145, 2.527), 0.122, 9)
        for (const s of [-1, 1])
          m.rod(rope, pt(j + s * 0.32, -0.145, 2.527), pt(j + s * 0.405, -0.145, 2.527), 0.132, 9)
        if (j % 2 === 0) {
          const b = pt(j, -0.26, 2.533)
          m.cyl('#8e4928', b, 0.182, 0.73, 10, 0.182, [Math.PI * 0.5 * (1 - k), 0, Math.PI * 0.5 * k])
          for (let f of [-0.23, 0.23])
            m.rod(iron, pt(j + f - 0.036, -0.26, 2.533), pt(j + f + 0.036, -0.26, 2.533), 0.19, 10)
        }
      }
    }
  }
}
