import { Model } from '../../render/geometry'
import { entityScale } from '../../render/scale'
import { light, wood, cream, rope, dark } from '../palette'

// Temporary hemp guides and timber pegs. On open water the pegs mark the full
// tile in little cork floats; on solid deck they frame the compact facility plot.
export function rigging(floating: boolean) {
  const m = new Model()
  const draw = () => {
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        const x = a * 0.43,
          z = b * 0.43
        if (floating) {
          m.cyl(wood, [x, -0.165, z], 0.072, 0.245, 8, 0.064)
          m.cyl(light, [x, -0.083, z], 0.068, 0.044, 8)
        }
        const pegH = floating ? 0.25 : 0.304
        const pegR = floating ? 0.024 : 0.029
        m.cyl(wood, [x, floating ? 0.045 : 0.062, z], pegR, pegH, 7, pegR * 1.2)
        m.cyl(light, [x, floating ? 0.172 : 0.216, z], pegR * 1.16, 0.008, 7)
        for (const y of floating ? [0.118, 0.143] : [0.145, 0.175])
          m.cyl(cream, [x, y, z], pegR * 1.4, 0.02, 8)
        m.cyl(dark, [x, floating ? 0.095 : 0.118, z], pegR * 1.16, 0.014, 7)
      }
      for (const axis of [0, 1]) {
        const line = (t: number, h: number): [number, number, number] =>
          axis ? [a * 0.43, h, t] : [t, h, a * 0.43]
        const midY = floating ? 0.058 : 0.072
        const topY = floating ? 0.13 : 0.16
        const mid = line(0, midY)
        m.rod(rope, line(-0.43, topY), mid, floating ? 0.011 : 0.013, 5)
        m.rod(rope, mid, line(0.43, topY), floating ? 0.011 : 0.013, 5)
        m.tri('#e47437', line(-0.085, midY + 0.022), line(0.014, midY), line(-0.018, 0.012))
      }
    }
  }
  if (floating) draw()
  else m.scoped([0, 0, 0], 0.76, draw)
  const mesh = m.mesh()
  mesh.name = 'guides'
  mesh.castShadow = false
  return mesh
}

// Timber awaiting assembly on the free centre of the workbench plot.
export function timberStack() {
  const m = new Model()
  m.scoped([0, 0, 0], entityScale, () => {
    for (let i = 0; i < 3; i++) {
      const angle = i === 2 ? -0.13 : 0.06
      m.box(
        i === 1 ? wood : light,
        [0.016 * i, 0.043 + 0.08 * i, 0],
        [0.43, 0.078, 0.14],
        [0, angle, 0],
      )
    }
    for (const x of [-0.117, 0.148]) m.box(rope, [x, 0.124, 0], [0.022, 0.249, 0.163])
  })
  const mesh = m.mesh()
  mesh.castShadow = false
  return mesh
}
