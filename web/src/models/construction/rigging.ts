import { Model } from '../../render/geometry'
import { light, wood, cream, rope, dark } from '../palette'

export function lashings() {
  const m = new Model()
  for (const x of [-0.34, 0.34])
    for (const sign of [-1, 1]) {
      for (const dx of [-0.021, 0.021]) {
        m.rod(cream, [x + dx, 0.013, sign * 0.403], [x + dx, 0.013, sign * 0.483], 0.012, 6)
        m.rod(rope, [x + dx, 0.013, sign * 0.483], [x + dx, -0.157, sign * 0.492], 0.012, 6)
      }
      m.rod(rope, [x - 0.041, 0.022, sign * 0.422], [x + 0.041, 0.022, sign * 0.432], 0.014, 6)
    }
  const mesh = m.mesh()
  mesh.castShadow = false
  return mesh
}

// Temporary hemp guides and timber pegs. On open water the pegs sit in
// little cork floats. Keep the centre clear for the arriving parts.
export function rigging(floating: boolean) {
  const m = new Model()
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const x = a * 0.43,
        z = b * 0.43
      if (floating) {
        m.cyl(wood, [x, -0.165, z], 0.083, 0.245, 8, 0.074)
        m.cyl(light, [x, -0.083, z], 0.079, 0.046, 8)
      }
      m.cyl(wood, [x, 0.062, z], 0.029, 0.304, 7, 0.035)
      m.cyl(light, [x, 0.216, z], 0.034, 0.008, 7)
      for (const y of [0.145, 0.175]) m.cyl(cream, [x, y, z], 0.041, 0.023, 8)
      m.cyl(dark, [x, 0.118, z], 0.034, 0.016, 7)
    }
    for (const axis of [0, 1]) {
      const line = (t: number, h: number): [number, number, number] =>
        axis ? [a * 0.43, h, t] : [t, h, a * 0.43]
      const mid = line(0, 0.072)
      m.rod(rope, line(-0.43, 0.16), mid, 0.013, 5)
      m.rod(rope, mid, line(0.43, 0.16), 0.013, 5)
      m.tri('#e47437', line(-0.096, 0.097), line(0.015, 0.072), line(-0.02, 0.012))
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
  for (let i = 0; i < 3; i++) {
    const angle = i === 2 ? -0.13 : 0.06
    m.box(i === 1 ? wood : light, [0.016 * i, 0.043 + 0.08 * i, 0], [0.43, 0.078, 0.14], [0, angle, 0])
  }
  for (const x of [-0.117, 0.148]) m.box(rope, [x, 0.124, 0], [0.022, 0.249, 0.163])
  const mesh = m.mesh()
  mesh.castShadow = false
  return mesh
}
