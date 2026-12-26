import * as T from 'three'
import { Model } from '../../render/geometry'
import { driftScale } from '../../render/scale'
import { cream, iron, light, red, wood } from '../palette'
import { customModel } from '../library'
import { salvageIds } from '../library/catalog'

// Resource IDs match inventory.ts. The same geometry travels from sea to mesh basket.
const shapes = new Map<number, T.Mesh>()
export function driftModel(item: number): T.Object3D {
  const id = salvageIds[item]
  const imported = id && customModel(id)
  if (imported) return imported
  let template = shapes.get(item)
  if (!template) {
    const m = new Model()
    m.scoped([0, 0, 0], driftScale, () => draw(m, item))
    template = m.mesh()
    template.name = id
    template.castShadow = false
    shapes.set(item, template)
  }
  return template.clone()
}

function draw(m: Model, item: number) {
  const side: [number, number, number] = [Math.PI / 2, 0, 0]
  const brass = '#e9aa45',
    hemp = '#f1bf6f',
    steel = '#9bb5c0'
  switch (item) {
    case 0:
      m.box(wood, [0, 0, 0], [0.265, 0.106, 0.91])
      m.box(light, [0, 0.058, 0], [0.258, 0.023, 0.9])
      m.box('#bc6e35', [0.055, 0.072, -0.09], [0.012, 0.005, 0.48])
      m.box('#ffce81', [-0.08, 0.072, 0.13], [0.016, 0.005, 0.48])
      for (const z of [-0.37, 0.37]) m.cyl(iron, [-0.034, 0.078, z], 0.026, 0.012, 6)
      break
    case 1:
      for (let i = 0; i < 3; i++)
        m.add(
          new T.TorusGeometry(0.125 + i * 0.061, 0.037, 6, 18),
          i === 1 ? '#c07a37' : hemp,
          [0, 0.044 + i * 0.01, 0],
          undefined,
          side,
        )
      m.rope(
        hemp,
        [
          [0.15, 0.08, 0.16],
          [0.28, 0.06, 0.19],
          [0.32, 0.03, 0.09],
          [0.43, 0.04, 0.07],
        ],
        0.031,
      )
      for (const z of [-0.19, 0.19]) m.box('#924423', [0, 0.063, z], [0.083, 0.1, 0.209])
      break
    case 2:
      // Bent, hollow sheet with a rusted flange.
      m.box(iron, [0, 0.019, 0], [0.43, 0.095, 0.58])
      m.box(steel, [0, 0.08, 0], [0.42, 0.04, 0.56])
      m.box('#aa5131', [-0.19, 0.13, 0], [0.048, 0.16, 0.58])
      for (const z of [-0.19, 0.19]) m.cyl(iron, [0.127, 0.107, z], 0.035, 0.02, 6)
      break
    case 3:
      m.cyl(iron, [0, 0.06, 0], 0.156, 0.41, 12, 0.156, side)
      m.cyl(red, [0, 0.06, 0], 0.16, 0.33, 12, 0.16, side)
      m.cyl(cream, [0, 0.06, 0], 0.161, 0.16, 12, 0.161, side)
      for (const z of [-0.2, 0.2]) m.cyl(steel, [0, 0.06, z], 0.16, 0.023, 12, 0.16, side)
      break
    case 5:
      m.cyl(cream, [0, 0.067, 0], 0.112, 0.55, 10, 0.112, side)
      for (const z of [-0.15, 0.15]) m.cyl(wood, [0, 0.067, z], 0.12, 0.039, 10, 0.12, side)
      m.cyl(red, [0, 0.18, 0], 0.076, 0.04, 8)
      m.cyl(brass, [0, 0.208, 0], 0.032, 0.02, 6)
      break
    case 9:
      for (let i = -2; i <= 2; i++)
        m.rod(
          i % 2 ? '#b39538' : '#d7c757',
          [i * 0.04, 0.07, -0.28],
          [i * 0.084, 0.1, 0.28 - Math.abs(i) * 0.04],
          0.045,
          5,
          0.018,
        )
      m.box(wood, [0, 0.08, -0.08], [0.31, 0.12, 0.057])
      break
    case 10:
      for (let i = 0; i < 3; i++)
        m.box(
          ['#ab4c37', '#e77243', '#ffb471'][i],
          [0, 0.028 + i * 0.055, 0],
          [0.42, 0.067, 0.5],
          [0, i * 0.09, 0],
        )
      m.box(cream, [0, 0.105, 0], [0.056, 0.174, 0.53])
      break
    default: {
      const tint = item === 4 ? '#318edf' : '#92c8b9'
      m.cyl(tint, [0, 0.055, -0.05], 0.134, 0.44, 10, 0.134, side)
      m.cyl(tint, [0, 0.055, 0.216], 0.134, 0.1, 10, 0.067, side)
      m.cyl(cream, [0, 0.055, 0.296], 0.068, 0.09, 9, 0.068, side)
      m.cyl(item === 4 ? red : wood, [0, 0.055, 0.36], 0.079, 0.06, 9, 0.079, side)
      m.cyl(cream, [0, 0.055, -0.072], 0.138, 0.134, 10, 0.138, side)
      m.box('#9feaff', [-0.05, 0.18, 0.094], [0.031, 0.018, 0.103])
    }
  }
}
