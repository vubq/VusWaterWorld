import { type Point, Model } from '../../render/geometry'
import { wood, cream } from '../palette'
export function tent(m: Model) {
  const x = -1.18,
    z = -1.15
  const peak: Point = [x, 1.32, z + 0.837]
  m.box('#673428', [x, 0.05, z], [1.76, 0.085, 1.67])
  m.box('#bc4926', [x, 0.109, z + 0.46], [1.445, 0.038, 1.17])
  m.tri('#48272a', [x - 0.85, 0.08, z + 0.65], [x + 0.85, 0.08, z + 0.65], [x, 1.31, z + 0.65])
  m.tri('#ce7730', [x - 0.85, 0.08, z - 0.81], [x + 0.85, 0.08, z - 0.81], [x, 1.31, z - 0.81])
  for (const i of [-1, 1]) {
    const e = x + i * 0.89
    m.box('#ffb433', [x + 0.443 * i, 0.724, z], [1.529, 0.058, 1.69], [0, 0, -i * 0.944])
    for (let j of [-1, 1]) {
      const p: Point = [x, 1.357, z + j * 0.858]
      m.rod('#f9e4a6', [e, 0.088, p[2]], p, 0.057)
      m.rod(wood, [e + 0.073 * i, 0, p[2]], [x - 0.11 * i, 1.53, p[2]], 0.036)
      m.rod(cream, [x + 0.45 * i, 0.78, p[2]], [e + 0.22 * i, 0, p[2] + 0.17 * j], 0.015)
      m.cyl(wood, [e + 0.22 * i, 0.088, p[2] + 0.17 * j], 0.044, 0.176)
    }
    m.tri('#ffc342', peak, [e, 0.066, z + 0.84], [x + i * 0.56, 0.066, z + 0.87])
    m.rod('#fa8e1b', [x + i * 0.52, 0.088, z + 0.86], peak, 0.088, 7, 0.023)
    m.rod(cream, [e, 0.085, z - 0.874], [e, 0.085, z + 0.89], 0.045)
  }
  m.rod('#fff1bb', [x, 1.35, z - 0.91], [x, 1.35, z + 0.91], 0.069)
  m.box('#a94722', [x, 1.39, z], [0.13, 0.063, 1.83])
}
