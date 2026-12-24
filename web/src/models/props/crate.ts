import { Model } from '../../render/geometry'
import { light } from '../palette'
export function crate(m: Model, x: number, y: number, z: number, w = 0.57) {
  const d = w * 0.49
  m.box('#af6538', [x, y + d, z], [w * 0.93, w * 0.94, w * 0.93])
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) {
      m.box(light, [x + i * d, y + d, z + j * d], [0.065, w, 0.065])
      m.box('#e39c52', [x + i * d, y + d + j * (d - 0.03), z], [0.065, 0.072, w])
      m.box(light, [x, y + d + i * (d - 0.03), z + j * d], [w, 0.072, 0.068])
    }
    m.box('#d78b43', [x, y + d, z + i * d], [w * 1.18, 0.083, 0.04], [0, 0, 0.785])
    m.box(light, [x + i * d, y + d, z], [0.04, 0.083, w * 1.18], [0.785, 0, 0])
  }
  m.box('#f5b962', [x, y + w - 0.015, z], [0.085, 0.052, w * 1.26], [0, 0.785, 0])
}
