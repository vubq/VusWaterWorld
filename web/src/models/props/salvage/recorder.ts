import type { Model } from '../../../render/geometry'
import { shell, pale, tar, steel } from './shapes'
export function recorder(m: Model) {
  shell(m, tar, [0, 0.028, 0], [0.43, 0.231, 0.532], 0.056)
  shell(m, '#ff8420', [0, 0.082, 0], [0.426, 0.204, 0.503], 0.058)
  for (const z of [-0.156, 0.156]) m.box(pale, [0, 0.089, z], [0.432, 0.207, 0.043])
  for (const x of [-0.197, 0.197]) m.box(tar, [x, 0.089, 0], [0.049, 0.233, 0.462])
  m.box(tar, [0, 0.189, 0], [0.297, 0.017, 0.186])
  for (const x of [-0.072, 0.072]) {
    m.cyl('#b6f0d1', [x, 0.207, 0], 0.055, 0.023, 9)
    m.cyl(steel, [x, 0.222, 0], 0.025, 0.009, 6)
  }
  m.box('#f7cf41', [0, 0.194, 0.208], [0.191, 0.027, 0.039])
}
