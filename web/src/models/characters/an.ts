import { cream } from '../palette'
import type { Appearance } from './body'
export const an: Appearance = {
  skin: '#ffbc87',
  top: '#e85027',
  hair: '#9d3816',
  scarf: cream,
  accessories(m, hair) {
    m.gem(hair, [0, 1.055, -0.184], [0.31, 0.317, 0.31])
    m.cyl('#ffba26', [0, 0.985, -0.126], 0.139, 0.065)
    m.gem(hair, [-0.094, 0.87, 0.166], [0.33, 0.169, 0.191], [0, 0, 0.42])
  },
}
