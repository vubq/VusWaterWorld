import { type Point, Model } from '../../render/geometry'
import { red } from '../palette'
export function lifeRings(m: Model) {
  for (let k = 0; k < 2; k++) {
    const p = (a: number): Point =>
      k
        ? [2.692, 0.045 + 0.261 * Math.sin(a), 1.326 + 0.261 * Math.cos(a)]
        : [-1.642 + 0.261 * Math.cos(a), 0.023 + 0.261 * Math.sin(a), 2.67]
    for (let j = 0; j < 28; j++)
      m.rod(j % 7 < 3 ? '#fffde3' : red, p((j * Math.PI) / 14), p(((j + 1) * Math.PI) / 14), 0.09, 8)
  }
}
