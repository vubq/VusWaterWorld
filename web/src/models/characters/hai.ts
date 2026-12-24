import { cream } from '../palette'
import type { Appearance } from './body'
export const hai: Appearance = {
  skin: '#be7042',
  top: '#f4aa22',
  hair: '#252033',
  scarf: cream,
  accessories(m, hair) {
    m.gem(hair, [0, 0.603, 0.12], [0.456, 0.221, 0.293])
    m.cyl('#fec450', [0, 0.91, 0], 0.376, 0.055, 12)
    m.cyl('#fff09a', [0, 1.013, 0], 0.244, 0.178, 10, 0.197)
    m.cyl('#bc451c', [0, 0.971, 0], 0.247, 0.069, 10, 0.236)
  },
}
