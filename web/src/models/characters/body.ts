import { Model } from '../../render/geometry'

export interface Appearance {
  skin: string
  top: string
  hair: string
  scarf: string
  accessories: (m: Model, hair: string) => void
}
export function body({ skin, top, hair, scarf, accessories }: Appearance) {
  const m = new Model()
  for (const i of [-1, 1]) {
    m.box('#303756', [i * 0.088, 0.148, 0], [0.142, 0.235, 0.17])
    m.box('#5d3428', [i * 0.095, 0.066, 0.03], [0.159, 0.12, 0.22])
    m.cyl(top, [i * 0.195, 0.385, 0], 0.076, 0.18, 7, 0.087, [0, 0, i * 0.19])
    m.gem(skin, [i * 0.215, 0.27, 0.015], [0.155, 0.188, 0.168])
  }
  m.cyl(top, [0, 0.35, 0], 0.189, 0.3, 8, 0.168)
  m.cyl('#573429', [0, 0.25, 0], 0.19, 0.048, 8)
  m.box('#ffca54', [0, 0.25, 0.187], [0.075, 0.055, 0.025])
  m.cyl(scarf, [0, 0.49, 0], 0.191, 0.08, 9)
  m.gem(skin, [0, 0.707, 0.015], [0.524, 0.527, 0.51])
  m.box(skin, [0, 0.69, 0.055], [0.394, 0.276, 0.347])
  m.gem(hair, [0, 0.847, -0.037], [0.583, 0.476, 0.57])
  for (const i of [-1, 1]) {
    m.gem(skin, [i * 0.225, 0.687, 0], [0.099, 0.106, 0.108])
    m.box('#301f29', [i * 0.102, 0.707, 0.235], [0.036, 0.065, 0.021])
    m.box('#ff8b60', [i * 0.135, 0.657, 0.23], [0.063, 0.025, 0.014])
    m.gem(hair, [i * 0.207, 0.789, 0.068], [0.11, 0.248, 0.25])
  }
  m.box('#683322', [0, 0.616, 0.23], [0.062, 0.015, 0.016])

  accessories(m, hair)
  return m.mesh()
}
