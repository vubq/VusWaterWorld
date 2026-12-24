import { red } from '../palette'
import type { Appearance } from './body'
export const minh: Appearance = {
  skin: '#faae71',
  top: '#159caa',
  hair: '#452225',
  scarf: red,
  accessories(m, hair) {
    for (let i = -2; i <= 2; i++)
      m.gem(
        hair,
        [0.09 * i, 0.903 - Math.abs(i) * 0.025, 0.146],
        [0.18, 0.245, 0.225],
        [0.2, 0.2, -0.43],
      )
    m.cyl('#ee4024', [0, 0.85, -0.01], 0.298, 0.084, 10)
    m.box(red, [-0.26, 0.81, -0.12], [0.29, 0.09, 0.081], [0, -0.46, 0.41])
  },
}
