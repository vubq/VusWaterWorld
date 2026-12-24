import { Model } from '../../render/geometry'
export function fireRing(m: Model) {
  m.cyl('#482931', [0, 0.02, 0], 0.426, 0.038, 11)
  for (let i = 0; i < 11; i++) {
    let a = (i * 6.283) / 11
    m.gem(
      ['#958174', '#b3a89a', '#695c5b'][i % 3],
      [Math.sin(a) * 0.38, 0.078, Math.cos(a) * 0.38],
      [0.23, 0.18, 0.24],
      [i, 0, i],
    )
  }
  for (let i = 0; i < 4; i++) m.box('#643429', [0, 0.15, 0], [0.62, 0.113, 0.113], [0, i * 0.84, 0])
}
