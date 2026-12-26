import { Model } from '../../render/geometry'
import { entityScale } from '../../render/scale'
import { light, wood, cream, rope, dark } from '../palette'

// Temporary hemp guides and timber pegs. On open water the pegs mark the full
// tile in little cork floats; on solid deck they frame the building plot cleanly.
export function rigging(floating: boolean, width = 1, depth = 1) {
  const m = new Model()
  const halfX = floating ? 0.43 : width > 1 ? width * 0.5 - 0.11 : 0.43 * 0.76
  const halfZ = floating ? 0.43 : depth > 1 ? depth * 0.5 - 0.13 : 0.43 * 0.76
  const scalePeg = floating ? 0.85 : 0.76
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const x = a * halfX,
        z = b * halfZ
      if (floating) {
        m.cyl(wood, [x, -0.165, z], 0.072, 0.245, 8, 0.064)
        m.cyl(light, [x, -0.083, z], 0.068, 0.044, 8)
      }
      const pegH = 0.304 * scalePeg
      const pegR = 0.029 * scalePeg
      m.cyl(wood, [x, 0.062 * scalePeg, z], pegR, pegH, 7, pegR * 1.2)
      m.cyl(light, [x, 0.216 * scalePeg, z], pegR * 1.16, 0.008, 7)
      for (const y of [0.145 * scalePeg, 0.175 * scalePeg]) m.cyl(cream, [x, y, z], pegR * 1.4, 0.02, 8)
      m.cyl(dark, [x, 0.118 * scalePeg, z], pegR * 1.16, 0.014, 7)
    }
    for (const axis of [0, 1]) {
      const span = axis ? halfZ : halfX
      const line = (t: number, h: number): [number, number, number] =>
        axis ? [a * halfX, h, t] : [t, h, a * halfZ]
      const midY = 0.072 * scalePeg
      const topY = 0.16 * scalePeg
      const mid = line(0, midY)
      m.rod(rope, line(-span, topY), mid, 0.013 * scalePeg, 5)
      m.rod(rope, mid, line(span, topY), 0.013 * scalePeg, 5)
      m.tri(
        '#e47437',
        line(-0.096 * scalePeg, midY + 0.025 * scalePeg),
        line(0.015 * scalePeg, midY),
        line(-0.02 * scalePeg, 0.012),
      )
    }
  }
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
