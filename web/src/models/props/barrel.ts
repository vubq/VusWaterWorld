import { Model } from '../../render/geometry'
import { light, dark, iron } from '../palette'
export function barrel(m: Model, x: number, y: number, z: number, r = 0.26, blue = false) {
  const h = r * 2.65
  const c = blue ? '#1486af' : '#a65c2e'
  m.cyl(c, [x, y + h * 0.25, z], r * 0.89, h * 0.5, 12, r)
  m.cyl(c, [x, y + h * 0.75, z], r, h * 0.5, 12, r * 0.89)
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6 + Math.PI / 12
    for (let j of [-1, 1]) {
      m.rod(
        blue ? '#247496' : '#723821',
        [x + Math.sin(a) * r * 0.96, y + h * 0.5, z + Math.cos(a) * r * 0.96],
        [x + Math.sin(a) * r * 0.86, y + h * (0.5 + j * 0.49), z + Math.cos(a) * r * 0.86],
        0.007,
        4,
      )
    }
  }
  for (const i of [0.15, 0.85]) m.cyl(blue ? '#194064' : iron, [x, y + h * i, z], r * 0.97, 0.075, 12)
  m.cyl(blue ? '#76e4f4' : light, [x, y + h, z], r * 0.79, 0.016, 12)
  if (!blue) m.cyl(dark, [x + 0.09, y + h + 0.01, z + 0.03], 0.035, 0.02)
}
